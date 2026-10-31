import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';

export type TokenPayload = {
  userId: string;
  tokenVersion: number;
};

const REMEMBER_ME_EXPIRES_IN = '30d';

export function createToken(userId: string, tokenVersion: number, rememberMe = false): string {
  const expiresIn = (rememberMe ? REMEMBER_ME_EXPIRES_IN : env.jwtExpiresIn) as NonNullable<SignOptions['expiresIn']>;
  return jwt.sign({ sub: userId, tokenVersion }, env.jwtSecret, { expiresIn });
}

export function verifyToken(token: string): TokenPayload {
  const payload = jwt.verify(token, env.jwtSecret);

  if (
    typeof payload === 'string' ||
    typeof payload.sub !== 'string' ||
    typeof payload.tokenVersion !== 'number'
  ) {
    throw new Error('Invalid token payload');
  }

  return {
    userId: payload.sub,
    tokenVersion: payload.tokenVersion,
  };
}
