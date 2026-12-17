import { forgetReports } from '../cache.js';
import { query } from '../db.js';
import { fieldError, HttpError } from '../errors.js';
import { MAX_READINGS_PER_DAY, SLOT_LABELS } from '../validation.js';

// Every query here is scoped by user_id, so one user can never reach another's
// readings. Someone else's reading looks exactly like one that does not exist.

const COLUMNS = 'id, reading_date AS date, slot, value';
const SLOT_ORDER = `array_position(
  ARRAY['morning', 'after_breakfast', 'after_lunch', 'after_dinner'], slot)`;

function slotTaken(slot) {
  const article = slot === 'morning' ? 'a' : 'an';
  return fieldError(409, {
    slot: `You already have ${article} ${SLOT_LABELS[slot]} reading for this date.`,
  });
}

const notFound = () => new HttpError(404, 'This reading no longer exists.');

/** Throws if the day is full or the slot is taken, ignoring the reading being edited. */
async function assertSlotIsFree(userId, { date, slot }, ignoreId = null) {
  const { rows } = await query(
    `SELECT slot FROM readings
     WHERE user_id = $1 AND reading_date = $2 AND id IS DISTINCT FROM $3`,
    [userId, date, ignoreId],
  );
  if (rows.length >= MAX_READINGS_PER_DAY) {
    throw fieldError(409, {
      date: `You can add only ${MAX_READINGS_PER_DAY} readings per day.`,
    });
  }
  if (rows.some((row) => row.slot === slot)) throw slotTaken(slot);
}

/**
 * Two identical requests can both pass assertSlotIsFree. The unique constraint
 * then stops the second one, and this turns that into the same friendly message.
 */
async function saveReading(slot, sql, params) {
  try {
    const { rows } = await query(sql, params);
    return rows[0];
  } catch (err) {
    if (err.constraint === 'one_reading_per_slot') {
      throw slotTaken(slot);
    }
    throw err;
  }
}

/** One page of readings, newest day first. */
export async function listReadings(userId, { page, limit }) {
  const [{ rows }, count] = await Promise.all([
    query(
      `SELECT ${COLUMNS} FROM readings
       WHERE user_id = $1
       ORDER BY reading_date DESC, ${SLOT_ORDER} DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, (page - 1) * limit],
    ),
    query('SELECT count(*)::int AS total FROM readings WHERE user_id = $1', [userId]),
  ]);
  return { readings: rows, total: count.rows[0].total };
}

/** All readings between two dates, inclusive, in the order they were taken. */
export async function readingsBetween(userId, { from, to }) {
  const { rows } = await query(
    `SELECT ${COLUMNS} FROM readings
     WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
     ORDER BY reading_date, ${SLOT_ORDER}`,
    [userId, from, to],
  );
  return rows;
}

export async function createReading(userId, { date, slot, value }) {
  await assertSlotIsFree(userId, { date, slot });
  const reading = await saveReading(
    slot,
    `INSERT INTO readings (user_id, reading_date, slot, value)
     VALUES ($1, $2, $3, $4)
     RETURNING ${COLUMNS}`,
    [userId, date, slot, value],
  );
  await forgetReports(userId);
  return reading;
}

export async function updateReading(userId, id, { date, slot, value }) {
  await assertSlotIsFree(userId, { date, slot }, id);
  const reading = await saveReading(
    slot,
    `UPDATE readings
     SET reading_date = $3, slot = $4, value = $5, updated_at = now()
     WHERE id = $2 AND user_id = $1
     RETURNING ${COLUMNS}`,
    [userId, id, date, slot, value],
  );
  if (!reading) throw notFound();
  await forgetReports(userId);
  return reading;
}

export async function deleteReading(userId, id) {
  const { rowCount } = await query('DELETE FROM readings WHERE id = $2 AND user_id = $1', [
    userId,
    id,
  ]);
  if (rowCount === 0) throw notFound();
  await forgetReports(userId);
}
