import { NextFunction, Request, Response } from 'express';
import { sendResponse } from '../../utils/sendResponse';
import {
  cancelBookingService,
  createBookingService,
  getUserBookingsService,
} from './booking.service';
import { CreateBookingInput } from './booking.validation';

export const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = await createBookingService(
      req.body as CreateBookingInput,
      req.user!.id
    );
    sendResponse(res, {
      statusCode: 201,
      message: 'Tickets booked successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = await getUserBookingsService(req.user!.id);
    sendResponse(res, {
      statusCode: 200,
      message: 'Bookings retrieved successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const data = await cancelBookingService(id, req.user!.id);
    sendResponse(res, {
      statusCode: 200,
      message: 'Booking cancelled successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

