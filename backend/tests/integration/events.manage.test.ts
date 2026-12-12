import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import {
  setupTestDatabase,
  clearTestDatabase,
  teardownTestDatabase,
} from '../helpers/testDb.js';
import { createAdminAndLogin, createUserAndLogin } from '../helpers/authHelper.js';

describe('PUT/DELETE /api/events/:id & POST /api/events/:id/add-seats (WI-007)', () => {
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

  async function seedEvent(adminToken: string, code = 'EVT-01') {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: code,
        name: 'Initial Event',
        venue: 'Main Hall',
        category: 'conference',
        dateTime: futureDate,
        ticketPrice: 100,
        seatsAvailable: 50,
      });
    return res.body.event as { id: string; eventCode: string; seatsAvailable: number };
  }

  it('allows admin to update an event and enforces unique eventCode (BR-001)', async () => {
    const adminToken = await createAdminAndLogin(app);
    const ev1 = await seedEvent(adminToken, 'EVT-01');
    await seedEvent(adminToken, 'EVT-02');

    // Updating with same code on self is allowed
    const okRes = await request(app)
      .put(`/api/events/${ev1.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVT-01',
        name: 'Updated Event Name',
        ticketPrice: 120,
      });

    expect(okRes.status).toBe(200);
    expect(okRes.body.event.name).toBe('Updated Event Name');
    expect(okRes.body.event.ticketPrice).toBe(120);

    // Updating to another event's code is rejected with 409
    const conflictRes = await request(app)
      .put(`/api/events/${ev1.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ eventCode: 'EVT-02' });

    expect(conflictRes.status).toBe(409);
  });

  it('allows admin to add seats atomically and rejects invalid seat counts', async () => {
    const adminToken = await createAdminAndLogin(app);
    const ev = await seedEvent(adminToken, 'SEATS-01');

    const res = await request(app)
      .post(`/api/events/${ev.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.event.seatsAvailable).toBe(100);

    const bad = await request(app)
      .post(`/api/events/${ev.id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 0 });
    expect(bad.status).toBe(400);
  });

  it('allows admin to delete an event and returns 404 on missing id', async () => {
    const adminToken = await createAdminAndLogin(app);
    const ev = await seedEvent(adminToken, 'DEL-01');

    const delRes = await request(app)
      .delete(`/api/events/${ev.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);

    const secondDel = await request(app)
      .delete(`/api/events/${ev.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(secondDel.status).toBe(404);
  });

  it('rejects non-admin users with 403 Forbidden on update, delete, and add-seats', async () => {
    const adminToken = await createAdminAndLogin(app);
    const ev = await seedEvent(adminToken, 'RBAC-01');
    const { token: userToken } = await createUserAndLogin(app);

    const r1 = await request(app)
      .put(`/api/events/${ev.id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Hacked' });
    expect(r1.status).toBe(403);

    const r2 = await request(app)
      .delete(`/api/events/${ev.id}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(r2.status).toBe(403);

    const r3 = await request(app)
      .post(`/api/events/${ev.id}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 10 });
    expect(r3.status).toBe(403);
  });
});
