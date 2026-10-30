import { AppError } from '../middleware/errors.js';
import * as otpService from './otpService.js';
import { sendEmail } from './emailService.js';
import { createToken } from './tokenService.js';
import { loginOtpTemplate } from '../emails/templates.js';
import * as userRepository from '../repositories/userRepository.js';
import type { PublicUser } from '../repositories/userRepository.js';

export const CODE_TTL_SECONDS = 300;
export const RESEND_AFTER_SECONDS = 60;

export type AuthResult = { token: string; user: PublicUser };

export async function requestCode(email: string): Promise<void> {
  const user = await userRepository.findByEmail(email);
  if (!user || user.status !== 'ACTIVE') return;

  try {
    const { code } = await otpService.issue(user.id, 'LOGIN_OTP');
    await sendEmail({ to: user.email, ...loginOtpTemplate(code, CODE_TTL_SECONDS / 60) });
  } catch (err) {
    if (err instanceof AppError && err.statusCode === 429) return;
    throw err;
  }
}

export async function verifyCode(email: string, code: string): Promise<AuthResult> {
  const user = await userRepository.findByEmail(email);
  if (!user || user.status !== 'ACTIVE') throw new AppError('کد اشتباه است.', 400);

  await otpService.verify(user.id, 'LOGIN_OTP', code);

  const token = createToken(String(user.id), user.tokenVersion);
  return { token, user: userRepository.toPublicUser(user) };
}
