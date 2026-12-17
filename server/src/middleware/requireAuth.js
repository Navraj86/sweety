import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { HttpError } from '../errors.js';
import { findUser } from '../services/users.js';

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

/** The id of the logged-in user, or null without a valid session. */
export function readSession(req) {
  try {
    return Number(jwt.verify(req.cookies[COOKIE_NAME] ?? '', config.jwtSecret).sub);
  } catch {
    return null;
  }
}

/**
 * Rejects the request unless it comes from a logged-in user with this role.
 * Sets req.userId.
 */
export const requireRole = (role) => async (req, res, next) => {
  const userId = readSession(req);
  const user = userId && (await findUser(userId));
  if (!user) throw new HttpError(401, 'Please log in to continue.');
  if (user.role !== role) throw new HttpError(403, `Only a ${role} account can do this.`);
  req.userId = user.id;
  next();
};
