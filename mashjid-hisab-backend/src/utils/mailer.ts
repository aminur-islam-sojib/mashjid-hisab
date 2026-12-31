import nodemailer from "nodemailer";
import config from "../config/index.js";

const isSmtpConfigured = Boolean(
  config.SMTP_HOST && config.SMTP_USER && config.SMTP_PASS,
);

const transporter = isSmtpConfigured
  ? nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT,
      secure: config.SMTP_PORT === 465,
      auth: {
        user: config.SMTP_USER,
        pass: config.SMTP_PASS,
      },
    })
  : null;

/** Returns the first trimmed origin from CLIENT_URL (safe when comma-separated). */
export function getPrimaryClientUrl(): string {
  const first = config.CLIENT_URL.split(",")[0]?.trim() || "http://localhost:3000";
  return first.replace(/\/+$/, "");
}

interface SendEmailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export async function sendEmail(input: SendEmailInput): Promise<boolean> {
  if (!transporter) {
    if (config.NODE_ENV === "production") {
      console.error(
        `[Mailer] SMTP is not configured; dropped email "${input.subject}" to ${input.to}`,
      );
    }
    return false;
  }

  await transporter.sendMail({
    from: config.SMTP_FROM,
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
  });
  return true;
}

export async function sendVerificationEmail(
  to: string,
  verifyUrl: string,
): Promise<boolean> {
  return sendEmail({
    to,
    subject: "Verify your Mashjid Hisab email",
    text: `Assalamu Alaikum,\n\nPlease verify your email address by visiting:\n${verifyUrl}\n\nThis link expires in 24 hours.`,
    html: `
      <p>Assalamu Alaikum,</p>
      <p>Please verify your email address for Mashjid Hisab by clicking the link below:</p>
      <p><a href="${verifyUrl}">Verify Email Address</a></p>
      <p>This link expires in 24 hours. If you did not create this account, you can ignore this email.</p>
    `.trim(),
  });
}

export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string,
): Promise<boolean> {
  return sendEmail({
    to,
    subject: "Reset your Mashjid Hisab password",
    text: `Assalamu Alaikum,\n\nReset your password by visiting:\n${resetUrl}\n\nThis link expires in 1 hour. If you did not request this, ignore this email.`,
    html: `
      <p>Assalamu Alaikum,</p>
      <p>We received a request to reset your Mashjid Hisab password. Click the link below to set a new password:</p>
      <p><a href="${resetUrl}">Reset Password</a></p>
      <p>This link expires in 1 hour. If you did not request this, you can safely ignore this email.</p>
    `.trim(),
  });
}
