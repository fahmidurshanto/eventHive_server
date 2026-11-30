import { Response } from 'express';

interface SendResponseOptions<T> {
  statusCode: number;
  message: string;
  data: T;
}

export const sendResponse = <T>(
  res: Response,
  { statusCode, message, data }: SendResponseOptions<T>
): void => {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

