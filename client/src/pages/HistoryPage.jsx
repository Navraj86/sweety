import { useState } from 'react';
import { Link } from 'react-router';
import { DayTable, DayTableKey } from '../components/DayTable.jsx';
import { EmptyState, Loading, LoadError } from '../components/StatusMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { formatMonth } from '../lib/dates.js';
import { historyQuery } from '../lib/queries.js';
import { toRecordedRows } from '../lib/summary.js';

export function HistoryPage() {
  const [pages, setPages] = useState(1);
  const { data, error, loading, reload } = useApi(historyQuery(pages));

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading>Loading your readings…</Loading>;

  const { readings, total, hasMore } = data;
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

  const rows = toRecordedRows(readings);
  // The rest of the last day may be on the next page, so it waits until that is loaded.
  if (hasMore) rows.pop();
  const months = [...new Set(rows.map(({ date }) => date.slice(0, 7)))];

  return (
    <>
      <div className="page-header">
        <div>
          <h1>History</h1>
          <p className="page-note">
            {total} {total === 1 ? 'reading' : 'readings'}. Pick one to change or delete it.
          </p>
        </div>
        <DayTableKey />
      </div>

      <div aria-busy={loading}>
        {months.map((month) => (
          <section key={month} className="month">
            <h2>{formatMonth(`${month}-01`)}</h2>
            <div className="panel table-panel">
              <DayTable
                rows={rows.filter(({ date }) => date.startsWith(month))}
                label={formatMonth(`${month}-01`)}
              />
            </div>
          </section>
        ))}
      </div>

      {hasMore && (
        <button
          type="button"
          className="button button-outline show-more"
          disabled={loading}
          onClick={() => setPages(pages + 1)}
        >
          {loading ? 'Loading…' : 'Show earlier readings'}
        </button>
      )}
    </>
  );
}
