import { readFile } from 'node:fs/promises';
import pg from 'pg';

/** Creates the test database if needed and gives it a fresh schema. */
export default async function setup() {
  process.env.NODE_ENV = 'test';
  const { config } = await import('../src/config.js');

  const testUrl = new URL(config.databaseUrl);
  const name = testUrl.pathname.slice(1);
  // The tables are dropped below, so refuse to touch anything that is not a test database.
  if (!name.endsWith('_test')) {
    throw new Error(`TEST_DATABASE_URL must name a database ending in "_test", got "${name}".`);
  }

  const adminUrl = new URL(testUrl);
  adminUrl.pathname = '/postgres';
  const admin = new pg.Client({ connectionString: adminUrl.href });
  await admin.connect();
  const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
  if (rowCount === 0) await admin.query(`CREATE DATABASE ${admin.escapeIdentifier(name)}`);
  await admin.end();

  const db = new pg.Client({ connectionString: testUrl.href });
  await db.connect();
  await db.query('DROP TABLE IF EXISTS patient_doctors, readings, users');
  await db.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  await db.end();
}
