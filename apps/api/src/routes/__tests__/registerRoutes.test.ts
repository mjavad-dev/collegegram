import 'dotenv/config';
import { describe, it, expect, vi, beforeEach, afterEach, afterAll } from 'vitest';
import request from 'supertest';
import { eq, like } from 'drizzle-orm';
import app from '../../app.js';
import { db } from '../../db/index.js';
import { users } from '../../db/schema.js';
import { sendEmail } from '../../services/emailService.js';
import { verifyPassword } from '../../services/passwordService.js';

vi.mock('../../services/emailService.js', () => ({
  sendEmail: vi.fn(),
}));

const EMAIL_PREFIX = 'register-test-';
let counter = 0;

function uniqueEmail() {
  counter += 1;
  return `${EMAIL_PREFIX}${Date.now()}-${counter}@example.com`;
}

function uniqueUsername() {
  counter += 1;
  return `reg_test_${Date.now()}_${counter}`;
}

function validBody(overrides: Record<string, unknown> = {}) {
  return {
    email: uniqueEmail(),
    username: uniqueUsername(),
    password: 'secret123',
    acceptTerms: true,
    ...overrides,
  };
}

async function createUserRow(status: 'ACTIVE' | 'PENDING' = 'ACTIVE') {
  const [user] = await db
    .insert(users)
    .values({ email: uniqueEmail(), username: uniqueUsername(), passwordHash: 'x', status })
    .returning();
  return user!;
}

async function findRows(email: string) {
  return db.select().from(users).where(eq(users.email, email));
}

function lastSentCode(): string {
  const call = vi.mocked(sendEmail).mock.calls.at(-1);
  const code = call?.[0].text.match(/\d{6}/)?.[0];
  if (!code) throw new Error('no code was sent');
  return code;
}

function moveTimeForward(ms: number) {
  vi.setSystemTime(new Date(Date.now() + ms));
}

const register = (body?: object) => request(app).post('/api/auth/register').send(body);

beforeEach(() => {
  vi.mocked(sendEmail).mockReset();
  vi.useFakeTimers({ toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

afterAll(async () => {
  await db.delete(users).where(like(users.email, `${EMAIL_PREFIX}%`));
  await db.$client.end();
});

describe('POST /api/auth/register', () => {
  it('returns 201 and the public user without the password hash', async () => {
    const body = validBody();

    const res = await register(body);

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({
      id: expect.any(Number),
      email: body.email,
      username: body.username,
      status: 'PENDING',
    });
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
  });

  it('stores a PENDING user with a hashed password', async () => {
    const body = validBody();

    await register(body);

    const [row] = await findRows(body.email);
    expect(row?.status).toBe('PENDING');
    expect(row?.passwordHash).not.toBe('secret123');
    expect(await verifyPassword('secret123', row!.passwordHash)).toBe(true);
  });

  it('sends a 6-digit code to the registered email', async () => {
    const body = validBody();

    await register(body);

    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(vi.mocked(sendEmail).mock.calls[0]?.[0].to).toBe(body.email);
    expect(lastSentCode()).toMatch(/^\d{6}$/);
  });

  it('trims and lowercases the email and username', async () => {
    const body = validBody();

    const res = await register({
      ...body,
      email: `  ${body.email.toUpperCase()}  `,
      username: body.username.toUpperCase(),
    });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(body.email);
    expect(res.body.user.username).toBe(body.username);
  });

  it('returns 400 with a message for each invalid field', async () => {
    const res = await register({ email: 'bad', username: 'a', password: '123', acceptTerms: false });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['acceptTerms', 'email', 'password', 'username']);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('returns 400 for an empty or missing body', async () => {
    const empty = await register({});
    const missing = await register();

    expect(empty.status).toBe(400);
    expect(empty.body.error.code).toBe('VALIDATION_ERROR');
    expect(missing.status).toBe(400);
  });

  it('returns 409 EMAIL_TAKEN when an ACTIVE user already has the email', async () => {
    const active = await createUserRow('ACTIVE');

    const res = await register(validBody({ email: active.email }));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
    expect(res.body.error.fields.email).toBeDefined();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('returns 409 USERNAME_TAKEN and does not create the user', async () => {
    const taken = await createUserRow('ACTIVE');
    const body = validBody({ username: taken.username });

    const res = await register(body);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('USERNAME_TAKEN');
    expect(res.body.error.fields.username).toBeDefined();
    expect(await findRows(body.email)).toHaveLength(0);
  });

  it('lets a PENDING user register again without sending a second code within 60 seconds', async () => {
    const email = uniqueEmail();
    const first = await register(validBody({ email }));
    const newUsername = uniqueUsername();

    const res = await register(validBody({ email, username: newUsername, password: 'another123' }));

    expect(res.status).toBe(201);
    expect(res.body.user.id).toBe(first.body.user.id);
    expect(res.body.user.username).toBe(newUsername);
    expect(sendEmail).toHaveBeenCalledTimes(1);

    const [row] = await findRows(email);
    expect(row?.username).toBe(newUsername);
    expect(await verifyPassword('another123', row!.passwordHash)).toBe(true);
  });

  it('sends a new code when a PENDING user registers again after 60 seconds', async () => {
    const email = uniqueEmail();
    await register(validBody({ email }));

    moveTimeForward(61 * 1000);
    const res = await register(validBody({ email }));

    expect(res.status).toBe(201);
    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(lastSentCode()).toMatch(/^\d{6}$/);
  });

  it('never returns 500 when two identical registrations arrive together', async () => {
    const body = validBody();

    const results = await Promise.all([register(body), register(body)]);

    const statuses = results.map((r) => r.status);
    expect(statuses.every((s) => s === 201 || s === 409)).toBe(true);
    expect(statuses).toContain(201);
    expect(await findRows(body.email)).toHaveLength(1);
  });
});