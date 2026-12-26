import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z
    .string()
    .min(16, 'JWT_SECRET must be at least 16 characters'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  GEMINI_API_KEY: z.string().optional().default(''),
});

const parsed = envSchema.safeParse({
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL:
    process.env.DATABASE_URL ??
    (process.env.NODE_ENV === 'test'
      ? 'postgresql://postgres:postgres@localhost:5432/replyiq_test'
      : undefined),
  JWT_SECRET:
    process.env.JWT_SECRET ??
    (process.env.NODE_ENV === 'test'
      ? 'test-only-jwt-secret-at-least-32-chars'
      : undefined),
  CORS_ORIGIN: process.env.CORS_ORIGIN,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
});

if (!parsed.success) {
  console.error(
    'Invalid environment variables:',
    parsed.error.flatten().fieldErrors,
  );
  process.exit(1);
}

if (
  parsed.data.NODE_ENV === 'production' &&
  parsed.data.JWT_SECRET.length < 32
) {
  console.error('JWT_SECRET must be at least 32 characters in production');
  process.exit(1);
}

export const env = parsed.data;
