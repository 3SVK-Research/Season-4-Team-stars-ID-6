import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import app from '../src/app.js';
import { db } from '../src/db/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const testDbPath = path.resolve(__dirname, '../../data/test_nasa_explorer.db');

describe('NASA Explorer — Step 1: Authentication & PostgreSQL/SQLite Schema Test Suite', () => {
  let verificationToken = '';
  let accessToken = '';
  let refreshToken = '';
  const testUser = {
    fullName: 'Commander Neil Armstrong',
    username: 'armstrong_apollo',
    email: 'neil.armstrong@nasa-explorer.test',
    password: 'LunarLanding#1969!',
    confirmPassword: 'LunarLanding#1969!',
  };

  before(async () => {
    // Clean test database if exists
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
    // Initialize DB with test sqlite path
    await db.initSqlite(testDbPath);
  });

  after(async () => {
    await db.close();
    if (fs.existsSync(testDbPath)) {
      try { fs.unlinkSync(testDbPath); } catch (_) {}
    }
  });

  test('GET /api/health — API service should be online', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'online');
    assert.equal(res.body.system, 'NASA Explorer Planetary API');
  });

  test('POST /api/auth/register — should reject validation errors (passwords do not match)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        ...testUser,
        confirmPassword: 'WrongPassword123!',
      });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.error, /do not match/i);
  });

  test('POST /api/auth/register — should successfully register an activated user and issue tokens', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.user.username, testUser.username);
    assert.equal(res.body.user.email, testUser.email);
    assert.equal(res.body.user.is_verified, true);
    assert.ok(res.body.accessToken);
    assert.ok(res.body.refreshToken);
  });

  test('POST /api/auth/register — should reject duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        ...testUser,
        username: 'different_user',
      });
    assert.equal(res.status, 409);
    assert.match(res.body.error, /email already exists/i);
  });

  test('GET /api/auth/verify-email — should confirm verification is disabled', async () => {
    const res = await request(app).get('/api/auth/verify-email');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.match(res.body.message, /disabled/i);
  });

  test('POST /api/auth/login — should log in user directly with credentials without email verification', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: testUser.username,
        password: testUser.password,
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.accessToken);
    assert.ok(res.body.refreshToken);
    assert.equal(res.body.user.is_verified, true);
    assert.equal(res.body.user.username, testUser.username);

    // Verify Set-Cookie header for refreshToken
    const cookies = res.headers['set-cookie'];
    assert.ok(cookies);
    assert.ok(cookies.some((c) => c.includes('refreshToken=')));

    accessToken = res.body.accessToken;
    refreshToken = res.body.refreshToken;
  });

  test('GET /api/user/me — should reject unauthenticated request', async () => {
    const res = await request(app).get('/api/user/me');
    assert.equal(res.status, 401);
  });

  test('GET /api/user/me — should return complete user profile with valid Bearer token', async () => {
    const res = await request(app)
      .get('/api/user/me')
      .set('Authorization', `Bearer ${accessToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.user.username, testUser.username);
    assert.equal(res.body.user.email, testUser.email);
    assert.equal(res.body.user.full_name, testUser.fullName);
    assert.equal(res.body.user.is_verified, true);
    assert.ok(res.body.user.created_at);
  });

  test('POST /api/auth/refresh — should rotate refresh token and issue new access token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.accessToken);
    assert.ok(res.body.refreshToken);
    assert.notEqual(res.body.refreshToken, refreshToken);

    refreshToken = res.body.refreshToken;
  });

  test('POST /api/auth/logout — should revoke refresh token and clear cookie', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .send({ refreshToken });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    // Subsequent refresh with revoked token should fail
    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken });

    assert.equal(refreshRes.status, 401);
  });
});
