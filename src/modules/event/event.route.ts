import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import {
  createEvent,
  deleteEvent,
  getAllEvents,
  getEventById,
  updateEvent,
} from './event.controller';
import {
  createEventSchema,
  eventIdParamSchema,
  updateEventSchema,
} from './event.validation';

const router = Router();

// Public routes
router.get('/', getAllEvents);
router.get('/:id', validateRequest({ params: eventIdParamSchema }), getEventById);

// Protected routes
router.post(
  '/',
  authenticate,
  authorizeRoles('organizer'),
  validateRequest({ body: createEventSchema }),
  createEvent
);

router.patch(
  '/:id',
  authenticate,
  validateRequest({ params: eventIdParamSchema, body: updateEventSchema }),
  updateEvent
);

router.delete(
  '/:id',
  authenticate,
  validateRequest({ params: eventIdParamSchema }),
  deleteEvent
);

export default router;

