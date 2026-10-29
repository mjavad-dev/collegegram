
import { Router } from "express";
import bcrypt from "bcrypt";
import {
  findByEmail,
  findByUsername,
  findById,
  toPublicUser,
  bumpTokenVersion,
} from "../repositories/userRepository.js";
import { createToken } from "../services/tokenService.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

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

    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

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
