import { beforeEach, describe, expect, it } from 'vitest';
import { config } from '../src/config.js';
import { query } from '../src/db.js';
import { aReading, resetDatabase, signUp } from './helpers.js';

// Needs Redis. Without REDIS_URL there is no cache to test.
describe.skipIf(!config.redisUrl)('cached reports', () => {
  let asha;

  beforeEach(async () => {
    await resetDatabase();
    asha = await signUp('asha@example.com');
    await asha.post('/api/readings').send(aReading()).expect(201);
  });

  const month = async (client) => {
    const res = await client.get('/api/reports/month-to-date?date=2026-10-15').expect(200);
    return { cache: res.headers['x-cache'], values: res.body.report.readings.map((r) => r.value) };
  };

  it('answers the second request without the database', async () => {
    expect(await month(asha)).toEqual({ cache: 'MISS', values: [104] });
    await query('UPDATE readings SET value = 300'); // behind the back of the API
    expect(await month(asha)).toEqual({ cache: 'HIT', values: [104] });
  });

  it.each([
    ['added', () => asha.post('/api/readings').send(aReading({ slot: 'after_lunch' })), [104, 104]],
    ['edited', () => asha.put('/api/readings/1').send(aReading({ value: 120 })), [120]],
    ['deleted', () => asha.delete('/api/readings/1'), []],
  ])('is cleared when a reading is %s', async (_, change, values) => {
    await month(asha);
    expect((await change()).ok).toBe(true);
    expect(await month(asha)).toEqual({ cache: 'MISS', values });
  });

  it('keeps users apart', async () => {
    await month(asha);
    const ravi = await signUp('ravi@example.com');
    expect(await month(ravi)).toEqual({ cache: 'MISS', values: [] });

    await ravi.post('/api/readings').send(aReading({ value: 200 })).expect(201);
    expect((await month(asha)).cache).toBe('HIT');
  });
});
