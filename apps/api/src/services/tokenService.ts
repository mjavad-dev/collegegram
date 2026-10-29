
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export type TokenPayload = {
  userId: string;
  tokenVersion: number;
};

export function createToken(
  userId: string,
  tokenVersion: number
): string {
  return jwt.sign(
    { sub: userId, tokenVersion },
    env.jwtSecret,
    { expiresIn: '1h' }
  );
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
