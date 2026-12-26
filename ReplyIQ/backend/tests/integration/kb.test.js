import jwt from 'jsonwebtoken';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockQuery = vi.fn();
const mockEmbedText = vi.fn();

vi.mock('../../src/config/db.js', () => ({
  query: mockQuery,
  pool: { connect: vi.fn() },
}));

vi.mock('../../src/config/gemini.js', () => ({
  embedText: mockEmbedText,
}));

const { env } = await import('../../src/config/env.js');
const { createApp } = await import('../../src/app.js');

const app = createApp();
const token = jwt.sign(
  { userId: 'u-1', tenantId: 't-1', role: 'OWNER' },
  env.JWT_SECRET,
  { expiresIn: '1h' },
);

describe('Knowledge Base API integration', () => {
  beforeEach(() => {
    mockQuery.mockReset();
    mockEmbedText.mockReset();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/kb-entries');
    expect(res.status).toBe(401);
  });

  it('validates POST /api/kb-entries body', async () => {
    const res = await request(app)
      .post('/api/kb-entries')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'A', category: 'product', content: 'hi' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('lists and creates KB entries for authenticated tenant', async () => {
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: 'kb-1',
          title: 'Blue Cotton Kurta',
          category: 'product',
          content: 'Price: ₹1,299.',
          created_at: '2026-12-26T10:00:00.000Z',
          updated_at: '2026-12-26T10:00:00.000Z',
        },
      ],
    });

    const listRes = await request(app)
      .get('/api/kb-entries')
      .set('Authorization', `Bearer ${token}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.entries).toHaveLength(1);

    mockEmbedText.mockResolvedValueOnce(null);
    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          id: 'kb-2',
          title: 'Delhi Shipping',
          category: 'shipping',
          content: '3-5 business days.',
          created_at: '2026-12-26T10:05:00.000Z',
          updated_at: '2026-12-26T10:05:00.000Z',
        },
      ],
    });

    const createRes = await request(app)
      .post('/api/kb-entries')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Delhi Shipping',
        category: 'shipping',
        content: '3-5 business days.',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.entry.title).toBe('Delhi Shipping');
  });
});
