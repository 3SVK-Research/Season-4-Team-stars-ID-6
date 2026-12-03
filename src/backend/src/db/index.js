import pg from 'pg';
import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from '../config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { Pool } = pg;

class Database {
  constructor() {
    this.mode = 'unknown'; // 'postgres' | 'sqlite'
    this.pool = null;
    this.sqliteDb = null;
  }

  async init() {
    // Attempt PostgreSQL connection if configured
    const hasPgConfig = Boolean(
      config.databaseUrl.startsWith('postgres') ||
      (config.pgPassword && config.pgUser)
    );

    if (hasPgConfig) {
      try {
        const poolConfig = config.databaseUrl
          ? { connectionString: config.databaseUrl }
          : {
              host: config.pgHost,
              port: config.pgPort,
              user: config.pgUser,
              password: config.pgPassword,
              database: config.pgDatabase,
            };

        const testPool = new Pool(poolConfig);
        await testPool.query('SELECT 1');
        this.pool = testPool;
        this.mode = 'postgres';
        console.log(`[DB] Connected successfully to PostgreSQL database.`);
        return;
      } catch (err) {
        console.warn(`[DB] PostgreSQL connection failed: ${err.message}. Falling back to SQLite local database.`);
      }
    }

    // SQLite Fallback
    await this.initSqlite();
  }

  async initSqlite(dbFilePath) {
    const defaultPath = path.resolve(__dirname, '../../data/nasa_explorer.db');
    const finalPath = dbFilePath || defaultPath;
    const dir = path.dirname(finalPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    return new Promise((resolve, reject) => {
      this.sqliteDb = new sqlite3.Database(finalPath, (err) => {
        if (err) {
          console.error('[DB] SQLite connection failed:', err);
          return reject(err);
        }
        this.mode = 'sqlite';
        console.log(`[DB] Connected to SQLite database at: ${finalPath}`);
        this.initSqliteSchema().then(resolve).catch(reject);
      });
    });
  }

  async initSqliteSchema() {
    // Equivalent schema for SQLite
    const schema = `
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        full_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        is_verified INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS email_verification_tokens (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token TEXT UNIQUE NOT NULL,
        expires_at DATETIME NOT NULL,
        used INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT NOT NULL,
        expires_at DATETIME NOT NULL,
        revoked INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS saved_locations (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        body TEXT NOT NULL,
        lat REAL NOT NULL,
        lon REAL NOT NULL,
        label TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS data_cache (
        id TEXT PRIMARY KEY,
        body TEXT NOT NULL,
        lat_bucket REAL NOT NULL,
        lon_bucket REAL NOT NULL,
        metric_type TEXT NOT NULL,
        value TEXT NOT NULL,
        provenance TEXT NOT NULL,
        source TEXT NOT NULL,
        fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (body, lat_bucket, lon_bucket, metric_type)
      );

      CREATE TABLE IF NOT EXISTS habitability_scores (
        id TEXT PRIMARY KEY,
        body TEXT NOT NULL,
        lat REAL NOT NULL,
        lon REAL NOT NULL,
        score REAL NOT NULL,
        breakdown_json TEXT NOT NULL,
        computed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;

    return new Promise((resolve, reject) => {
      this.sqliteDb.exec(schema, (err) => {
        if (err) return reject(err);
        resolve();
      });
    });
  }

  /**
   * Executes a parameterised query against PostgreSQL or SQLite
   * Standardizes on PostgreSQL $1, $2 placeholders
   */
  async query(text, params = []) {
    if (this.mode === 'postgres') {
      const result = await this.pool.query(text, params);
      return {
        rows: result.rows,
        rowCount: result.rowCount
      };
    }

    if (this.mode === 'sqlite') {
      return new Promise((resolve, reject) => {
        // Convert $1, $2, ... placeholders to ? for sqlite3
        let sqliteText = text.replace(/\$(\d+)/g, '?');
        // Convert RETURNING * or RETURNING ... for sqlite if not supported in old syntax
        // Modern SQLite 3.35+ supports RETURNING
        const isSelect = /^\s*SELECT/i.test(sqliteText);

        if (isSelect) {
          this.sqliteDb.all(sqliteText, params, (err, rows) => {
            if (err) return reject(err);
            // Normalize sqlite 0/1 booleans for common fields
            const normalizedRows = (rows || []).map(row => {
              if (row && typeof row.is_verified === 'number') {
                row.is_verified = Boolean(row.is_verified);
              }
              if (row && typeof row.used === 'number') {
                row.used = Boolean(row.used);
              }
              if (row && typeof row.revoked === 'number') {
                row.revoked = Boolean(row.revoked);
              }
              return row;
            });
            resolve({ rows: normalizedRows, rowCount: normalizedRows.length });
          });
        } else {
          // If query has RETURNING, check if we can run it with all()
          if (/RETURNING/i.test(sqliteText)) {
            this.sqliteDb.all(sqliteText, params, (err, rows) => {
              if (err) return reject(err);
              const normalizedRows = (rows || []).map(row => {
                if (row && typeof row.is_verified === 'number') {
                  row.is_verified = Boolean(row.is_verified);
                }
                return row;
              });
              resolve({ rows: normalizedRows, rowCount: normalizedRows.length });
            });
          } else {
            this.sqliteDb.run(sqliteText, params, function (err) {
              if (err) return reject(err);
              resolve({ rows: [], rowCount: this.changes });
            });
          }
        }
      });
    }

    throw new Error('Database has not been initialized. Call init() first.');
  }

  async close() {
    if (this.pool) await this.pool.end();
    if (this.sqliteDb) {
      await new Promise(resolve => this.sqliteDb.close(resolve));
    }
  }
}

export const db = new Database();
