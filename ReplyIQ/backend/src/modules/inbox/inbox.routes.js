import { Router } from 'express';
import { z } from 'zod';

import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import {
  handleGetThreadDetail,
  handleListThreads,
  handleResolve,
  handleResumeAi,
  handleSendMessage,
  handleTakeover,
} from './inbox.controller.js';

const router = Router();

const sendMessageSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, 'Message body is required')
    .max(2000, 'Message body cannot exceed 2000 characters'),
});

router.use(requireAuth);

router.get('/', handleListThreads);
router.get('/:id', handleGetThreadDetail);
router.post('/:id/takeover', handleTakeover);
router.post('/:id/resume-ai', handleResumeAi);
router.post('/:id/resolve', handleResolve);
router.post('/:id/messages', validateBody(sendMessageSchema), handleSendMessage);

export default router;
