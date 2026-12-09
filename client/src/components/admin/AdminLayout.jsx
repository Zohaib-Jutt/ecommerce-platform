import { useCallback, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStylesheets, useTitle } from '../../lib/assets';
import api from '../../lib/api';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export const ADMIN_CSS = [
  'https://fonts.googleapis.com/css2?family=Public+Sans:wght@300;400;500;600;700&display=swap',
  '/backend/assets/css/fonts.min.css',
  '/backend/assets/css/bootstrap.min.css',
  '/backend/assets/css/plugins.min.css',
  '/backend/assets/css/kaiadmin.min.css',
];

const EXTRA_CSS = `
.sidebar .sidebar-wrapper { overflow-y: auto; }
.table td, .table th { vertical-align: middle; }
.dt-toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 15px; }
.dt-toolbar label { display: flex; align-items: center; gap: 8px; margin: 0; font-weight: 400; }
.dt-footer { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; margin-top: 15px; }
th.sortable { cursor: pointer; user-select: none; white-space: nowrap; }
th.sortable::after { content: ' \\2195'; opacity: 0.3; }
th.sortable.asc::after { content: ' \\2191'; opacity: 0.8; }
th.sortable.desc::after { content: ' \\2193'; opacity: 0.8; }
.img-preview { max-width: 100%; height: auto; max-height: 100px; border-radius: 4px; }
.ql-container { min-height: 220px; font-size: 15px; }
`;

/** Kaiadmin shell: sidebar + top bar + page. Redirects to login when not signed in. */
export default function AdminLayout() {
  const { user, checking } = useAuth();
  const ready = useStylesheets(ADMIN_CSS);
  const location = useLocation();
  const [minimized, setMinimized] = useState(false);
  const [hoverOpen, setHoverOpen] = useState(false);
  const [counts, setCounts] = useState({ unreadMessages: 0, pendingOrders: 0 });
  useTitle('Admin Dashboard - BN Traders');

  const refreshCounts = useCallback(() => {
    api
      .get('/admin/counts')
      .then((res) => setCounts(res.data))
      .catch(() => {});
  }, []);

  // Refresh the sidebar badges on every page change
  useEffect(() => {
    if (user) refreshCounts();
  }, [user, location.pathname, refreshCounts]);

  // Close the mobile sidebar after navigating
  useEffect(() => {
    document.documentElement.classList.remove('nav_open', 'topbar_open');
  }, [location.pathname]);

  // Remove the template's <html> classes when leaving the admin area
  useEffect(
    () => () => document.documentElement.classList.remove('nav_open', 'topbar_open'),
    [],
  );

  if (!checking && !user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  if (checking || !ready) {
    return (
      <div className="page-loading">
        <div className="page-loading-spinner" />
      </div>
    );
  }

  const wrapperClass = ['wrapper', minimized && 'sidebar_minimize', minimized && hoverOpen && 'sidebar_minimize_hover']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClass}>
      <style>{EXTRA_CSS}</style>
      <Sidebar
        counts={counts}
        minimized={minimized}
        onToggleMinimize={() => setMinimized((m) => !m)}
        onHover={(h) => setHoverOpen(h)}
      />
      <div className="main-panel">
        <TopBar minimized={minimized} onToggleMinimize={() => setMinimized((m) => !m)} />
        <div className="container">
          <div className="page-inner">
            <Outlet context={{ refreshCounts }} />
          </div>
        </div>
      </div>
    </div>
  );
}
