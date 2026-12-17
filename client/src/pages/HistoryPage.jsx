import { Pencil } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { DeleteButton } from '../components/DeleteButton.jsx';
import { ErrorText } from '../components/Field.jsx';
import { EmptyState, Loading, LoadError } from '../components/StatusMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { api } from '../lib/api.js';
import { formatDate } from '../lib/dates.js';
import { slotLabel } from '../lib/slots.js';

export function HistoryPage() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1);

  const load = useCallback(() => api.listReadings(page), [page]);
  const { data, error, loading, reload } = useApi(load);
  const [deleteError, setDeleteError] = useState('');

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading>Loading your readings…</Loading>;

  const { readings, total, totalPages } = data;
  if (total === 0) {
    return (
      <EmptyState
        title="No readings yet"
        action={
          <Link className="button button-primary" to="/log">
            Add your first reading
          </Link>
        }
      >
        Every reading you add is kept here, newest first.
      </EmptyState>
    );
  }

  async function remove(id) {
    setDeleteError('');
    try {
      await api.deleteReading(id);
      // Step back when the last reading on the last page is gone.
      if (readings.length === 1 && page > 1) setParams({ page: page - 1 });
      else reload();
    } catch (problem) {
      setDeleteError(problem.message);
    }
  }

  return (
    <>
      <div className="history-header">
        <h1>History</h1>
        <p>
          {total} {total === 1 ? 'reading' : 'readings'}, newest first
        </p>
      </div>
      {deleteError && <ErrorText>{deleteError}</ErrorText>}

      <div className="panel table-panel">
        <table className="table history" aria-busy={loading}>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Time slot</th>
              <th scope="col" className="numeric">
                mg/dl
              </th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {readings.map(({ id, date, slot, value }) => {
              const label = `${slotLabel(slot)}, ${formatDate(date)}`;
              return (
                <tr key={id}>
                  <td>{formatDate(date)}</td>
                  <td>{slotLabel(slot)}</td>
                  <td className="numeric">{value}</td>
                  <td className="row-actions">
                    <Link
                      className="button button-quiet"
                      to={`/log?date=${date}&edit=${slot}`}
                      aria-label={`Edit ${label}`}
                    >
                      <Pencil size={18} aria-hidden="true" /> Edit
                    </Link>
                    <DeleteButton label={label} onDelete={() => remove(id)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <nav className="pagination" aria-label="Pages">
          <button
            type="button"
            className="button button-outline"
            disabled={page <= 1}
            onClick={() => setParams({ page: page - 1 })}
          >
            Newer
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="button button-outline"
            disabled={page >= totalPages}
            onClick={() => setParams({ page: page + 1 })}
          >
            Older
          </button>
        </nav>
      )}
    </>
  );
}
