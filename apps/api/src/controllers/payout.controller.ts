import { prisma } from "@repo/db";
import type { Request, Response } from "express";

async function computeBalance(expertId: string): Promise<number> {
  const [bookings, payoutsAgg] = await Promise.all([
    prisma.booking.findMany({
      where: { expertId, paymentStatus: "PAID" },
      select: { amount: true, platformFee: true },
    }),
    prisma.payout.aggregate({
      where: { expertId, status: { in: ["REQUESTED", "PAID"] } },
      _sum: { amount: true },
    }),
  ]);
  // Net earned = total paid by farmers minus platform commission on each booking
  const earned = bookings.reduce((sum, b) => sum + b.amount - b.platformFee, 0);
  const withdrawn = payoutsAgg._sum.amount ?? 0;
  return earned - withdrawn;
}

export async function requestPayout(req: Request, res: Response): Promise<void> {
  const expertId = req.user!.id;
  const raw = req.body?.amount;
  const amount = Number(raw);

  if (!Number.isInteger(amount) || amount <= 0) {
    res.status(400).json({ error: "Amount must be a positive integer." });
    return;
  }

  try {
    const balance = await computeBalance(expertId);
    if (amount > balance) {
      res.status(400).json({ error: `Amount exceeds available balance of ₹${balance}.` });
      return;
    }

    const payout = await prisma.payout.create({
      data: { expertId, amount, status: "REQUESTED" },
    });

    console.log(`[requestPayout] expert=${expertId} amount=${amount} balance_after=${balance - amount}`);
    res.status(201).json({ payout, balance: balance - amount });
  } catch (err) {
    console.error("[requestPayout] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function getMyPayouts(req: Request, res: Response): Promise<void> {
  const expertId = req.user!.id;
  try {
    const [payouts, balance] = await Promise.all([
      prisma.payout.findMany({
        where: { expertId },
        orderBy: { createdAt: "desc" },
      }),
      computeBalance(expertId),
    ]);
    res.json({ payouts, balance });
  } catch (err) {
    console.error("[getMyPayouts] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function getPayouts(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query["page"]) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query["limit"]) || 20));
  const skip = (page - 1) * limit;
  const statusFilter = req.query["status"];

  const where =
    statusFilter === "REQUESTED" || statusFilter === "PAID"
      ? { status: statusFilter as "REQUESTED" | "PAID" }
      : {};

  try {
    const [payouts, total, pendingAgg, paidAgg] = await Promise.all([
      prisma.payout.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          expert: { select: { id: true, fullName: true, email: true, domain: true } },
        },
      }),
      prisma.payout.count({ where }),
      prisma.payout.aggregate({
        where: { status: "REQUESTED" },
        _sum: { amount: true },
      }),
      prisma.payout.aggregate({
        where: { status: "PAID" },
        _sum: { amount: true },
      }),
    ]);

    res.json({
      payouts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      pendingAmount: pendingAgg._sum.amount ?? 0,
      totalPaidOut: paidAgg._sum.amount ?? 0,
    });
  } catch (err) {
    console.error("[getPayouts] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function updatePayoutStatus(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const note: string | undefined = req.body?.note;

  try {
    const existing = await prisma.payout.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Payout not found." });
      return;
    }
    if (existing.status === "PAID") {
      res.status(400).json({ error: "Payout is already marked as paid." });
      return;
    }

    const payout = await prisma.payout.update({
      where: { id },
      data: {
        status: "PAID",
        note: note?.trim() || null,
        paidAt: new Date(),
      },
      include: {
        expert: { select: { id: true, fullName: true, email: true, domain: true } },
      },
    });

    console.log(`[updatePayoutStatus] payout=${id} marked PAID note=${note ?? "—"}`);
    res.json({ payout });
  } catch (err) {
    console.error("[updatePayoutStatus] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}
