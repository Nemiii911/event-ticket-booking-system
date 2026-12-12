import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import { EventRepository } from '../events/event.repository.js';
import { BookingController } from './booking.controller.js';
import { BookingRepository } from './booking.repository.js';
import { BookingService } from './booking.service.js';
import { bookingIdParamSchema } from './booking.validators.js';

export function createBookingRouter(): Router {
  const router = Router();
  const bookingRepository = new BookingRepository();
  const eventRepository = new EventRepository();
  const bookingService = new BookingService(bookingRepository, eventRepository);
  const bookingController = new BookingController(bookingService);

  router.use(requireAuth);

  router.get('/me', bookingController.getMyBookings);
  router.post(
    '/:id/cancel',
    validateRequest(bookingIdParamSchema, 'params'),
    bookingController.cancel
  );

  return router;
}
