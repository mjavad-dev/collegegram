const jwtSecret = process.env.JWT_SECRET;
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "1d";
const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT);
const smtpSecure = process.env.SMTP_SECURE === "true";
const smtpFrom = process.env.SMTP_FROM;
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;

if (!jwtSecret) {
  throw new Error('JWT_SECRET is not defined');
}

export const env = {
  jwtSecret,
  jwtExpiresIn,
  smtpHost,
  smtpPort,
  smtpSecure,
  smtpFrom,
  smtpUser,
  smtpPass,
};