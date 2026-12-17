import request from 'supertest';
import { clearCache } from '../src/cache.js';
import { app } from '../src/app.js';
import { query } from '../src/db.js';

export async function resetDatabase() {
  await query('TRUNCATE users, readings, patient_doctors RESTART IDENTITY');
  await clearCache(); // ids start from 1 again, so old reports would fit the new users
}

/** Registers a user and returns a client that stays logged in as them. */
export async function signUp(email = 'asha@example.com', details = {}) {
  const client = request.agent(app);
  await client
    .post('/api/auth/register')
    .send({ name: 'Asha', email, password: 'correct-horse', ...details })
    .expect(201);
  return client;
}

export const aReading = (overrides) => ({
  date: '2026-10-15',
  slot: 'morning',
  value: 104,
  ...overrides,
});
