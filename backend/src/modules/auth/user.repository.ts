import { UserDocument, UserModel, UserRole } from './user.model.js';

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}

export interface IUserRepository {
  findByEmail(email: string, includePassword?: boolean): Promise<UserDocument | null>;
  findById(id: string): Promise<UserDocument | null>;
  create(input: CreateUserInput): Promise<UserDocument>;
}

export class UserRepository implements IUserRepository {
  async findByEmail(
    email: string,
    includePassword = false
  ): Promise<UserDocument | null> {
    const normalized = email.trim().toLowerCase();
    const query = UserModel.findOne({ email: normalized });
    if (includePassword) {
      query.select('+passwordHash');
    }
    return query.exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return UserModel.findById(id).exec();
  }

  async create(input: CreateUserInput): Promise<UserDocument> {
    return UserModel.create({
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: input.passwordHash,
      role: input.role ?? 'user',
    });
  }
}
