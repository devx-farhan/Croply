import nodemailer from "nodemailer";
import { randomBytes } from "crypto";

const host = process.env["ZOHO_SMTP_HOST"];
const port = process.env["ZOHO_SMTP_PORT"];
const user = process.env["ZOHO_SMTP_USER"];
const pass = process.env["ZOHO_SMTP_PASS"];
const from = process.env["ZOHO_SMTP_FROM"] ?? user;

if (!host || !port || !user || !pass) {
  throw new Error(
    "Missing required env vars: ZOHO_SMTP_HOST, ZOHO_SMTP_PORT, ZOHO_SMTP_USER, ZOHO_SMTP_PASS"
  );
}

const transporter = nodemailer.createTransport({
  host,
  port: Number(port),
  secure: Number(port) === 465,
  auth: { user, pass },
  authMethod: "LOGIN",
});

const API_BASE = process.env["API_BASE_URL"] ?? "http://localhost:3001";

export function generateVerificationToken(): string {
  return randomBytes(32).toString("hex");
}

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ─── In-memory OTP store for pre-signup email verification ───────────────────

const signupOtpStore = new Map<string, { otp: string; exp: Date }>();

export function storeSignupOtp(email: string, otp: string): void {
  signupOtpStore.set(email.toLowerCase(), {
    otp,
    exp: new Date(Date.now() + 10 * 60 * 1000),
  });
}

export function consumeSignupOtp(email: string, otp: string): boolean {
  const entry = signupOtpStore.get(email.toLowerCase());
  if (!entry || entry.exp < new Date() || entry.otp !== otp) return false;
  signupOtpStore.delete(email.toLowerCase());
  return true;
}

export function peekSignupOtp(email: string, otp: string): boolean {
  const entry = signupOtpStore.get(email.toLowerCase());
  if (!entry || entry.exp < new Date() || entry.otp !== otp) return false;
  // Extend expiry so user has time to complete the remaining signup steps
  entry.exp = new Date(Date.now() + 30 * 60 * 1000);
  return true;
}

