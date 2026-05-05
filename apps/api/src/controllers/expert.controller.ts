import { prisma } from "@repo/db";
import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import { uploadToR2 } from "../lib/r2.js";
import { signToken } from "../lib/jwt.js";
import { loginSchema, signupSchema, updateProfileSchema } from "../validators/expert.validator.js";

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

    const passwordHash = await bcrypt.hash(password, 10);

    console.log("[signup] Creating expert record for:", email);
    const expert = await prisma.expert.create({
      data: { fullName, email, phone, qualification, domain, yearsOfExp, visitRate, callRate, passwordHash, profilePicUrl, locality, district, state, pincode },
    });

    const { passwordHash: _ph, ...safeExpert } = expert;
    console.log("[signup] Expert created successfully, id:", expert.id);

    res.status(201).json({ expert: safeExpert });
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

    // Level 1: exact pincode match
    let rows = await prisma.expert.findMany({
      where: { pincode: farmer.pincode, ...domainFilter },
      select: EXPERT_SELECT,
    });

    // Level 2: same district fallback
    if (rows.length === 0) {
      rows = await prisma.expert.findMany({
        where: { district: farmer.district, ...domainFilter },
        select: EXPERT_SELECT,
      });
    }

    // Level 3: same state fallback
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
  bookings: { amount: number; createdAt: Date }[],
  start: Date
): { label: string; value: number }[] {
  if (period === "weekly") {
    const LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const buckets = LABELS.map((label) => ({ label, value: 0 }));
    for (const b of bookings) {
      const dow = b.createdAt.getDay();
      const idx = dow === 0 ? 6 : dow - 1;
      buckets[idx]!.value += b.amount;
    }
    return buckets;
  }
  if (period === "monthly") {
    const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    const numWeeks = Math.ceil(daysInMonth / 7);
    const buckets = Array.from({ length: numWeeks }, (_, i) => ({ label: `Week ${i + 1}`, value: 0 }));
    for (const b of bookings) {
      const idx = Math.min(Math.ceil(b.createdAt.getDate() / 7) - 1, numWeeks - 1);
      buckets[idx]!.value += b.amount;
    }
    return buckets;
  }
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const buckets = MONTHS.map((label) => ({ label, value: 0 }));
  for (const b of bookings) {
    buckets[b.createdAt.getMonth()]!.value += b.amount;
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
      select: { amount: true, createdAt: true },
    });
    const totalEarnings = bookings.reduce((s, b) => s + b.amount, 0);
    const totalBookings = bookings.length;
    const avgEarnings = totalBookings === 0 ? 0 : Math.round(totalEarnings / totalBookings);
    console.log(`[getEarnings] expert=${expertId} period=${period} total=${totalEarnings} bookings=${totalBookings}`);
    res.json({
      summary: { totalEarnings, totalBookings, avgEarnings },
      chartData: buildChartData(period, bookings, start),
    });
  } catch (err) {
    console.error("[getEarnings] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}
