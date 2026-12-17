import bcrypt from 'bcrypt';
import { config } from '../config.js';
import { query } from '../db.js';
import { fieldError } from '../errors.js';

const UNIQUE_VIOLATION = '23505';

export async function createUser({ name, email, password, role }) {
  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
  try {
    const { rows } = await query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role`,
      [name, email, passwordHash, role],
    );
    return rows[0];
  } catch (err) {
    if (err.code === UNIQUE_VIOLATION) {
      throw fieldError(409, { email: 'An account with this email already exists.' });
    }
    throw err;
  }
}

/** Returns the user when the email and password match, otherwise null. */
export async function checkCredentials(email, password) {
  const { rows } = await query(
    'SELECT id, name, email, role, password_hash FROM users WHERE email = $1',
    [email],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) return null;

  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function findUser(id) {
  const { rows } = await query('SELECT id, name, email, role FROM users WHERE id = $1', [id]);
  return rows[0] ?? null;
}
