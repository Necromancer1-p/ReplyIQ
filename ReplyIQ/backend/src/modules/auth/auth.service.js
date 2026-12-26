import crypto from 'crypto';

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import { pool, query } from '../../config/db.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { AppError } from '../../middleware/errorHandler.js';

function createSlug(businessName) {
  const base = businessName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base || 'workspace'}-${suffix}`;
}

function signToken({ userId, tenantId, role }) {
  return jwt.sign({ userId, tenantId, role }, env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

function formatAuthPayload(userRow, tenantRow) {
  return {
    user: {
      id: userRow.id,
      email: userRow.email,
      name: userRow.name,
      role: userRow.role,
    },
    tenant: {
      id: tenantRow.id,
      name: tenantRow.name,
      slug: tenantRow.slug,
      widgetKey: tenantRow.widget_key,
    },
  };
}

export async function signup({ businessName, ownerName, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await query('SELECT id FROM users WHERE email = $1', [
    normalizedEmail,
  ]);
  if (existing.rows.length > 0) {
    throw new AppError(
      409,
      'EMAIL_EXISTS',
      'An account with this email already exists',
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const slug = createSlug(businessName);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const tenantRes = await client.query(
      `INSERT INTO tenants (name, slug)
       VALUES ($1, $2)
       RETURNING id, name, slug, widget_key`,
      [businessName.trim(), slug],
    );
    const tenantRow = tenantRes.rows[0];

    const userRes = await client.query(
      `INSERT INTO users (tenant_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, $4, 'OWNER')
       RETURNING id, email, name, role`,
      [tenantRow.id, normalizedEmail, passwordHash, ownerName.trim()],
    );
    const userRow = userRes.rows[0];

    for (const channel of ['web', 'whatsapp', 'instagram']) {
      await client.query(
        `INSERT INTO channel_configs (tenant_id, channel, is_enabled)
         VALUES ($1, $2, true)`,
        [tenantRow.id, channel],
      );
    }

    await client.query('COMMIT');

    const token = signToken({
      userId: userRow.id,
      tenantId: tenantRow.id,
      role: userRow.role,
    });

    logger.info(
      { source: 'auth/signup', tenantId: tenantRow.id, userId: userRow.id },
      'Workspace and owner account created',
    );

    return {
      token,
      ...formatAuthPayload(userRow, tenantRow),
    };
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      throw new AppError(
        409,
        'EMAIL_EXISTS',
        'An account with this email already exists',
      );
    }
    throw err;
  } finally {
    client.release();
  }
}

export async function login({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await query(
    `SELECT u.id AS user_id, u.email, u.name AS user_name, u.password_hash, u.role,
            t.id AS tenant_id, t.name AS tenant_name, t.slug, t.widget_key
     FROM users u
     JOIN tenants t ON t.id = u.tenant_id
     WHERE u.email = $1`,
    [normalizedEmail],
  );

  if (result.rows.length === 0) {
    logger.warn({ source: 'auth/login' }, 'Login failed: unknown email');
    throw new AppError(
      401,
      'INVALID_CREDENTIALS',
      'Invalid email or password',
    );
  }

  const row = result.rows[0];
  const valid = await bcrypt.compare(password, row.password_hash);
  if (!valid) {
    logger.warn(
      { source: 'auth/login', tenantId: row.tenant_id },
      'Login failed: invalid password',
    );
    throw new AppError(
      401,
      'INVALID_CREDENTIALS',
      'Invalid email or password',
    );
  }

  const token = signToken({
    userId: row.user_id,
    tenantId: row.tenant_id,
    role: row.role,
  });

  logger.info(
    { source: 'auth/login', tenantId: row.tenant_id, userId: row.user_id },
    'Owner logged in',
  );

  return {
    token,
    ...formatAuthPayload(
      {
        id: row.user_id,
        email: row.email,
        name: row.user_name,
        role: row.role,
      },
      {
        id: row.tenant_id,
        name: row.tenant_name,
        slug: row.slug,
        widget_key: row.widget_key,
      },
    ),
  };
}

export async function getMe({ userId, tenantId }) {
  const result = await query(
    `SELECT u.id AS user_id, u.email, u.name AS user_name, u.role,
            t.id AS tenant_id, t.name AS tenant_name, t.slug, t.widget_key
     FROM users u
     JOIN tenants t ON t.id = u.tenant_id
     WHERE u.id = $1 AND u.tenant_id = $2`,
    [userId, tenantId],
  );

  if (result.rows.length === 0) {
    throw new AppError(401, 'UNAUTHORIZED', 'Session is no longer valid');
  }

  const row = result.rows[0];
  return formatAuthPayload(
    {
      id: row.user_id,
      email: row.email,
      name: row.user_name,
      role: row.role,
    },
    {
      id: row.tenant_id,
      name: row.tenant_name,
      slug: row.slug,
      widget_key: row.widget_key,
    },
  );
}
