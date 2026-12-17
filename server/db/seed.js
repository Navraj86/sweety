import bcrypt from 'bcrypt';
import { config } from '../src/config.js';
import { pool, query } from '../src/db.js';

// Creates a demo user with about ten weeks of readings, ending today.
// Running it again replaces the demo user and leaves every other account alone.

const DEMO = { name: 'Asha Demo', email: 'demo@sweety.app', password: 'demo1234' };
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

function sampleReadings() {
  const random = createRandom(7);
  const readings = [];

  for (let day = DAYS; day >= 0; day -= 1) {
    for (const [slot, typical] of Object.entries(TYPICAL)) {
      // Today is left half done, so there is something to add in the demo.
      const isLaterToday = day === 0 && !['morning', 'after_breakfast'].includes(slot);
      const isMissed = day > 0 && random() < 0.12;
      if (isLaterToday || isMissed) continue;

      const spread = (random() + random() - 1) * 45;
      const spike = random() < 0.05 ? 50 : 0;
      readings.push({ date: daysAgo(day), slot, value: Math.round(typical + spread + spike) });
    }
  }
  return readings;
}

await query('DELETE FROM users WHERE email = $1', [DEMO.email]);
const { rows } = await query(
  'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
  [DEMO.name, DEMO.email, await bcrypt.hash(DEMO.password, config.bcryptRounds)],
);

const readings = sampleReadings();
await query(
  `INSERT INTO readings (user_id, reading_date, slot, value)
   SELECT $1, * FROM unnest($2::date[], $3::text[], $4::int[])`,
  [
    rows[0].id,
    readings.map((reading) => reading.date),
    readings.map((reading) => reading.slot),
    readings.map((reading) => reading.value),
  ],
);
await pool.end();

console.log(`Added ${readings.length} readings for ${DEMO.email} (password: ${DEMO.password}).`);
