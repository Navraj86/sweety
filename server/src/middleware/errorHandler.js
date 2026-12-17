import { HttpError } from '../errors.js';

export function notFound(req, res, next) {
  next(new HttpError(404, 'Not found.'));
}

// Express recognises error handlers by their four arguments.
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { message: err.message, fields: err.fields } });
  }
  // Malformed or oversized JSON, reported by express.json().
  if (err.type?.startsWith('entity.')) {
    return res.status(err.status).json({ error: { message: 'The request body is not valid.' } });
  }

  console.error(err);
  return res.status(500).json({ error: { message: 'Something went wrong. Please try again.' } });
}
