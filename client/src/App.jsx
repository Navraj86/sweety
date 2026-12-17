import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router';
import { GradientDefinitions } from './components/Liquid.jsx';
import { useAuth } from './hooks/useAuth.jsx';
import { homeOf } from './lib/roles.js';
import { AuthPage } from './pages/AuthPage.jsx';
import { LandingPage } from './pages/LandingPage.jsx';

const LoggedInApp = lazy(() => import('./LoggedInApp.jsx'));

function LoggedInOnly() {
  const { user } = useAuth();
  if (user === undefined) return null; // still checking the session
  return user ? <LoggedInApp /> : <Navigate to="/login" replace />;
}

function LoggedOutOnly() {
  const { user } = useAuth();
  if (user === undefined) return null;
  return user ? <Navigate to={homeOf(user)} replace /> : <Outlet />;
}

export function App() {
  return (
    <>
      <GradientDefinitions />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<LoggedOutOnly />}>
            <Route path="/login" element={<AuthPage key="login" mode="login" />} />
            <Route path="/register" element={<AuthPage key="register" mode="register" />} />
          </Route>
          {/* One route for every page, so the header stays in place between them. */}
          <Route path="/*" element={<LoggedInOnly />} />
        </Routes>
      </Suspense>
    </>
  );
}
