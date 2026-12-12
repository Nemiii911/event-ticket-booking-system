import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import {
  setupTestDatabase,
  clearTestDatabase,
  teardownTestDatabase,
} from '../helpers/testDb.js';
import { createAdminAndLogin, createUserAndLogin } from '../helpers/authHelper.js';

describe('POST /api/events (WI-005)', () => {
  const app = createApp();
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('allows admin to create an event with all required fields', async () => {
    const adminToken = await createAdminAndLogin(app);

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'rock-2026',
        name: 'Rock Night Live',
        venue: 'Madison Square Garden',
        category: 'concert',
        dateTime: futureDate,
        ticketPrice: 75.5,
        seatsAvailable: 200,
      });

    expect(res.status).toBe(201);
    expect(res.body.event).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        eventCode: 'ROCK-2026',
        name: 'Rock Night Live',
        venue: 'Madison Square Garden',
        category: 'concert',
        ticketPrice: 75.5,
        seatsAvailable: 200,
      })
    );
  });

  it('rejects regular user with 403 Forbidden and unauthenticated with 401', async () => {
    const unauth = await request(app).post('/api/events').send({});
    expect(unauth.status).toBe(401);

    const { token: userToken } = await createUserAndLogin(app);
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        eventCode: 'CONF-01',
        name: 'Tech Summit',
        venue: 'Convention Center',
        category: 'conference',
        dateTime: futureDate,
        ticketPrice: 50,
        seatsAvailable: 100,
      });

    expect(res.status).toBe(403);
  });

  it('rejects duplicate eventCode with 409 Conflict (BR-001)', async () => {
    const adminToken = await createAdminAndLogin(app);

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UNIQUE-01',
        name: 'First Event',
        venue: 'Hall A',
        category: 'conference',
        dateTime: futureDate,
        ticketPrice: 20,
        seatsAvailable: 50,
      });

    const dup = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'unique-01',
        name: 'Second Event',
        venue: 'Hall B',
        category: 'sports',
        dateTime: futureDate,
        ticketPrice: 30,
        seatsAvailable: 60,
      });

    expect(dup.status).toBe(409);
    expect(dup.body.status).toBe('error');
  });

  it('rejects invalid payload (negative price, non-integer seats, past date)', async () => {
    const adminToken = await createAdminAndLogin(app);

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BAD-01',
        name: 'Bad Event',
        venue: 'Hall A',
        category: 'concert',
        dateTime: new Date(Date.now() - 60000).toISOString(),
        ticketPrice: -10,
        seatsAvailable: 12.5,
      });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});
