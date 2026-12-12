import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { EventModel } from '../../src/modules/events/event.model.js';
import { BookingModel } from '../../src/modules/bookings/booking.model.js';
import {
  setupTestDatabase,
  clearTestDatabase,
  teardownTestDatabase,
} from '../helpers/testDb.js';
import { createAdminAndLogin, createUserAndLogin } from '../helpers/authHelper.js';

describe('POST /api/events/:id/book (WI-008)', () => {
  const app = createApp();
  const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('books tickets, decrements seatsAvailable, and records historical totalPrice (FR-012, BR-004)', async () => {
    const adminToken = await createAdminAndLogin(app);
    const { token: userToken, userId } = await createUserAndLogin(app);

    const evRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BOOK-01',
        name: 'Jazz Gala',
        venue: 'Symphony Hall',
        category: 'concert',
        dateTime: futureDate.toISOString(),
        ticketPrice: 60,
        seatsAvailable: 10,
      });
    const eventId = evRes.body.event.id as string;

    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body.booking).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        user: userId,
        tickets: 3,
        totalPrice: 180,
        status: 'confirmed',
        bookedAt: expect.any(String),
      })
    );

    const updatedEvent = await EventModel.findById(eventId).exec();
    expect(updatedEvent?.seatsAvailable).toBe(7);

    // Updating event price afterwards must not alter stored booking totalPrice
    await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: 100 });

    const storedBooking = await BookingModel.findById(bookRes.body.booking.id).exec();
    expect(storedBooking?.totalPrice).toBe(180);
  });

  it('rejects invalid ticket counts (0, negative, float, > available) without changing seats (BR-002)', async () => {
    const adminToken = await createAdminAndLogin(app);
    const { token: userToken } = await createUserAndLogin(app);

    const evRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BOOK-02',
        name: 'Small Workshop',
        venue: 'Room 101',
        category: 'conference',
        dateTime: futureDate.toISOString(),
        ticketPrice: 25,
        seatsAvailable: 4,
      });
    const eventId = evRes.body.event.id as string;

    for (const invalid of [0, -2, 1.5]) {
      const r = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: invalid });
      expect(r.status).toBe(400);
    }

    const tooMany = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 5 });
    expect(tooMany.status).toBe(409);

    const ev = await EventModel.findById(eventId).exec();
    expect(ev?.seatsAvailable).toBe(4);
  });

  it('rejects booking a past event without changing seats (BR-003)', async () => {
    const { token: userToken, userId } = await createUserAndLogin(app);
    const pastEvent = await EventModel.create({
      eventCode: 'PAST-BOOK',
      name: 'Expired Show',
      venue: 'Old Theater',
      category: 'theatre',
      dateTime: pastDate,
      ticketPrice: 30,
      seatsAvailable: 20,
      createdBy: userId,
    });

    const res = await request(app)
      .post(`/api/events/${pastEvent._id.toString()}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(res.status).toBe(400);
    const ev = await EventModel.findById(pastEvent._id).exec();
    expect(ev?.seatsAvailable).toBe(20);
  });

  it('prevents overbooking under concurrent requests (NFR-006)', async () => {
    const adminToken = await createAdminAndLogin(app);
    const { token: userToken } = await createUserAndLogin(app);

    const evRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'CONC-BOOK',
        name: 'Limited VIP',
        venue: 'Club Lounge',
        category: 'concert',
        dateTime: futureDate.toISOString(),
        ticketPrice: 100,
        seatsAvailable: 5,
      });
    const eventId = evRes.body.event.id as string;

    const attempts = Array.from({ length: 10 }, () =>
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 })
    );

    const responses = await Promise.all(attempts);
    const successes = responses.filter((r) => r.status === 201);
    const conflicts = responses.filter((r) => r.status === 409);

    expect(successes).toHaveLength(5);
    expect(conflicts).toHaveLength(5);

    const ev = await EventModel.findById(eventId).exec();
    expect(ev?.seatsAvailable).toBe(0);
  });
});
