import { describe, expect, it } from 'vitest';
import { isValidDate, reportRange, todayIn } from '../src/dates.js';

describe('reportRange', () => {
  it('covers only the selected day for a daily report', () => {
    expect(reportRange('daily', '2026-10-15')).toEqual({ from: '2026-10-15', to: '2026-10-15' });
  });

  it('runs from the 1st to the selected day for month-to-date', () => {
    expect(reportRange('month-to-date', '2026-10-15')).toEqual({
      from: '2026-10-01',
      to: '2026-10-15',
    });
  });

  it.each([
    ['2026-10-15', '2026-09-01', '2026-09-30'],
    ['2026-01-31', '2025-12-01', '2025-12-31'], // back into the previous year
    ['2026-03-31', '2026-02-01', '2026-02-28'],
    ['2028-03-01', '2028-02-01', '2028-02-29'], // leap year
  ])('covers the whole month before %s for monthly', (date, from, to) => {
    expect(reportRange('monthly', date)).toEqual({ from, to });
  });
});

describe('todayIn', () => {
  const lateEveningUtc = new Date('2026-10-15T20:00:00Z');

  it('uses the calendar day of the given time zone', () => {
    expect(todayIn('UTC', lateEveningUtc)).toBe('2026-10-15');
    expect(todayIn('Asia/Kolkata', lateEveningUtc)).toBe('2026-10-16');
  });

  it('falls back to UTC for an unknown time zone', () => {
    expect(todayIn('Mars/Olympus', lateEveningUtc)).toBe('2026-10-15');
  });
});

describe('isValidDate', () => {
  it.each(['2026-02-30', '15-10-2026', '2026-1-5', '0000-01-01', '', null, 20261015])(
    'rejects %s',
    (value) => expect(isValidDate(value)).toBe(false),
  );

  it('accepts a real date', () => expect(isValidDate('2028-02-29')).toBe(true));
});
