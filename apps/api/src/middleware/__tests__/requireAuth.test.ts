import 'dotenv/config';
import { createToken } from '../../services/tokenService.js';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { findById } from '../../repositories/userRepository.js';
import request from 'supertest';
import app from '../../app.js';

vi.mock('../../repositories/userRepository.js', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../repositories/userRepository.js')>();

  return {
    ...actual,
    findById: vi.fn(),
  };
});

beforeEach(() => {
  vi.mocked(findById).mockReset();
});

describe('GET /api/protected', () => {
  it('should return 401 when token is missing', async () => {
    const response = await request(app).get('/api/protected');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
    expect(response.body.error.message).toBe('ابتدا وارد شوید.');
  });

  it('should return 401 when token is invalid', async () => {
    const response = await request(app)
      .get('/api/protected')
      .set('Authorization', 'Bearer invalid-token');

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
    expect(response.body.error.message).toBe('نشست شما معتبر نیست؛ دوباره وارد شوید.');
  });

  it('should return 200 when token is valid', async () => {
    vi.mocked(findById).mockResolvedValue({
      id: 123,
      email: 'test@example.com',
      username: 'testuser',
      passwordHash: 'hashed-password',
      status: 'ACTIVE',
      tokenVersion: 0,
    } as NonNullable<Awaited<ReturnType<typeof findById>>>);

    const token = createToken('123', 0);

    const response = await request(app)
      .get('/api/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.userId).toBe('123');
  });

  it('should return 401 when token is expired', async () => {
    const token = jwt.sign(
      { sub: '123', tokenVersion: 0 },
      env.jwtSecret,
      { expiresIn: '-1s' }
    );

    const response = await request(app)
      .get('/api/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
    expect(response.body.error.message).toBe('نشست شما معتبر نیست؛ دوباره وارد شوید.');
  });

  it('should return 401 when the user is not ACTIVE', async () => {
    vi.mocked(findById).mockResolvedValue({
      id: 123,
      email: 'test@example.com',
      username: 'testuser',
      passwordHash: 'hashed-password',
      status: 'PENDING',
      tokenVersion: 0,
    } as NonNullable<Awaited<ReturnType<typeof findById>>>);

    const token = createToken('123', 0);

    const response = await request(app)
      .get('/api/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });
});