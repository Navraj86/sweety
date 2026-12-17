import { existsSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { requireRole } from './middleware/requireAuth.js';
import { authRouter } from './routes/auth.js';
import { doctorsRouter } from './routes/doctors.js';
import { patientsRouter } from './routes/patients.js';
import { readingsRouter } from './routes/readings.js';
import { reportsRouter } from './routes/reports.js';

export const app = express();

app.disable('x-powered-by');
app.use(compression());
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/readings', requireRole('patient'), readingsRouter);
app.use('/api/reports', requireRole('patient'), reportsRouter);
app.use('/api/doctors', requireRole('patient'), doctorsRouter);
app.use('/api/patients', requireRole('doctor'), patientsRouter);

app.use('/api', notFound);

// In production the API also serves the built client. Vite does this in development.
const clientDir = fileURLToPath(new URL('../../client/dist', import.meta.url));
if (existsSync(clientDir)) {
  // Built files carry a hash of their content in the name, so browsers may keep them.
  app.use('/assets', express.static(`${clientDir}/assets`, { immutable: true, maxAge: '1y' }));
  app.use(express.static(clientDir));
  // Every page is index.html. A path with a file extension is a missing file, not a page.
  app.get('/{*path}', (req, res) => {
    if (extname(req.path)) res.sendStatus(404);
    else res.sendFile('index.html', { root: clientDir });
  });
}

app.use(errorHandler);
