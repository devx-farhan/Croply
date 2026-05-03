import { prisma } from "@repo/db";
import type { Request, Response } from "express";
import { createEnquirySchema } from "../validators/enquiry.validator.js";

export async function createEnquiry(req: Request, res: Response): Promise<void> {
  const parsed = createEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { fullName, email, subject, message } = parsed.data;
  try {
    const enquiry = await prisma.enquiry.create({
      data: { fullName, email, subject, message },
      select: { id: true, createdAt: true },
    });
    res.status(201).json({ enquiry });
  } catch (err) {
    console.error("[createEnquiry] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}
