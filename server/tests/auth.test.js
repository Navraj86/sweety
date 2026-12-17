import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { query } from '../src/db.js';
import { resetDatabase, signUp } from './helpers.js';

beforeEach(resetDatabase);

describe('registration', () => {
  it('stores a bcrypt hash and never returns it', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: ' Asha ', email: 'Asha@Example.com', password: 'correct-horse' })
      .expect(201);

    expect(res.body.user).toEqual({ id: 1, name: 'Asha', email: 'asha@example.com', role: 'patient' });

    const { rows } = await query('SELECT password_hash FROM users');
    expect(rows[0].password_hash).toMatch(/^\$2b\$/);
  });

  it('reports every invalid field at once', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: '', email: 'nope', password: 'short', role: 'admin' })
      .expect(400);

    expect(Object.keys(res.body.error.fields)).toEqual(['name', 'email', 'password', 'role']);
  });

  it('rejects an email that is already registered, whatever its case', async () => {
    await signUp('asha@example.com');
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'ASHA@example.com', password: 'correct-horse' })
      .expect(409);

    expect(res.body.error.fields.email).toBe('An account with this email already exists.');
  });
});

describe('login', () => {
  it('starts a session that ends on logout', async () => {
    await signUp();
    const client = request.agent(app);

    const currentUser = async () => (await client.get('/api/auth/me').expect(200)).body.user;

    expect(await currentUser()).toBeNull();
    await client
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: 'correct-horse' })
      .expect(200);
    expect((await currentUser()).email).toBe('asha@example.com');

    await client.post('/api/auth/logout').expect(204);
    expect(await currentUser()).toBeNull();
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await signUp();
    const attempt = (email) =>
      request(app).post('/api/auth/login').send({ email, password: 'wrong-password' });

    const wrongPassword = await attempt('asha@example.com').expect(401);
    const unknownEmail = await attempt('nobody@example.com').expect(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  it('rejects a forged session cookie', async () => {
    await request(app).get('/api/readings').set('Cookie', 'sweety_session=forged').expect(401);
  });
});
