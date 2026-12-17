import { setTimeout } from 'node:timers/promises';
import { createClient } from 'redis';
import { config } from './config.js';

// Keeps finished reports in Redis. The app never depends on it: without Redis, or
// while it is down, every report simply comes from PostgreSQL.
//
// Each user has a version number, and it is part of the key of all their reports.
// Raising it when a reading changes puts every old report out of reach at once. It also
// covers a report that was being built at that moment: it is saved under the old number.

const REPORT_SECONDS = 10 * 60;
const PREFIX = config.isTest ? 'sweety-test' : 'sweety';
const versionKey = (userId) => `${PREFIX}:version:${userId}`;

const client = config.redisUrl ? connect(config.redisUrl) : null;

// Users whose readings changed while Redis could not be told.
const outdated = new Set();

function connect(url) {
  const redis = createClient({
    url,
    disableOfflineQueue: true, // fail at once instead of waiting for Redis to return
    commandOptions: { timeout: 500, rejectInFlight: true }, // also when Redis hangs
    socket: { connectTimeout: 2000, reconnectStrategy: (tries) => Math.min(tries * 200, 5000) },
  });
  let isDown = false;
  redis.on('error', (err) => {
    if (!isDown) console.warn(`Redis is not available, so reports are not cached: ${err.message}`);
    isDown = true;
  });
  redis.on('ready', () => {
    isDown = false;
  });
  redis.connect().catch(() => {}); // already reported above
  return redis;
}

/** Removes everything this app has saved, and nothing else. Used by the tests. */
export async function clearCache() {
  if (!client) return;
  for (let wait = 0; !client.isReady; wait += 50) {
    if (wait > 3000) throw new Error('Redis is not running. Start it with "npm run db:up".');
    await setTimeout(50);
  }
  for await (const keys of client.scanIterator({ MATCH: `${PREFIX}:*` })) {
    if (keys.length > 0) await client.del(keys);
  }
}

/** Call this after every change to a user's readings. */
export async function forgetReports(userId) {
  if (!client) return;
  try {
    await client.incr(versionKey(userId));
    outdated.delete(userId);
  } catch {
    outdated.add(userId);
  }
}

/** The key a report is kept under, or null when the cache cannot be used right now. */
async function findKey(userId, name) {
  if (!client?.isReady) return null;
  if (outdated.has(userId)) await forgetReports(userId);
  if (outdated.has(userId)) return null;
  const version = (await client.get(versionKey(userId))) ?? 0;
  return `${PREFIX}:report:${userId}:${version}:${name}`;
}

/** Returns the saved report, or builds it and saves it for next time. */
export async function cachedReport(userId, name, build) {
  let key = null;
  try {
    key = await findKey(userId, name);
    const saved = key && (await client.get(key));
    if (saved) return { report: JSON.parse(saved), isCached: true };
  } catch {
    key = null;
  }

  const report = await build();
  if (key) {
    await client.set(key, JSON.stringify(report), { EX: REPORT_SECONDS }).catch(() => {});
  }
  return { report, isCached: false };
}
