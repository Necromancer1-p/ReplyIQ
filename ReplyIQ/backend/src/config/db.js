import pg from 'pg';

import { env } from './env.js';
import { logger } from './logger.js';

const { Pool } = pg;

const needsSsl =
  env.NODE_ENV === 'production' ||
  env.DATABASE_URL.includes('sslmode=require') ||
  env.DATABASE_URL.includes('aivencloud.com') ||
  env.DATABASE_URL.includes('neon.tech') ||
  env.DATABASE_URL.includes('supabase.co');

function buildConnectionString(rawUrl, useSsl) {
  if (!useSsl) return rawUrl;
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete('sslmode');
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export const pool = new Pool({
  connectionString: buildConnectionString(env.DATABASE_URL, needsSsl),
  ssl: needsSsl ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  logger.error({ source: 'config/db', err: err.message }, 'PostgreSQL pool error');
});

export function query(text, params) {
  return pool.query(text, params);
}
