import { query } from '../db.js';
import { fieldError, HttpError } from '../errors.js';

// Who may see whose reports. A patient adds a doctor, and only the patient can do so.

/** The doctors a patient shares reports with. */
export async function listDoctors(patientId) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email
     FROM patient_doctors pd JOIN users u ON u.id = pd.doctor_id
     WHERE pd.patient_id = $1
     ORDER BY u.name, u.id`,
    [patientId],
  );
  return rows;
}

export async function addDoctor(patientId, email) {
  const { rows } = await query(
    "SELECT id, name, email FROM users WHERE email = $1 AND role = 'doctor'",
    [email],
  );
  const doctor = rows[0];
  if (!doctor) {
    throw fieldError(404, { email: 'There is no doctor account with this email.' });
  }

  const { rowCount } = await query(
    `INSERT INTO patient_doctors (patient_id, doctor_id) VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [patientId, doctor.id],
  );
  if (rowCount === 0) {
    throw fieldError(409, { email: `You already share your reports with ${doctor.name}.` });
  }
  return doctor;
}

export async function removeDoctor(patientId, doctorId) {
  await query('DELETE FROM patient_doctors WHERE patient_id = $1 AND doctor_id = $2', [
    patientId,
    doctorId,
  ]);
}

/** A doctor's patients, with the day of their newest reading. */
export async function listPatients(doctorId) {
  const { rows } = await query(
    `SELECT u.id, u.name, u.email,
       (SELECT max(reading_date) FROM readings WHERE user_id = u.id) AS "lastReading"
     FROM patient_doctors pd JOIN users u ON u.id = pd.patient_id
     WHERE pd.doctor_id = $1
     ORDER BY u.name, u.id`,
    [doctorId],
  );
  return rows;
}

/** Throws unless the patient shares with this doctor. It does not say whether they exist. */
export async function assertIsPatientOf(doctorId, patientId) {
  const { rowCount } = await query(
    'SELECT 1 FROM patient_doctors WHERE doctor_id = $1 AND patient_id = $2',
    [doctorId, patientId],
  );
  if (rowCount === 0) throw new HttpError(404, NOT_SHARED);
}

export const NOT_SHARED = 'This patient is not sharing reports with you.';
