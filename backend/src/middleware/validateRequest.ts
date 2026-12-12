import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';

type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Express middleware validating request body, query, or params with a Zod schema.
 */
export function validateRequest(
  schema: ZodSchema,
  target: ValidationTarget = 'body'
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.parse(req[target]);
    if (target === 'body') {
      req.body = parsed;
    } else if (target === 'params') {
      req.params = parsed;
    } else {
      req.validatedQuery = parsed;
    }
    next();
  };
}
