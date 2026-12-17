import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { requireAuth } from './middleware/requireAuth.js';
import { authRouter } from './routes/auth.js';
import { readingsRouter } from './routes/readings.js';
import { reportsRouter } from './routes/reports.js';

export const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/readings', requireAuth, readingsRouter);
app.use('/api/reports', requireAuth, reportsRouter);

app.use('/api', notFound);

// In production the API also serves the built client. Vite does this in development.
const clientDir = fileURLToPath(new URL('../../client/dist', import.meta.url));
if (existsSync(clientDir)) {
  app.use(express.static(clientDir));
  app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: clientDir }));
}

app.use(errorHandler);
