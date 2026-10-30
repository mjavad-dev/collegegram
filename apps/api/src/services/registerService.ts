import { AppError, isUniqueViolation } from '../middleware/errors.js';
import type { RegisterInput } from '../validators/user.js';
import type { User } from '../db/schema.js';
import { hashPassword } from './passwordService.js';
import * as otpService from './otpService.js';
import { sendEmail } from './emailService.js';
import { verifyEmailTemplate } from '../emails/templates.js';
import * as userRepository from '../repositories/userRepository.js';
import type { PublicUser } from '../repositories/userRepository.js';

const emailTaken = () =>
  new AppError(409, 'EMAIL_TAKEN', 'این ایمیل قبلاً ثبت شده است.', {
    email: 'این ایمیل قبلاً ثبت شده است.',
  });

const usernameTaken = () =>
  new AppError(409, 'USERNAME_TAKEN', 'این نام کاربری قبلاً گرفته شده.', {
    username: 'این نام کاربری قبلاً گرفته شده.',
  });

async function sendVerifyCode(user: User): Promise<void> {
  const { code } = await otpService.issue(user.id, 'REGISTER_VERIFY');
  await sendEmail({ to: user.email, ...verifyEmailTemplate(code) });
}

export async function register({ email, username, password }: RegisterInput): Promise<PublicUser> {
  const existing = await userRepository.findByEmail(email);
  if (existing?.status === 'ACTIVE') throw emailTaken();

  const passwordHash = await hashPassword(password);

  let user: User;
  try {
    user = existing
      ? await userRepository.updateUser(existing.id, { username, passwordHash })
      : await userRepository.createUser({ email, username, passwordHash });
  } catch (err) {
    if (isUniqueViolation(err, 'users_username_unique')) throw usernameTaken();
    if (isUniqueViolation(err, 'users_email_unique')) throw emailTaken();
    throw err;
  }

  try {
    await sendVerifyCode(user);
  } catch (err) {
    if (!(err instanceof AppError && err.code === 'OTP_RESEND_TOO_SOON')) throw err;
  }

  return userRepository.toPublicUser(user);
}

export async function verifyEmail(email: string, code: string): Promise<PublicUser> {
  const user = await userRepository.findByEmail(email);
  if (!user || user.status !== 'PENDING') throw new AppError(400, 'OTP_INVALID', 'کد اشتباه است.');

  await otpService.verify(user.id, 'REGISTER_VERIFY', code);
  const active = await userRepository.updateUser(user.id, { status: 'ACTIVE' });
  return userRepository.toPublicUser(active);
}

export async function resendVerification(email: string): Promise<{ resendAfterSeconds: number }> {
  const user = await userRepository.findByEmail(email);
  if (user && user.status === 'PENDING') await sendVerifyCode(user);
  return { resendAfterSeconds: otpService.RESEND_AFTER_SECONDS };
}