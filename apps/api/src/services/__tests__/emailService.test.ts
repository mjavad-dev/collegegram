
import { beforeEach } from "vitest";
import { afterEach, describe, expect, it } from "vitest";
import { config } from "dotenv";

config();

describe("sendEmail", () => {
    const originalNodeEnv = process.env.NODE_ENV;

beforeEach(() => {
  process.env.NODE_ENV = "test";
});
afterEach(async () => {
  const { sentEmails } = await import("../emailService.js");
  sentEmails.length = 0;

  if (originalNodeEnv === undefined) {
    delete process.env.NODE_ENV;
  } else {
    process.env.NODE_ENV = originalNodeEnv;
  }
});

  it("stores the email in memory during tests", async () => {


    const { sentEmails, sendEmail } = await import("../emailService.js");

    await sendEmail({
      to: "test@example.com",
      subject: "Test subject",
      text: "Test email",
      html: "<p>Test email</p>",
    });

    expect(sentEmails).toHaveLength(1);
    expect(sentEmails[0]).toMatchObject({
      to: "test@example.com",
      subject: "Test subject",
    });
  });

  it("stores the email text and HTML", async () => {
  const { sentEmails, sendEmail } = await import("../emailService.js");

  await sendEmail({
    to: "test@example.com",
    subject: "Test subject",
    text: "Plain text content",
    html: "<p>HTML content</p>",
  });

expect(sentEmails).toHaveLength(1);
expect(sentEmails[0]).toMatchObject({
  text: "Plain text content",
  html: "<p>HTML content</p>",
});
});
});


////// "npm test -- src/services/__tests__/emailService.test.ts"