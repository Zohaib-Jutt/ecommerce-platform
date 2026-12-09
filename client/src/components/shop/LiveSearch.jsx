import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { money, uploadUrl } from '../../lib/format';

/** Header search box with live product suggestions (300 ms debounce, min 2 characters). */
export default function LiveSearch({ inMenu = false }) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState(null); // null = nothing to show
  const [open, setOpen] = useState(false);
  const wrapper = useRef(null);
  const navigate = useNavigate();
  const mm = inMenu ? ' menu_mm' : '';

  useEffect(() => {
    if (term.trim().length < 2) {
      setResults(null);
      return undefined;
    }
    let active = true;
    const timer = setTimeout(() => {
      api
        .get('/shop/search', { params: { term: term.trim() } })
        .then((res) => {
          if (!active) return;
          setResults(res.data);
          setOpen(true);
        })
        .catch(() => active && setResults([]));
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [term]);

  useEffect(() => {
    const onClick = (e) => {
      if (wrapper.current && !wrapper.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (!term.trim()) return;
    setOpen(false);
    navigate(`/categories?q=${encodeURIComponent(term.trim())}`);
  };

  const close = () => {
    setOpen(false);
    setTerm('');
  };

  return (
    <div className={`search${inMenu ? '' : ' header_search'}`} style={{ position: 'relative' }} ref={wrapper}>
      <form onSubmit={submit}>
        <input
          type="search"
          name="q"
          className={`search_input live_search_input${mm}`}
          required
          autoComplete="off"
          placeholder="Search products..."
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          onFocus={() => results && setOpen(true)}
          aria-label="Search products"
        />
        <button type="submit" className={`search_button${mm}`} aria-label="Search">
          <img className={mm.trim() || undefined} src="/frontend/images/magnifying-glass.svg" alt="" />
        </button>
      </form>
      {open && results && (
        <div
          className="live_search_results"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            width: inMenu ? '100%' : 300,
            background: '#fff',
            zIndex: 9999,
            boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
            borderRadius: 4,
            overflow: 'hidden',
            marginTop: 5,
            maxHeight: inMenu ? 250 : undefined,
            overflowY: inMenu ? 'auto' : undefined,
          }}
        >
          {results.length === 0 ? (
            <div style={{ padding: 15, textAlign: 'center', color: '#999', fontSize: 14 }}>No products found</div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {results.map((p) => (
                <li key={p.id} style={{ borderBottom: '1px solid #eee' }}>
                  <Link
                    to={`/product/${p.slug}`}
                    onClick={close}
                    className="bn-search-result"
                    style={{ display: 'flex', alignItems: 'center', padding: 10, textDecoration: 'none', color: '#333' }}
                  >
                    <img
                      src={uploadUrl(p.image) || '/frontend/images/product_1.jpg'}
                      alt={p.name}
                      style={{ width: 50, height: 50, objectFit: 'cover', marginRight: 15, borderRadius: 3 }}
                    />
                    <div style={{ flexGrow: 1 }}>
                      <h6 style={{ margin: 0, fontSize: 14, color: '#333', fontWeight: 600 }}>{p.name}</h6>
                      <span style={{ fontSize: 12, color: '#999' }}>{money(p.salePrice)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <style>{'.bn-search-result:hover{background:#f8f9fa}'}</style>
    </div>
  );
}
