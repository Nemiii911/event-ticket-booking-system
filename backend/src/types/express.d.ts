import { UserRole } from '../modules/auth/user.model.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: UserRole;
      };
      validatedQuery?: unknown;
    }
  }
}

export {};
