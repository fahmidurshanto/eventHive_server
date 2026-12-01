import {
  BookingRecord,
  cancelBookingWithSeatRestore,
  createBookingWithSeatUpdate,
  findBookingsByAttendeeId,
  UserBookingItem,
} from './booking.repository';
import { CreateBookingInput } from './booking.validation';

export const createBookingService = async (
  input: CreateBookingInput,
  attendeeId: number
): Promise<BookingRecord> => {
  return createBookingWithSeatUpdate({
    event_id: input.event_id,
    attendee_id: attendeeId,
    tickets_booked: input.tickets_booked,
  });
};

export const getUserBookingsService = async (
  userId: number
): Promise<UserBookingItem[]> => {
  return findBookingsByAttendeeId(userId);
};

export const cancelBookingService = async (
  bookingId: number,
  userId: number
): Promise<BookingRecord> => {
  return cancelBookingWithSeatRestore(bookingId, userId);
};

