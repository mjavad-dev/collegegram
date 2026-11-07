import { AppError } from '../middleware/errors.js';
import { getProfileById, updateProfile, type Profile } from '../repositories/profileRepository.js';
import { deleteFile, saveImage, type IncomingFile } from './storageService.js';

export async function changeAvatar(userId: number, file: IncomingFile | undefined): Promise<Profile> {
  if (!file) {
    throw new AppError(400, 'NO_AVATAR', 'یک عکس برای پروفایل انتخاب کن.');
  }

  const current = await getProfileById(userId);
  if (!current) {
    throw new AppError(404, 'PROFILE_NOT_FOUND', 'پروفایل پیدا نشد.');
  }

  const avatarUrl = await saveImage(file, 'avatars');

  let updated: Profile | undefined;
  try {
    updated = await updateProfile(userId, { avatarUrl });
  } catch (err) {
    await deleteFile(avatarUrl);
    throw err;
  }

  if (!updated) {
    await deleteFile(avatarUrl);
    throw new AppError(404, 'PROFILE_NOT_FOUND', 'پروفایل پیدا نشد.');
  }

  await deleteFile(current.avatarUrl).catch(() => undefined);

  return updated;
}
