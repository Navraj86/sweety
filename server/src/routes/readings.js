import { Router } from 'express';
import { todayIn } from '../dates.js';
import { fieldError, HttpError } from '../errors.js';
import {
  createReading,
  deleteReading,
  listReadings,
  updateReading,
} from '../services/readings.js';
import { validateReading } from '../validation.js';
import { readId } from './params.js';

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;
const GONE = 'This reading no longer exists.';

/** Reads a whole number from the query string, falling back when it is missing or odd. */
function positiveInt(value, fallback, max) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? Math.min(number, max) : fallback;
}

function readReading(req) {
  const { date, slot, value } = req.body ?? {};
  const errors = validateReading({ date, slot, value }, todayIn(req.get('X-Timezone')));
  if (Object.keys(errors).length > 0) throw fieldError(400, errors);
  return { date, slot, value };
}

// Mounted behind requireRole, so req.userId is always set.
export const readingsRouter = Router();

readingsRouter.get('/', async (req, res) => {
  const page = positiveInt(req.query.page, 1, 1_000_000);
  const limit = positiveInt(req.query.limit, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
  const { readings, total } = await listReadings(req.userId, { page, limit });
  res.json({ readings, page, limit, total, totalPages: Math.ceil(total / limit) });
});

readingsRouter.post('/', async (req, res) => {
  const reading = await createReading(req.userId, readReading(req));
  res.status(201).json({ reading });
});

readingsRouter.put('/:id', async (req, res) => {
  const reading = await updateReading(req.userId, readId(req, GONE), readReading(req));
  res.json({ reading });
});

readingsRouter.delete('/:id', async (req, res) => {
  await deleteReading(req.userId, readId(req, GONE));
  res.status(204).end();
});
