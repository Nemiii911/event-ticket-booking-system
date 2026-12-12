import { describe, it, expect, vi, beforeAll } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { requireAuth, requireAdmin } from '../../src/middleware/auth.middleware.js';
import { signAccessToken } from '../../src/shared/utils/jwt.js';
import { AppError } from '../../src/shared/errors/AppError.js';

describe('Auth & RBAC Middleware (WI-004)', () => {
  beforeAll(() => {
    process.env.MONGODB_URI =
      process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/event_ticket_booking_test';
    process.env.JWT_SECRET =
      process.env.JWT_SECRET ?? 'test-jwt-secret-key-at-least-32-chars';
  });

  it('requireAuth rejects missing or malformed Authorization header with 401', () => {
    const req = { headers: {} } as Request;
    const res = {} as Response;
    const next = vi.fn() as NextFunction;

    requireAuth(req, res, next);
    expect(next).toHaveBeenCalledWith(expect.any(AppError));
    const err = (next as ReturnType<typeof vi.fn>).mock.calls[0][0] as AppError;
    expect(err.statusCode).toBe(401);
  });

  it('requireAuth rejects invalid JWT with 401', () => {
    const req = { headers: { authorization: 'Bearer invalid.jwt.token' } } as Request;
    const res = {} as Response;
    const next = vi.fn() as NextFunction;

    requireAuth(req, res, next);
    const err = (next as ReturnType<typeof vi.fn>).mock.calls[0][0] as AppError;
    expect(err.statusCode).toBe(401);
  });

  it('requireAuth attaches req.user for valid JWT', () => {
    const token = signAccessToken({
      sub: 'user-123',
      email: 'user@example.com',
      role: 'user',
    });
    const req = { headers: { authorization: `Bearer ${token}` } } as Request;
    const res = {} as Response;
    const next = vi.fn() as NextFunction;

    requireAuth(req, res, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({
      id: 'user-123',
      email: 'user@example.com',
      role: 'user',
    });
  });

  it('requireAdmin rejects regular user with 403 and allows admin', () => {
    const userReq = {
      user: { id: 'u1', email: 'u@example.com', role: 'user' },
    } as Request;
    const nextUser = vi.fn() as NextFunction;
    requireAdmin(userReq, {} as Response, nextUser);
    const err = (nextUser as ReturnType<typeof vi.fn>).mock.calls[0][0] as AppError;
    expect(err.statusCode).toBe(403);

    const adminReq = {
      user: { id: 'a1', email: 'a@example.com', role: 'admin' },
    } as Request;
    const nextAdmin = vi.fn() as NextFunction;
    requireAdmin(adminReq, {} as Response, nextAdmin);
    expect(nextAdmin).toHaveBeenCalledWith();
  });
});
