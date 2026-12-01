import { z } from 'zod';

export const bookingIdParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d*$/, 'Invalid booking ID'),
});

export const createBookingSchema = z.object({
  event_id: z
    .number()
    .int('Event ID must be an integer')
    .positive('Valid event_id is required'),
  tickets_booked: z
    .number()
    .int('Tickets booked must be an integer')
    .min(1, 'Must be at least 1'),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;

