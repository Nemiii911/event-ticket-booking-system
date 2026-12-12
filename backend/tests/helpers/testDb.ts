import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../../src/config/database.js';

const TEST_MONGODB_URI =
  process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/event_ticket_booking_test';

export async function setupTestDatabase(): Promise<void> {
  process.env.MONGODB_URI = TEST_MONGODB_URI;
  process.env.JWT_SECRET =
    process.env.JWT_SECRET ?? 'test-jwt-secret-key-at-least-32-chars';
  await connectDatabase(TEST_MONGODB_URI);
}

export async function clearTestDatabase(): Promise<void> {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

export async function teardownTestDatabase(): Promise<void> {
  await clearTestDatabase();
  await disconnectDatabase();
}
