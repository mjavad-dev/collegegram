import 'dotenv/config';
import { describe, it, expect } from 'vitest';
import jwt from 'jsonwebtoken';
import { createToken, verifyToken } from '../tokenService.js';

const DAY = 24 * 60 * 60;

function lifetimeOf(token: string): number {
  const payload = jwt.decode(token) as { iat: number; exp: number };
  return payload.exp - payload.iat;
}

describe('tokenService', () => {
  it('creates a token that lasts one day by default', () => {
    expect(lifetimeOf(createToken('7', 0))).toBe(DAY);
  });

  it('creates a token that lasts 30 days with rememberMe', () => {
    expect(lifetimeOf(createToken('7', 0, true))).toBe(30 * DAY);
  });

  it('reads the user id and token version back from the token', () => {
    expect(verifyToken(createToken('7', 3))).toEqual({ userId: '7', tokenVersion: 3 });
  });
});
