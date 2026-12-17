import { Link, useSearchParams } from 'react-router';
import { DatePicker } from './DatePicker.jsx';
import { MonthChart } from './LazyMonthChart.jsx';
import { DayTable, DayTableKey } from './DayTable.jsx';
import { DayReadings, SlotAverages } from './SlotFigures.jsx';
import { EmptyState, Loading, LoadError } from './StatusMessage.jsx';
import { Summary } from './Summary.jsx';
import { useSlidingPill } from '../hooks/useSlidingPill.js';
import { useApi } from '../hooks/useApi.js';
import { formatRange, isDate, today } from '../lib/dates.js';
import { toDailyRows } from '../lib/summary.js';

const TYPES = [
  { id: 'daily', label: 'Daily' },
  { id: 'month-to-date', label: 'Month to date' },
  { id: 'monthly', label: 'Previous month' },
];

/**
 * The reports of one person. `queryFor` loads a report by type and date.
 * A doctor gets the read-only version, without links to the log.
 */
export function ReportView({ title, queryFor, defaultType = 'daily', isReadOnly = false }) {
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || defaultType;
  const date = isDate(params.get('date')) ? params.get('date') : today();

  const picker = useSlidingPill('[aria-pressed="true"]', type);
  const { data, error, loading, reload } = useApi(queryFor(type, date));

  return (
    <>
      <div className="report-header">
        <h1>{title}</h1>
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
          <Report report={data.report} isReadOnly={isReadOnly} />
        </div>
      )}
    </>
  );
}

function Report({ report, isReadOnly }) {
  const { type, from, to, summary, readings } = report;
  const isDaily = type === 'daily';

  if (summary.count === 0) {
    return (
      <EmptyState
        title={`No readings for ${formatRange(from, to)}`}
        action={
          !isReadOnly && (
            <Link className="button button-primary" to={`/log?date=${to}`}>
              Add a reading
            </Link>
          )
        }
      >
        {isReadOnly
          ? 'Try another date or a longer report.'
          : 'Once you add one, your highest, lowest and average will show up here.'}
      </EmptyState>
    );
  }

  return (
    <>
      <h2 className="report-range">{formatRange(from, to)}</h2>
      <Summary summary={summary} readings={readings} showDates={!isDaily} />
      {isDaily ? (
        <DayReadings readings={readings} />
      ) : (
        <MonthDetails report={report} isReadOnly={isReadOnly} />
      )}
    </>
  );
}

function MonthDetails({ report, isReadOnly }) {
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
          <DayTable rows={newestFirst} label="Day by day" showAverage isReadOnly={isReadOnly} />
        </div>
      </section>
    </>
  );
}
