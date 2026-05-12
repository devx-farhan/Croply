import { prisma } from "@repo/db";
import type { Request, Response } from "express";
import {
  generateOtp,
  checkDeleteRateLimit,
  storeDeleteOtp,
  verifyDeleteOtp,
  sendDeleteAccountOtp,
} from "../lib/mailer.js";
import { requestDeleteSchema, confirmDeleteSchema } from "../validators/account.validator.js";

export async function requestAccountDelete(req: Request, res: Response): Promise<void> {
  const parsed = requestDeleteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten().fieldErrors });
    return;
  }

  const { email } = parsed.data;

  if (!checkDeleteRateLimit(email)) {
    res.status(429).json({ error: "Too many requests. Please try again in an hour." });
    return;
  }

  try {
    const farmer = await prisma.farmer.findUnique({ where: { email }, select: { id: true } });
    const expert = !farmer
      ? await prisma.expert.findUnique({ where: { email }, select: { id: true } })
      : null;

    if (!farmer && !expert) {
      // Don't reveal whether the email exists
      res.status(200).json({ message: "If an account with that email exists, an OTP has been sent." });
      return;
    }

    const accountType = farmer ? "FARMER" : "EXPERT";
    const otp = generateOtp();
    storeDeleteOtp(email, otp, accountType as "FARMER" | "EXPERT");
    await sendDeleteAccountOtp(email, otp);

    res.status(200).json({ message: "If an account with that email exists, an OTP has been sent." });
  } catch (err) {
    console.error("[requestAccountDelete] error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function confirmAccountDelete(req: Request, res: Response): Promise<void> {
  const parsed = confirmDeleteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten().fieldErrors });
    return;
  }

  const { email, otp } = parsed.data;
  const result = verifyDeleteOtp(email, otp);

  if (result.tooManyAttempts) {
    res.status(429).json({ error: "Too many incorrect attempts. Please request a new OTP." });
    return;
  }

  if (!result.valid || !result.accountType) {
    res.status(400).json({ error: "Invalid or expired OTP." });
    return;
  }

  try {
    if (result.accountType === "FARMER") {
      const farmer = await prisma.farmer.findUnique({ where: { email }, select: { id: true } });
      if (!farmer) {
        res.status(404).json({ error: "Account not found." });
        return;
      }

      await prisma.$transaction([
        prisma.review.deleteMany({ where: { farmerId: farmer.id } }),
        prisma.deviceToken.deleteMany({ where: { ownerId: farmer.id, ownerType: "FARMER" } }),
        prisma.notification.deleteMany({ where: { ownerId: farmer.id, ownerType: "FARMER" } }),
        prisma.booking.deleteMany({ where: { farmerId: farmer.id } }),
        prisma.farmer.delete({ where: { id: farmer.id } }),
      ]);
    } else {
      const expert = await prisma.expert.findUnique({ where: { email }, select: { id: true } });
      if (!expert) {
        res.status(404).json({ error: "Account not found." });
        return;
      }

      await prisma.$transaction([
        prisma.review.deleteMany({ where: { expertId: expert.id } }),
        prisma.payout.deleteMany({ where: { expertId: expert.id } }),
        prisma.deviceToken.deleteMany({ where: { ownerId: expert.id, ownerType: "EXPERT" } }),
        prisma.notification.deleteMany({ where: { ownerId: expert.id, ownerType: "EXPERT" } }),
        prisma.booking.deleteMany({ where: { expertId: expert.id } }),
        prisma.expert.delete({ where: { id: expert.id } }),
      ]);
    }

    res.status(200).json({ message: "Your account and all associated data have been permanently deleted." });
  } catch (err) {
    console.error("[confirmAccountDelete] error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}
