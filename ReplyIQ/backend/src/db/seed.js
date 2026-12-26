import bcrypt from 'bcrypt';

import { pool } from '../config/db.js';
import { logger } from '../config/logger.js';

async function seed() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const existing = await client.query(
      'SELECT id FROM users WHERE email = $1',
      ['owner@aaravs.demo'],
    );

    if (existing.rows.length > 0) {
      logger.info({ source: 'db/seed' }, 'Demo seed already exists, skipping');
      await client.query('ROLLBACK');
      return;
    }

    const tenantRes = await client.query(
      `INSERT INTO tenants (name, slug)
       VALUES ($1, $2)
       RETURNING id, name, slug, widget_key`,
      ["Aarav's Apparel", 'aaravs-apparel'],
    );
    const tenant = tenantRes.rows[0];

    const passwordHash = await bcrypt.hash('DemoPass123!', 10);
    await client.query(
      `INSERT INTO users (tenant_id, email, password_hash, name, role)
       VALUES ($1, $2, $3, $4, 'OWNER')`,
      [tenant.id, 'owner@aaravs.demo', passwordHash, 'Aarav Sharma'],
    );

    for (const channel of ['web', 'whatsapp', 'instagram']) {
      await client.query(
        `INSERT INTO channel_configs (tenant_id, channel, is_enabled)
         VALUES ($1, $2, true)`,
        [tenant.id, channel],
      );
    }

    const kbItems = [
      {
        title: 'Blue Cotton Kurta',
        category: 'product',
        content:
          'Price: ₹1,299. Available sizes: S, M, L, XL. 100% breathable handloom cotton.',
      },
      {
        title: 'Linen Summer Shirt',
        category: 'product',
        content:
          'Price: ₹1,499. Available in White and Olive, sizes M and L.',
      },
      {
        title: 'Delhi & Pan-India Shipping',
        category: 'shipping',
        content:
          'We deliver to Delhi NCR in 2-3 business days and pan-India in 3-5 business days. Free shipping on orders above ₹999.',
      },
      {
        title: 'Return & Exchange Policy',
        category: 'policy',
        content:
          'Easy 7-day size exchange or return for unworn items with tags intact.',
      },
    ];

    for (const item of kbItems) {
      await client.query(
        `INSERT INTO kb_entries (tenant_id, title, category, content)
         VALUES ($1, $2, $3, $4)`,
        [tenant.id, item.title, item.category, item.content],
      );
    }

    const th1 = await client.query(
      `INSERT INTO threads (tenant_id, channel, customer_external_id, customer_name, status, last_message_preview)
       VALUES ($1, 'whatsapp', '+919876543210', 'Rohan', 'AI_ACTIVE', $2)
       RETURNING id`,
      [tenant.id, 'Yes! We deliver to Delhi NCR in 2-3 business days.'],
    );
    await client.query(
      `INSERT INTO messages (tenant_id, thread_id, sender_type, body, delivery_status)
       VALUES ($1, $2, 'CUSTOMER', 'Do you ship to Delhi?', 'DELIVERED')`,
      [tenant.id, th1.rows[0].id],
    );
    await client.query(
      `INSERT INTO messages (tenant_id, thread_id, sender_type, body, ai_confidence, delivery_status)
       VALUES ($1, $2, 'AI', 'Yes! We deliver to Delhi NCR in 2-3 business days.', 0.95, 'SENT')`,
      [tenant.id, th1.rows[0].id],
    );

    const th2 = await client.query(
      `INSERT INTO threads (tenant_id, channel, customer_external_id, customer_name, status, escalation_reason, last_message_preview)
       VALUES ($1, 'instagram', '@meera_shopper', 'Meera', 'NEEDS_HUMAN', $2, $3)
       RETURNING id`,
      [
        tenant.id,
        'Customer requested refund for delayed order #1042',
        'My order #1042 is 8 days late, I want a refund!',
      ],
    );
    await client.query(
      `INSERT INTO messages (tenant_id, thread_id, sender_type, body, delivery_status)
       VALUES ($1, $2, 'CUSTOMER', 'My order #1042 is 8 days late, I want a refund!', 'DELIVERED')`,
      [tenant.id, th2.rows[0].id],
    );
    await client.query(
      `INSERT INTO messages (tenant_id, thread_id, sender_type, body, delivery_status)
       VALUES ($1, $2, 'SYSTEM', 'AI escalated: Customer requested refund for delayed order #1042', 'SENT')`,
      [tenant.id, th2.rows[0].id],
    );

    await client.query('COMMIT');
    logger.info(
      { source: 'db/seed', tenantId: tenant.id },
      'Seeded demo workspace Aarav\'s Apparel (owner@aaravs.demo / DemoPass123!)',
    );
  } catch (err) {
    await client.query('ROLLBACK');
    logger.error({ source: 'db/seed', err: err.message }, 'Seed failed');
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
