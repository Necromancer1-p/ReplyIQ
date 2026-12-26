import { z } from 'zod';

import { AppError } from '../../middleware/errorHandler.js';
import * as kbService from './kb.service.js';

const categoryEnum = z.enum(['product', 'shipping', 'policy', 'faq']);
const uuidSchema = z.string().uuid('Invalid Knowledge Base entry ID');

export async function handleListEntries(req, res, next) {
  try {
    let category;
    if (req.query.category !== undefined) {
      const parsed = categoryEnum.safeParse(req.query.category);
      if (!parsed.success) {
        return next(
          new AppError(400, 'VALIDATION_ERROR', 'Invalid category filter'),
        );
      }
      category = parsed.data;
    }

    const entries = await kbService.listEntries(req.user.tenantId, category);
    return res.status(200).json({ entries });
  } catch (err) {
    return next(err);
  }
}

export async function handleCreateEntry(req, res, next) {
  try {
    const entry = await kbService.createEntry(req.user.tenantId, req.body);
    return res.status(201).json({ entry });
  } catch (err) {
    return next(err);
  }
}

export async function handleUpdateEntry(req, res, next) {
  try {
    const idCheck = uuidSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      return next(
        new AppError(400, 'VALIDATION_ERROR', idCheck.error.issues[0].message),
      );
    }

    const entry = await kbService.updateEntry(
      req.user.tenantId,
      idCheck.data,
      req.body,
    );
    return res.status(200).json({ entry });
  } catch (err) {
    return next(err);
  }
}

export async function handleDeleteEntry(req, res, next) {
  try {
    const idCheck = uuidSchema.safeParse(req.params.id);
    if (!idCheck.success) {
      return next(
        new AppError(400, 'VALIDATION_ERROR', idCheck.error.issues[0].message),
      );
    }

    const result = await kbService.deleteEntry(req.user.tenantId, idCheck.data);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}
