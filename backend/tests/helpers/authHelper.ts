import request from 'supertest';
import { Express } from 'express';
import { seedAdmin } from '../../src/scripts/seedAdmin.js';

export async function createAdminAndLogin(app: Express): Promise<string> {
  await seedAdmin({
    name: 'Test Admin',
    email: 'admin@test.local',
    password: 'AdminPassword123!',
  });

  const res = await request(app).post('/api/auth/login').send({
    email: 'admin@test.local',
    password: 'AdminPassword123!',
  });

  return res.body.token as string;
}

export async function createUserAndLogin(
  app: Express,
  email = 'user@test.local',
  name = 'Test User'
): Promise<{ token: string; userId: string }> {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'UserPassword123!',
  });

  return {
    token: res.body.token as string,
    userId: res.body.user.id as string,
  };
}
