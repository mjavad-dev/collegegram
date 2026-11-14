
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

import {
  removeCloseFriend,
} from "../repositories/closeFriendRepository.js";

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


  // اجرای عملیات بلاک و پاک‌سازی روابط در یک تراکنش
  return await db.transaction(async (tx) => {
    // بررسی وجود بلاک قبلی
    const existingBlock = await findBlock(
      blockerId,
      blockedId,
      tx,
    );

    // اگر قبلاً بلاک نشده، رابطه بلاک را ثبت کن
    const block = existingBlock ?? await createBlock(
      blockerId,
      blockedId,
      tx,
    );

    // حذف Follow از هر دو جهت
    await deleteFollow(blockerId, blockedId, tx);
    await deleteFollow(blockedId, blockerId, tx);

    // حذف Close Friends از هر دو جهت
    await removeCloseFriend(blockerId, blockedId, tx);
    await removeCloseFriend(blockedId, blockerId, tx);

    return {
      message: existingBlock
        ? "Block relationship already exists"
        : "User blocked successfully",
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
