import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { seedAdmin } from '../../src/scripts/seedAdmin.js';
import {
  setupTestDatabase,
  clearTestDatabase,
  teardownTestDatabase,
} from '../helpers/testDb.js';

describe('POST /api/auth/login & seedAdmin (WI-004)', () => {
  const app = createApp();

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('logs in registered user and returns 200 with JWT and safe user DTO', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob Smith',
      email: 'bob@example.com',
      password: 'Password123!',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'BOB@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Bob Smith',
      email: 'bob@example.com',
      role: 'user',
    });
  });

  it('rejects wrong password or unknown email with 401 Unauthorized', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob Smith',
      email: 'bob@example.com',
      password: 'Password123!',
    });

    const wrongPass = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'WrongPassword!',
    });
    expect(wrongPass.status).toBe(401);

    const unknownEmail = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password123!',
    });
    expect(unknownEmail.status).toBe(401);
  });

  it('seeds an admin idempotently and allows admin login', async () => {
    await seedAdmin({
      name: 'System Admin',
      email: 'admin@eventpulse.local',
      password: 'AdminPassword123!',
    });
    // Calling a second time must not throw or duplicate
    await seedAdmin({
      name: 'System Admin',
      email: 'admin@eventpulse.local',
      password: 'AdminPassword123!',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'admin@eventpulse.local',
      password: 'AdminPassword123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('admin');
  });
});
