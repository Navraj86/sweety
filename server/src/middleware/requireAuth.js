import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { HttpError } from '../errors.js';

export const COOKIE_NAME = 'sweety_session';
const SESSION_DAYS = 7;

const cookieOptions = {
  httpOnly: true, // not readable from JavaScript, so a script injection cannot steal it
  sameSite: 'lax',
  secure: config.cookieSecure,
};

export function startSession(res, userId) {
  const token = jwt.sign({}, config.jwtSecret, {
    subject: String(userId),
    expiresIn: `${SESSION_DAYS}d`,
  });
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
}

export function endSession(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}

/** Rejects the request unless it carries a valid session. Sets req.userId. */
export function requireAuth(req, res, next) {
  try {
    const { sub } = jwt.verify(req.cookies[COOKIE_NAME] ?? '', config.jwtSecret);
    req.userId = Number(sub);
  } catch {
    throw new HttpError(401, 'Please log in to continue.');
  }
  next();
}
