import { Check } from 'lucide-react';
import { useState } from 'react';
import { ErrorText, Field } from '../components/Field.jsx';
import { Loading, LoadError } from '../components/StatusMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { api } from '../lib/api.js';
import { doctorsQuery } from '../lib/queries.js';

/** Where a patient decides which doctors see their reports. */
export function SharingPage() {
  const { data, error, reload } = useApi(doctorsQuery);
  const [email, setEmail] = useState('');
  const [problem, setProblem] = useState(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function change(action) {
    setProblem(null);
    setNotice('');
    setBusy(true);
    try {
      setNotice(await action());
      reload();
    } catch (failure) {
      setProblem(failure);
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    change(async () => {
      const { doctor } = await api.addDoctor(email);
      setEmail('');
      return `${doctor.name} can now see your reports`;
    });
  }

  const stopSharing = ({ id, name }) =>
    change(async () => {
      await api.removeDoctor(id);
      return `${name} can no longer see your reports`;
    });

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading>Loading your doctors…</Loading>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Share with your doctor</h1>
          <p className="page-note">
            A doctor you add can see your reports, but cannot change anything. You can stop at any
            time.
          </p>
        </div>
      </div>

      <div className="sharing">
        <form className="panel share-form" onSubmit={handleSubmit} noValidate>
          <Field
            label="Doctor's email"
            type="email"
            autoComplete="off"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setProblem(null);
            }}
            error={problem?.fields.email}
          />
          <button type="submit" className="button button-primary" disabled={busy}>
            Share my reports
          </button>
          {problem && !problem.fields.email && <ErrorText>{problem.message}</ErrorText>}
        </form>

        <section className="panel doctors">
          <h2>Doctors who can see your reports</h2>
          {data.doctors.length === 0 ? (
            <p className="page-note">Nobody yet. Only you can see your readings.</p>
          ) : (
            <ul className="people">
              {data.doctors.map((doctor) => (
                <li key={doctor.id} className="person">
                  <span className="person-name">
                    <strong>{doctor.name}</strong>
                    <small>{doctor.email}</small>
                  </span>
                  <button
                    type="button"
                    className="button button-outline"
                    aria-label={`Stop sharing with ${doctor.name}`}
                    disabled={busy}
                    onClick={() => stopSharing(doctor)}
                  >
                    Stop sharing
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="notice" role="status">
            {notice && <Check size={20} aria-hidden="true" />}
            {notice}
          </p>
        </section>
      </div>
    </>
  );
}
