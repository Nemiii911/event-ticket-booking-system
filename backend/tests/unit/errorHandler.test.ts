import { describe, it, expect, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { ZodError, z } from 'zod';
import { errorHandler } from '../../src/middleware/errorHandler.js';
import { AppError } from '../../src/shared/errors/AppError.js';

function createMockRes() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response;
  return res;
}

describe('Global errorHandler (Phase 4 TDD Audit)', () => {
  const req = {} as Request;
  const next = vi.fn() as NextFunction;

  it('handles AppError with statusCode, code, and optional details', () => {
    const res = createMockRes();
    const err = AppError.badRequest('Bad payload', { field: 'tickets' });

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: 'error',
      code: 'BAD_REQUEST',
      message: 'Bad payload',
      details: { field: 'tickets' },
    });
  });

  it('handles ZodError with 400 VALIDATION_ERROR', () => {
    const res = createMockRes();
    let zodErr!: ZodError;
    try {
      z.object({ count: z.number().int() }).parse({ count: 'abc' });
    } catch (e) {
      zodErr = e as ZodError;
    }

    errorHandler(zodErr, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'error',
        code: 'VALIDATION_ERROR',
      })
    );
  });

  it('handles MongoDB duplicate key error (11000) with 409 CONFLICT', () => {
    const res = createMockRes();
    const dupErr = Object.assign(new Error('E11000 duplicate key'), {
      code: 11000,
      keyValue: { eventCode: 'EVT-01' },
    });

    errorHandler(dupErr, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      status: 'error',
      code: 'DUPLICATE_KEY',
      message: 'Duplicate value for eventCode',
    });
  });

  it('handles Mongoose CastError with 400 INVALID_ID', () => {
    const res = createMockRes();
    const castErr = Object.assign(new Error('Cast to ObjectId failed'), {
      name: 'CastError',
    });

    errorHandler(castErr, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      status: 'error',
      code: 'INVALID_ID',
      message: 'Invalid identifier format',
    });
  });

  it('handles unexpected errors with 500 INTERNAL_SERVER_ERROR', () => {
    const res = createMockRes();
    const err = new Error('Unexpected failure');

    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      status: 'error',
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Unexpected failure',
    });
  });
});
