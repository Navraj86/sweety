import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// The one .env file lives at the repository root. Variables that are already
// set (by Docker, for example) take precedence over it.
const envFile = fileURLToPath(new URL('../../.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const isTest = process.env.NODE_ENV === 'test';

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. See .env.example.`);
  }
  return value;
}

export const config = {
  isTest,
  port: Number(process.env.API_PORT ?? 5050),
  databaseUrl: required(isTest ? 'TEST_DATABASE_URL' : 'DATABASE_URL'),
  redisUrl: process.env.REDIS_URL || null, // the cache is optional
  jwtSecret: isTest ? 'test-secret' : required('JWT_SECRET'),
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  bcryptRounds: isTest ? 4 : 12,
};
