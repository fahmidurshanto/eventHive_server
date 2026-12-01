import { z } from 'zod';

const validDateString = z
  .string()
  .trim()
  .min(1, 'Date is required')
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Valid date string is required',
  });

export const eventIdParamSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, 'Invalid event ID'),
});

export const createEventSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().min(1, 'Description is required'),
  category: z.string().trim().min(1, 'Category is required'),
  date: validDateString,
  location: z.string().trim().min(1, 'Location is required'),
  total_seats: z
    .number()
    .int('Total seats must be an integer')
    .positive('Total seats must be greater than 0'),
  price: z.number().min(0, 'Price must be 0 or greater'),
});

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, 'Title cannot be empty').optional(),
    description: z.string().trim().min(1, 'Description cannot be empty').optional(),
    category: z.string().trim().min(1, 'Category cannot be empty').optional(),
    date: validDateString.optional(),
    location: z.string().trim().min(1, 'Location cannot be empty').optional(),
    total_seats: z
      .number()
      .int('Total seats must be an integer')
      .positive('Total seats must be greater than 0')
      .optional(),
    price: z.number().min(0, 'Price must be 0 or greater').optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'At least one updatable field is required',
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;

