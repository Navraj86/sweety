import { ChartLine, Droplet, History } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { prefetch } from '../hooks/useApi.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { useSlidingPill } from '../hooks/useSlidingPill.js';
import { today } from '../lib/dates.js';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';
import { dayQuery, historyQuery, reportQuery } from '../lib/queries.js';
import { Glass } from './Glass.jsx';
import { Pools } from './Liquid.jsx';
import { Logo } from './Logo.jsx';

const LINKS = [
  { to: '/log', label: 'Log', Icon: Droplet },
  { to: '/reports', label: 'Reports', Icon: ChartLine },
  { to: '/history', label: 'History', Icon: History },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const nav = useSlidingPill('.active', pathname);
  const page = useRef(null);

  // So that the other pages open with their figures in place.
  useEffect(() => {
    prefetch(dayQuery(today()));
    prefetch(reportQuery('daily', today()));
    prefetch(historyQuery(1));
  }, []);

  // A page only fades in. Anything that moves would read as a jolt on every click.
  useGSAP(
    () => {
      window.scrollTo(0, 0);
      if (prefersReducedMotion()) return;
      gsap.from(page.current, { opacity: 0, duration: 0.35, ease: 'sine.out', clearProps: 'all' });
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
            {LINKS.map(({ to, label, Icon }) => (
              <NavLink key={to} to={to}>
                <Icon size={22} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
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
