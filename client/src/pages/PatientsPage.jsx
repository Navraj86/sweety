import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState, Loading, LoadError } from '../components/StatusMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../hooks/useAuth.jsx';
import { formatDate, today } from '../lib/dates.js';
import { patientsQuery } from '../lib/queries.js';

function lastReadingText(date) {
  if (!date) return 'No readings yet';
  return `Last reading ${date === today() ? 'today' : formatDate(date)}`;
}

/** A doctor's patients. */
export function PatientsPage() {
  const { user } = useAuth();
  const { data, error, reload } = useApi(patientsQuery);

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading>Loading your patients…</Loading>;
  if (data.patients.length === 0) {
    return (
      <EmptyState title="No patients yet">
        Ask a patient to open Sharing in their Sweety account and add {user.email}. You will then
        see their reports here.
      </EmptyState>
    );
  }

  return (
    <>
      <div className="page-header">
        <h1>Patients</h1>
      </div>
      <ul className="people panel" aria-label="Patients">
        {data.patients.map(({ id, name, email, lastReading }) => (
          <li key={id}>
            <Link className="person" to={`/patients/${id}`}>
              <span className="person-name">
                <strong>{name}</strong>
                <small>{email}</small>
              </span>
              <span className="person-note">{lastReadingText(lastReading)}</span>
              <ChevronRight size={20} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
