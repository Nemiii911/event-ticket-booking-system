import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middleware/auth.middleware.js';
import { validateRequest } from '../../middleware/validateRequest.js';
import { EventController } from './event.controller.js';
import { EventRepository } from './event.repository.js';
import { EventService } from './event.service.js';
import { createEventSchema, searchEventsSchema } from './event.validators.js';

export function createEventRouter(): Router {
  const router = Router();
  const eventRepository = new EventRepository();
  const eventService = new EventService(eventRepository);
  const eventController = new EventController(eventService);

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

  return router;
}
