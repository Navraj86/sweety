import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { config } from '../config.js';
import { fieldError, HttpError } from '../errors.js';
import { endSession, readSession, startSession } from '../middleware/requireAuth.js';
import { checkCredentials, createUser, findUser } from '../services/users.js';
import { validateRegistration } from '../validation.js';

// Slows down password guessing.
const limitAttempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skip: () => config.isTest,
  skipSuccessfulRequests: true,
  handler: (req, res, next) =>
    next(new HttpError(429, 'Too many attempts. Please wait 15 minutes and try again.')),
});

// Anything that is not text is treated as missing.
const text = (value) => (typeof value === 'string' ? value : '');

function readCredentials(body = {}) {
  return {
    name: text(body.name).trim(),
    email: text(body.email).trim().toLowerCase(),
    password: text(body.password),
    role: body.role ?? 'patient',
  };
}

export const authRouter = Router();

authRouter.post('/register', limitAttempts, async (req, res) => {
  const input = readCredentials(req.body);
  const errors = validateRegistration(input);
  if (Object.keys(errors).length > 0) throw fieldError(400, errors);

  const user = await createUser(input);
  startSession(res, user.id);
  res.status(201).json({ user });
});

authRouter.post('/login', limitAttempts, async (req, res) => {
  const { email, password } = readCredentials(req.body);
  if (!email || !password) throw new HttpError(400, 'Please enter your email and password.');

  const user = await checkCredentials(email, password);
  // The same message either way, so it does not reveal which emails are registered.
  if (!user) throw new HttpError(401, 'Incorrect email or password.');

  startSession(res, user.id);
  res.json({ user });
});

authRouter.post('/logout', (req, res) => {
  endSession(res);
  res.status(204).end();
});

/** Who is logged in. Being logged out is a normal answer here, not an error. */
authRouter.get('/me', async (req, res) => {
  const userId = readSession(req);
  res.json({ user: userId ? await findUser(userId) : null });
});
