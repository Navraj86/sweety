import { Router } from 'express';
import { isValidDate, todayIn } from '../dates.js';
import { fieldError, HttpError } from '../errors.js';
import { buildReport, REPORT_TYPES } from '../services/reports.js';

// Mounted behind requireAuth, so req.userId is always set.
export const reportsRouter = Router();

// GET /api/reports/daily?date=2026-10-15  (date defaults to today)
reportsRouter.get('/:type', async (req, res) => {
  const { type } = req.params;
  if (!REPORT_TYPES.includes(type)) throw new HttpError(404, 'Not found.');

  const date = req.query.date ?? todayIn(req.get('X-Timezone'));
  if (!isValidDate(date)) throw fieldError(400, { date: 'Please choose a valid date.' });

  res.json({ report: await buildReport(req.userId, type, date) });
});
