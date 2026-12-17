import pg from 'pg';
import { config } from './config.js';

// By default pg turns a DATE into a JavaScript Date at local midnight, which can
// shift it by a day. A reading's date is a calendar day, so keep it as 'YYYY-MM-DD'.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

export const pool = new pg.Pool({ connectionString: config.databaseUrl });

export const query = (text, params) => pool.query(text, params);
