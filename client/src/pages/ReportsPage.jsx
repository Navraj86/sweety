import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router';
import { MonthChart } from '../components/LazyMonthChart.jsx';
import { EmptyState, Loading, LoadError } from '../components/StatusMessage.jsx';
import { Summary } from '../components/Summary.jsx';
import { useSlidingPill } from '../hooks/useSlidingPill.js';
import { useApi } from '../hooks/useApi.js';
import { api } from '../lib/api.js';
import { formatDate, formatRange, formatShort, today } from '../lib/dates.js';
import { SLOTS, slotLabel } from '../lib/slots.js';
import { toDailyRows } from '../lib/summary.js';

const TYPES = [
  { id: 'daily', label: 'Daily' },
  { id: 'month-to-date', label: 'Month to date' },
  { id: 'monthly', label: 'Previous month' },
];

export function ReportsPage() {
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || 'daily';
  const date = params.get('date') || today();

  const picker = useSlidingPill('[aria-pressed="true"]', type);
  const load = useCallback(() => api.report(type, date), [type, date]);
  const { data, error, loading, reload } = useApi(load);

  return (
    <>
      <div className="report-header">
        <h1>Reports</h1>
        <div className="report-controls">
          <div className="segmented" role="group" aria-label="Report" ref={picker}>
            <span className="pill" aria-hidden="true" />
            {TYPES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={type === id}
                onClick={() => setParams({ type: id, date })}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="report-date">
            Selected date
            <input
              type="date"
              value={date}
              max={today()}
              onChange={(event) =>
                event.target.value && setParams({ type, date: event.target.value })
              }
            />
          </label>
        </div>
      </div>

      {error && <LoadError error={error} onRetry={reload} />}
      {!error && !data && <Loading>Building your report…</Loading>}
      {data && (
        <div className="report" aria-busy={loading}>
          <Report report={data.report} />
        </div>
      )}
    </>
  );
}

function Report({ report }) {
  const { type, from, to, summary, readings } = report;
  const isDaily = type === 'daily';

  if (summary.count === 0) {
    return (
      <EmptyState
        title={`No readings for ${formatRange(from, to)}`}
        action={
          <Link className="button button-primary" to={`/log?date=${to}`}>
            Add a reading
          </Link>
        }
      >
        Once you add one, your highest, lowest and average will show up here.
      </EmptyState>
    );
  }

  return (
    <>
      <h2 className="report-range">{formatRange(from, to)}</h2>
      <Summary summary={summary} readings={readings} showDates={!isDaily} />
      {isDaily ? (
        <ReadingList readings={readings} />
      ) : (
        <>
          <MonthChart report={report} />
          <DailyTable report={report} />
        </>
      )}
    </>
  );
}

function ReadingList({ readings }) {
  return (
    <table className="table table-narrow panel">
      <caption>Readings on {formatDate(readings[0].date)}</caption>
      <thead>
        <tr>
          <th scope="col">Time slot</th>
          <th scope="col" className="numeric">
            mg/dl
          </th>
        </tr>
      </thead>
      <tbody>
        {readings.map((reading) => (
          <tr key={reading.id}>
            <td>{slotLabel(reading.slot)}</td>
            <td className="numeric">{reading.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The chart's figures as text, for anyone who would rather read than hover. */
function DailyTable({ report }) {
  const rows = toDailyRows(report).filter((row) => row.average !== null);
  return (
    <details className="daily-table">
      <summary>Show the figures as a table</summary>
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Date</th>
              {SLOTS.map(({ id, label }) => (
                <th key={id} scope="col" className="numeric">
                  {label}
                </th>
              ))}
              <th scope="col" className="numeric">
                Average
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.date}>
                <td>{formatShort(row.date)}</td>
                {SLOTS.map(({ id }) => (
                  <td key={id} className="numeric">
                    {row[id] ?? '–'}
                  </td>
                ))}
                <td className="numeric">{row.average.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
