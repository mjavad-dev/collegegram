import { createTransport } from "nodemailer";
import { env } from "../config/env.js";

export interface SentEmail {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export const sentEmails: SentEmail[] = [];

const transporter = createTransport({
  host: env.smtpHost,
  port: env.smtpPort,
  secure: env.smtpSecure,
  ...(env.smtpUser && env.smtpPass
    ? {
        auth: {
          user: env.smtpUser,
          pass: env.smtpPass,
        },
      }
    : {}),
});

interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export const sendEmail = async (input: SendEmailInput): Promise<void> => {
  if (process.env.NODE_ENV === "test") {
    sentEmails.push(input);
    return;
  }

try {
  await transporter.sendMail({
    from: env.smtpFrom,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });
} catch (error) {
console.error("Failed to send email.");
  throw error;
}
};
