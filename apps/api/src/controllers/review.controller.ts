import { prisma } from "@repo/db";
import type { Request, Response } from "express";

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
