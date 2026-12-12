import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth.middleware.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import { BookingController } from '../bookings/booking.controller.js';
import { BookingRepository } from '../bookings/booking.repository.js';
import { BookingService } from '../bookings/booking.service.js';
import { bookTicketsSchema } from '../bookings/booking.validators.js';
import { EventController } from './event.controller.js';
import { EventRepository } from './event.repository.js';
import { EventService } from './event.service.js';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  searchEventsSchema,
  updateEventSchema,
} from './event.validators.js';

export function createEventRouter(): Router {
  const router = Router();
  const eventRepository = new EventRepository();
  const eventService = new EventService(eventRepository);
  const eventController = new EventController(eventService);

  const bookingRepository = new BookingRepository();
  const bookingService = new BookingService(bookingRepository, eventRepository);
  const bookingController = new BookingController(bookingService);

  router.use(requireAuth);

  router.get('/', eventController.listUpcoming);
  router.get(
    '/search',
    validateRequest(searchEventsSchema, 'query'),
    eventController.search
  );

  router.post(
    '/',
    requireAdmin,
    validateRequest(createEventSchema),
    eventController.create
  );

  router.put(
    '/:id',
    requireAdmin,
    validateRequest(eventIdParamSchema, 'params'),
    validateRequest(updateEventSchema),
    eventController.update
  );

  router.delete(
    '/:id',
    requireAdmin,
    validateRequest(eventIdParamSchema, 'params'),
    eventController.remove
  );

  router.post(
    '/:id/add-seats',
    requireAdmin,
    validateRequest(eventIdParamSchema, 'params'),
    validateRequest(addSeatsSchema),
    eventController.addSeats
  );

  router.post(
    '/:id/book',
    validateRequest(eventIdParamSchema, 'params'),
    validateRequest(bookTicketsSchema),
    bookingController.book
  );

  return router;
}
