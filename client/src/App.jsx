import { Navigate, Outlet, Route, Routes } from 'react-router';
import { AppShell } from './components/AppShell.jsx';
import { GradientDefinitions } from './components/Liquid.jsx';
import { useAuth } from './hooks/useAuth.jsx';
import { AuthPage } from './pages/AuthPage.jsx';
import { HistoryPage } from './pages/HistoryPage.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { LogPage } from './pages/LogPage.jsx';
import { ReportsPage } from './pages/ReportsPage.jsx';

function LoggedInOnly() {
  const { user } = useAuth();
  if (user === undefined) return null; // still checking the session
  return user ? <AppShell /> : <Navigate to="/login" replace />;
}

function LoggedOutOnly() {
  const { user } = useAuth();
  if (user === undefined) return null;
  return user ? <Navigate to="/log" replace /> : <Outlet />;
}

export function App() {
  return (
    <>
      <GradientDefinitions />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<LoggedOutOnly />}>
          <Route path="/login" element={<AuthPage key="login" mode="login" />} />
          <Route path="/register" element={<AuthPage key="register" mode="register" />} />
        </Route>
        <Route element={<LoggedInOnly />}>
          <Route path="/log" element={<LogPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
