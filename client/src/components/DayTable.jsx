import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import { formatDate, formatShort, formatWeekday } from '../lib/dates.js';
import { SLOTS, slotLabel } from '../lib/slots.js';

// The values between which a cell goes from pale to full orange.
const PALE = 70;
const FULL = 230;

/** 0 to 1: how much orange a value gets. It shows size only, not good or bad. */
const strengthOf = (value) => Math.min(Math.max((value - PALE) / (FULL - PALE), 0), 1);

/** Days as rows and time slots as columns. Every cell opens that slot in the log. */
export function DayTable({ rows, showAverage = false, label }) {
  return (
    <table className="days" aria-label={label}>
      <thead>
        <tr>
          <th scope="col">Date</th>
          {SLOTS.map((slot) => (
            <th key={slot.id} scope="col">
              {slot.label}
            </th>
          ))}
          {showAverage && (
            <th scope="col" className="days-average">
              Average
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.date}>
            <th scope="row">
              <span>{formatWeekday(row.date)}</span> {formatShort(row.date)}
            </th>
            {SLOTS.map(({ id }) => (
              <td key={id}>
                <DayCell date={row.date} slot={id} value={row[id]} />
              </td>
            ))}
            {showAverage && (
              <td className="days-average">{row.average === null ? '–' : row.average.toFixed(1)}</td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DayCell({ date, slot, value }) {
  const name = `${slotLabel(slot)}, ${formatDate(date)}`;
  if (value === undefined) {
    return (
      <Link
        className="cell cell-empty"
        to={`/log?date=${date}&slot=${slot}`}
        aria-label={`Add ${name}`}
      >
        <Plus size={16} aria-hidden="true" />
      </Link>
    );
  }
  return (
    <Link
      className="cell"
      style={{ '--strength': `${Math.round(strengthOf(value) * 100)}%` }}
      to={`/log?date=${date}&edit=${slot}`}
      aria-label={`${value}. Edit ${name}`}
    >
      {value}
    </Link>
  );
}

/** Explains the tint of the cells. */
export function DayTableKey() {
  return (
    <p className="days-key">
      Lower <span aria-hidden="true" /> Higher
    </p>
  );
}
