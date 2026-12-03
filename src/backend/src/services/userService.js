import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/index.js';

export class UserService {
  static async findByEmail(email) {
    const res = await db.query(
      'SELECT id, username, email, full_name, password_hash, is_verified, created_at FROM users WHERE LOWER(email) = LOWER($1)',
      [email.trim()]
    );
    return res.rows[0] || null;
  }

  static async findByUsername(username) {
    const res = await db.query(
      'SELECT id, username, email, full_name, password_hash, is_verified, created_at FROM users WHERE LOWER(username) = LOWER($1)',
      [username.trim()]
    );
    return res.rows[0] || null;
  }

  static async findById(id) {
    const res = await db.query(
      'SELECT id, username, email, full_name, is_verified, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );
    return res.rows[0] || null;
  }

  static async createUser({ username, email, fullName, passwordHash }) {
    const id = uuidv4();
    const query = `
      INSERT INTO users (id, username, email, full_name, password_hash, is_verified, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      RETURNING id, username, email, full_name, is_verified, created_at;
    `;
    const params = [
      id,
      username.trim(),
      email.trim().toLowerCase(),
      fullName.trim(),
      passwordHash,
      db.mode === 'sqlite' ? 1 : true
    ];

    const res = await db.query(query, params);
    return res.rows[0] || { id, username, email, full_name: fullName, is_verified: true };
  }

  static async markVerified(userId) {
    const query = `
      UPDATE users 
      SET is_verified = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `;
    await db.query(query, [db.mode === 'sqlite' ? 1 : true, userId]);
  }

  static async getSavedLocations(userId) {
    const query = `
      SELECT id, body, lat, lon, label, created_at
      FROM saved_locations
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;
    const res = await db.query(query, [userId]);
    return res.rows;
  }

  static async saveLocation(userId, { body, lat, lon, label }) {
    const id = uuidv4();
    const query = `
      INSERT INTO saved_locations (id, user_id, body, lat, lon, label, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
      RETURNING id, body, lat, lon, label, created_at;
    `;
    const res = await db.query(query, [id, userId, body, lat, lon, label || null]);
    return res.rows[0] || { id, body, lat, lon, label };
  }
}
