import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth.jsx';
import { Logo } from './Logo.jsx';

export function AppShell() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" aria-label="Sweety home">
            <Logo />
          </Link>
          <nav className="topbar-nav" aria-label="Main">
            <NavLink to="/log">Log</NavLink>
            <NavLink to="/reports">Reports</NavLink>
            <NavLink to="/history">History</NavLink>
          </nav>
          <div className="topbar-user">
            <span className="topbar-name">{user.name}</span>
            <button type="button" className="button button-on-green" onClick={logout}>
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
