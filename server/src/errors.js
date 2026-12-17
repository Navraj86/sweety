/**
 * An error the client is meant to see.
 * `fields` maps a form field to its message, so the UI can show it in place.
 */
export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Builds an HttpError from a { field: message } map. */
export function fieldError(status, fields) {
  return new HttpError(status, Object.values(fields)[0], fields);
}
