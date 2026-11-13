
import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { AppError } from '../middleware/errors.js';
import {
  followUser,
  unfollowUser,
} from '../services/followService.js';

const router = Router();

// فالو کردن یک کاربر
router.post('/:userId', requireAuth, async (req, res, next) => {
  try {
    const followerId = Number(res.locals.userId);
    const followingId = Number(req.params.userId);

    if (!Number.isSafeInteger(followingId) || followingId <= 0) {
      throw new AppError(400, 'INVALID_USER_ID', 'شناسه کاربر معتبر نیست.');
    }

    const result = await followUser(followerId, followingId);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
});

// آنفالو کردن یک کاربر
router.delete('/:userId', requireAuth, async (req, res, next) => {
  try {
    const followerId = Number(res.locals.userId);
    const followingId = Number(req.params.userId);

    if (!Number.isSafeInteger(followingId) || followingId <= 0) {
      throw new AppError(400, 'INVALID_USER_ID', 'شناسه کاربر معتبر نیست.');
    }

    const result = await unfollowUser(followerId, followingId);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
});

export default router;
