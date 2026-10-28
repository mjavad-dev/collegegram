import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../services/tokenService.js';
import { AppError } from './errors.js';

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 401));
  }

  const token = authHeader.slice(7);

  try {
    const userId = verifyToken(token);

    // فعلاً شناسه کاربر را در ادامه درخواست استفاده می‌کنیم.
    res.locals.userId = userId;

    return next();
  } catch {
    return next(new AppError('Invalid or expired token', 401));
  }
}