import { NextFunction, Request, Response } from 'express';
import { sendResponse } from '../../utils/sendResponse';
import { loginService, signupService } from './auth.service';
import { LoginInput, SignupInput } from './auth.validation';

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = await signupService(req.body as SignupInput);
    sendResponse(res, {
      statusCode: 201,
      message: 'User registered successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const data = await loginService(req.body as LoginInput);
    sendResponse(res, {
      statusCode: 200,
      message: 'Login successful',
      data,
    });
  } catch (error) {
    next(error);
  }
};

