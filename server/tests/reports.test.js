import { beforeEach, describe, expect, it } from 'vitest';
import { summarise } from '../src/services/reports.js';
import { aReading, resetDatabase, signUp } from './helpers.js';

describe('summarise', () => {
  it('rounds the average to one decimal', () => {
    const readings = [{ value: 100 }, { value: 101 }, { value: 101 }];
    expect(summarise(readings)).toEqual({ count: 3, highest: 101, lowest: 100, average: 100.7 });
  });

  it('has no figures when there are no readings', () => {
    expect(summarise([])).toEqual({ count: 0, highest: null, lowest: null, average: null });
  });
});

describe('GET /api/reports/:type', () => {
  let client;

  beforeEach(async () => {
    await resetDatabase();
    client = await signUp();

    const readings = [
      { date: '2026-08-31', value: 600 }, // before every range
      { date: '2026-09-01', value: 90 },
      { date: '2026-09-30', value: 200 },
      { date: '2026-10-01', value: 110 },
      { date: '2026-10-15', slot: 'after_dinner', value: 180 },
      { date: '2026-10-15', slot: 'morning', value: 95 },
      { date: '2026-10-16', value: 50 }, // after the selected date
    ];
    for (const reading of readings) {
      await client.post('/api/readings').send(aReading(reading)).expect(201);
    }
  });

  const report = async (type, date = '2026-10-15') =>
    (await client.get(`/api/reports/${type}?date=${date}`).expect(200)).body.report;

  it('daily: summarises the day and lists its readings in slot order', async () => {
    const daily = await report('daily');
    expect(daily.summary).toEqual({ count: 2, highest: 180, lowest: 95, average: 137.5 });
    expect(daily.readings.map((reading) => reading.slot)).toEqual(['morning', 'after_dinner']);
  });

  it('month-to-date: stops at the selected date', async () => {
    expect(await report('month-to-date')).toMatchObject({
      from: '2026-10-01',
      to: '2026-10-15',
      summary: { count: 3, highest: 180, lowest: 95, average: 128.3 },
    });
  });

  it('monthly: covers the whole previous month', async () => {
    expect(await report('monthly')).toMatchObject({
      from: '2026-09-01',
      to: '2026-09-30',
      summary: { count: 2, highest: 200, lowest: 90, average: 145 },
    });
  });

  it('returns an empty report when there are no readings', async () => {
    const daily = await report('daily', '2026-10-10');
    expect(daily.summary.count).toBe(0);
    expect(daily.readings).toEqual([]);
  });

  it('rejects an invalid date and an unknown report', async () => {
    await client.get('/api/reports/daily?date=2026-02-30').expect(400);
    await client.get('/api/reports/yearly').expect(404);
  });
});
