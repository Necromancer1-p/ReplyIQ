import pino from 'pino';

export const logger = pino({
  level: process.env.NODE_ENV === 'test' ? 'silent' : 'info',
  redact: {
    paths: [
      'password',
      'passwordHash',
      'password_hash',
      'token',
      'authorization',
      'req.headers.authorization',
      'JWT_SECRET',
      'GEMINI_API_KEY',
      'DATABASE_URL',
    ],
    censor: '[REDACTED]',
  },
});
