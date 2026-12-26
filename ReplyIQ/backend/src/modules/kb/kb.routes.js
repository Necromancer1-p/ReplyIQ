import { Router } from 'express';
import { z } from 'zod';

import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import {
  handleCreateEntry,
  handleDeleteEntry,
  handleListEntries,
  handleUpdateEntry,
} from './kb.controller.js';

const router = Router();

const categoryEnum = z.enum(['product', 'shipping', 'policy', 'faq']);

const createEntrySchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Title must be 2 to 200 characters')
    .max(200, 'Title must be 2 to 200 characters'),
  category: categoryEnum,
  content: z
    .string()
    .trim()
    .min(5, 'Content must be 5 to 5000 characters')
    .max(5000, 'Content must be 5 to 5000 characters'),
});

const updateEntrySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, 'Title must be 2 to 200 characters')
      .max(200, 'Title must be 2 to 200 characters')
      .optional(),
    category: categoryEnum.optional(),
    content: z
      .string()
      .trim()
      .min(5, 'Content must be 5 to 5000 characters')
      .max(5000, 'Content must be 5 to 5000 characters')
      .optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.category !== undefined ||
      data.content !== undefined,
    { message: 'At least one field must be provided' },
  );

router.use(requireAuth);

router.get('/', handleListEntries);
router.post('/', validateBody(createEntrySchema), handleCreateEntry);
router.patch('/:id', validateBody(updateEntrySchema), handleUpdateEntry);
router.delete('/:id', handleDeleteEntry);

export default router;
