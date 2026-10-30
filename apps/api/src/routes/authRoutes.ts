import { Router } from "express";
import bcrypt from "bcrypt";
import {
  findByEmail,
  findByUsername,
  findById,
  toPublicUser,
  bumpTokenVersion,
  updateUser,
} from "../repositories/userRepository.js";
import { createToken } from "../services/tokenService.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { sendEmail } from "../services/emailService.js";
import { passwordResetTemplate } from "../emails/templates.js";
import * as otpService from "../services/otpService.js";
import { db } from "../db/index.js";

const router = Router();

////////////////////forget password//////////////
router.post("/password/forgot", async (req, res, next) => {
  try {
    const { email } = req.body;

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "A valid email is required",
        },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await findByEmail(normalizedEmail);

    if (user && user.status === "ACTIVE") {
      const { code } = await otpService.issue(user.id, "PASSWORD_RESET");

      const template = passwordResetTemplate(code);

      await sendEmail({
        to: user.email,
        ...template,
      });
    }

    return res.status(200).json({
      message: "اگر این ایمیل ثبت شده باشد کد تایید برای شما ارسال شده",
    });
  } catch (error) {
    next(error);
  }
});
//////////////////////new password/////////////////////////
router.post("/password/reset", async (req, res, next) => {
  try {
    const { email, code, newPassword } = req.body;

    if (
      typeof email !== "string" ||
      typeof code !== "string" ||
      typeof newPassword !== "string" ||
      !email.trim() ||
      !code.trim() ||
      !newPassword
    ) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Email, code, and new password are required",
        },
      });
    }
    ///قوانین رمز عبور
    if (
      newPassword.length < 8 ||
      newPassword.length > 32 ||
      !/[a-z]/.test(newPassword) ||
      !/[A-Z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword) ||
      !/[^A-Za-z0-9\s]/.test(newPassword)
    ) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Password does not meet the requirements",
        },
      });
    }
    ///find user
    const normalizedEmail = email.trim().toLowerCase();
    const user = await findByEmail(normalizedEmail);
    if (!user || user.status !== "ACTIVE") {
      return res.status(400).json({
        error: {
          code: "OTP_INVALID",
          message: "کد تأیید نامعتبر است",
        },
      });
    }

    await otpService.verify(user.id, "PASSWORD_RESET", code);

    const passwordHash = await bcrypt.hash(newPassword, 10);
    
    ///transaction
    await db.transaction(async (tx) => {
      await updateUser(user.id, { passwordHash }, tx);
      await bumpTokenVersion(user.id, tx);
    });

    return res.status(200).json({
      message: "Password reset successfully",
    });

  } catch (error) {
    next(error);
  }
});
///////////////////////////////////////////////////////////

router.post("/login", async (req, res, next) => {
  try {
    const { identifier, password } = req.body;

    if (
      typeof identifier !== "string" ||
      typeof password !== "string" ||
      !identifier.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Identifier and password are required",
        },
      });
    }

    const normalizedIdentifier = identifier.trim();

    const user = normalizedIdentifier.includes("@")
      ? await findByEmail(normalizedIdentifier.toLowerCase())
      : await findByUsername(normalizedIdentifier);

    if (!user) {
      return res.status(401).json({
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid credentials",
        },
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid credentials",
        },
      });
    }

    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        error: {
          code: "EMAIL_NOT_VERIFIED",
          message: "Email has not been verified",
        },
      });
    }

    const token = createToken(String(user.id), user.tokenVersion);

    return res.status(200).json({
      token,
      user: toPublicUser(user),
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireAuth, async (_req, res, next) => {
  try {
    const userId = Number(res.locals.userId);
    const user = await findById(userId);

    if (!user) {
      return res.status(404).json({
        error: {
          code: "USER_NOT_FOUND",
          message: "User not found",
        },
      });
    }

    return res.status(200).json({
      user: toPublicUser(user),
    });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", requireAuth, async (_req, res, next) => {
  try {
    const userId = Number(res.locals.userId);

    await bumpTokenVersion(userId);

    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
