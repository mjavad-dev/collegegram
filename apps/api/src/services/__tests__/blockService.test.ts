import { beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "../../db/index.js";

import { findById } from "../../repositories/userRepository.js";

import {
  findBlock,
  createBlock,
  deleteBlock,
} from "../../repositories/blockRepository.js";

import { deleteFollow } from "../../repositories/followRepository.js";

import { blockUser, unblockUser } from "../blockService.js";
import { removeCloseFriend } from "../../repositories/closeFriendRepository.js";

vi.mock("../../db/index.js", () => ({
  db: {
    transaction: vi.fn(),
  },
}));

vi.mock("../../repositories/userRepository.js", () => ({
  findById: vi.fn(),
}));

vi.mock("../../repositories/blockRepository.js", () => ({
  findBlock: vi.fn(),
  createBlock: vi.fn(),
  deleteBlock: vi.fn(),
}));

vi.mock("../../repositories/followRepository.js", () => ({
  deleteFollow: vi.fn(),
}));

vi.mock("../../repositories/closeFriendRepository.js", () => ({
  removeCloseFriend: vi.fn(),
}));

const mockTransaction = vi.mocked(db.transaction);

const mockFindById = vi.mocked(findById);
const mockFindBlock = vi.mocked(findBlock);
const mockCreateBlock = vi.mocked(createBlock);
const mockDeleteBlock = vi.mocked(deleteBlock);
const mockDeleteFollow = vi.mocked(deleteFollow);
const mockRemoveCloseFriend = vi.mocked(removeCloseFriend);

// شبیه‌سازی تراکنش دیتابیس
const tx = {};

describe("سرویس Block", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // اجرای تابع داخل تراکنش شبیه‌سازی‌شده
    mockTransaction.mockImplementation(async (callback: any) => {
      return callback(tx);
    });
  });

  describe("بلاک کردن کاربر (blockUser)", () => {
    it("نباید اجازه دهد کاربر خودش را بلاک کند", async () => {
      await expect(blockUser(1, 1)).rejects.toMatchObject({
        status: 400,
        code: "CANNOT_BLOCK_SELF",
      });

      expect(mockFindById).not.toHaveBeenCalled();
      expect(mockTransaction).not.toHaveBeenCalled();
    });

    it("اگر کاربر بلاک‌کننده وجود نداشته باشد، باید خطا برگرداند", async () => {
      mockFindById.mockResolvedValueOnce(undefined);

      await expect(blockUser(1, 2)).rejects.toMatchObject({
        status: 404,
        code: "BLOCKER_NOT_FOUND",
      });

      expect(mockTransaction).not.toHaveBeenCalled();
    });

    it("اگر کاربر مقصد وجود نداشته باشد، باید خطا برگرداند", async () => {
      mockFindById
        .mockResolvedValueOnce({ id: 1 } as any)
        .mockResolvedValueOnce(undefined);

      await expect(blockUser(1, 2)).rejects.toMatchObject({
        status: 404,
        code: "USER_NOT_FOUND",
      });

      expect(mockTransaction).not.toHaveBeenCalled();
    });

    it("اگر رابطه بلاک از قبل وجود داشته باشد، نباید بلاک جدید ایجاد کند", async () => {
      const existingBlock = {
        blockerId: 1,
        blockedId: 2,
      };

      mockFindById
        .mockResolvedValueOnce({ id: 1 } as any)
        .mockResolvedValueOnce({ id: 2 } as any);

      mockFindBlock.mockResolvedValueOnce(existingBlock as any);

      const result = await blockUser(1, 2);

      expect(result.block).toEqual(existingBlock);
      expect(mockCreateBlock).not.toHaveBeenCalled();
      expect(mockDeleteFollow).toHaveBeenNthCalledWith(1, 1, 2, tx);
      expect(mockDeleteFollow).toHaveBeenNthCalledWith(2, 2, 1, tx);

      expect(mockRemoveCloseFriend).toHaveBeenNthCalledWith(1, 1, 2, tx);
      expect(mockRemoveCloseFriend).toHaveBeenNthCalledWith(2, 2, 1, tx);
    });

    it("باید بلاک را ثبت کند و فالوهای دوطرف را حذف کند", async () => {
      const createdBlock = {
        blockerId: 1,
        blockedId: 2,
      };

      mockFindById
        .mockResolvedValueOnce({ id: 1 } as any)
        .mockResolvedValueOnce({ id: 2 } as any);

      mockFindBlock.mockResolvedValueOnce(undefined);
      mockCreateBlock.mockResolvedValueOnce(createdBlock as any);
      mockDeleteFollow.mockResolvedValue(true);

      const result = await blockUser(1, 2);

      expect(result.block).toEqual(createdBlock);

      expect(mockTransaction).toHaveBeenCalledOnce();

      expect(mockCreateBlock).toHaveBeenCalledWith(1, 2, tx);

      expect(mockDeleteFollow).toHaveBeenNthCalledWith(1, 1, 2, tx);

      expect(mockDeleteFollow).toHaveBeenNthCalledWith(2, 2, 1, tx);

      expect(mockFindBlock).toHaveBeenCalledWith(1, 2, tx);
    });
  });

  describe("آنبلاک کردن کاربر (unblockUser)", () => {
    it("نباید اجازه دهد کاربر خودش را آنبلاک کند", async () => {
      await expect(unblockUser(1, 1)).rejects.toMatchObject({
        status: 400,
        code: "CANNOT_UNBLOCK_SELF",
      });

      expect(mockDeleteBlock).not.toHaveBeenCalled();
    });

    it("باید رابطه بلاک موجود را حذف کند", async () => {
      mockDeleteBlock.mockResolvedValueOnce(true);

      const result = await unblockUser(1, 2);

      expect(mockDeleteBlock).toHaveBeenCalledWith(1, 2);
      expect(result.deleted).toBe(true);
    });

    it("اگر رابطه بلاک وجود نداشته باشد، باید نتیجه حذف ناموفق را برگرداند", async () => {
      mockDeleteBlock.mockResolvedValueOnce(false);

      const result = await unblockUser(1, 2);

      expect(result.deleted).toBe(false);
    });
  });
});
