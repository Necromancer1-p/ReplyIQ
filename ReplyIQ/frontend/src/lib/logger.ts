type LogLevel = 'info' | 'warn' | 'error';

const SENSITIVE_KEYS = new Set([
  'password',
  'passwordHash',
  'token',
  'authorization',
  'secret',
  'apiKey',
  'email',
]);

function sanitizeMeta(
  meta?: Record<string, unknown>,
): Record<string, unknown> | undefined {
  if (!meta) return undefined;

  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    if (SENSITIVE_KEYS.has(key)) {
      clean[key] = '[REDACTED]';
    } else if (value instanceof Error) {
      clean[key] = { name: value.name, message: value.message };
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

function emit(
  level: LogLevel,
  source: string,
  message: string,
  meta?: Record<string, unknown>,
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    source,
    message,
    ...(meta ? { meta: sanitizeMeta(meta) } : {}),
  };

  if (level === 'error') {
    console.error('[ReplyIQ]', entry);
  } else if (level === 'warn') {
    console.warn('[ReplyIQ]', entry);
  } else if (process.env.NODE_ENV !== 'production') {
    console.info('[ReplyIQ]', entry);
  }
}

export const logger = {
  info: (source: string, message: string, meta?: Record<string, unknown>) =>
    emit('info', source, message, meta),
  warn: (source: string, message: string, meta?: Record<string, unknown>) =>
    emit('warn', source, message, meta),
  error: (source: string, message: string, meta?: Record<string, unknown>) =>
    emit('error', source, message, meta),
};
