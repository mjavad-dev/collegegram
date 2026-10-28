import { createTransport } from "nodemailer";
import { env } from "../config/env.js";

const transporter = createTransport({
  host: env.smtpHost,
  port: env.smtpPort,
  secure: env.smtpSecure,
});

interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
}
export const sendEmail = async (input: SendEmailInput): Promise<void> => {
  await transporter.sendMail({
    from: "Collegegram <no-reply@collegegram.local>",
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });
};
