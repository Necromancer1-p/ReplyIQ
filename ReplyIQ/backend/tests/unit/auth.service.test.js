import bcrypt from 'bcrypt';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockQuery = vi.fn();
const mockClientQuery = vi.fn();
const mockRelease = vi.fn();
const mockConnect = vi.fn(async () => ({
  query: mockClientQuery,
  release: mockRelease,
}));

vi.mock('../../src/config/db.js', () => ({
  query: mockQuery,
  pool: { connect: mockConnect },
}));

const { signup, login, getMe } = await import(
  '../../src/modules/auth/auth.service.js'
);

describe('auth.service', () => {
  beforeEach(() => {
    mockQuery.mockReset();
    mockClientQuery.mockReset();
    mockRelease.mockReset();
  });

  it('creates tenant, owner, and default channels on signup', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });
    mockClientQuery
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({
        rows: [
          {
            id: 't-1',
            name: "Aarav's Apparel",
            slug: 'aaravs-apparel-abc123',
            widget_key: 'wk-1',
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'u-1',
            email: 'aarav@shop.demo',
            name: 'Aarav Sharma',
            role: 'OWNER',
          },
        ],
      })
      .mockResolvedValue({}); // channel_configs + COMMIT

    const res = await signup({
      businessName: "Aarav's Apparel",
      ownerName: 'Aarav Sharma',
      email: 'Aarav@shop.demo',
      password: 'StrongPassword123',
    });

    expect(res.token).toBeTruthy();
    expect(res.user.email).toBe('aarav@shop.demo');
    expect(res.tenant.widgetKey).toBe('wk-1');
    expect(mockRelease).toHaveBeenCalledTimes(1);
  });

  it('rejects duplicate email on signup with 409', async () => {
    mockQuery.mockResolvedValueOnce({ rows: [{ id: 'u-existing' }] });

    await expect(
      signup({
        businessName: 'Shop',
        ownerName: 'Owner',
        email: 'dup@shop.demo',
        password: 'StrongPassword123',
      }),
    ).rejects.toMatchObject({
      status: 409,
      code: 'EMAIL_EXISTS',
    });
  });

  it('authenticates valid credentials on login and loads session in getMe', async () => {
    const hash = await bcrypt.hash('DemoPass123!', 10);
    mockQuery
      .mockResolvedValueOnce({
        rows: [
          {
            user_id: 'u-1',
            email: 'owner@aaravs.demo',
            user_name: 'Aarav Sharma',
            password_hash: hash,
            role: 'OWNER',
            tenant_id: 't-1',
            tenant_name: "Aarav's Apparel",
            slug: 'aaravs-apparel',
            widget_key: 'wk-1',
          },
        ],
      })
      .mockResolvedValueOnce({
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

    const loginRes = await login({
      email: 'owner@aaravs.demo',
      password: 'DemoPass123!',
    });
    expect(loginRes.token).toBeTruthy();
    expect(loginRes.user.role).toBe('OWNER');

    const meRes = await getMe({ userId: 'u-1', tenantId: 't-1' });
    expect(meRes.tenant.name).toBe("Aarav's Apparel");
  });
});
