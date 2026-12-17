import { HttpError } from '../errors.js';

const MAX_INTEGER = 2 ** 31 - 1; // the largest id PostgreSQL's INTEGER can hold

/** The :id in the path. Anything that cannot be an id is simply not found. */
export function readId(req, notFoundMessage) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > MAX_INTEGER) {
    throw new HttpError(404, notFoundMessage);
  }
  return id;
}
