import crypto from 'node:crypto';
import { AppError } from '../middleware/errors.js';
import type { CodePurpose } from '../db/schema.js';
import * as codeRepository from '../repositories/codeRepository.js';

const MINUTE = 60 * 1000;
const TTL: Record<CodePurpose, number> = {
  REGISTER_VERIFY: 10 * MINUTE,
  LOGIN_OTP: 5 * MINUTE,
  PASSWORD_RESET: 10 * MINUTE,
};

const RESEND_AFTER_SECONDS = 60;
const MAX_ATTEMPTS = 5;

function hashCode(userId: number, purpose: CodePurpose, code: string): string {
  return crypto
    .createHmac('sha256', process.env.OTP_SECRET!)
    .update(`${userId}:${purpose}:${code}`)
    .digest('hex');
}

export type IssuedCode = { code: string; expiresAt: Date; resendAfterSeconds: number };

export async function issue(userId: number, purpose: CodePurpose): Promise<IssuedCode> {
  const now = new Date();

  const last = await codeRepository.findLatest(userId, purpose);
  const sinceLast = last ? now.getTime() - last.createdAt.getTime() : Infinity;
  if (sinceLast < RESEND_AFTER_SECONDS * 1000) {
    const wait = Math.ceil((RESEND_AFTER_SECONDS * 1000 - sinceLast) / 1000);
    throw new AppError(`لطفاً ${wait} ثانیه دیگر دوباره تلاش کنید.`, 429);
  }

  await codeRepository.invalidateActive(userId, purpose, now);

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  const expiresAt = new Date(now.getTime() + TTL[purpose]);
  await codeRepository.insertCode({ userId, purpose, codeHash: hashCode(userId, purpose, code), expiresAt });

  return { code, expiresAt, resendAfterSeconds: RESEND_AFTER_SECONDS };
}

export async function verify(userId: number, purpose: CodePurpose, code: string): Promise<true> {
  const row = await codeRepository.findLatestActive(userId, purpose);

  if (!row) throw new AppError('کد اشتباه است.', 400);
  if (row.expiresAt <= new Date()) throw new AppError('کد منقضی شده؛ کد جدید بگیرید.', 400);
  if (row.attempts >= MAX_ATTEMPTS) {
    throw new AppError('تلاش‌های زیادی انجام شد؛ کد جدید بگیرید.', 429);
  }

  const expected = Buffer.from(row.codeHash, 'hex');
  const actual = Buffer.from(hashCode(userId, purpose, String(code)), 'hex');
  if (!crypto.timingSafeEqual(expected, actual)) {
    await codeRepository.incrementAttempts(row.id);
    throw new AppError('کد اشتباه است.', 400);
  }

  const consumed = await codeRepository.consume(row.id);
  if (!consumed) throw new AppError('کد اشتباه است.', 400);

  return true;
}