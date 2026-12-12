import { z } from 'zod';

export const bookTicketsSchema = z.object({
  tickets: z
    .number({ required_error: 'Number of tickets is required' })
    .int('Tickets must be a whole number')
    .min(1, 'Must book at least 1 ticket'),
});

export type BookTicketsDto = z.infer<typeof bookTicketsSchema>;
