
import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { AppError } from '../middleware/errors.js';
import {
  blockUser,
  unblockUser,
} from '../services/blockService.js';

const router = Router();

// بلاک کردن یک کاربر
router.post('/:userId', requireAuth, async (req, res, next) => {
  try {
    const blockerId = Number(res.locals.userId);
    const blockedId = Number(req.params.userId);

    if (!Number.isSafeInteger(blockedId) || blockedId <= 0) {
      throw new AppError(400, 'INVALID_USER_ID', 'شناسه کاربر معتبر نیست.');
    }

    const result = await blockUser(blockerId, blockedId);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
});

// آنبلاک کردن یک کاربر
router.delete('/:userId', requireAuth, async (req, res, next) => {
  try {
    const blockerId = Number(res.locals.userId);
    const blockedId = Number(req.params.userId);

    if (!Number.isSafeInteger(blockedId) || blockedId <= 0) {
      throw new AppError(400, 'INVALID_USER_ID', 'شناسه کاربر معتبر نیست.');
    }

    const result = await unblockUser(blockerId, blockedId);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
});

export default router;
