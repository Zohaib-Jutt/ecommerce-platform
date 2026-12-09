import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useShopData } from '../../context/ShopDataContext';
import LiveSearch from './LiveSearch';

const HEADER_CSS = `
.navbar-logo { height: 150px; }
@media (max-width: 767px) { .navbar-logo { height: 80px; } }
.nav-dropdown { position: relative; }
.nav-dropdown .dropdown-menu-custom {
  display: none; position: absolute; top: 100%; left: 0; background: #fff; min-width: 180px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1); z-index: 1000; padding: 10px 0; margin: 0; list-style: none;
}
.nav-dropdown:hover .dropdown-menu-custom { display: block; }
.nav-dropdown .dropdown-menu-custom li { display: block; margin: 0; position: relative; }
.sub-dropdown-menu-custom {
  display: none; position: absolute; top: 0; left: 100%; background: #fff; min-width: 180px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1); z-index: 1000; padding: 10px 0; margin: 0; list-style: none;
}
.nav-dropdown .dropdown-menu-custom li:hover > .sub-dropdown-menu-custom { display: block; }
.nav-dropdown .dropdown-menu-custom li a {
  padding: 10px 20px; display: block; color: #333; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em;
}
.nav-dropdown .dropdown-menu-custom li a:hover { background: #f8f9fa; color: #937c6f; }
.cart_num { transition: transform 0.3s ease; }
`;

export default function Header({ onBurger }) {
  const { count } = useCart();
  const { categories } = useShopData();
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 100);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Little bounce on the cart counter when it changes
  useEffect(() => {
    if (!count) return undefined;
    setBump(true);
    const t = setTimeout(() => setBump(false), 150);
    return () => clearTimeout(t);
  }, [count]);

  return (
    <header className={`header${scrolled ? ' scrolled' : ''}`}>
      <style>{HEADER_CSS}</style>
      <div className="header_inner d-flex flex-row align-items-center justify-content-start">
        <div className="logo">
          <Link to="/">
            <img src="/frontend/images/bn-logo.png" alt="BN Traders" className="navbar-logo" />
          </Link>
        </div>
        <nav className="main_nav">
          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/categories">Shop</Link>
            </li>
            <li className="nav-dropdown">
              <a href="#" style={{ cursor: 'default' }} onClick={(e) => e.preventDefault()}>
                Categories <i className="fa fa-angle-down" />
              </a>
              <ul className="dropdown-menu-custom">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link to={`/categories?category=${category.slug}`}>
                      {category.name}
                      {category.subcategories?.length > 0 && <i className="fa fa-angle-right" style={{ float: 'right' }} />}
                    </Link>
                    {category.subcategories?.length > 0 && (
                      <ul className="sub-dropdown-menu-custom">
                        {category.subcategories.map((sub) => (
                          <li key={sub.id}>
                            <Link to={`/categories?category=${sub.slug}`}>{sub.name}</Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
          </ul>
        </nav>
        <div className="header_content ml-auto">
          <LiveSearch />
          <div className="shopping">
            <Link to="/cart" aria-label="Shopping cart">
              <div className="cart">
                <img src="/frontend/images/shopping-bag.svg" alt="" />
                <div className="cart_num_container">
                  <div className="cart_num_inner">
                    <div
                      className="cart_num"
                      id="cart-count"
                      style={bump ? { transform: 'translate(-50%, -50%) scale(1.5)' } : undefined}
                    >
                      {count}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
        <div
          className="burger_container d-flex flex-column align-items-center justify-content-around menu_mm"
          onClick={onBurger}
          role="button"
          tabIndex={0}
          aria-label="Open menu"
          onKeyDown={(e) => e.key === 'Enter' && onBurger()}
        >
          <div />
          <div />
          <div />
        </div>
      </div>
    </header>
  );
}
