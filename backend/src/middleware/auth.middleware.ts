import { NextFunction, Request, Response } from 'express';
import { AppError } from '../shared/errors/AppError.js';
import { verifyAccessToken } from '../shared/utils/jwt.js';

/**
 * Verifies the Bearer JWT and attaches the authenticated user to `req.user`.
 */
export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(AppError.unauthorized('Authentication token is required'));
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    next(AppError.unauthorized('Authentication token is required'));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch {
    next(AppError.unauthorized('Invalid or expired authentication token'));
  }
}

/**
 * Enforces that the authenticated user holds the `admin` role.
 */
export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(AppError.unauthorized('Authentication required'));
    return;
  }
  if (req.user.role !== 'admin') {
    next(AppError.forbidden('Admin privileges required'));
    return;
  }
  next();
}
