import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../lib/api';
import ShopLayout from '../../components/shop/ShopLayout';
import PageBanner from '../../components/shop/PageBanner';
import ProductCard from '../../components/shop/ProductCard';

const FILTER_CSS = `
.filter-pill { display: inline-block; padding: 9px 22px; font-size: 13px; font-weight: 400; letter-spacing: 0.5px;
  text-transform: uppercase; text-decoration: none; color: #888; background: transparent; border: 1px solid #e0e0e0;
  border-radius: 0; transition: all 0.25s ease; cursor: pointer; }
.filter-pill:hover { color: #111; border-color: #111; }
.filter-pill.active-main { color: #fff; background: #111; border-color: #111; }
.filter-pill.active-parent { color: #111; border-color: #111; font-weight: 500; }
.sub-pill { display: inline-block; padding: 6px 16px; font-size: 12px; font-weight: 400; letter-spacing: 0.3px;
  text-transform: uppercase; text-decoration: none; color: #999; background: transparent;
  border-bottom: 1px solid transparent; transition: all 0.2s ease; }
.sub-pill:hover { color: #333; border-bottom-color: #333; }
.sub-pill.active-sub { color: #111; border-bottom: 2px solid #111; font-weight: 500; }
.product_grid { display: flex; flex-wrap: wrap; }
.product_grid > .product { padding-left: 15px; padding-right: 15px; margin-bottom: 40px; }
.bn-pagination .page-link { color: #1a1a1a; border-radius: 0; }
.bn-pagination .page-item.active .page-link { background: #1a1a1a; border-color: #1a1a1a; color: #fff; }
`;

