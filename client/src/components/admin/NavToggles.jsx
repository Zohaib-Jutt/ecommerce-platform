/** The Kaiadmin toggle buttons shown in the logo bar (desktop minimise + mobile menu + topbar). */
export default function NavToggles({ minimized, onToggleMinimize }) {
  const toggleHtml = (cls) => document.documentElement.classList.toggle(cls);
  return (
    <>
      <div className="nav-toggle">
        <button type="button" className={`btn btn-toggle toggle-sidebar${minimized ? ' toggled' : ''}`} onClick={onToggleMinimize} aria-label="Minimise sidebar">
          <i className={minimized ? 'gg-more-vertical-alt' : 'gg-menu-right'} />
        </button>
        <button type="button" className="btn btn-toggle sidenav-toggler" onClick={() => toggleHtml('nav_open')} aria-label="Open menu">
          <i className="gg-menu-left" />
        </button>
      </div>
      <button type="button" className="topbar-toggler more" onClick={() => toggleHtml('topbar_open')} aria-label="Show top bar">
        <i className="gg-more-vertical-alt" />
      </button>
    </>
  );
}
