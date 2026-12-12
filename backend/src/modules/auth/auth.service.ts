import bcrypt from 'bcryptjs';
import { AppError } from '../../shared/errors/AppError.js';
import { signAccessToken } from '../../shared/utils/jwt.js';
import { IUserRepository } from './user.repository.js';
import { LoginDto, RegisterDto } from './auth.validators.js';
import { UserDocument, UserRole } from './user.model.js';

export interface SafeUserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponseDto {
  user: SafeUserDto;
  token: string;
}

const SALT_ROUNDS = 10;

function toSafeUser(user: UserDocument): SafeUserDto {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export class AuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Registers a new regular user with a securely hashed password.
   */
  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const existing = await this.userRepository.findByEmail(dto.email);
    if (existing) {
      throw AppError.conflict('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const created = await this.userRepository.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
      role: 'user',
    });

    const token = signAccessToken({
      sub: created._id.toString(),
      email: created.email,
      role: created.role,
    });

    return { user: toSafeUser(created), token };
  }

  /**
   * Authenticates an existing user and issues a signed JWT.
   */
  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.userRepository.findByEmail(dto.email, true);
    if (!user) {
      throw AppError.unauthorized('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw AppError.unauthorized('Invalid email or password');
    }

    const token = signAccessToken({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return { user: toSafeUser(user), token };
  }
}
