import { z } from 'zod';

export const createEventSchema = z.object({
  eventCode: z
    .string({ required_error: 'Event code is required' })
    .trim()
    .min(2, 'Event code must be at least 2 characters')
    .max(30, 'Event code must be at most 30 characters')
    .transform((v) => v.toUpperCase()),
  name: z
    .string({ required_error: 'Event name is required' })
    .trim()
    .min(2, 'Event name must be at least 2 characters')
    .max(150),
  venue: z
    .string({ required_error: 'Venue is required' })
    .trim()
    .min(2, 'Venue must be at least 2 characters')
    .max(150),
  category: z
    .string({ required_error: 'Category is required' })
    .trim()
    .min(2, 'Category must be at least 2 characters')
    .max(60)
    .transform((v) => v.toLowerCase()),
  dateTime: z.coerce
    .date({ required_error: 'Date and time is required' })
    .refine((d) => !Number.isNaN(d.getTime()), 'Invalid date and time')
    .refine((d) => d.getTime() > Date.now(), 'Event date and time must be in the future'),
  ticketPrice: z
    .number({ required_error: 'Ticket price is required' })
    .finite()
    .min(0, 'Ticket price cannot be negative'),
  seatsAvailable: z
    .number({ required_error: 'Seats available is required' })
    .int('Seats available must be a whole number')
    .min(0, 'Seats available cannot be negative'),
});

export type CreateEventDto = z.infer<typeof createEventSchema>;

export const searchEventsSchema = z
  .object({
    name: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    category: z
      .string()
      .trim()
      .transform((v) => v.toLowerCase())
      .optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
  })
  .refine(
    (q) =>
      q.minPrice === undefined ||
      q.maxPrice === undefined ||
      q.minPrice <= q.maxPrice,
    { message: 'minPrice must be less than or equal to maxPrice', path: ['minPrice'] }
  )
  .refine(
    (q) =>
      q.startDate === undefined ||
      q.endDate === undefined ||
      q.startDate <= q.endDate,
    { message: 'startDate must be before or equal to endDate', path: ['startDate'] }
  );

export type SearchEventsDto = z.infer<typeof searchEventsSchema>;

export const eventIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid event ID format'),
});

export const updateEventSchema = z
  .object({
    eventCode: z
      .string()
      .trim()
      .min(2)
      .max(30)
      .transform((v) => v.toUpperCase())
      .optional(),
    name: z.string().trim().min(2).max(150).optional(),
    venue: z.string().trim().min(2).max(150).optional(),
    category: z
      .string()
      .trim()
      .min(2)
      .max(60)
      .transform((v) => v.toLowerCase())
      .optional(),
    dateTime: z.coerce
      .date()
      .refine((d) => !Number.isNaN(d.getTime()), 'Invalid date and time')
      .optional(),
    ticketPrice: z.number().finite().min(0).optional(),
    seatsAvailable: z.number().int().min(0).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateEventDto = z.infer<typeof updateEventSchema>;

export const addSeatsSchema = z.object({
  seats: z
    .number({ required_error: 'Seats count is required' })
    .int('Seats must be a whole number')
    .min(1, 'Seats to add must be at least 1'),
});

export type AddSeatsDto = z.infer<typeof addSeatsSchema>;