function Pagination({ page, lastPage, onPage }) {
  if (lastPage <= 1) return null;
  const pages = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(lastPage, page + 2); i += 1) pages.push(i);
  return (
    <nav aria-label="Products pages">
      <ul className="pagination justify-content-center bn-pagination">
        <li className={`page-item${page === 1 ? ' disabled' : ''}`}>
          <button type="button" className="page-link" onClick={() => onPage(page - 1)} disabled={page === 1}>
            &laquo;
          </button>
        </li>
        {pages.map((p) => (
          <li key={p} className={`page-item${p === page ? ' active' : ''}`}>
            <button type="button" className="page-link" onClick={() => onPage(p)}>
              {p}
            </button>
          </li>
        ))}
        <li className={`page-item${page === lastPage ? ' disabled' : ''}`}>
          <button type="button" className="page-link" onClick={() => onPage(page + 1)} disabled={page === lastPage}>
            &raquo;
          </button>
        </li>
      </ul>
    </nav>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);

  useEffect(() => {
    let active = true;
    api
      .get('/shop/products', { params: { category: category || undefined, q: q || undefined, page } })
      .then((res) => active && setData(res.data))
      .catch(() => active && setData({ products: [], categories: [], pagination: { page: 1, lastPage: 1 } }));
    return () => {
      active = false;
    };
  }, [category, q, page]);

  const current = data?.currentCategory;
  const currentSub = data?.currentSubcategory;
  const categories = data?.categories || [];
  const activeParent =
    current && current.subcategories?.length
      ? current
      : currentSub
        ? categories.find((c) => c.id === (currentSub.category?.id || currentSub.category))
        : null;

  let title = 'Shop';
  const crumbs = [{ label: 'Home', to: '/' }];
  if (current) {
    title = current.name;
    crumbs.push({ label: 'Shop', to: '/categories' }, { label: current.name });
  } else if (currentSub) {
    title = currentSub.name;
    crumbs.push({ label: 'Shop', to: '/categories' });
    if (currentSub.category) crumbs.push({ label: currentSub.category.name, to: `/categories?category=${currentSub.category.slug}` });
    crumbs.push({ label: currentSub.name });
  } else if (q) {
    title = 'Search';
    crumbs.push({ label: 'Shop', to: '/categories' }, { label: `"${q}"` });
  } else {
    crumbs.push({ label: 'Shop' });
  }

  const goToPage = (p) => {
    const next = new URLSearchParams(params);
    next.set('page', String(p));
    setParams(next);
  };

  return (
    <ShopLayout page="categories" title={`BN Traders - ${title}`}>
      <style>{FILTER_CSS}</style>
      <PageBanner title={title} crumbs={crumbs} />

      <div className="products">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="sidebar_left clearfix">
                <div style={{ marginBottom: 40 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
                    <Link to="/categories" className={`filter-pill${!current && !currentSub ? ' active-main' : ''}`}>
                      All
                    </Link>
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/categories?category=${cat.slug}`}
                        className={`filter-pill${current?.id === cat.id ? ' active-main' : ''}${
                          activeParent?.id === cat.id && currentSub ? ' active-parent' : ''
                        }`}
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>

                  {activeParent && activeParent.subcategories?.length > 0 && (
                    <div style={{ paddingTop: 15, borderTop: '1px solid #eee' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        <Link
                          to={`/categories?category=${activeParent.slug}`}
                          className={`sub-pill${current?.id === activeParent.id ? ' active-sub' : ''}`}
                        >
                          All {activeParent.name}
                        </Link>
                        {activeParent.subcategories.map((sub) => (
                          <Link
                            key={sub.id}
                            to={`/categories?category=${sub.slug}`}
                            className={`sub-pill${currentSub?.id === sub.id ? ' active-sub' : ''}`}
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {q && (
                    <div style={{ marginTop: 15, color: '#777' }}>
                      Showing results for <strong>&ldquo;{q}&rdquo;</strong>{' '}
                      <Link to="/categories" style={{ color: '#a58e7b', marginLeft: 8 }}>
                        Clear search
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row products_container">
            <div className="col">
              {!data ? (
                <div style={{ padding: 60, textAlign: 'center' }}>
                  <div className="page-loading-spinner" style={{ margin: '0 auto' }} />
                </div>
              ) : data.products.length > 0 ? (
                <>
                  <div className="product_grid">
                    {data.products.map((p) => (
                      <div className="product" key={p.id}>
                        <ProductCard product={p} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-5">
                    <Pagination page={data.pagination.page} lastPage={data.pagination.lastPage} onPage={goToPage} />
                  </div>
                </>
              ) : (
                <div style={{ width: '100%', textAlign: 'center', padding: '60px 20px', background: '#fdfbf7', borderRadius: 8, marginBottom: 30 }}>
                  <i className="fa fa-archive" style={{ fontSize: 50, color: '#ddd', marginBottom: 20 }} />
                  <h3 style={{ color: '#444', marginBottom: 10 }}>No Products Found</h3>
                  <p style={{ color: '#777', fontSize: 16 }}>
                    We currently don&apos;t have any products available in this section. Please check back later or explore other categories.
                  </p>
                  <Link
                    to="/categories"
                    className="btn"
                    style={{ background: '#a58e7b', color: 'white', padding: '10px 30px', borderRadius: 25, marginTop: 15, display: 'inline-block', fontWeight: 'bold' }}
                  >
                    Browse All Products
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="sidebar_right clearfix">
          <div className="sidebar_promo_1 sidebar_promo d-flex flex-column align-items-center justify-content-center">
            <div className="sidebar_promo_image" style={{ backgroundImage: 'url(/frontend/images/sidebar_promo_1.jpg)' }} />
            <div className="sidebar_promo_content text-center">
              <div className="sidebar_promo_title" style={{ fontSize: 24, lineHeight: 1.2 }}>
                Premium
              </div>
              <div className="sidebar_promo_subtitle">Collection</div>
              <div className="sidebar_promo_button">
                <Link to="/categories">Shop</Link>
              </div>
            </div>
          </div>
          <div className="sidebar_promo_2 sidebar_promo">
            <div className="sidebar_promo_image" style={{ backgroundImage: 'url(/frontend/images/sidebar_promo_2.jpg)' }} />
            <div className="sidebar_promo_content text-center">
              <div className="sidebar_promo_title" style={{ fontSize: 24, lineHeight: 1.2 }}>
                Exclusive
              </div>
              <div className="sidebar_promo_subtitle">Styles</div>
              <div className="sidebar_promo_button">
                <Link to="/categories">Shop</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ShopLayout>
  );
}
