import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockQuery = vi.fn();

vi.mock('../../src/config/db.js', () => ({
  query: mockQuery,
  pool: { connect: vi.fn() },
}));

const { env } = await import('../../src/config/env.js');
const { createApp } = await import('../../src/app.js');

const app = createApp();
const token = jwt.sign(
  { userId: 'u-1', tenantId: 't-1', role: 'OWNER' },
  env.JWT_SECRET,
  { expiresIn: '1h' },
);

describe('Inbox, Telemetry & Channels API integration', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('GET /api/telemetry returns live counts for authenticated tenant', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          open_count: 5,
          ai_handling_count: 3,
          needs_human_count: 2,
          human_active_count: 0,
          resolved_count: 10,
        },
      ],
    });

    const res = await request(app)
      .get('/api/telemetry')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.telemetry).toEqual({
      openCount: 5,
      aiHandlingCount: 3,
      needsHumanCount: 2,
      humanActiveCount: 0,
      resolvedCount: 10,
    });
  });

  it('POST /api/threads/:id/takeover transitions thread to HUMAN_ACTIVE', async () => {
    const threadId = '00000000-0000-0000-0000-000000000010';
    mockQuery
      .mockResolvedValueOnce({
        rows: [
          {
            id: threadId,
            channel: 'whatsapp',
            customer_external_id: '+919876543210',
            customer_name: 'Rohan',
            status: 'HUMAN_ACTIVE',
            escalation_reason: null,
            last_message_preview: 'Hi',
            last_message_at: '2026-12-26T10:00:00.000Z',
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'm-sys',
            sender_type: 'SYSTEM',
            body: 'Owner took over conversation',
            ai_confidence: null,
            delivery_status: 'SENT',
            created_at: '2026-12-26T10:01:00.000Z',
          },
        ],
      })
      .mockResolvedValueOnce({ rows: [{}] });

    const res = await request(app)
      .post(`/api/threads/${threadId}/takeover`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.thread.status).toBe('HUMAN_ACTIVE');
  });

  it('GET /api/channels returns widgetKey and channel configs', async () => {
    mockQuery
      .mockResolvedValueOnce({ rows: [{ widget_key: 'wk-1' }] })
      .mockResolvedValueOnce({
        rows: [
          { channel: 'web', is_enabled: true },
          { channel: 'whatsapp', is_enabled: true },
          { channel: 'instagram', is_enabled: true },
        ],
      });

    const res = await request(app)
      .get('/api/channels')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.widgetKey).toBe('wk-1');
    expect(res.body.channels).toHaveLength(3);
  });

  it('POST /api/channels/simulate rejects disabled channel with 403', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ is_enabled: false }] });

    const res = await request(app)
      .post('/api/channels/simulate')
      .set('Authorization', `Bearer ${token}`)
      .send({
        channel: 'whatsapp',
        customerExternalId: '+919876543210',
        customerName: 'Rohan',
        body: 'Hello?',
      });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CHANNEL_DISABLED');
  });
});
