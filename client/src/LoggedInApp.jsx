import { Navigate, Route, Routes } from 'react-router';
import { AppShell } from './components/AppShell.jsx';
import { useAuth } from './hooks/useAuth.jsx';
import { isDoctor } from './lib/roles.js';
import { HistoryPage } from './pages/HistoryPage.jsx';
import { LogPage } from './pages/LogPage.jsx';
import { PatientPage } from './pages/PatientPage.jsx';
import { PatientsPage } from './pages/PatientsPage.jsx';
import { ReportsPage } from './pages/ReportsPage.jsx';
import { SharingPage } from './pages/SharingPage.jsx';

/** Everything behind the login. It is one download, so moving between pages is instant. */
export default function LoggedInApp() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route element={<AppShell />}>
        {isDoctor(user) ? (
          <>
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/patients/:id" element={<PatientPage />} />
          </>
        ) : (
          <>
            <Route path="/log" element={<LogPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/sharing" element={<SharingPage />} />
          </>
        )}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
