import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NavToggles from './NavToggles';

function NavItem({ to, icon, label, active, badge }) {
  return (
    <li className={`nav-item${active ? ' active' : ''}`}>
      <Link to={to}>
        <i className={icon} />
        <p>{label}</p>
        {badge}
      </Link>
    </li>
  );
}

export default function Sidebar({ counts, minimized, onToggleMinimize, onHover }) {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const is = (prefix) => pathname.startsWith(`/admin/${prefix}`);
  const inCategories = is('categories') || is('subcategories');
  const [open, setOpen] = useState({ categories: inCategories, products: is('products') });

  // Expand the group of the current page
  useEffect(() => {
    setOpen((o) => ({ categories: o.categories || inCategories, products: o.products || is('products') }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const toggle = (key) => (e) => {
    e.preventDefault();
    setOpen((o) => ({ ...o, [key]: !o[key] }));
  };

  const onLogout = (e) => {
    e.preventDefault();
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div
      className="sidebar"
      data-background-color="dark"
      onMouseEnter={() => minimized && onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      <div className="sidebar-logo">
        <div className="logo-header" data-background-color="dark">
          <Link to="/admin/dashboard" className="logo">
            <div className="d-flex align-items-center" style={{ height: '100%' }}>
              <img
                src="/frontend/images/bn-logo.png"
                alt="BN Traders"
                style={{ height: 40, width: 'auto', objectFit: 'contain', marginRight: 12, marginBottom: 0 }}
              />
              <span className="text-white fw-bold" style={{ fontSize: 19, letterSpacing: 1, lineHeight: 1, marginTop: 2 }}>
                Admin
              </span>
            </div>
          </Link>
          <NavToggles minimized={minimized} onToggleMinimize={onToggleMinimize} />
        </div>
      </div>
      <div className="sidebar-wrapper scrollbar scrollbar-inner">
        <div className="sidebar-content">
          <ul className="nav nav-secondary">
            <NavItem to="/admin/dashboard" icon="fas fa-home" label="Dashboard" active={is('dashboard')} />

            <li className="nav-section">
              <span className="sidebar-mini-icon">
                <i className="fa fa-ellipsis-h" />
              </span>
              <h4 className="text-section">Management</h4>
            </li>

            <li className={`nav-item${inCategories ? ' active' : ''}${open.categories ? ' submenu' : ''}`}>
              <a href="#categories" onClick={toggle('categories')} aria-expanded={open.categories}>
                <i className="fas fa-layer-group" />
                <p>Categories</p>
                <span className="caret" />
              </a>
              <div className={`collapse${open.categories ? ' show' : ''}`} id="categories">
                <ul className="nav nav-collapse">
                  <li className={is('categories') ? 'active' : ''}>
                    <Link to="/admin/categories">
                      <span className="sub-item">Categories</span>
                    </Link>
                  </li>
                  <li className={is('subcategories') ? 'active' : ''}>
                    <Link to="/admin/subcategories">
                      <span className="sub-item">Subcategories</span>
                    </Link>
                  </li>
                </ul>
              </div>
            </li>

            <li className={`nav-item${is('products') ? ' active' : ''}${open.products ? ' submenu' : ''}`}>
              <a href="#products" onClick={toggle('products')} aria-expanded={open.products}>
                <i className="fas fa-box" />
                <p>Products</p>
                <span className="caret" />
              </a>
              <div className={`collapse${open.products ? ' show' : ''}`} id="products">
                <ul className="nav nav-collapse">
                  <li className={pathname === '/admin/products' ? 'active' : ''}>
                    <Link to="/admin/products">
                      <span className="sub-item">All Products</span>
                    </Link>
                  </li>
                  <li className={pathname === '/admin/products/create' ? 'active' : ''}>
                    <Link to="/admin/products/create">
                      <span className="sub-item">Add Product</span>
                    </Link>
                  </li>
                </ul>
              </div>
            </li>

            <NavItem to="/admin/galleries" icon="fas fa-images" label="Gallery" active={is('galleries')} />
            <NavItem to="/admin/feedbacks" icon="fas fa-comments" label="Feedbacks" active={is('feedbacks')} />
            <NavItem to="/admin/subscribers" icon="fas fa-users" label="Subscribers" active={is('subscribers')} />
            <NavItem
              to="/admin/contacts"
              icon="fas fa-envelope"
              label="Contact Messages"
              active={is('contacts')}
              badge={counts.unreadMessages > 0 && <span className="badge badge-success">{counts.unreadMessages}</span>}
            />
            <NavItem
              to="/admin/orders"
              icon="fas fa-shopping-cart"
              label="Orders"
              active={is('orders')}
              badge={counts.pendingOrders > 0 && <span className="badge badge-warning">{counts.pendingOrders}</span>}
            />
            <NavItem to="/admin/settings" icon="fas fa-cogs" label="Settings" active={is('settings')} />
            <NavItem to="/admin/content-settings" icon="fas fa-file-alt" label="Content Settings" active={is('content-settings')} />
            <li className="nav-item">
              <a href="/" target="_blank" rel="noreferrer">
                <i className="fas fa-store" />
                <p>View Store</p>
              </a>
            </li>
            <li className="nav-item">
              <a href="#logout" onClick={onLogout}>
                <i className="fas fa-sign-out-alt" />
                <p>Logout</p>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
