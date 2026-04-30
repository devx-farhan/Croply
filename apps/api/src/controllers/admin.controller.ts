import { prisma } from "@repo/db";
import type { Request, Response } from "express";
import { adminLoginSchema, adminUpdateBookingStatusSchema } from "../validators/admin.validator.js";
import { signToken } from "../lib/jwt.js";
import { razorpay } from "../lib/razorpay.js";
import type { BookingStatus, BookingType, PaymentStatus, Prisma } from "@repo/db";

export async function login(req: Request, res: Response): Promise<void> {
  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { email, password } = parsed.data;
  const adminEmail = process.env["ADMIN_EMAIL"];
  const adminPassword = process.env["ADMIN_PASSWORD"];

  if (!adminEmail || !adminPassword) {
    res.status(500).json({ error: "Admin credentials not configured" });
    return;
  }

  if (email !== adminEmail || password !== adminPassword) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = signToken({ sub: "admin", email, role: "admin" });
  res.json({ token });
}

export async function getBookings(req: Request, res: Response): Promise<void> {
  const { type, status, paymentStatus, page = "1", limit = "20", search } = req.query;

  const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const where: Prisma.BookingWhereInput = {};
  if (type === "CALL" || type === "FIELD_VISIT") where.bookingType = type as BookingType;
  if (status === "PENDING" || status === "CONFIRMED" || status === "COMPLETED" || status === "CANCELLED") where.status = status as BookingStatus;
  if (paymentStatus === "UNPAID" || paymentStatus === "PAID" || paymentStatus === "REFUNDED") {
    where.paymentStatus = paymentStatus as PaymentStatus;
  }
  if (search) {
    where.OR = [
      { farmer: { fullName: { contains: search as string, mode: "insensitive" } } },
      { expert: { fullName: { contains: search as string, mode: "insensitive" } } },
    ];
  }

  try {
    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          visitDate: true,
          status: true,
          bookingType: true,
          paymentStatus: true,
          amount: true,
          createdAt: true,
          farmer: {
            select: { id: true, fullName: true, phone: true, email: true, profilePicUrl: true },
          },
          expert: {
            select: { id: true, fullName: true, domain: true, phone: true, email: true, profilePicUrl: true },
          },
        },
      }),
      prisma.booking.count({ where }),
    ]);

    res.json({ bookings, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    console.error("[admin.getBookings] Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getBookingDetail(req: Request, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    const booking = await prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        visitDate: true,
        status: true,
        bookingType: true,
        paymentStatus: true,
        amount: true,
        razorpayOrderId: true,
        razorpayPaymentId: true,
        createdAt: true,
        updatedAt: true,
        farmer: {
          select: {
            id: true, fullName: true, email: true, phone: true, profilePicUrl: true,
            locality: true, district: true, state: true, pincode: true, createdAt: true,
          },
        },
        expert: {
          select: {
            id: true, fullName: true, email: true, phone: true, profilePicUrl: true,
            domain: true, qualification: true, yearsOfExp: true,
            visitRate: true, callRate: true,
            locality: true, district: true, state: true, pincode: true, createdAt: true,
          },
        },
      },
    });

    if (!booking) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    res.json({ booking });
  } catch (err) {
    console.error("[admin.getBookingDetail] Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateBookingStatus(req: Request, res: Response): Promise<void> {
  const { id } = req.params;

  const parsed = adminUpdateBookingStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  try {
    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    const isCancelling = parsed.data.status === "CANCELLED";
    const isPaid = booking.paymentStatus === "PAID" && booking.razorpayPaymentId;
    let newPaymentStatus = booking.paymentStatus;

    if (isCancelling && isPaid) {
      try {
        await razorpay.payments.refund(booking.razorpayPaymentId as string, {
          amount: booking.amount * 100,
          notes: { reason: "Admin cancelled booking", bookingId: String(id) },
        });
        newPaymentStatus = "REFUNDED";
      } catch (refundErr) {
        console.error("[admin.updateBookingStatus] Refund API failed:", refundErr);
      }
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: parsed.data.status, paymentStatus: newPaymentStatus },
    });
    res.json({ booking: updated });
  } catch (err) {
    console.error("[admin.updateBookingStatus] Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getAnalytics(_req: Request, res: Response): Promise<void> {
  try {
    const [
      totalBookings,
      confirmedBookings,
      pendingBookings,
      cancelledBookings,
      completedBookings,
      callBookings,
      visitBookings,
      revenueAgg,
    ] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({ where: { status: "CONFIRMED" } }),
      prisma.booking.count({ where: { status: "PENDING" } }),
      prisma.booking.count({ where: { status: "CANCELLED" } }),
      prisma.booking.count({ where: { status: "COMPLETED" } }),
      prisma.booking.count({ where: { bookingType: "CALL" } }),
      prisma.booking.count({ where: { bookingType: "FIELD_VISIT" } }),
      prisma.booking.aggregate({ where: { paymentStatus: "PAID" }, _sum: { amount: true } }),
    ]);

    const totalRevenue = revenueAgg._sum.amount ?? 0;

    // Revenue & bookings by month — last 12 months
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const recentBookings = await prisma.booking.findMany({
      where: { createdAt: { gte: twelveMonthsAgo } },
      select: { createdAt: true, amount: true, paymentStatus: true },
    });

    const monthMap: Record<string, { revenue: number; bookings: number }> = {};
    for (const b of recentBookings) {
      const key = `${b.createdAt.getFullYear()}-${String(b.createdAt.getMonth() + 1).padStart(2, "0")}`;
      if (!monthMap[key]) monthMap[key] = { revenue: 0, bookings: 0 };
      monthMap[key].bookings++;
      if (b.paymentStatus === "PAID") monthMap[key].revenue += b.amount;
    }

    const revenueByMonth = Object.entries(monthMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({ month, ...data }));

    // Top 5 experts by earnings
    const allExperts = await prisma.expert.findMany({
      select: {
        id: true,
        fullName: true,
        domain: true,
        bookings: { where: { paymentStatus: "PAID" }, select: { amount: true } },
        _count: { select: { bookings: true } },
      },
    });

    const topExperts = allExperts
      .map((e) => ({
        id: e.id,
        fullName: e.fullName,
        domain: e.domain,
        totalEarnings: e.bookings.reduce((s, b) => s + b.amount, 0),
        totalBookings: e._count.bookings,
      }))
      .sort((a, b) => b.totalEarnings - a.totalEarnings)
      .slice(0, 5);

    res.json({
      overview: {
        totalBookings,
        totalRevenue,
        confirmedBookings,
        pendingBookings,
        completedBookings,
        cancelledBookings,
        callBookings,
        visitBookings,
      },
      revenueByMonth,
      topExperts,
    });
  } catch (err) {
    console.error("[admin.getAnalytics] Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getExperts(req: Request, res: Response): Promise<void> {
  const { page = "1", limit = "20", search, domain } = req.query;

  const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const where: Prisma.ExpertWhereInput = {};
  if (search) where.fullName = { contains: search as string, mode: "insensitive" };
  if (domain) where.domain = domain as string;

  try {
    const [experts, total] = await Promise.all([
      prisma.expert.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          domain: true,
          qualification: true,
          yearsOfExp: true,
          visitRate: true,
          callRate: true,
          locality: true,
          district: true,
          state: true,
          profilePicUrl: true,
          createdAt: true,
          bookings: { where: { paymentStatus: "PAID" }, select: { amount: true } },
          _count: { select: { bookings: true } },
          reviews: { select: { rating: true } },
        },
      }),
      prisma.expert.count({ where }),
    ]);

    const enriched = experts.map((e) => ({
      id: e.id,
      fullName: e.fullName,
      email: e.email,
      phone: e.phone,
      domain: e.domain,
      qualification: e.qualification,
      yearsOfExp: e.yearsOfExp,
      visitRate: e.visitRate,
      callRate: e.callRate,
      locality: e.locality,
      district: e.district,
      state: e.state,
      profilePicUrl: e.profilePicUrl,
      createdAt: e.createdAt,
      totalBookings: e._count.bookings,
      totalEarnings: e.bookings.reduce((s, b) => s + b.amount, 0),
      avgRating:
        e.reviews.length > 0
          ? Math.round((e.reviews.reduce((s, r) => s + r.rating, 0) / e.reviews.length) * 10) / 10
          : null,
    }));

    res.json({ experts: enriched, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    console.error("[admin.getExperts] Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getFarmers(req: Request, res: Response): Promise<void> {
  const { page = "1", limit = "20", search } = req.query;

  const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const where: Prisma.FarmerWhereInput = {};
  if (search) where.fullName = { contains: search as string, mode: "insensitive" };

  try {
    const [farmers, total] = await Promise.all([
      prisma.farmer.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          locality: true,
          district: true,
          state: true,
          profilePicUrl: true,
          createdAt: true,
          bookings: { where: { paymentStatus: "PAID" }, select: { amount: true } },
          _count: { select: { bookings: true } },
        },
      }),
      prisma.farmer.count({ where }),
    ]);

    const enriched = farmers.map((f) => ({
      id: f.id,
      fullName: f.fullName,
      email: f.email,
      phone: f.phone,
      locality: f.locality,
      district: f.district,
      state: f.state,
      profilePicUrl: f.profilePicUrl,
      createdAt: f.createdAt,
      totalBookings: f._count.bookings,
      totalSpent: f.bookings.reduce((s, b) => s + b.amount, 0),
    }));

    res.json({ farmers: enriched, total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) });
  } catch (err) {
    console.error("[admin.getFarmers] Error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}
