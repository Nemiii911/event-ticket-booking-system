import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { parseEnv } from '../../src/config/env.js';
import { connectDatabase, disconnectDatabase } from '../../src/config/database.js';
import { createApp } from '../../src/app.js';

describe('Database & Environment Setup (WI-002)', () => {
  afterAll(async () => {
    await disconnectDatabase();
  });

  it('rejects missing JWT_SECRET or MONGODB_URI in env config', () => {
    expect(() => parseEnv({ PORT: '5000' })).toThrow();
    expect(() => parseEnv({ MONGODB_URI: 'mongodb://127.0.0.1:27017/test' })).toThrow();
  });

  it('parses valid environment configuration with defaults', () => {
    const env = parseEnv({
      MONGODB_URI: 'mongodb://127.0.0.1:27017/event_booking_test',
      JWT_SECRET: 'super-secret-jwt-key-at-least-16-chars',
    });

    expect(env.PORT).toBe(5000);
    expect(env.JWT_EXPIRES_IN).toBe('24h');
  });

  it('connects to real MongoDB and reports database connected in /api/health', async () => {
    const uri =
      process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/event_booking_test';
    await connectDatabase(uri);

    expect(mongoose.connection.readyState).toBe(1);

    const app = createApp();
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        status: 'ok',
        database: 'connected',
      })
    );
  });
});
