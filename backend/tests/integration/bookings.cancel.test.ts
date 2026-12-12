import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { EventModel } from '../../src/modules/events/event.model.js';
import {
  setupTestDatabase,
  clearTestDatabase,
  teardownTestDatabase,
} from '../helpers/testDb.js';
import { createAdminAndLogin, createUserAndLogin } from '../helpers/authHelper.js';

describe('GET /api/bookings/me & POST /api/bookings/:id/cancel (WI-009)', () => {
  const app = createApp();
  const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);

  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('GET /api/bookings/me returns only the logged-in user bookings with event details', async () => {
    const adminToken = await createAdminAndLogin(app);
    const { token: user1Token } = await createUserAndLogin(app, 'u1@test.local', 'User One');
    const { token: user2Token } = await createUserAndLogin(app, 'u2@test.local', 'User Two');

    const evRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'MYBK-01',
        name: 'Indie Fest',
        venue: 'Park Stage',
        category: 'concert',
        dateTime: futureDate.toISOString(),
        ticketPrice: 50,
        seatsAvailable: 20,
      });
    const eventId = evRes.body.event.id as string;

    await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ tickets: 3 });

    const myRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${user1Token}`);

    expect(myRes.status).toBe(200);
    expect(myRes.body.bookings).toHaveLength(1);
    expect(myRes.body.bookings[0]).toEqual(
      expect.objectContaining({
        tickets: 2,
        totalPrice: 100,
        status: 'confirmed',
        event: expect.objectContaining({
          id: eventId,
          eventCode: 'MYBK-01',
          name: 'Indie Fest',
        }),
      })
    );
  });

  it('allows owner to cancel before event starts, restores seats, and blocks double-cancel (BR-005, BR-006)', async () => {
    const adminToken = await createAdminAndLogin(app);
    const { token: userToken } = await createUserAndLogin(app, 'owner@test.local', 'Owner');

    const evRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'CANC-01',
        name: 'Theater Play',
        venue: 'Grand Theater',
        category: 'theatre',
        dateTime: futureDate.toISOString(),
        ticketPrice: 40,
        seatsAvailable: 10,
      });
    const eventId = evRes.body.event.id as string;

    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 4 });
    const bookingId = bookRes.body.booking.id as string;

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.booking.status).toBe('cancelled');

    const evAfter = await EventModel.findById(eventId).exec();
    expect(evAfter?.seatsAvailable).toBe(10);

    // Second cancel must fail and not double-restore seats
    const secondCancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(secondCancel.status).toBe(409);

    const evAfterSecond = await EventModel.findById(eventId).exec();
    expect(evAfterSecond?.seatsAvailable).toBe(10);
  });

  it('rejects cancellation by another user (403) and after event has started (400)', async () => {
    const adminToken = await createAdminAndLogin(app);
    const { token: ownerToken } = await createUserAndLogin(app, 'owner2@test.local', 'Owner2');
    const { token: otherToken } = await createUserAndLogin(app, 'other@test.local', 'Other');

    const evRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'CANC-02',
        name: 'Championship',
        venue: 'Arena',
        category: 'sports',
        dateTime: futureDate.toISOString(),
        ticketPrice: 70,
        seatsAvailable: 10,
      });
    const eventId = evRes.body.event.id as string;

    const bookRes = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ tickets: 2 });
    const bookingId = bookRes.body.booking.id as string;

    const forbiddenRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(forbiddenRes.status).toBe(403);

    // Simulate event having started
    await EventModel.findByIdAndUpdate(eventId, {
      dateTime: new Date(Date.now() - 60000),
    });

    const lateRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(lateRes.status).toBe(400);
  });
});
