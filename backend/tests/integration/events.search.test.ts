import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { EventModel } from '../../src/modules/events/event.model.js';
import { UserModel } from '../../src/modules/auth/user.model.js';
import {
  setupTestDatabase,
  clearTestDatabase,
  teardownTestDatabase,
} from '../helpers/testDb.js';
import { createUserAndLogin } from '../helpers/authHelper.js';

describe('GET /api/events & GET /api/events/search (WI-006)', () => {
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

  async function seedSampleEvents(creatorId: string): Promise<void> {
    const now = Date.now();
    await EventModel.create([
      {
        eventCode: 'PAST-01',
        name: 'Past Jazz Night',
        venue: 'Blue Note',
        category: 'concert',
        dateTime: new Date(now - 24 * 60 * 60 * 1000),
        ticketPrice: 40,
        seatsAvailable: 50,
        createdBy: creatorId,
      },
      {
        eventCode: 'CONC-01',
        name: 'Symphony Under Stars',
        venue: 'Central Park',
        category: 'concert',
        dateTime: new Date(now + 2 * 24 * 60 * 60 * 1000),
        ticketPrice: 80,
        seatsAvailable: 120,
        createdBy: creatorId,
      },
      {
        eventCode: 'CONF-01',
        name: 'TypeScript Conf 2026',
        venue: 'Moscone West',
        category: 'conference',
        dateTime: new Date(now + 5 * 24 * 60 * 60 * 1000),
        ticketPrice: 199,
        seatsAvailable: 300,
        createdBy: creatorId,
      },
      {
        eventCode: 'SPOR-01',
        name: 'City Derby Finals',
        venue: 'National Stadium',
        category: 'sports',
        dateTime: new Date(now + 10 * 24 * 60 * 60 * 1000),
        ticketPrice: 45,
        seatsAvailable: 500,
        createdBy: creatorId,
      },
    ]);
  }

  it('requires authentication for GET /api/events and /api/events/search', async () => {
    const res1 = await request(app).get('/api/events');
    expect(res1.status).toBe(401);

    const res2 = await request(app).get('/api/events/search?name=Symphony');
    expect(res2.status).toBe(401);
  });

  it('GET /api/events returns only upcoming events sorted chronologically', async () => {
    const { token, userId } = await createUserAndLogin(app);
    await seedSampleEvents(userId);

    const res = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.events).toHaveLength(3);
    expect(res.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
      'CONC-01',
      'CONF-01',
      'SPOR-01',
    ]);
  });

  it('GET /api/events/search filters by name, venue, category, date range, and price range', async () => {
    const { token } = await createUserAndLogin(app);
    const creator = await UserModel.findOne({ email: 'user@test.local' }).exec();
    await seedSampleEvents(creator!._id.toString());

    const byName = await request(app)
      .get('/api/events/search?name=symphony')
      .set('Authorization', `Bearer ${token}`);
    expect(byName.status).toBe(200);
    expect(byName.body.events).toHaveLength(1);
    expect(byName.body.events[0].eventCode).toBe('CONC-01');

    const byVenue = await request(app)
      .get('/api/events/search?venue=moscone')
      .set('Authorization', `Bearer ${token}`);
    expect(byVenue.body.events).toHaveLength(1);
    expect(byVenue.body.events[0].eventCode).toBe('CONF-01');

    const byCategory = await request(app)
      .get('/api/events/search?category=sports')
      .set('Authorization', `Bearer ${token}`);
    expect(byCategory.body.events).toHaveLength(1);
    expect(byCategory.body.events[0].eventCode).toBe('SPOR-01');

    const byPrice = await request(app)
      .get('/api/events/search?minPrice=50&maxPrice=100')
      .set('Authorization', `Bearer ${token}`);
    expect(byPrice.body.events).toHaveLength(1);
    expect(byPrice.body.events[0].eventCode).toBe('CONC-01');

    const startDate = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString();
    const endDate = new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString();
    const byDate = await request(app)
      .get(`/api/events/search?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`)
      .set('Authorization', `Bearer ${token}`);
    expect(byDate.body.events).toHaveLength(1);
    expect(byDate.body.events[0].eventCode).toBe('CONF-01');
  });

  it('rejects invalid price or date range with 400 Bad Request', async () => {
    const { token } = await createUserAndLogin(app);

    const res = await request(app)
      .get('/api/events/search?minPrice=200&maxPrice=50')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
  });
});
