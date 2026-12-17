import { Router } from 'express';
import { fieldError } from '../errors.js';
import { addDoctor, listDoctors, removeDoctor } from '../services/sharing.js';
import { readId } from './params.js';

// For patients: the doctors who may see their reports.
// Mounted behind requireRole('patient'), so req.userId is the patient.
export const doctorsRouter = Router();

doctorsRouter.get('/', async (req, res) => {
  res.json({ doctors: await listDoctors(req.userId) });
});

doctorsRouter.post('/', async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  if (!email) throw fieldError(400, { email: "Please enter your doctor's email." });
  res.status(201).json({ doctor: await addDoctor(req.userId, email) });
});

doctorsRouter.delete('/:id', async (req, res) => {
  await removeDoctor(req.userId, readId(req, 'Not found.'));
  res.status(204).end();
});
