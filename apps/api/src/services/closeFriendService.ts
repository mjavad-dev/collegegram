// 


import { AppError } from '../middleware/errors.js';
import {
  addCloseFriend,
  listCloseFriends,
  removeCloseFriend,
  type CloseFriendUser,
} from '../repositories/closeFriendRepository.js';
import { isBlockedBetween } from '../repositories/relationRepository.js';
import { findById } from '../repositories/userRepository.js';
import { findFollow } from '../repositories/followRepository.js';

export function listMyCloseFriends(userId: number): Promise<CloseFriendUser[]> {
  return listCloseFriends(userId);
}

export async function addMyCloseFriend(
  userId: number,
  friendId: number,
): Promise<void> {
  if (userId === friendId) {
    throw new AppError(
      400,
      'CANNOT_ADD_SELF',
      'نمی‌توانی خودت را به دوستان صمیمی اضافه کنی.',
    );
  }

  const target = await findById(friendId);

  if (
    !target ||
    target.status !== 'ACTIVE' ||
    (await isBlockedBetween(userId, friendId))
  ) {
    throw new AppError(404, 'USER_NOT_FOUND', 'کاربر پیدا نشد.');
  }

  const follow = await findFollow(userId, friendId);

  if (!follow || follow.status !== 'ACCEPTED') {
    throw new AppError(
      403,
      'FOLLOW_REQUIRED',
      'برای افزودن کاربر به جمع صمیمی باید ابتدا درخواست دنبال‌کردنت پذیرفته شود.',
    );
  }

  await addCloseFriend(userId, friendId);
}

export async function removeMyCloseFriend(
  userId: number,
  friendId: number,
): Promise<void> {
  await removeCloseFriend(userId, friendId);
}
