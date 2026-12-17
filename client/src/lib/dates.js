// Dates travel as 'YYYY-MM-DD' strings, the same as in the API. They are only
// turned into Date objects here, always in UTC, so that no time zone can move them.

const parse = (iso) => new Date(`${iso}T00:00:00Z`);
const toIso = (date) => date.toISOString().slice(0, 10);

/** Today in the user's own time zone. */
export function today() {
  const now = new Date();
  return toIso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

export function addDays(iso, days) {
  const date = parse(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

/** The same day in another month, or that month's last day if it is shorter. */
export function addMonths(iso, months) {
  const date = parse(iso);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months + 1, 0); // the last day of that month
  date.setUTCDate(Math.min(day, date.getUTCDate()));
  return toIso(date);
}

/** Days since Monday: 0 for a Monday, 6 for a Sunday. */
export const weekdayOf = (iso) => (parse(iso).getUTCDay() + 6) % 7;

/** The week of a date, from Monday to Sunday. */
export function weekOf(iso) {
  const from = addDays(iso, -weekdayOf(iso));
  return { from, to: addDays(from, 6) };
}

/** The weeks of a date's month, Monday first, with null for days outside the month. */
export function weeksOfMonth(iso) {
  const first = `${iso.slice(0, 7)}-01`;
  const start = addDays(first, -weekdayOf(first));
  const weeks = Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = addDays(start, week * 7 + weekday);
      return day.slice(0, 7) === iso.slice(0, 7) ? day : null;
    }),
  );
  return weeks.filter((week) => week.some(Boolean));
}

/** True for a real date written as 'YYYY-MM-DD'. */
export function isDate(iso) {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? parse(iso).getTime() : Number.NaN;
  return !Number.isNaN(time) && toIso(new Date(time)) === iso;
}

/** Every date from `from` to `to`, inclusive. */
export function daysBetween(from, to) {
  const days = [];
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
  return days;
}

function format(iso, options) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(parse(iso));
}

/** 'Thu' */
export const formatWeekday = (iso) => format(iso, { weekday: 'short' });

/** '15 Oct' */
export const formatShort = (iso) => format(iso, { day: 'numeric', month: 'short' });

/** '15 Oct 2026' */
export const formatDate = (iso) =>
  format(iso, { day: 'numeric', month: 'short', year: 'numeric' });

/** 'Thursday 15 October' */
export const formatLong = (iso) =>
  format(iso, { weekday: 'long', day: 'numeric', month: 'long' });

/** 'Thursday, 15 October 2026' */
export const formatFull = (iso) =>
  format(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** 'October 2026' */
export const formatMonth = (iso) => format(iso, { month: 'long', year: 'numeric' });

/** '15 Oct 2026' for one day, '1 Oct – 15 Oct 2026' for several. */
export const formatRange = (from, to) =>
  from === to ? formatDate(to) : `${formatShort(from)} – ${formatDate(to)}`;
