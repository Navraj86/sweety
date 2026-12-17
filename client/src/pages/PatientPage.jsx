import { ChevronLeft } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { ReportView } from '../components/ReportView.jsx';
import { EmptyState, Loading, LoadError } from '../components/StatusMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { patientReportQuery, patientsQuery } from '../lib/queries.js';

/** One patient's reports, as their doctor sees them. */
export function PatientPage() {
  const id = Number(useParams().id);
  const { data, error, reload } = useApi(patientsQuery);
  const queryFor = useMemo(() => patientReportQuery(id), [id]);

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading>Loading the reports…</Loading>;

  const patient = data.patients.find((person) => person.id === id);
  if (!patient) {
    return (
      <EmptyState
        title="These reports are not shared with you"
        action={
          <Link className="button button-primary" to="/patients">
            See your patients
          </Link>
        }
      >
        The patient may have stopped sharing.
      </EmptyState>
    );
  }

  return (
    <>
      <Link className="back-link" to="/patients">
        <ChevronLeft size={20} aria-hidden="true" />
        All patients
      </Link>
      <ReportView title={patient.name} queryFor={queryFor} defaultType="month-to-date" isReadOnly />
    </>
  );
}
