import { z } from 'zod';

export const bookTicketsSchema = z.object({
  tickets: z
    .number({ required_error: 'Number of tickets is required' })
    .int('Tickets must be a whole number')
    .min(1, 'Must book at least 1 ticket'),
});

export type BookTicketsDto = z.infer<typeof bookTicketsSchema>;

export const bookingIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid booking ID format'),
});
