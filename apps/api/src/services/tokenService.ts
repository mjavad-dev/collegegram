import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function createToken(userId: string): string {
  return jwt.sign(
    { sub: userId },
    env.jwtSecret,
    { expiresIn: '1h' }
  );
}

export function verifyToken(token: string): string {
  const payload = jwt.verify(token, env.jwtSecret);

  if (typeof payload === 'string' || typeof payload.sub !== 'string') {
    throw new Error('Invalid token payload');
  }

  return payload.sub;
}