export async function sendVerificationEmail(to: string, token: string): Promise<void> {
  const link = `${API_BASE}/api/v1/experts/verify-email?token=${token}`;
  await transporter.sendMail({
    from: `"Croply" <${from}>`,
    to,
    subject: "Verify your Croply Expert account",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
        <h2 style="color:#111827">Welcome to Croply!</h2>
        <p style="color:#374151">Click the button below to verify your email address. This link expires in 24 hours.</p>
        <a href="${link}" style="display:inline-block;margin:16px 0;padding:12px 24px;background:#2563EB;color:#fff;text-decoration:none;border-radius:8px;font-weight:600">
          Verify Email
        </a>
        <p style="color:#6B7280;font-size:12px">If the button doesn't work, copy this link: ${link}</p>
      </div>
    `,
  });
}

export async function sendSignupOtpEmail(to: string, otp: string): Promise<void> {
  await transporter.sendMail({
    from: `"Croply" <${from}>`,
    to,
    subject: "Your Croply signup verification code",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
        <h2 style="color:#111827">Verify your email</h2>
        <p style="color:#374151">Use the code below to verify your email and continue your signup. It expires in 10 minutes.</p>
        <div style="font-size:36px;font-weight:700;letter-spacing:8px;color:#2563EB;margin:24px 0">${otp}</div>
        <p style="color:#6B7280;font-size:12px">If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}

export async function sendPasswordResetOtp(to: string, otp: string): Promise<void> {
  await transporter.sendMail({
    from: `"Croply" <${from}>`,
    to,
    subject: "Your Croply password reset OTP",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
        <h2 style="color:#111827">Reset your password</h2>
        <p style="color:#374151">Use the OTP below to reset your password. It expires in 10 minutes.</p>
        <div style="font-size:36px;font-weight:700;letter-spacing:8px;color:#2563EB;margin:24px 0">${otp}</div>
        <p style="color:#6B7280;font-size:12px">If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}

// ─── In-memory store for account deletion OTPs ───────────────────────────────

type AccountType = "FARMER" | "EXPERT";

interface DeleteOtpEntry {
  otp: string;
  exp: Date;
  accountType: AccountType;
  attempts: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: Date;
}

const deleteOtpStore = new Map<string, DeleteOtpEntry>();
const deleteRateLimitStore = new Map<string, RateLimitEntry>();

const MAX_OTP_REQUESTS_PER_HOUR = 3;
const MAX_VERIFY_ATTEMPTS = 5;
const OTP_TTL_MS = 10 * 60 * 1000;

export function checkDeleteRateLimit(email: string): boolean {
  const key = email.toLowerCase();
  const now = new Date();
  const entry = deleteRateLimitStore.get(key);

  if (!entry || entry.resetAt < now) {
    deleteRateLimitStore.set(key, { count: 1, resetAt: new Date(now.getTime() + 60 * 60 * 1000) });
    return true;
  }

  if (entry.count >= MAX_OTP_REQUESTS_PER_HOUR) return false;

  entry.count += 1;
  return true;
}

export function storeDeleteOtp(email: string, otp: string, accountType: AccountType): void {
  deleteOtpStore.set(email.toLowerCase(), {
    otp,
    accountType,
    exp: new Date(Date.now() + OTP_TTL_MS),
    attempts: 0,
  });
}

export function verifyDeleteOtp(email: string, otp: string): { valid: boolean; accountType?: AccountType; tooManyAttempts?: boolean } {
  const entry = deleteOtpStore.get(email.toLowerCase());
  if (!entry) return { valid: false };
  if (entry.exp < new Date()) {
    deleteOtpStore.delete(email.toLowerCase());
    return { valid: false };
  }

  entry.attempts += 1;
  if (entry.attempts > MAX_VERIFY_ATTEMPTS) return { valid: false, tooManyAttempts: true };

  if (entry.otp !== otp) return { valid: false };

  deleteOtpStore.delete(email.toLowerCase());
  return { valid: true, accountType: entry.accountType };
}

export async function sendMissedCallEmail(
  to: string,
  farmerName: string,
  expertName: string,
  calledAt: Date,
): Promise<void> {
  const timeStr = calledAt.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  await transporter.sendMail({
    from: `"Croply" <${from}>`,
    to,
    subject: "An expert tried to call you on Croply",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
        <h2 style="color:#111827">Missed call from your expert</h2>
        <p style="color:#374151">Hi ${farmerName},</p>
        <p style="color:#374151">
          <strong>${expertName}</strong> tried to call you on Croply at
          <strong>${timeStr}</strong> but was unable to reach you.
        </p>
        <p style="color:#374151">
          Please check your Croply app and try to reschedule or contact your expert.
        </p>
        <p style="color:#6B7280;font-size:13px">— The Croply Team</p>
      </div>
    `,
  });
}

export async function sendDeleteAccountOtp(to: string, otp: string): Promise<void> {
  await transporter.sendMail({
    from: `"Croply" <${from}>`,
    to,
    subject: "Confirm your Croply account deletion",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px">
        <h2 style="color:#111827">Delete your account</h2>
        <p style="color:#374151">We received a request to permanently delete your Croply account and all associated data. Use the code below to confirm. It expires in 10 minutes.</p>
        <div style="font-size:36px;font-weight:700;letter-spacing:8px;color:#DC2626;margin:24px 0">${otp}</div>
        <p style="color:#6B7280;font-size:13px;background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:12px">
          ⚠️ This action is permanent and cannot be undone. All your data including bookings, reviews, and profile information will be deleted.
        </p>
        <p style="color:#6B7280;font-size:12px;margin-top:16px">If you didn't request this, you can safely ignore this email — your account will not be deleted.</p>
      </div>
    `,
  });
}
