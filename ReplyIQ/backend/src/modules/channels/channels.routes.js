import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';

import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import {
  handleGetChannels,
  handleSimulate,
  handleToggleChannel,
  handleWidgetGetThread,
  handleWidgetPostMessage,
} from './channels.controller.js';

export const channelRoutes = Router();
export const widgetRoutes = Router();

const toggleSchema = z.object({
  isEnabled: z.boolean(),
});

const simulateSchema = z.object({
  channel: z.enum(['whatsapp', 'instagram']),
  customerExternalId: z.string().trim().min(1).max(255),
  customerName: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(2000),
  externalMessageId: z.string().trim().max(255).optional(),
});

const widgetMessageSchema = z.object({
  customerExternalId: z.string().trim().min(1).max(255),
  customerName: z.string().trim().min(1).max(120),
  body: z.string().trim().min(1).max(2000),
  externalMessageId: z.string().trim().max(255).optional(),
});

const widgetLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many chat messages. Please slow down.',
    },
  },
});

channelRoutes.use(requireAuth);
channelRoutes.get('/', handleGetChannels);
channelRoutes.patch('/:channel', validateBody(toggleSchema), handleToggleChannel);
channelRoutes.post('/simulate', validateBody(simulateSchema), handleSimulate);

widgetRoutes.use(widgetLimiter);
widgetRoutes.post(
  '/:widgetKey/messages',
  validateBody(widgetMessageSchema),
  handleWidgetPostMessage,
);
widgetRoutes.get(
  '/:widgetKey/threads/:customerExternalId',
  handleWidgetGetThread,
);
