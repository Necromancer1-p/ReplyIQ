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

describe('Auth & Health API integration', () => {
  beforeEach(() => {
    mockQuery.mockReset();
  });

  it('GET /health returns 200 when database is connected', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ '?column?': 1 }] });

    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', database: 'connected' });
  });

  it('POST /api/auth/signup returns 400 validation error on weak password', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      businessName: 'My Shop',
      ownerName: 'Owner',
      email: 'owner@myshop.com',
      password: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/auth/me returns 401 without token and 200 with valid JWT', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);
    expect(unauth.body.error.code).toBe('UNAUTHORIZED');

    const token = jwt.sign(
      { userId: 'u-1', tenantId: 't-1', role: 'OWNER' },
      env.JWT_SECRET,
      { expiresIn: '1h' },
    );

    mockQuery.mockResolvedValueOnce({
      rows: [
        {
          user_id: 'u-1',
          email: 'owner@aaravs.demo',
          user_name: 'Aarav Sharma',
          role: 'OWNER',
          tenant_id: 't-1',
          tenant_name: "Aarav's Apparel",
          slug: 'aaravs-apparel',
          widget_key: 'wk-1',
        },
      ],
    });

    const authed = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(authed.status).toBe(200);
    expect(authed.body.user.email).toBe('owner@aaravs.demo');
    expect(authed.body.tenant.slug).toBe('aaravs-apparel');
  });
});
