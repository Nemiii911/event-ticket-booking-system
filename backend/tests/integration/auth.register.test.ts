import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { UserModel } from '../../src/modules/auth/user.model.js';
import {
  setupTestDatabase,
  clearTestDatabase,
  teardownTestDatabase,
} from '../helpers/testDb.js';

describe('POST /api/auth/register (WI-003)', () => {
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

  it('registers a new user, hashes password, and returns 201 with JWT', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Johnson',
      email: 'Alice@Example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Alice Johnson',
      email: 'alice@example.com',
      role: 'user',
    });
    expect(res.body.user.passwordHash).toBeUndefined();

    const dbUser = await UserModel.findOne({ email: 'alice@example.com' }).select(
      '+passwordHash'
    );
    expect(dbUser).not.toBeNull();
    expect(dbUser?.passwordHash).not.toBe('Password123!');
  });

  it('rejects duplicate email with 409 Conflict', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!',
    });

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Alice Two',
      email: 'ALICE@example.com',
      password: 'Password456!',
    });

    expect(dup.status).toBe(409);
    expect(dup.body.status).toBe('error');
  });

  it('rejects invalid input with 400 Bad Request', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('ignores client-supplied admin role and always assigns user role', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Sneaky User',
      email: 'sneaky@example.com',
      password: 'Password123!',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });
});
