import { useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.jsx';
import { useSlidingPill } from '../hooks/useSlidingPill.js';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';
import { Glass } from './Glass.jsx';
import { Pools } from './Liquid.jsx';
import { Logo } from './Logo.jsx';

export function AppShell() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const nav = useSlidingPill('.active', pathname);
  const page = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(page.current, { y: 14, autoAlpha: 0, duration: 0.45, clearProps: 'all' });
    },
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return (
    <>
      <Pools />
      <header className="topbar">
        <div className="topbar-inner glass glass-green">
          <Glass />
          <Link to="/" aria-label="Sweety home">
            <Logo />
          </Link>
          <nav className="topbar-nav" aria-label="Main" ref={nav}>
            <span className="pill" aria-hidden="true" />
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
      <main className="page" ref={page}>
        <Outlet />
      </main>
    </>
  );
}
