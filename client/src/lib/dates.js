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

/** Every date from `from` to `to`, inclusive. */
export function daysBetween(from, to) {
  const days = [];
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day);
  return days;
}

function format(iso, options) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(parse(iso));
}

/** '15 Oct' */
export const formatShort = (iso) => format(iso, { day: 'numeric', month: 'short' });

/** '15 Oct 2026' */
export const formatDate = (iso) =>
  format(iso, { day: 'numeric', month: 'short', year: 'numeric' });

/** 'Thursday 15 October' */
export const formatLong = (iso) =>
  format(iso, { weekday: 'long', day: 'numeric', month: 'long' });

/** '15 Oct 2026' for one day, '1 Oct – 15 Oct 2026' for several. */
export const formatRange = (from, to) =>
  from === to ? formatDate(to) : `${formatShort(from)} – ${formatDate(to)}`;
