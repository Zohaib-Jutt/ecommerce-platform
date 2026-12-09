import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useShopData } from '../../context/ShopDataContext';
import LiveSearch from './LiveSearch';

export default function MobileMenu({ open, onClose }) {
  const { categories } = useShopData();
  const [expanded, setExpanded] = useState({});

  const toggle = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div
      className={`menu d-flex flex-column align-items-start justify-content-start text-left menu_mm trans_400${open ? ' active' : ''}`}
    >
      <div className="menu_close_container" onClick={onClose} role="button" aria-label="Close menu">
        <div className="menu_close">
          <div />
          <div />
        </div>
      </div>
      <div className="logo menu_mm">
        <Link to="/">
          <img src="/frontend/images/bn-logo.png" alt="BN Traders" style={{ height: 50 }} />
        </Link>
      </div>
      <LiveSearch inMenu />
      <nav className="menu_nav">
        <ul className="menu_mm">
          <li className="menu_mm">
            <Link to="/">Home</Link>
          </li>
          <li className="menu_mm">
            <Link to="/categories">Shop</Link>
          </li>
          <li className="menu_mm" style={{ paddingTop: 10, fontWeight: 'bold' }}>
            Categories:
          </li>
          {categories.map((category) => (
            <li key={category.id} className="menu_mm" style={{ paddingLeft: 15, marginBottom: 5 }}>
              {category.subcategories?.length > 0 ? (
                <>
                  <div className="menu_mm" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Link
                      to={`/categories?category=${category.slug}`}
                      className="menu_mm"
                      style={{ display: 'block', flexGrow: 1 }}
                    >
                      {category.name}
                    </Link>
                    <i
                      className={`fa ${expanded[category.id] ? 'fa-caret-down' : 'fa-caret-right'} caret-icon menu_mm`}
                      aria-hidden="true"
                      onClick={() => toggle(category.id)}
                      style={{ padding: 10, marginRight: -10, cursor: 'pointer', color: '#a58e7b', width: 30, textAlign: 'center' }}
                    />
                  </div>
                  {expanded[category.id] && (
                    <ul
                      className="menu_mm"
                      style={{
                        padding: '10px 15px',
                        background: 'rgba(0,0,0,0.02)',
                        borderRadius: 5,
                        listStyle: 'none',
                        marginTop: 8,
                      }}
                    >
                      {category.subcategories.map((sub) => (
                        <li key={sub.id} className="menu_mm" style={{ marginBottom: 8 }}>
                          <Link to={`/categories?category=${sub.slug}`} className="menu_mm" style={{ fontSize: 14, color: '#555' }}>
                            <i
                              className="fa fa-angle-right menu_mm"
                              aria-hidden="true"
                              style={{ marginRight: 5, fontSize: 12, color: '#a58e7b' }}
                            />{' '}
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <Link to={`/categories?category=${category.slug}`} className="menu_mm" style={{ display: 'block' }}>
                  <i
                    className="fa fa-angle-right menu_mm"
                    aria-hidden="true"
                    style={{ marginRight: 5, color: '#a58e7b', width: 10, textAlign: 'center' }}
                  />
                  {category.name}
                </Link>
              )}
            </li>
          ))}
          <li className="menu_mm" style={{ paddingTop: 10 }}>
            <Link to="/contact">Contact</Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
