import { prisma } from "@repo/db";
import type { Request, Response } from "express";
import { createReviewSchema } from "../validators/review.validator.js";

export async function createReview(req: Request, res: Response): Promise<void> {
  const farmerId = req.user!.id;
  const parsed = createReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { bookingId, rating, comment } = parsed.data;
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { id: true, farmerId: true, expertId: true, status: true },
    });
    if (!booking) { res.status(404).json({ error: "Booking not found." }); return; }
    if (booking.farmerId !== farmerId) { res.status(403).json({ error: "Access denied." }); return; }
    if (booking.status !== "COMPLETED") { res.status(422).json({ error: "Reviews can only be submitted for completed bookings." }); return; }
    const existing = await prisma.review.findUnique({ where: { bookingId } });
    if (existing) { res.status(409).json({ error: "You have already reviewed this booking." }); return; }
    const review = await prisma.review.create({
      data: { bookingId, farmerId, expertId: booking.expertId, rating, comment },
      select: { id: true, bookingId: true, rating: true, comment: true, createdAt: true },
    });
    res.status(201).json({ review });
  } catch (err: unknown) {
    if (typeof err === "object" && err !== null && "code" in err && (err as { code: string }).code === "P2002") {
      res.status(409).json({ error: "You have already reviewed this booking." });
      return;
    }
    console.error("[createReview] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function getReviewsForExpert(req: Request, res: Response): Promise<void> {
  const { expertId } = req.params;
  try {
    const reviews = await prisma.review.findMany({
      where: { expertId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        farmer: {
          select: { fullName: true, profilePicUrl: true },
        },
      },
    });
    res.json({ reviews });
  } catch (err) {
    console.error("[getReviewsForExpert] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}
