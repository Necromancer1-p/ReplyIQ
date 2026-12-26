import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';

import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import {
  handleGetMe,
  handleLogin,
  handleSignup,
} from './auth.controller.js';

const router = Router();

const strictAuthLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many authentication attempts. Please try again shortly.',
    },
  },
});

const signupSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, 'Business name must be 2 to 120 characters')
    .max(120, 'Business name must be 2 to 120 characters'),
  ownerName: z
    .string()
    .trim()
    .min(2, 'Owner name must be 2 to 120 characters')
    .max(120, 'Owner name must be 2 to 120 characters'),
  email: z.string().trim().email('Valid email is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

router.post(
  '/signup',
  strictAuthLimiter,
  validateBody(signupSchema),
  handleSignup,
);
router.post(
  '/login',
  strictAuthLimiter,
  validateBody(loginSchema),
  handleLogin,
);
router.get('/me', requireAuth, handleGetMe);

export default router;
