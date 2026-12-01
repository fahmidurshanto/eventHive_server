import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import {
  cancelBooking,
  createBooking,
  getUserBookings,
} from './booking.controller';
import {
  bookingIdParamSchema,
  createBookingSchema,
} from './booking.validation';

const router = Router();

router.post(
  '/',
  authenticate,
  authorizeRoles('attendee', 'organizer'),
  validateRequest({ body: createBookingSchema }),
  createBooking
);

router.get('/', authenticate, getUserBookings);

router.patch(
  '/:id/cancel',
  authenticate,
  validateRequest({ params: bookingIdParamSchema }),
  cancelBooking
);

export default router;

