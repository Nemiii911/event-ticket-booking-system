import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { getEnv } from '../config/env.js';
import { seedAdmin } from './seedAdmin.js';

async function main(): Promise<void> {
  const env = getEnv();
  await connectDatabase(env.MONGODB_URI);

  await seedAdmin({
    name: process.env.ADMIN_NAME ?? 'System Admin',
    email: process.env.ADMIN_EMAIL ?? 'admin@eventpulse.local',
    password: process.env.ADMIN_PASSWORD ?? 'AdminPassword123!',
  });

  console.log('Admin account seeded successfully.');
  await disconnectDatabase();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
