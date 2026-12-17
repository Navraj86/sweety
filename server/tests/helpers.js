import request from 'supertest';
import { app } from '../src/app.js';
import { query } from '../src/db.js';

export const resetDatabase = () => query('TRUNCATE users, readings RESTART IDENTITY');

/** Registers a user and returns a client that stays logged in as them. */
export async function signUp(email = 'asha@example.com') {
  const client = request.agent(app);
  await client
    .post('/api/auth/register')
    .send({ name: 'Asha', email, password: 'correct-horse' })
    .expect(201);
  return client;
}

export const aReading = (overrides) => ({
  date: '2026-10-15',
  slot: 'morning',
  value: 104,
  ...overrides,
});
