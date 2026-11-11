import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { AppError } from "../middleware/errors.js";
import {
  getProfileById,
  updateProfile,
  type Profile,
  type ProfilePatch,
} from "../repositories/profileRepository.js";
import { acceptAllPendingFollows } from "../repositories/notificationRepository.js";
import { deleteFile, saveImage, type IncomingFile } from "./storageService.js";

export async function changeAvatar(
  userId: number,
  file: IncomingFile | undefined,
): Promise<Profile> {
  if (!file) {
    throw new AppError(400, "NO_AVATAR", "یک عکس برای پروفایل انتخاب کن.");
  }

  const current = await getProfileById(userId);
  if (!current) {
    throw new AppError(404, "PROFILE_NOT_FOUND", "پروفایل پیدا نشد.");
  }

  const avatarUrl = await saveImage(file, "avatars");

  let updated: Profile | undefined;
  try {
    updated = await updateProfile(userId, { avatarUrl });
  } catch (err) {
    await deleteFile(avatarUrl);
    throw err;
  }

  if (!updated) {
    await deleteFile(avatarUrl);
    throw new AppError(404, "PROFILE_NOT_FOUND", "پروفایل پیدا نشد.");
  }

  await deleteFile(current.avatarUrl).catch(() => undefined);

  return updated;
}

export async function updateMyProfile(
  userId: number,
  patch: ProfilePatch,
): Promise<Profile | undefined> {
  return db.transaction(async (tx) => {
    // قفل ردیف کاربر تا مقدار قبلی isPrivate وسط کار عوض نشه
    const [current] = await tx
      .select({ isPrivate: users.isPrivate })
      .from(users)
      .where(eq(users.id, userId))
      .for("update");

    if (!current) return undefined;

    const updated = await updateProfile(userId, patch, tx);
    if (!updated) return undefined;

    // فقط تغییر واقعی private → public، نه هر بار ذخیره‌ی فرم
    if (current.isPrivate && patch.isPrivate === false) {
      await acceptAllPendingFollows(userId, tx);
    }

    return updated;
  });
}
