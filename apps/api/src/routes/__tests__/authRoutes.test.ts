import "dotenv/config";
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../app.js";

import { vi, beforeEach } from "vitest";
import { sendEmail } from "../../services/emailService.js";

import { db } from "../../db/index.js";
import { users } from "../../db/schema.js";
import { like } from "drizzle-orm";

import { afterAll } from "vitest";

import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";

vi.mock("../../services/emailService.js", () => ({
  sendEmail: vi.fn(),
}));

//////// هر بار یک کاربر فعال
const EMAIL_PREFIX = "reset-test-";
let counter = 0;

async function createActiveUser() {
  counter++;

  const email = `${EMAIL_PREFIX}${Date.now()}-${counter}@example.com`;

  const [user] = await db
    .insert(users)
    .values({
      email,
      username: `reset_test_${Date.now()}_${counter}`,
      passwordHash: "test-hash",
      status: "ACTIVE",
    })
    .returning();

  return user!;
}

afterAll(async () => {
  await db.delete(users).where(like(users.email, `${EMAIL_PREFIX}%`));
});

describe("POST /api/auth/password/reset", () => {
  it("returns 400 when the new password is weak", async () => {
    const res = await request(app).post("/api/auth/password/reset").send({
      email: "reset-test@example.com",
      code: "123456",
      newPassword: "weak",
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  describe("POST /api/auth/password/forgot", () => {
    beforeEach(() => {
      vi.mocked(sendEmail).mockReset();
    });

    it("returns 200 and does not send email for an unknown email", async () => {
      const res = await request(app)
        .post("/api/auth/password/forgot")
        .send({ email: "missing-user@example.com" });

      expect(res.status).toBe(200);
      expect(res.body).toEqual({
        message: "اگر این ایمیل ثبت شده باشد کد تایید برای شما ارسال شده",
      });
      expect(sendEmail).not.toHaveBeenCalled();
    });

    it("returns 400 for an invalid email", async () => {
      const res = await request(app)
        .post("/api/auth/password/forgot")
        .send({ email: "not-an-email" });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");
      expect(sendEmail).not.toHaveBeenCalled();
    });

    it("sends a reset code to an active user", async () => {
      const user = await createActiveUser();

      const res = await request(app)
        .post("/api/auth/password/forgot")
        .send({ email: user.email });

      expect(res.status).toBe(200);
      expect(sendEmail).toHaveBeenCalledTimes(1);

      const emailArgs = vi.mocked(sendEmail).mock.calls[0]?.[0];

      expect(emailArgs?.to).toBe(user.email);
      expect(emailArgs?.text).toMatch(/\d{6}/);
    });
  });
});

describe("POST /api/auth/password/reset", () => {
  it("allows login with the new password and rejects the old password", async () => {
    const oldPassword = "OldPass123!";
    const newPassword = "NewPass456!";

    const user = await createActiveUser();

    await db
      .update(users)
      .set({ passwordHash: await bcrypt.hash(oldPassword, 10) })
      .where(eq(users.email, user.email));

    //// Request a password reset code
    await request(app)
      .post("/api/auth/password/forgot")
      .send({ email: user.email });

    const emailArgs = vi.mocked(sendEmail).mock.calls[0]?.[0];
    const code = emailArgs?.text.match(/\d{6}/)?.[0];

    expect(code).toBeDefined();

    //// Reset the password
    const resetRes = await request(app).post("/api/auth/password/reset").send({
      email: user.email,
      code,
      newPassword,
    });

    expect(resetRes.status).toBe(200);

    //// old password dont work
    const oldLogin = await request(app)
      .post("/api/auth/login")
      .send({ identifier: user.email, password: oldPassword });

    expect(oldLogin.status).toBe(401);

    ////// new password
    const newLogin = await request(app)
      .post("/api/auth/login")
      .send({ identifier: user.email, password: newPassword });

    expect(newLogin.status).toBe(200);
    expect(newLogin.body.token).toBeDefined();
  });

  it("rejects a reset code after it has already been used", async () => {
    const user = await createActiveUser();

    await request(app)
      .post("/api/auth/password/forgot")
      .send({ email: user.email });

    const emailArgs = vi.mocked(sendEmail).mock.calls.at(-1)?.[0];
    const code = emailArgs?.text.match(/\d{6}/)?.[0];

    expect(code).toBeDefined();

    const firstReset = await request(app)
      .post("/api/auth/password/reset")
      .send({
        email: user.email,
        code,
        newPassword: "FirstPass123!",
      });

    expect(firstReset.status).toBe(200);

    const secondReset = await request(app)
      .post("/api/auth/password/reset")
      .send({
        email: user.email,
        code,
        newPassword: "SecondPass456!",
      });

    expect(secondReset.status).toBe(400);
    expect(secondReset.body.error.code).toBe('OTP_INVALID');
    expect(secondReset.body.error.message).toBe('کد اشتباه است.');
  });

  it("rejects a LOGIN_OTP code for password reset", async () => {
    const user = await createActiveUser();

    const otpRes = await request(app)
      .post("/api/auth/otp/request")
      .send({ email: user.email });

    expect(otpRes.status).toBe(200);

    const emailArgs = vi.mocked(sendEmail).mock.calls.at(-1)?.[0];
    const code = emailArgs?.text.match(/\d{6}/)?.[0];

    expect(code).toBeDefined();

    const resetRes = await request(app).post("/api/auth/password/reset").send({
      email: user.email,
      code,
      newPassword: "NewPass456!",
    });

    expect(resetRes.status).toBe(400);
  });

  it("invalidates all existing tokens after password reset", async () => {
    const oldPassword = "OldPass123!";
    const newPassword = "NewPass456!";

    const user = await createActiveUser();

    await db
      .update(users)
      .set({ passwordHash: await bcrypt.hash(oldPassword, 10) })
      .where(eq(users.email, user.email));

    // Login twice to obtain two tokens.
    const login1 = await request(app)
      .post("/api/auth/login")
      .send({ identifier: user.email, password: oldPassword });

    const login2 = await request(app)
      .post("/api/auth/login")
      .send({ identifier: user.email, password: oldPassword });

    expect(login1.status).toBe(200);
    expect(login2.status).toBe(200);

    const token1 = login1.body.token;
    const token2 = login2.body.token;

    expect(token1).toBeDefined();
    expect(token2).toBeDefined();

    // Request a password reset code.
    await request(app)
      .post("/api/auth/password/forgot")
      .send({ email: user.email });

    const emailArgs = vi.mocked(sendEmail).mock.calls.at(-1)?.[0];
    const code = emailArgs?.text.match(/\d{6}/)?.[0];

    expect(code).toBeDefined();

    // Reset the password.
    const resetRes = await request(app).post("/api/auth/password/reset").send({
      email: user.email,
      code,
      newPassword,
    });

    expect(resetRes.status).toBe(200);

    // Both old tokens must now be rejected.
    const me1 = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token1}`);

    const me2 = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token2}`);

    expect(me1.status).toBe(401);
    expect(me2.status).toBe(401);

    // Password reset must not automatically log the user in.
    const newLogin = await request(app)
      .post("/api/auth/login")
      .send({ identifier: user.email, password: newPassword });

    expect(newLogin.status).toBe(200);
  });
});

///////////////////// "npx vitest run src/routes/__tests__/authRoutes.test.ts"
