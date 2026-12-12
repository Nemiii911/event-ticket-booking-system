import jwt, { SignOptions } from 'jsonwebtoken';
import { getEnv } from '../../config/env.js';
import { UserRole } from '../../modules/auth/user.model.js';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

/**
 * Signs a JWT access token for an authenticated user.
 */
export function signAccessToken(payload: JwtPayload): string {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

/**
 * Verifies a JWT access token and returns its decoded payload.
 */
export function verifyAccessToken(token: string): JwtPayload {
  const env = getEnv();
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
}
