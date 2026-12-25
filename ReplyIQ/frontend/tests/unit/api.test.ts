import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiRequestError, apiRequest } from '@/services/api';

describe('apiRequest', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('parses standard API error responses into ApiRequestError', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: {
            code: 'THREAD_NOT_FOUND',
            message: 'Thread not found',
          },
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await expect(apiRequest('/api/threads/missing')).rejects.toEqual(
      expect.objectContaining<Partial<ApiRequestError>>({
        name: 'ApiRequestError',
        code: 'THREAD_NOT_FOUND',
        message: 'Thread not found',
        status: 404,
      }),
    );
  });
});
