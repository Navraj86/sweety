import { Navigate, Route, Routes } from 'react-router';
import { AppShell } from './components/AppShell.jsx';
import { HistoryPage } from './pages/HistoryPage.jsx';
import { LogPage } from './pages/LogPage.jsx';
import { ReportsPage } from './pages/ReportsPage.jsx';

/** Everything behind the login. It is one download, so moving between pages is instant. */
export default function LoggedInApp() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/log" element={<LogPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/history" element={<HistoryPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
