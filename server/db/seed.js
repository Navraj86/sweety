import bcrypt from 'bcrypt';
import { config } from '../src/config.js';
import { pool, query } from '../src/db.js';

// Creates two demo patients with about ten weeks of readings, ending today, and the
// doctor they share their reports with.
// Running it again replaces these accounts and leaves every other one alone.

const PASSWORD = 'demo1234';
const DOCTOR = { name: 'Dr Meera Demo', email: 'doctor@sweety.app' };
const PATIENTS = [
  { name: 'Asha Demo', email: 'demo@sweety.app', seed: 7, offset: 0 },
  { name: 'Ravi Demo', email: 'ravi@sweety.app', seed: 11, offset: 14 }, // runs a little higher
];
const DAYS = 70;

// A typical value for each slot. The seeded values wander around these.
const TYPICAL = {
  morning: 108,
  after_breakfast: 152,
  after_lunch: 160,
  after_dinner: 146,
};

/** A small repeatable random generator (mulberry32), so every seed looks the same. */
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function sampleReadings({ seed, offset }) {
  const random = createRandom(seed);
  const readings = [];

  for (let day = DAYS; day >= 0; day -= 1) {
    for (const [slot, typical] of Object.entries(TYPICAL)) {
      // Today is left half done, so there is something to add in the demo.
      const isLaterToday = day === 0 && !['morning', 'after_breakfast'].includes(slot);
      const isMissed = day > 0 && random() < 0.12;
      if (isLaterToday || isMissed) continue;

      const spread = (random() + random() - 1) * 45;
      const spike = random() < 0.05 ? 50 : 0;
      const value = Math.round(typical + offset + spread + spike);
      readings.push({ date: daysAgo(day), slot, value });
    }
  }
  return readings;
}

const passwordHash = await bcrypt.hash(PASSWORD, config.bcryptRounds);

async function addUser({ name, email }, role) {
  const { rows } = await query(
    'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id',
    [name, email, passwordHash, role],
  );
  return rows[0].id;
}

await query('DELETE FROM users WHERE email = ANY($1)', [
  [DOCTOR, ...PATIENTS].map(({ email }) => email),
]);

const doctorId = await addUser(DOCTOR, 'doctor');
for (const patient of PATIENTS) {
  const patientId = await addUser(patient, 'patient');
  const readings = sampleReadings(patient);
  await query(
    `INSERT INTO readings (user_id, reading_date, slot, value)
     SELECT $1, * FROM unnest($2::date[], $3::text[], $4::int[])`,
    [
      patientId,
      readings.map((reading) => reading.date),
      readings.map((reading) => reading.slot),
      readings.map((reading) => reading.value),
    ],
  );
  await query('INSERT INTO patient_doctors (patient_id, doctor_id) VALUES ($1, $2)', [
    patientId,
    doctorId,
  ]);
  console.log(`Added ${patient.email} with ${readings.length} readings.`);
}
await pool.end();

console.log(`Added ${DOCTOR.email}, their doctor. The password is always ${PASSWORD}.`);
