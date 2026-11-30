import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtUserPayload, UserRole } from '../types/express';
import { AppError } from '../utils/AppError';

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.trim()) {
    next(new AppError(401, 'Unauthorized: Missing authorization token'));
    return;
  }

  // Accept both: "Bearer <token>" and "<token>"
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : authHeader.trim();

  if (!token) {
    next(new AppError(401, 'Unauthorized: Missing authorization token'));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtUserPayload;
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch {
    next(new AppError(401, 'Unauthorized: Invalid or expired token'));
  }
};

export const authorizeRoles =
  (...allowedRoles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'Unauthorized'));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError(403, 'Forbidden: Insufficient permissions'));
      return;
    }
    next();
  };

