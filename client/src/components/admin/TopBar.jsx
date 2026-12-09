import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NavToggles from './NavToggles';

export default function TopBar({ minimized, onToggleMinimize }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Admin')}&background=random&color=fff`;

  useEffect(() => {
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const onLogout = (e) => {
    e.preventDefault();
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="main-header">
      <div className="main-header-logo">
        <div className="logo-header" data-background-color="dark">
          <a href="/admin/dashboard" className="logo">
            <img src="/frontend/images/bn-logo.png" alt="BN Traders" className="navbar-brand" height="40" />
          </a>
          <NavToggles minimized={minimized} onToggleMinimize={onToggleMinimize} />
        </div>
      </div>
      <nav className="navbar navbar-header navbar-header-transparent navbar-expand-lg border-bottom">
        <div className="container-fluid">
          <ul className="navbar-nav topbar-nav ms-md-auto align-items-center">
            <li className={`nav-item topbar-user dropdown hidden-caret${open ? ' show' : ''}`} ref={ref}>
              <a
                className="dropdown-toggle profile-pic"
                href="#profile"
                aria-expanded={open}
                onClick={(e) => {
                  e.preventDefault();
                  setOpen((o) => !o);
                }}
              >
                <div className="avatar-sm">
                  <img src={avatar} alt="" className="avatar-img rounded-circle" />
                </div>
                <span className="profile-username">
                  <span className="op-7">Hi,</span> <span className="fw-bold">{user?.name}</span>
                </span>
              </a>
              <ul className={`dropdown-menu dropdown-user animated fadeIn${open ? ' show' : ''}`} style={open ? { right: 0, left: 'auto' } : undefined}>
                <div className="dropdown-user-scroll scrollbar-outer">
                  <li>
                    <div className="user-box">
                      <div className="avatar-lg">
                        <img src={avatar} alt="" className="avatar-img rounded" />
                      </div>
                      <div className="u-text">
                        <h4>{user?.name}</h4>
                        <p className="text-muted">{user?.email}</p>
                      </div>
                    </div>
                  </li>
                  <li>
                    <div className="dropdown-divider" />
                    <a className="dropdown-item" href="/admin/settings" onClick={(e) => { e.preventDefault(); setOpen(false); navigate('/admin/settings'); }}>
                      Settings
                    </a>
                    <a className="dropdown-item" href="#logout" onClick={onLogout}>
                      Logout
                    </a>
                  </li>
                </div>
              </ul>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  );
}
