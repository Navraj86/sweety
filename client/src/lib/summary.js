import { daysBetween } from './dates.js';

/** Highest, lowest and average (to 1 decimal) of some readings. */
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

/** A day as one row: { date, average, morning: 104, after_lunch: 151 }. */
function toRow(date, readings) {
  const ofDay = readings.filter((reading) => reading.date === date);
  const bySlot = Object.fromEntries(ofDay.map(({ slot, value }) => [slot, value]));
  return { date, average: summarise(ofDay).average, ...bySlot };
}

/** One row per day, including days without readings, so gaps stay visible. */
export const toDailyRows = ({ from, to, readings }) =>
  daysBetween(from, to).map((date) => toRow(date, readings));

/** One row per day that has readings, in the order of the readings. */
export const toRecordedRows = (readings) =>
  [...new Set(readings.map(({ date }) => date))].map((date) => toRow(date, readings));
