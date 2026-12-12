import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { getDatabaseStatus } from './config/database.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createBookingRouter } from './modules/bookings/booking.routes.js';
import { createEventRouter } from './modules/events/event.routes.js';
import { AppError } from './shared/errors/AppError.js';

/**
 * Creates and configures the Express application instance.
 */
export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', createAuthRouter());
  app.use('/api/events', createEventRouter());
  app.use('/api/bookings', createBookingRouter());

  app.use((req: Request) => {
    throw AppError.notFound(`Route ${req.method} ${req.originalUrl} not found`);
  });

  app.use(errorHandler);

  return app;
}
