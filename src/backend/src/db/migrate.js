import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrations() {
  console.log('[Migration] Initializing database...');
  await db.init();

  if (db.mode === 'postgres') {
    const schemaPath = path.resolve(__dirname, 'schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    console.log('[Migration] Applying PostgreSQL schema...');
    await db.pool.query(sql);
    console.log('[Migration] PostgreSQL schema applied successfully.');
  } else if (db.mode === 'sqlite') {
    console.log('[Migration] SQLite schema ready.');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runMigrations()
    .then(() => {
      console.log('[Migration] Database migration complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Migration] Migration failed:', err);
      process.exit(1);
    });
}
