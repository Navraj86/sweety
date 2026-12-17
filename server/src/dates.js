// Dates are plain 'YYYY-MM-DD' strings everywhere. They sort correctly as text
// and carry no time zone, so a reading never drifts to the day before or after.

const toIso = (date) => date.toISOString().slice(0, 10);

/** True for a real calendar date such as '2026-10-15', false for '2026-02-30'. */
export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && toIso(date) === value && value >= '1900-01-01';
}

/**
 * Today's date in an IANA time zone such as 'Asia/Kolkata'. At 1 am in India it
 * is still yesterday in UTC, so "not in the future" depends on where the user is.
 */
export function todayIn(timeZone, now = new Date()) {
  const format = (zone) =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);

  try {
    return format(timeZone || 'UTC');
  } catch {
    return format('UTC'); // unknown zone name
  }
}

/** The first and last day covered by a report for the selected date. */
export function reportRange(type, date) {
  const [year, month] = date.split('-').map(Number);

  switch (type) {
    case 'daily':
      return { from: date, to: date };
    case 'month-to-date':
      return { from: `${date.slice(0, 7)}-01`, to: date };
    case 'monthly':
      // Date.UTC counts months from 0, and day 0 is the last day of the month before.
      return {
        from: toIso(new Date(Date.UTC(year, month - 2, 1))),
        to: toIso(new Date(Date.UTC(year, month - 1, 0))),
      };
    default:
      throw new Error(`Unknown report type: ${type}`);
  }
}
