import { beforeEach, describe, expect, it } from 'vitest';
import { query } from '../src/db.js';
import { aReading, resetDatabase, signUp } from './helpers.js';

const SLOTS = ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'];

let asha;

beforeEach(async () => {
  await resetDatabase();
  asha = await signUp('asha@example.com');
});

const add = (client, overrides) => client.post('/api/readings').send(aReading(overrides));

describe('adding a reading', () => {
  it('saves it and returns it with its date unchanged', async () => {
    const res = await add(asha).expect(201);
    expect(res.body.reading).toEqual({ id: 1, date: '2026-10-15', slot: 'morning', value: 104 });
  });

  it.each([
    [undefined, 'Please enter a glucose value.'],
    ['', 'Please enter a glucose value.'],
    [39, 'Value must be between 40 and 600 mg/dl.'],
    [601, 'Value must be between 40 and 600 mg/dl.'],
    ['104', 'Value must be between 40 and 600 mg/dl.'],
    [104.5, 'Value must be a whole number.'],
  ])('rejects the value %s', async (value, message) => {
    const res = await add(asha, { value }).expect(400);
    expect(res.body.error.fields).toEqual({ value: message });
  });

  it.each([40, 600])('accepts %d, the edge of the range', async (value) => {
    await add(asha, { value }).expect(201);
  });

  it('rejects an unknown slot', async () => {
    const res = await add(asha, { slot: 'midnight' }).expect(400);
    expect(res.body.error.fields.slot).toBe('Please choose a time slot.');
  });

  it('rejects a date in the future', async () => {
    const res = await add(asha, { date: '2999-01-01' }).expect(400);
    expect(res.body.error.fields.date).toBe('Date cannot be in the future.');
  });

  it('allows only one reading per slot per day', async () => {
    await add(asha, { slot: 'after_lunch' }).expect(201);
    const res = await add(asha, { slot: 'after_lunch', value: 150 }).expect(409);
    expect(res.body.error.fields.slot).toBe(
      'You already have an After lunch reading for this date.',
    );
    await add(asha, { slot: 'after_lunch', date: '2026-10-14' }).expect(201);
  });

  it('allows only four readings per day', async () => {
    for (const slot of SLOTS) await add(asha, { slot }).expect(201);
    const res = await add(asha).expect(409);
    expect(res.body.error.message).toBe('You can add only 4 readings per day.');
  });

  it('saves only one of several identical requests sent at once', async () => {
    const responses = await Promise.all(Array.from({ length: 5 }, () => add(asha)));
    expect(responses.map((res) => res.status).sort()).toEqual([201, 409, 409, 409, 409]);
  });
});

describe('editing a reading', () => {
  it('can change the value while keeping the same slot, even on a full day', async () => {
    for (const slot of SLOTS) await add(asha, { slot }).expect(201);
    const res = await asha.put('/api/readings/1').send(aReading({ value: 120 })).expect(200);
    expect(res.body.reading.value).toBe(120);
  });

  it('cannot move onto a slot that is taken', async () => {
    await add(asha, { slot: 'morning' });
    await add(asha, { slot: 'after_dinner' });
    const res = await asha
      .put('/api/readings/1')
      .send(aReading({ slot: 'after_dinner' }))
      .expect(409);
    expect(res.body.error.fields.slot).toMatch('After dinner');
  });
});

describe('deleting a reading', () => {
  it('removes it and frees the slot', async () => {
    await add(asha).expect(201);
    await asha.delete('/api/readings/1').expect(204);
    await asha.delete('/api/readings/1').expect(404);
    await add(asha).expect(201);
  });
});

describe("another user's readings", () => {
  it('cannot be seen, edited or deleted', async () => {
    await add(asha).expect(201);
    const ravi = await signUp('ravi@example.com');

    const list = await ravi.get('/api/readings').expect(200);
    expect(list.body.readings).toEqual([]);
    await ravi.put('/api/readings/1').send(aReading({ value: 500 })).expect(404);
    await ravi.delete('/api/readings/1').expect(404);

    const { rows } = await query('SELECT value FROM readings WHERE id = 1');
    expect(rows).toEqual([{ value: 104 }]);
  });
});

describe('listing readings', () => {
  it('returns pages, newest first', async () => {
    await add(asha, { date: '2026-10-14', slot: 'after_dinner' });
    await add(asha, { date: '2026-10-15', slot: 'morning' });
    await add(asha, { date: '2026-10-15', slot: 'after_lunch' });

    const first = await asha.get('/api/readings?page=1&limit=2').expect(200);
    expect(first.body).toMatchObject({ page: 1, limit: 2, total: 3, totalPages: 2 });
    expect(first.body.readings.map(({ date, slot }) => `${date} ${slot}`)).toEqual([
      '2026-10-15 after_lunch',
      '2026-10-15 morning',
    ]);

    const second = await asha.get('/api/readings?page=2&limit=2').expect(200);
    expect(second.body.readings).toHaveLength(1);
  });
});
