import pino from 'pino';

const isDev =
  process.env.NODE_ENV !== 'production' && process.env.NODE_ENV !== 'test';

export const logger = pino({
  level: process.env.NODE_ENV === 'test' ? 'silent' : 'info',
  ...(isDev
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:HH:MM:ss',
            ignore: 'pid,hostname',
          },
        },
      }
    : {}),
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
