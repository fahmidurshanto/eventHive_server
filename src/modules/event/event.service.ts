import { JwtUserPayload } from '../../types/express';
import { AppError } from '../../utils/AppError';
import {
  deleteEventById,
  EventRecord,
  EventWithOrganizer,
  findAllEvents,
  findEventById,
  findEventWithOrganizerById,
  getConfirmedTicketsSold,
  hasConfirmedBookingsForEvent,
  insertEvent,
  updateEventById,
} from './event.repository';
import { CreateEventInput, UpdateEventInput } from './event.validation';

export const createEventService = async (
  input: CreateEventInput,
  organizerId: number
): Promise<EventRecord> => {
  return insertEvent({
    ...input,
    organizer_id: organizerId,
  });
};

export const getAllEventsService = async (search?: string): Promise<EventRecord[]> => {
  return findAllEvents(search);
};

export const getEventByIdService = async (id: number): Promise<EventWithOrganizer> => {
  const event = await findEventWithOrganizerById(id);
  if (!event) {
    throw new AppError(404, 'Event not found');
  }
  return event;
};

export const updateEventService = async (
  id: number,
  user: JwtUserPayload,
  input: UpdateEventInput
): Promise<EventRecord> => {
  const existing = await findEventById(id);
  if (!existing) {
    throw new AppError(404, 'Event not found');
  }

  if (user.role !== 'organizer' || existing.organizer_id !== user.id) {
    throw new AppError(403, 'Forbidden: Only the event organizer can update this event');
  }

  const updateFields: UpdateEventInput & { available_seats?: number } = { ...input };

  if (input.total_seats !== undefined) {
    const sold = await getConfirmedTicketsSold(id);
    const recalculatedAvailable = input.total_seats - sold;
    if (recalculatedAvailable < 0) {
      throw new AppError(
        400,
        `Total seats cannot be lower than tickets already sold (${sold})`
      );
    }
    updateFields.available_seats = recalculatedAvailable;
  }

  return updateEventById(id, updateFields);
};

export const deleteEventService = async (
  id: number,
  user: JwtUserPayload
): Promise<void> => {
  const existing = await findEventById(id);
  if (!existing) {
    throw new AppError(404, 'Event not found');
  }

  if (user.role !== 'organizer' || existing.organizer_id !== user.id) {
    throw new AppError(403, 'Forbidden: Only the event organizer can delete this event');
  }

  const hasConfirmed = await hasConfirmedBookingsForEvent(id);
  if (hasConfirmed) {
    throw new AppError(400, 'Cannot delete an event with confirmed bookings');
  }

  await deleteEventById(id);
};

