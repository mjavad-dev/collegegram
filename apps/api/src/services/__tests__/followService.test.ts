
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { findById } from '../../repositories/userRepository.js';

import {
  findFollow,
  createFollow,
  deleteFollow,
} from '../../repositories/followRepository.js';

import { findBlock } from '../../repositories/blockRepository.js';

import { followUser, unfollowUser } from '../followService.js';

vi.mock('../../repositories/userRepository.js', () => ({
  findById: vi.fn(),
}));

vi.mock('../../repositories/followRepository.js', () => ({
  findFollow: vi.fn(),
  createFollow: vi.fn(),
  deleteFollow: vi.fn(),
}));

vi.mock('../../repositories/blockRepository.js', () => ({
  findBlock: vi.fn(),
}));

const mockFindById = vi.mocked(findById);
const mockFindFollow = vi.mocked(findFollow);
const mockCreateFollow = vi.mocked(createFollow);
const mockDeleteFollow = vi.mocked(deleteFollow);
const mockFindBlock = vi.mocked(findBlock);

describe('سرویس Follow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('فالو کردن کاربر (followUser)', () => {
    it('نباید اجازه دهد کاربر خودش را فالو کند', async () => {
      await expect(followUser(1, 1)).rejects.toMatchObject({
        status: 400,
        code: 'CANNOT_FOLLOW_SELF',
      });

      expect(mockFindById).not.toHaveBeenCalled();
    });

    it('اگر کاربر درخواست‌دهنده وجود نداشته باشد، باید خطا برگرداند', async () => {
      mockFindById.mockResolvedValueOnce(undefined);

      await expect(followUser(1, 2)).rejects.toMatchObject({
        status: 404,
        code: 'FOLLOWER_NOT_FOUND',
      });
    });

    it('اگر کاربر مقصد وجود نداشته باشد، باید خطا برگرداند', async () => {
      mockFindById
        .mockResolvedValueOnce({ id: 1 } as any)
        .mockResolvedValueOnce(undefined);

      await expect(followUser(1, 2)).rejects.toMatchObject({
        status: 404,
        code: 'USER_NOT_FOUND',
      });
    });

    it('اگر یکی از دو کاربر دیگری را بلاک کرده باشد، نباید اجازه فالو بدهد', async () => {
      mockFindById
        .mockResolvedValueOnce({ id: 1 } as any)
        .mockResolvedValueOnce({ id: 2, isPrivate: false } as any);

      mockFindBlock
        .mockResolvedValueOnce(undefined)
        .mockResolvedValueOnce({ blockerId: 2, blockedId: 1 } as any);

      await expect(followUser(1, 2)).rejects.toMatchObject({
        status: 403,
        code: 'FOLLOW_BLOCKED',
      });

      expect(mockFindFollow).not.toHaveBeenCalled();
      expect(mockCreateFollow).not.toHaveBeenCalled();
    });

    it('اگر رابطه فالو از قبل وجود داشته باشد، نباید رابطه جدیدی ایجاد کند', async () => {
      const existingFollow = {
        followerId: 1,
        followingId: 2,
        status: 'ACCEPTED',
      };

      mockFindById
        .mockResolvedValueOnce({ id: 1 } as any)
        .mockResolvedValueOnce({ id: 2, isPrivate: false } as any);

      mockFindBlock.mockResolvedValue(undefined);
      mockFindFollow.mockResolvedValueOnce(existingFollow as any);

      const result = await followUser(1, 2);

      expect(result.follow).toEqual(existingFollow);
      expect(mockCreateFollow).not.toHaveBeenCalled();
    });

    it('برای حساب عمومی باید رابطه فالو با وضعیت ACCEPTED ایجاد کند', async () => {
      const createdFollow = {
        followerId: 1,
        followingId: 2,
        status: 'ACCEPTED',
      };

      mockFindById
        .mockResolvedValueOnce({ id: 1 } as any)
        .mockResolvedValueOnce({ id: 2, isPrivate: false } as any);

      mockFindBlock.mockResolvedValue(undefined);
      mockFindFollow.mockResolvedValue(undefined);
      mockCreateFollow.mockResolvedValueOnce(createdFollow as any);

      const result = await followUser(1, 2);

      expect(mockCreateFollow).toHaveBeenCalledWith(1, 2, 'ACCEPTED');
      expect(result.follow).toEqual(createdFollow);
    });

    it('برای حساب خصوصی باید درخواست فالو با وضعیت PENDING ایجاد کند', async () => {
      const createdFollow = {
        followerId: 1,
        followingId: 2,
        status: 'PENDING',
      };

      mockFindById
        .mockResolvedValueOnce({ id: 1 } as any)
        .mockResolvedValueOnce({ id: 2, isPrivate: true } as any);

      mockFindBlock.mockResolvedValue(undefined);
      mockFindFollow.mockResolvedValue(undefined);
      mockCreateFollow.mockResolvedValueOnce(createdFollow as any);

      const result = await followUser(1, 2);

      expect(mockCreateFollow).toHaveBeenCalledWith(1, 2, 'PENDING');
      expect(result.follow).toEqual(createdFollow);
    });
  });

  describe('آنفالو کردن کاربر (unfollowUser)', () => {
    it('نباید اجازه دهد کاربر خودش را آنفالو کند', async () => {
      await expect(unfollowUser(1, 1)).rejects.toMatchObject({
        status: 400,
        code: 'CANNOT_UNFOLLOW_SELF',
      });

      expect(mockDeleteFollow).not.toHaveBeenCalled();
    });

    it('باید رابطه فالو موجود را حذف کند', async () => {
      mockDeleteFollow.mockResolvedValueOnce(true);

      const result = await unfollowUser(1, 2);

      expect(mockDeleteFollow).toHaveBeenCalledWith(1, 2);
      expect(result.deleted).toBe(true);
    });

    it('اگر رابطه فالو وجود نداشته باشد، باید نتیجه حذف ناموفق را برگرداند', async () => {
      mockDeleteFollow.mockResolvedValueOnce(false);

      const result = await unfollowUser(1, 2);

      expect(result.deleted).toBe(false);
    });
  });
});
