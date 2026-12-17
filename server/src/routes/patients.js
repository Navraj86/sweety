import { Router } from 'express';
import { assertIsPatientOf, listPatients, NOT_SHARED } from '../services/sharing.js';
import { readId } from './params.js';
import { sendReport } from './reports.js';

// For doctors: the patients who share with them, and those patients' reports.
// Mounted behind requireRole('doctor'), so req.userId is the doctor.
export const patientsRouter = Router();

patientsRouter.get('/', async (req, res) => {
  res.json({ patients: await listPatients(req.userId) });
});

// GET /api/patients/7/reports/monthly?date=2026-10-15
patientsRouter.get('/:id/reports/:type', async (req, res) => {
  const patientId = readId(req, NOT_SHARED);
  await assertIsPatientOf(req.userId, patientId);
  await sendReport(req, res, patientId);
});
