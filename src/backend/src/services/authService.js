import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/index.js';
import { config } from '../config/index.js';
import { UserService } from './userService.js';

export class AuthService {
  static async hashPassword(password) {
    return bcrypt.hash(password, config.bcryptSaltRounds);
  }

  static async verifyPassword(plainPassword, passwordHash) {
    return bcrypt.compare(plainPassword, passwordHash);
  }

  static hashToken(rawToken) {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
  }

  /**
   * Generates a signed email verification token and registers it in the DB
   */
  static async createVerificationToken(userId) {
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenId = uuidv4();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const query = `
      INSERT INTO email_verification_tokens (id, user_id, token, expires_at, used, created_at)
      VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP);
    `;
    await db.query(query, [tokenId, userId, rawToken, expiresAt.toISOString(), db.mode === 'sqlite' ? 0 : false]);

    return rawToken;
  }

  /**
   * Validates email verification token and marks user verified
   */
  static async verifyEmailToken(rawToken) {
    if (!rawToken) {
      throw new Error('Verification token is required.');
    }

    const query = `
      SELECT id, user_id, token, expires_at, used
      FROM email_verification_tokens
      WHERE token = $1
    `;
    const res = await db.query(query, [rawToken]);
    const tokenRecord = res.rows[0];

    if (!tokenRecord) {
      throw new Error('Invalid verification token.');
    }

    if (tokenRecord.used) {
      throw new Error('Verification token has already been used.');
    }

    const expiresAt = new Date(tokenRecord.expires_at);
    if (expiresAt < new Date()) {
      throw new Error('Verification token has expired. Please request a new one.');
    }

    // Mark token used
    await db.query(
      'UPDATE email_verification_tokens SET used = $1 WHERE id = $2',
      [db.mode === 'sqlite' ? 1 : true, tokenRecord.id]
    );

    // Mark user as verified
    await UserService.markVerified(tokenRecord.user_id);

    const user = await UserService.findById(tokenRecord.user_id);
    return user;
  }

  /**
   * Signs short-lived Access Token (15 mins)
   */
  static generateAccessToken(user) {
    return jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
      },
      config.jwtAccessSecret,
      { expiresIn: config.jwtAccessExpiresIn }
    );
  }

  /**
   * Issues a secure Refresh Token and records its SHA-256 hash in DB (7 days)
   */
  static async generateRefreshToken(userId) {
    const rawRefreshToken = crypto.randomBytes(40).toString('hex');
    const tokenHash = this.hashToken(rawRefreshToken);
    const tokenId = uuidv4();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const query = `
      INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at, revoked, created_at)
      VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP);
    `;
    await db.query(query, [tokenId, userId, tokenHash, expiresAt.toISOString(), db.mode === 'sqlite' ? 0 : false]);

    return rawRefreshToken;
  }

  /**
   * Rotates refresh token: revokes old one, issues new pair
   */
  static async rotateRefreshToken(rawOldRefreshToken) {
    if (!rawOldRefreshToken) {
      throw new Error('Refresh token is required.');
    }

    const tokenHash = this.hashToken(rawOldRefreshToken);
    const query = `
      SELECT id, user_id, expires_at, revoked
      FROM refresh_tokens
      WHERE token_hash = $1
    `;
    const res = await db.query(query, [tokenHash]);
    const record = res.rows[0];

    if (!record || record.revoked) {
      throw new Error('Invalid or revoked refresh token.');
    }

    if (new Date(record.expires_at) < new Date()) {
      throw new Error('Refresh token has expired.');
    }

    // Revoke old token
    await db.query(
      'UPDATE refresh_tokens SET revoked = $1 WHERE id = $2',
      [db.mode === 'sqlite' ? 1 : true, record.id]
    );

    const user = await UserService.findById(record.user_id);
    if (!user) {
      throw new Error('User associated with token no longer exists.');
    }

    // Issue new pair
    const newAccessToken = this.generateAccessToken(user);
    const newRefreshToken = await this.generateRefreshToken(user.id);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      user,
    };
  }

  /**
   * Revokes refresh token on sign out
   */
  static async revokeRefreshToken(rawRefreshToken) {
    if (!rawRefreshToken) return;
    const tokenHash = this.hashToken(rawRefreshToken);
    await db.query(
      'UPDATE refresh_tokens SET revoked = $1 WHERE token_hash = $2',
      [db.mode === 'sqlite' ? 1 : true, tokenHash]
    );
  }
}
