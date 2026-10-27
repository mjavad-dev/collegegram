import 'dotenv/config';
import { createToken } from '../../services/tokenService.js';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../app.js';

describe('GET /api/protected', () => {
  it('should return 401 when token is missing', async () => {
    const response = await request(app).get('/api/protected');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Authentication required');
  });

  it('should return 401 when token is invalid', async () => {
  const response = await request(app)
    .get('/api/protected')
    .set('Authorization', 'Bearer invalid-token');

  expect(response.status).toBe(401);
  expect(response.body.message).toBe('Invalid or expired token');
});

it('should return 200 when token is valid', async () => {
  const token = createToken('test-user-123');

  const response = await request(app)
    .get('/api/protected')
    .set('Authorization', `Bearer ${token}`);

  expect(response.status).toBe(200);
  expect(response.body.userId).toBe('test-user-123');
});

it('should return 401 when token is expired', async () => {
  const token = jwt.sign(
    { sub: 'test-user-123' },
    env.jwtSecret,
    { expiresIn: '-1s' }
  );

  const response = await request(app)
    .get('/api/protected')
    .set('Authorization', `Bearer ${token}`);

  expect(response.status).toBe(401);
  expect(response.body.message).toBe('Invalid or expired token');
});
});