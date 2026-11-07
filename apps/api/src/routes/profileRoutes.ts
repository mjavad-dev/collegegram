import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";

import { z } from "zod";
import { validateBody } from "../middleware/validate.js";

import { AppError } from '../middleware/errors.js';
import {
  getProfileById,
  updateProfile,
  type ProfilePatch,
} from '../repositories/profileRepository.js';

const router = Router();

const updateProfileSchema = z
  .object({
    displayName: z.string().trim().min(1).max(50).optional(),
    bio: z.string().trim().max(160).optional(),
    website: z.string().trim().max(255).optional(),
  })
  .strict();

router.patch(
  "/me",
  requireAuth,
  validateBody(updateProfileSchema),
  async (req, res, next) => {
    try {
      const userId = Number(res.locals.userId);

      const profile = await updateProfile(userId, req.body);

      if (!profile) {
        return res.status(404).json({
          error: {
            code: "USER_NOT_FOUND",
            message: "User not found",
          },
        });
      }

      return res.status(200).json({ profile });
    } catch (error) {
      next(error);
    }
  },
);






// دریافت پروفایل کاربر واردشده
router.get('/me', requireAuth, async (_req, res, next) => {
  try {
    const userId = Number(res.locals.userId);
    const profile = await getProfileById(userId);

    if (!profile) {
      return next(
        new AppError(404, 'PROFILE_NOT_FOUND', 'پروفایل پیدا نشد.'),
      );
    }

    return res.status(200).json({ profile });
  } catch (error) {
    return next(error);
  }
});

// ویرایش پروفایل کاربر واردشده
router.patch('/me', requireAuth, async (req, res, next) => {
  try {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return next(
        new AppError(400, 'INVALID_BODY', 'اطلاعات ارسالی معتبر نیست.'),
      );
    }

    const patch: ProfilePatch = {};

    const fields = ['displayName', 'avatarUrl', 'bio', 'website'] as const;

    for (const field of fields) {
      if (field in body) {
        const value = body[field];

        if (value !== null && typeof value !== 'string') {
          return next(
            new AppError(400, 'INVALID_FIELD', `مقدار ${field} معتبر نیست.`),
          );
        }

        patch[field] = value;
      }
    }

    const userId = Number(res.locals.userId);
    const profile = await updateProfile(userId, patch);

    if (!profile) {
      return next(
        new AppError(404, 'PROFILE_NOT_FOUND', 'پروفایل پیدا نشد.'),
      );
    }

    return res.status(200).json({ profile });
  } catch (error) {
    return next(error);
  }
});

export default router;
