import { Router } from 'express';
import { isValidDate, todayIn } from '../dates.js';
import { fieldError, HttpError } from '../errors.js';
import { getReport, REPORT_TYPES } from '../services/reports.js';

/** Answers with one user's report. The caller has checked that it may be seen. */
export async function sendReport(req, res, userId) {
  const { type } = req.params;
  if (!REPORT_TYPES.includes(type)) throw new HttpError(404, 'Not found.');

  const date = req.query.date ?? todayIn(req.get('X-Timezone'));
  if (!isValidDate(date)) throw fieldError(400, { date: 'Please choose a valid date.' });

  const { report, isCached } = await getReport(userId, type, date);
  res.set('X-Cache', isCached ? 'HIT' : 'MISS');
  res.json({ report });
}

// Mounted behind requireRole, so req.userId is always set.
export const reportsRouter = Router();

// GET /api/reports/daily?date=2026-10-15  (date defaults to today)
reportsRouter.get('/:type', (req, res) => sendReport(req, res, req.userId));
