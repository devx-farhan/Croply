import { prisma } from "@repo/db";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { uploadToR2 } from "../lib/r2.js";
import { signToken } from "../lib/jwt.js";
import {
  loginSchema,
  signupSchema,
  updateProfileSchema,
  sendSignupOtpSchema,
  verifySignupOtpSchema,
  verifyEmailQuerySchema,
  resendVerificationSchema,
  forgotPasswordSchema,
  verifyOtpSchema,
  resetPasswordSchema,
} from "../validators/expert.validator.js";
import {
  generateVerificationToken,
  generateOtp,
  sendVerificationEmail,
  sendSignupOtpEmail,
  sendPasswordResetOtp,
  storeSignupOtp,
  consumeSignupOtp,
  peekSignupOtp,
} from "../lib/mailer.js";

export async function signup(req: Request, res: Response): Promise<void> {
  console.log("[signup] Request received", {
    fields: Object.keys(req.body),
    hasFile: !!req.file,
    ip: req.ip,
  });

  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    console.log("[signup] Validation failed", parsed.error.flatten());
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { fullName, email, phone, qualification, domain, yearsOfExp, visitRate, callRate, password, locality, district, state, pincode } = parsed.data;

  try {
    console.log("[signup] Checking for existing account:", email);
    const existing = await prisma.expert.findUnique({ where: { email } });
    if (existing) {
      console.log("[signup] Email already registered:", email);
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    let profilePicUrl: string | undefined;
    if (req.file) {
      console.log("[signup] Uploading profile pic", {
        mimetype: req.file.mimetype,
        size: req.file.size,
      });
      profilePicUrl = await uploadToR2(
        req.file.buffer,
        req.file.mimetype,
        "profile-pics",
        req.file.originalname
      );
      console.log("[signup] Profile pic uploaded:", profilePicUrl);
    }

    if (!consumeSignupOtp(email, req.body.signupOtp)) {
      res.status(400).json({ error: "Email not verified. Please complete OTP verification before signing up." });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    console.log("[signup] Creating expert record for:", email);
    const expert = await prisma.expert.create({
      data: {
        fullName, email, phone, qualification, domain, yearsOfExp, visitRate, callRate,
        passwordHash, profilePicUrl, locality, district, state, pincode,
        isVerified: true,
      },
    });

    console.log("[signup] Expert created successfully, id:", expert.id);
    res.status(201).json({ message: "Account created successfully." });
  } catch (err) {
    console.error("[signup] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  console.log("[login] Request received", { email: req.body?.email, ip: req.ip });

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    console.log("[login] Validation failed", parsed.error.flatten());
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { email, password } = parsed.data;

  try {
    const expert = await prisma.expert.findUnique({ where: { email } });
    if (!expert) {
      console.log("[login] No account found for:", email);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    const valid = await bcrypt.compare(password, expert.passwordHash);
    if (!valid) {
      console.log("[login] Wrong password for:", email);
      res.status(401).json({ error: "Invalid credentials" });
      return;
    }

    if (!expert.isVerified) {
      console.log("[login] Unverified account attempted login:", email);
      res.status(403).json({ error: "Please verify your email before logging in." });
      return;
    }

    const token = signToken({ sub: expert.id, email: expert.email, role: "expert" });
    const { passwordHash: _ph, ...safeExpert } = expert;

    console.log("[login] Login successful, id:", expert.id);
    res.status(200).json({ token, expert: safeExpert });
  } catch (err) {
    console.error("[login] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function getMe(req: Request, res: Response): Promise<void> {
  const expertId = req.user!.id;
  try {
    const expert = await prisma.expert.findUnique({
      where: { id: expertId },
      select: {
        id: true, fullName: true, email: true, phone: true,
        qualification: true, domain: true, yearsOfExp: true,
        visitRate: true, callRate: true, profilePicUrl: true,
        accountName: true, accountNumber: true, ifscCode: true,
        locality: true, district: true, state: true, pincode: true,
      },
    });
    if (!expert) {
      res.status(404).json({ error: "Expert not found" });
      return;
    }
    res.json({ expert });
  } catch (err) {
    console.error("[getMe] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const expertId = req.user!.id;
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  try {
    let profilePicUrl: string | undefined;
    if (req.file) {
      profilePicUrl = await uploadToR2(
        req.file.buffer,
        req.file.mimetype,
        "profile-pics",
        req.file.originalname,
      );
    }

    const expert = await prisma.expert.update({
      where: { id: expertId },
      data: { ...parsed.data, ...(profilePicUrl !== undefined ? { profilePicUrl } : {}) },
      select: {
        id: true, fullName: true, email: true, phone: true,
        qualification: true, domain: true, yearsOfExp: true,
        visitRate: true, callRate: true, profilePicUrl: true,
        accountName: true, accountNumber: true, ifscCode: true,
        locality: true, district: true, state: true, pincode: true,
      },
    });
    console.log("[updateProfile] Updated expert:", expertId);
    res.json({ expert });
  } catch (err) {
    console.error("[updateProfile] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

const EXPERT_SELECT = {
  id: true,
  fullName: true,
  domain: true,
  qualification: true,
  yearsOfExp: true,
  visitRate: true,
  callRate: true,
  profilePicUrl: true,
} as const;

type ExpertRow = {
  id: string;
  fullName: string;
  domain: string;
  qualification: string;
  yearsOfExp: number;
  visitRate: number;
  callRate: number;
  profilePicUrl: string | null;
};

async function attachReviewStats<T extends { id: string }>(
  experts: T[]
): Promise<(T & { rating: number | null; reviewCount: number })[]> {
  if (experts.length === 0) return [];
  const ids = experts.map((e) => e.id);
  const stats = await prisma.review.groupBy({
    by: ["expertId"],
    where: { expertId: { in: ids } },
    _avg: { rating: true },
    _count: { _all: true },
  });
  const byId = new Map(stats.map((s) => [s.expertId, s]));
  return experts.map((e) => {
    const s = byId.get(e.id);
    return {
      ...e,
      rating: s?._avg.rating ?? null,
      reviewCount: s?._count._all ?? 0,
    };
  });
}

export async function listExperts(req: Request, res: Response): Promise<void> {
  const farmerId = req.user!.id;
  const { domain, search } = req.query;
  const domainFilter = domain && typeof domain === "string" ? { domain } : {};
  const searchFilter =
    search && typeof search === "string" && search.trim().length > 0
      ? { fullName: { contains: search.trim(), mode: "insensitive" as const } }
      : {};
  const isSearching = Object.keys(searchFilter).length > 0;

  try {
    const farmer = await prisma.farmer.findUnique({ where: { id: farmerId } });
    if (!farmer) {
      res.status(404).json({ error: "Farmer not found" });
      return;
    }

    // When the farmer is searching by name, skip the locality cascade so
    // matches across the whole platform are visible.
    if (isSearching) {
      const rows = await prisma.expert.findMany({
        where: { ...domainFilter, ...searchFilter },
        select: EXPERT_SELECT,
        orderBy: { fullName: "asc" },
      });
      const experts = await attachReviewStats<ExpertRow>(rows);
      res.json({ experts });
      return;
    }

    // Level 1: same district match
    let rows = await prisma.expert.findMany({
      where: { district: farmer.district, ...domainFilter },
      select: EXPERT_SELECT,
    });

    // Level 2: same state fallback
    if (rows.length === 0) {
      rows = await prisma.expert.findMany({
        where: { state: farmer.state, ...domainFilter },
        select: EXPERT_SELECT,
      });
    }

    const experts = await attachReviewStats<ExpertRow>(rows);
    res.json({ experts });
  } catch (err) {
    console.error("[listExperts] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

const EXPERT_DETAIL_SELECT = {
  id: true,
  fullName: true,
  domain: true,
  qualification: true,
  yearsOfExp: true,
  visitRate: true,
  callRate: true,
  profilePicUrl: true,
  phone: true,
  locality: true,
  district: true,
  state: true,
  pincode: true,
} as const;

export async function getExpert(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  try {
    const expert = await prisma.expert.findUnique({ where: { id }, select: EXPERT_DETAIL_SELECT });
    if (!expert) {
      res.status(404).json({ error: "Expert not found" });
      return;
    }

    const [callsAgg, visitsAgg, ratingAgg] = await Promise.all([
      prisma.booking.count({
        where: { expertId: id, bookingType: "CALL", paymentStatus: "PAID" },
      }),
      prisma.booking.count({
        where: { expertId: id, bookingType: "FIELD_VISIT", paymentStatus: "PAID" },
      }),
      prisma.review.aggregate({
        where: { expertId: id },
        _avg: { rating: true },
        _count: { _all: true },
      }),
    ]);

    res.json({
      expert: {
        ...expert,
        stats: {
          calls: callsAgg,
          visits: visitsAgg,
          rating: ratingAgg._avg.rating ?? null,
          reviewCount: ratingAgg._count._all,
        },
      },
    });
  } catch (err) {
    console.error("[getExpert] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

// ─── Earnings ────────────────────────────────────────────────────────────────

type Period = "weekly" | "monthly" | "yearly";

function getPeriodBounds(period: Period): { start: Date; end: Date } {
  const now = new Date();
  if (period === "weekly") {
    const day = now.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(now);
    mon.setHours(0, 0, 0, 0);
    mon.setDate(now.getDate() + diffToMon);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    sun.setHours(23, 59, 59, 999);
    return { start: mon, end: sun };
  }
  if (period === "monthly") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return { start, end };
  }
  const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
  return { start, end };
}

function buildChartData(
  period: Period,
  bookings: { amount: number; platformFee: number; createdAt: Date }[],
  start: Date
): { label: string; value: number }[] {
  if (period === "weekly") {
    const LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const buckets = LABELS.map((label) => ({ label, value: 0 }));
    for (const b of bookings) {
      const dow = b.createdAt.getDay();
      const idx = dow === 0 ? 6 : dow - 1;
      buckets[idx]!.value += b.amount - b.platformFee;
    }
    return buckets;
  }
  if (period === "monthly") {
    const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    const numWeeks = Math.ceil(daysInMonth / 7);
    const buckets = Array.from({ length: numWeeks }, (_, i) => ({ label: `Week ${i + 1}`, value: 0 }));
    for (const b of bookings) {
      const idx = Math.min(Math.ceil(b.createdAt.getDate() / 7) - 1, numWeeks - 1);
      buckets[idx]!.value += b.amount - b.platformFee;
    }
    return buckets;
  }
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const buckets = MONTHS.map((label) => ({ label, value: 0 }));
  for (const b of bookings) {
    buckets[b.createdAt.getMonth()]!.value += b.amount - b.platformFee;
  }
  return buckets;
}

export async function getEarnings(req: Request, res: Response): Promise<void> {
  const expertId = req.user!.id;
  const raw = req.query["period"];
  const period: Period =
    raw === "weekly" || raw === "monthly" || raw === "yearly" ? raw : "monthly";
  const { start, end } = getPeriodBounds(period);
  try {
    const bookings = await prisma.booking.findMany({
      where: { expertId, paymentStatus: "PAID", createdAt: { gte: start, lte: end } },
      select: { amount: true, platformFee: true, createdAt: true },
    });
    const grossEarnings = bookings.reduce((s, b) => s + b.amount, 0);
    const totalCommission = bookings.reduce((s, b) => s + b.platformFee, 0);
    const netEarnings = grossEarnings - totalCommission;
    const totalBookings = bookings.length;
    const avgNetEarnings = totalBookings === 0 ? 0 : Math.round(netEarnings / totalBookings);
    console.log(`[getEarnings] expert=${expertId} period=${period} gross=${grossEarnings} commission=${totalCommission} net=${netEarnings} bookings=${totalBookings}`);
    res.json({
      summary: { grossEarnings, totalCommission, netEarnings, totalBookings, avgNetEarnings },
      chartData: buildChartData(period, bookings, start),
    });
  } catch (err) {
    console.error("[getEarnings] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export function getCommissionRates(req: Request, res: Response): void {
  res.json({
    callCommission: Number(process.env.COMMISSION_CALL ?? 0.20),
    fieldVisitCommission: Number(process.env.COMMISSION_FIELD_VISIT ?? 0.18),
  });
}

// ─── Signup OTP (pre-registration email check) ───────────────────────────────

export async function sendSignupOtp(req: Request, res: Response): Promise<void> {
  const parsed = sendSignupOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { email } = parsed.data;
  try {
    const existing = await prisma.expert.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: "Email already registered." });
      return;
    }
    const otp = generateOtp();
    storeSignupOtp(email, otp);
    try {
      await sendSignupOtpEmail(email, otp);
    } catch (mailErr) {
      console.error("[sendSignupOtp] Mail error:", mailErr);
      res.status(500).json({ error: "Failed to send OTP email. Please try again." });
      return;
    }
    console.log("[sendSignupOtp] OTP sent to:", email);
    res.json({ message: "OTP sent to your email." });
  } catch (err) {
    console.error("[sendSignupOtp] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function verifySignupOtp(req: Request, res: Response): Promise<void> {
  const parsed = verifySignupOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { email, otp } = parsed.data;
  // peek without consuming — OTP is consumed during final signup
  if (!peekSignupOtp(email, otp)) {
    res.status(400).json({ error: "Invalid or expired OTP." });
    return;
  }
  res.json({ verified: true });
}

// ─── Email Verification ───────────────────────────────────────────────────────

export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const parsed = verifyEmailQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).setHeader("Content-Type", "text/html").send(verificationHtml(false));
    return;
  }
  const { token } = parsed.data;
  try {
    const expert = await prisma.expert.findUnique({ where: { emailVerificationToken: token } });
    if (!expert || !expert.emailVerificationExp || expert.emailVerificationExp < new Date()) {
      res.status(400).setHeader("Content-Type", "text/html").send(verificationHtml(false));
      return;
    }
    await prisma.expert.update({
      where: { id: expert.id },
      data: { isVerified: true, emailVerificationToken: null, emailVerificationExp: null },
    });
    console.log("[verifyEmail] Verified expert:", expert.id);
    res.status(200).setHeader("Content-Type", "text/html").send(verificationHtml(true));
  } catch (err) {
    console.error("[verifyEmail] Unexpected error:", err);
    res.status(500).setHeader("Content-Type", "text/html").send(verificationHtml(false));
  }
}

function verificationHtml(success: boolean): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${success ? "Email Verified" : "Verification Failed"} – Croply</title>
</head>
<body style="font-family:sans-serif;text-align:center;padding:60px 20px;background:#F9FAFB">
  <div style="max-width:400px;margin:0 auto;background:#fff;padding:40px;border-radius:12px;box-shadow:0 1px 4px rgba(0,0,0,0.1)">
    <div style="font-size:48px">${success ? "✅" : "❌"}</div>
    <h1 style="color:#111827;margin:16px 0 8px">${success ? "Email Verified!" : "Verification Failed"}</h1>
    <p style="color:#6B7280">${
      success
        ? "Your account has been verified. Return to the Croply Expert app to log in."
        : "This verification link is invalid or has expired. Please request a new one from the app."
    }</p>
  </div>
</body>
</html>`;
}

export async function resendVerification(req: Request, res: Response): Promise<void> {
  const parsed = resendVerificationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { email } = parsed.data;
  try {
    const expert = await prisma.expert.findUnique({ where: { email } });
    if (expert && !expert.isVerified) {
      const token = generateVerificationToken();
      const exp = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await prisma.expert.update({
        where: { id: expert.id },
        data: { emailVerificationToken: token, emailVerificationExp: exp },
      });
      try {
        await sendVerificationEmail(email, token);
      } catch (mailErr) {
        console.error("[resendVerification] Mail error:", mailErr);
      }
    }
    res.json({ message: "If your account exists and is unverified, a new verification email has been sent." });
  } catch (err) {
    console.error("[resendVerification] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

// ─── Password Reset (OTP) ─────────────────────────────────────────────────────

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { email } = parsed.data;
  try {
    const expert = await prisma.expert.findUnique({ where: { email } });
    if (expert) {
      const otp = generateOtp();
      const exp = new Date(Date.now() + 10 * 60 * 1000);
      await prisma.expert.update({
        where: { id: expert.id },
        data: { passwordResetOtp: otp, passwordResetOtpExp: exp },
      });
      try {
        await sendPasswordResetOtp(email, otp);
      } catch (mailErr) {
        console.error("[forgotPassword] Mail error:", mailErr);
      }
    }
    res.json({ message: "If an account with this email exists, an OTP has been sent." });
  } catch (err) {
    console.error("[forgotPassword] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function verifyOtp(req: Request, res: Response): Promise<void> {
  const parsed = verifyOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { email, otp } = parsed.data;
  try {
    const expert = await prisma.expert.findUnique({ where: { email } });
    if (
      !expert ||
      expert.passwordResetOtp !== otp ||
      !expert.passwordResetOtpExp ||
      expert.passwordResetOtpExp < new Date()
    ) {
      res.status(400).json({ error: "Invalid or expired OTP." });
      return;
    }
    res.json({ valid: true });
  } catch (err) {
    console.error("[verifyOtp] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { email, otp, password } = parsed.data;
  try {
    const expert = await prisma.expert.findUnique({ where: { email } });
    if (
      !expert ||
      expert.passwordResetOtp !== otp ||
      !expert.passwordResetOtpExp ||
      expert.passwordResetOtpExp < new Date()
    ) {
      res.status(400).json({ error: "Invalid or expired OTP." });
      return;
    }
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.expert.update({
      where: { id: expert.id },
      data: { passwordHash, passwordResetOtp: null, passwordResetOtpExp: null },
    });
    console.log("[resetPassword] Password reset for expert:", expert.id);
    res.json({ message: "Password updated successfully." });
  } catch (err) {
    console.error("[resetPassword] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}
