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

/** One row per day, including days without readings, so gaps stay visible. */
export function toDailyRows({ from, to, readings }) {
  return daysBetween(from, to).map((date) => {
    const ofDay = readings.filter((reading) => reading.date === date);
    const bySlot = Object.fromEntries(ofDay.map(({ slot, value }) => [slot, value]));
    return { date, average: summarise(ofDay).average, ...bySlot };
  });
}
