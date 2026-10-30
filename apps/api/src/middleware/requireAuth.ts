
import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../services/tokenService.js';
import { findById } from '../repositories/userRepository.js';
import { AppError } from './errors.js';

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'UNAUTHENTICATED', 'ابتدا وارد شوید.'));
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyToken(token);
    const user = await findById(Number(payload.userId));

    // کاربر باید وجود داشته باشد، فعال باشد و نسخه توکنش معتبر باشد.
    if (
      !user ||
      user.status !== 'ACTIVE' ||
      user.tokenVersion !== payload.tokenVersion
    ) {
      return next(
        new AppError(
          401,
          'UNAUTHENTICATED',
          'نشست شما معتبر نیست؛ دوباره وارد شوید.',
        ),
      );
    }

    res.locals.userId = payload.userId;

    return next();
  } catch {
    return next(
      new AppError(
        401,
        'UNAUTHENTICATED',
        'نشست شما معتبر نیست؛ دوباره وارد شوید.',
      ),
    );
  }
}
