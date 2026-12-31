import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';

const links = [
  { to: '/', label: 'Overview', icon: 'grid', end: true },
  { to: '/products', label: 'Products & stock', icon: 'box' },
  { to: '/sales', label: 'Sales', icon: 'chart' },
  { to: '/activity', label: 'Activity', icon: 'clock' },
];

function Icon({ name }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="M3 8v9l9 5 9-5V8M12 13v9" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m7 14 4-4 4 3 6-7" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function Layout({ session, onSignOut, error }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const search = new URLSearchParams(location.search).get('q') || '';

  return (
    <div className="app-shell">
      {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar${menuOpen ? ' sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">S</span>
          <span>stockroom<small>INVENTORY</small></span>
          <button className="icon-button mobile-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}><Icon name="close" /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {links.map(({ to, label, icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)}>
              <Icon name={icon} /><span>{label}</span>{label === 'Products & stock' && <span className="nav-count">›</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-card">
            <span className="plan-icon">✦</span>
            <strong>Inventory, in focus.</strong>
            <p>Keep stock moving and your team in sync.</p>
            <NavLink to="/products" onClick={() => setMenuOpen(false)}>Manage inventory <span>→</span></NavLink>
          </div>
          <div className="sidebar-user">
            <div className="avatar">{session.user.email.slice(0, 1).toUpperCase()}</div>
            <div className="user-copy"><strong>{session.user.email}</strong><span>{session.user.role}</span></div>
            <button className="signout-button" onClick={onSignOut} title="Log out" aria-label="Log out">↗</button>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Icon name="menu" /></button>
          <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>Stockroom</strong></div>
          <div className="topbar-actions">
            <label className="top-search">
              <Icon name="search" />
              <input aria-label="Search products" placeholder="Search products..." value={search} onChange={(event) => navigate(event.target.value ? `/products?q=${encodeURIComponent(event.target.value)}` : '/products')} />
              <kbd>⌘ K</kbd>
            </label>
            <span className="topbar-divider" />
            <button className="icon-button notification-button" aria-label="Notifications"><Icon name="bell" /><i /></button>
            <div className="topbar-avatar">{session.user.email.slice(0, 1).toUpperCase()}</div>
          </div>
        </header>
        {error && <div className="global-error" role="alert">{error}</div>}
        <main className="page-content"><Outlet /></main>
        <footer className="app-footer"><span>Stockroom <b>·</b> Inventory operations</span><span>Stay stocked. Stay ready.</span></footer>
      </div>
    </div>
  );
}
