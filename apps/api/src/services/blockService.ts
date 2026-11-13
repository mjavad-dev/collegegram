
import { db } from "../db/index.js";
import { findById } from "../repositories/userRepository.js";
import { AppError } from "../middleware/errors.js";

import {
  findBlock,
  createBlock,
  deleteBlock,
} from "../repositories/blockRepository.js";

import {
  deleteFollow,
} from "../repositories/followRepository.js";

// بلاک کردن کاربر
export async function blockUser(
  blockerId: number,
  blockedId: number,
) {
  // کاربر نمی‌تواند خودش را بلاک کند
  if (blockerId === blockedId) {
    throw new AppError(
      400,
      "CANNOT_BLOCK_SELF",
      "نمی‌توانی خودت را بلاک کنی.",
    );
  }

  // بررسی وجود کاربر بلاک‌کننده
  const blocker = await findById(blockerId);

  if (!blocker) {
    throw new AppError(
      404,
      "BLOCKER_NOT_FOUND",
      "کاربر درخواست‌دهنده پیدا نشد.",
    );
  }

  // بررسی وجود کاربری که قرار است بلاک شود
  const blocked = await findById(blockedId);

  if (!blocked) {
    throw new AppError(
      404,
      "USER_NOT_FOUND",
      "کاربر موردنظر برای بلاک پیدا نشد.",
    );
  }

  // اجرای عملیات بلاک و حذف فالوها در یک تراکنش
  return await db.transaction(async (tx) => {
    // بررسی وجود بلاک قبلی در همین جهت
    const existingBlock = await findBlock(
      blockerId,
      blockedId,
      tx,
    );

    if (existingBlock) {
      return {
        message: "Block relationship already exists",
        block: existingBlock,
      };
    }

    // ثبت رابطه بلاک
    const block = await createBlock(
      blockerId,
      blockedId,
      tx,
    );

    // حذف فالو از سمت بلاک‌کننده به بلاک‌شده
    await deleteFollow(blockerId, blockedId, tx);

    // حذف فالو از سمت بلاک‌شده به بلاک‌کننده
    await deleteFollow(blockedId, blockerId, tx);

    return {
      message: "User blocked successfully",
      block,
    };
  });
}

// آنبلاک کردن کاربر
export async function unblockUser(
  blockerId: number,
  blockedId: number,
) {
  // کاربر نمی‌تواند خودش را آنبلاک کند
  if (blockerId === blockedId) {
    throw new AppError(
      400,
      "CANNOT_UNBLOCK_SELF",
      "نمی‌توانی خودت را آنبلاک کنی.",
    );
  }

  // حذف رابطه بلاک
  const deleted = await deleteBlock(blockerId, blockedId);

  return {
    message: deleted
      ? "User unblocked successfully"
      : "Block relationship does not exist",
    deleted,
  };
}
