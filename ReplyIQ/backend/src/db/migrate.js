import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

import { pool } from '../config/db.js';
import { logger } from '../config/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigrations() {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = (await fs.readdir(migrationsDir))
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
    logger.info({ source: 'db/migrate', file }, 'Running migration');
    await pool.query(sql);
  }

  logger.info({ source: 'db/migrate' }, 'All migrations completed');
}

runMigrations()
  .catch((err) => {
    logger.error({ source: 'db/migrate', err: err.message }, 'Migration failed');
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
