import { cachedReport } from '../cache.js';
import { reportRange } from '../dates.js';
import { readingsBetween } from './readings.js';

export const REPORT_TYPES = ['daily', 'month-to-date', 'monthly'];

/** Highest, lowest and average (to 1 decimal). All null when there are no readings. */
export function summarise(readings) {
  const count = readings.length;
  if (count === 0) return { count, highest: null, lowest: null, average: null };

  const values = readings.map((reading) => reading.value);
  const total = values.reduce((sum, value) => sum + value, 0);
  return {
    count,
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round((total * 10) / count) / 10,
  };
}

async function buildReport(userId, type, date) {
  const range = reportRange(type, date);
  const readings = await readingsBetween(userId, range);
  return { type, ...range, summary: summarise(readings), readings };
}

/** A report, from the cache when nothing has changed since it was last built. */
export const getReport = (userId, type, date) =>
  cachedReport(userId, `${type}:${date}`, () => buildReport(userId, type, date));
