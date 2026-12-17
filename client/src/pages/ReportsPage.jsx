import { Link, useSearchParams } from 'react-router';
import { DatePicker } from '../components/DatePicker.jsx';
import { MonthChart } from '../components/LazyMonthChart.jsx';
import { DayTable, DayTableKey } from '../components/DayTable.jsx';
import { DayReadings, SlotAverages } from '../components/SlotFigures.jsx';
import { EmptyState, Loading, LoadError } from '../components/StatusMessage.jsx';
import { Summary } from '../components/Summary.jsx';
import { useSlidingPill } from '../hooks/useSlidingPill.js';
import { useApi } from '../hooks/useApi.js';
import { formatRange, isDate, today } from '../lib/dates.js';
import { reportQuery } from '../lib/queries.js';
import { toDailyRows } from '../lib/summary.js';

const TYPES = [
  { id: 'daily', label: 'Daily' },
  { id: 'month-to-date', label: 'Month to date' },
  { id: 'monthly', label: 'Previous month' },
];

export function ReportsPage() {
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || 'daily';
  const date = isDate(params.get('date')) ? params.get('date') : today();

  const picker = useSlidingPill('[aria-pressed="true"]', type);
  const { data, error, loading, reload } = useApi(reportQuery(type, date));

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
          <div className="report-date">
            <span aria-hidden="true">Selected date</span>
            <DatePicker
              label="Selected date"
              value={date}
              max={today()}
              onChange={(next) => setParams({ type, date: next })}
            />
          </div>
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
      {isDaily ? <DayReadings readings={readings} /> : <MonthDetails report={report} />}
    </>
  );
}

function MonthDetails({ report }) {
  const newestFirst = toDailyRows(report).reverse();
  return (
    <>
      <div className="report-figures">
        <MonthChart report={report} />
        <SlotAverages readings={report.readings} />
      </div>
      <section className="month">
        <div className="page-header">
          <h2>Day by day</h2>
          <DayTableKey />
        </div>
        <div className="panel table-panel">
          <DayTable rows={newestFirst} label="Day by day" showAverage />
        </div>
      </section>
    </>
  );
}
