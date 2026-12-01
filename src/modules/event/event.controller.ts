import { NextFunction, Request, Response } from 'express';
import { sendResponse } from '../../utils/sendResponse';
import {
  createEventService,
  deleteEventService,
  getAllEventsService,
  getEventByIdService,
  updateEventService,
} from './event.service';
import { CreateEventInput, UpdateEventInput } from './event.validation';

export const createEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = await createEventService(req.body as CreateEventInput, req.user!.id);
    sendResponse(res, {
      statusCode: 201,
      message: 'Event created successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const data = await getAllEventsService(search);
    sendResponse(res, {
      statusCode: 200,
      message: 'Events retrieved successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getEventById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const data = await getEventByIdService(id);
    sendResponse(res, {
      statusCode: 200,
      message: 'Event retrieved successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const data = await updateEventService(
      id,
      req.user!,
      req.body as UpdateEventInput
    );
    sendResponse(res, {
      statusCode: 200,
      message: 'Event updated successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    await deleteEventService(id, req.user!);
    sendResponse(res, {
      statusCode: 200,
      message: 'Event deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

