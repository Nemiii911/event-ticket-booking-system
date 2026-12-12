import bcrypt from 'bcryptjs';
import { UserModel } from '../modules/auth/user.model.js';

export interface SeedAdminInput {
  name: string;
  email: string;
  password: string;
}

/**
 * Idempotently creates or ensures an admin account exists in MongoDB.
 */
export async function seedAdmin(input: SeedAdminInput): Promise<void> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await UserModel.findOne({ email: normalizedEmail }).exec();
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
    }
    return;
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  await UserModel.create({
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'admin',
  });
}
