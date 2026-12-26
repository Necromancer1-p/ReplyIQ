import { z } from 'zod';

import { AppError } from '../../middleware/errorHandler.js';
import * as inboxService from './inbox.service.js';

const uuidSchema = z.string().uuid('Invalid thread ID');
const statusEnum = z.enum([
  'AI_ACTIVE',
  'NEEDS_HUMAN',
  'HUMAN_ACTIVE',
  'RESOLVED',
]);
const channelEnum = z.enum(['web', 'whatsapp', 'instagram']);

function parseThreadId(rawId) {
  const check = uuidSchema.safeParse(rawId);
  if (!check.success) {
    throw new AppError(400, 'VALIDATION_ERROR', check.error.issues[0].message);
  }
  return check.data;
}

export async function handleListThreads(req, res, next) {
  try {
    const filters = {};
    if (req.query.status) {
      const parsed = statusEnum.safeParse(req.query.status);
      if (!parsed.success) {
        return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid status'));
      }
      filters.status = parsed.data;
    }
    if (req.query.channel) {
      const parsed = channelEnum.safeParse(req.query.channel);
      if (!parsed.success) {
        return next(new AppError(400, 'VALIDATION_ERROR', 'Invalid channel'));
      }
      filters.channel = parsed.data;
    }
    if (typeof req.query.search === 'string') {
      filters.search = req.query.search;
    }

    const threads = await inboxService.listThreads(req.user.tenantId, filters);
    return res.status(200).json({ threads });
  } catch (err) {
    return next(err);
  }
}

export async function handleGetThreadDetail(req, res, next) {
  try {
    const threadId = parseThreadId(req.params.id);
    const detail = await inboxService.getThreadDetail(
      req.user.tenantId,
      threadId,
    );
    return res.status(200).json(detail);
  } catch (err) {
    return next(err);
  }
}

export async function handleTakeover(req, res, next) {
  try {
    const threadId = parseThreadId(req.params.id);
    const thread = await inboxService.takeoverThread(
      req.user.tenantId,
      threadId,
    );
    return res.status(200).json({ thread });
  } catch (err) {
    return next(err);
  }
}

export async function handleResumeAi(req, res, next) {
  try {
    const threadId = parseThreadId(req.params.id);
    const thread = await inboxService.resumeAiThread(
      req.user.tenantId,
      threadId,
    );
    return res.status(200).json({ thread });
  } catch (err) {
    return next(err);
  }
}

export async function handleResolve(req, res, next) {
  try {
    const threadId = parseThreadId(req.params.id);
    const thread = await inboxService.resolveThread(
      req.user.tenantId,
      threadId,
    );
    return res.status(200).json({ thread });
  } catch (err) {
    return next(err);
  }
}

export async function handleSendMessage(req, res, next) {
  try {
    const threadId = parseThreadId(req.params.id);
    const message = await inboxService.sendHumanReply(
      req.user.tenantId,
      threadId,
      req.body.body,
    );
    return res.status(201).json({ message });
  } catch (err) {
    return next(err);
  }
}

export async function handleGetTelemetry(req, res, next) {
  try {
    const telemetry = await inboxService.getTelemetry(req.user.tenantId);
    return res.status(200).json({ telemetry });
  } catch (err) {
    return next(err);
  }
}
