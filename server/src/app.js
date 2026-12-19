import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bugRoutes } from './routes/bugs.js';
import { bugRepository } from './repositories/bugs.js';
import { errorHandler } from './middleware/errors.js';

export function createApp({ repository = bugRepository, clientOrigin } = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (clientOrigin) app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/bugs', bugRoutes(repository));
  app.use('/api', (req, res) => res.status(404).json({ message: 'API endpoint not found.' }));

  // One-process production deployment: npm run build && npm start.
  const dist = fileURLToPath(new URL('../../client/dist/', import.meta.url));
  if (existsSync(dist)) app.use(express.static(dist));

  app.use((req, res) => res.status(404).json({ message: 'Not found.' }));
  app.use(errorHandler);
  return app;
}
