import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";

import { z } from "zod";
import { validateBody } from "../middleware/validate.js";

import { AppError } from '../middleware/errors.js';
import {
  getProfileById,
} from '../repositories/profileRepository.js';
import { websiteSchema } from '../validators/profile.js';
import { avatarUpload } from '../middleware/upload.js';
import { changeAvatar, updateMyProfile } from '../services/profileService.js';

const router = Router();

const updateProfileSchema = z
  .object({
    displayName: z.string().trim().min(1).max(50).optional(),
    bio: z.string().trim().max(150).optional(),
    website: websiteSchema,
    isPrivate: z.boolean().optional()
  })
  .strict();

router.patch(
  "/me",
  requireAuth,
  validateBody(updateProfileSchema),
  async (req, res, next) => {
    try {
      const userId = Number(res.locals.userId);

      const profile = await updateMyProfile(userId, req.body);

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

router.put('/me/avatar', requireAuth, avatarUpload, async (req, res) => {
  const profile = await changeAvatar(Number(res.locals.userId), req.file);
  return res.status(200).json({ profile });
});


export default router;
