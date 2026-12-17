import { formatFull, formatWeekday, today, weekOf } from '../lib/dates.js';
import { SLOTS } from '../lib/slots.js';
import { toDailyRows } from '../lib/summary.js';
import { CitrusWheel } from './CitrusWheel.jsx';

/** The week around a day, as one small wheel per day with its average. Picks a day. */
export function WeekStrip({ date, readings, onPick }) {
  const days = toDailyRows({ ...weekOf(date), readings });

  return (
    <div className="week panel" role="group" aria-label="Days of the week">
      {days.map((day) => {
        const missing = SLOTS.map(({ id }) => id).filter((id) => day[id] === undefined);
        const count = SLOTS.length - missing.length;
        return (
          <button
            key={day.date}
            type="button"
            className="week-day"
            aria-label={`${formatFull(day.date)}: ${count} of 4 readings${
              count > 0 ? `, average ${day.average.toFixed(0)}` : ''
            }`}
            aria-pressed={day.date === date}
            disabled={day.date > today()}
            onClick={() => onPick(day.date)}
          >
            <span>{formatWeekday(day.date)}</span>
            <svg viewBox="-41 -41 82 82" aria-hidden="true">
              <CitrusWheel radius={40} missing={missing} />
            </svg>
            <strong>{count > 0 ? day.average.toFixed(0) : '–'}</strong>
          </button>
        );
      })}
    </div>
  );
}
