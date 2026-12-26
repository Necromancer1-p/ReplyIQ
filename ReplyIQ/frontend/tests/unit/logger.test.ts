import { afterEach, describe, expect, it, vi } from 'vitest';

import { logger } from '@/lib/logger';

describe('logger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs error origin source and redacts sensitive fields', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    logger.error('services/api', 'Request failed', {
      path: '/api/auth/login',
      status: 401,
      password: 'secret-password',
      token: 'secret-jwt',
    });

    expect(errorSpy).toHaveBeenCalledTimes(1);
    const [prefix, payload] = errorSpy.mock.calls[0];
    expect(prefix).toBe('[ReplyIQ]');
    expect(payload).toMatchObject({
      level: 'error',
      source: 'services/api',
      message: 'Request failed',
      meta: {
        path: '/api/auth/login',
        status: 401,
        password: '[REDACTED]',
        token: '[REDACTED]',
      },
    });
  });
});
