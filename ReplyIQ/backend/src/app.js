import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';

import { query } from './config/db.js';
import { env } from './config/env.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import {
  channelRoutes,
  widgetRoutes,
} from './modules/channels/channels.routes.js';
import { handleGetTelemetry } from './modules/inbox/inbox.controller.js';
import inboxRoutes from './modules/inbox/inbox.routes.js';
import kbRoutes from './modules/kb/kb.routes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please slow down.',
      },
    },
  });

  app.use('/api', generalLimiter);

  app.get('/health', async (_req, res) => {
    try {
      await query('SELECT 1');
      return res.status(200).json({ status: 'ok', database: 'connected' });
    } catch {
      return res.status(503).json({
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Database connection unavailable',
        },
      });
    }
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/kb-entries', kbRoutes);
  app.use('/api/threads', inboxRoutes);
  app.get('/api/telemetry', requireAuth, handleGetTelemetry);
  app.use('/api/channels', channelRoutes);
  app.use('/api/widget', widgetRoutes);

  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
      },
    });
  });

  app.use(errorHandler);

  return app;
}
