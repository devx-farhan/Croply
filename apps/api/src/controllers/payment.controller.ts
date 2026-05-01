import crypto from "crypto";
import { prisma } from "@repo/db";
import type { Request, Response } from "express";
import { razorpay } from "../lib/razorpay.js";
import { uploadToR2 } from "../lib/r2.js";
import { createOrderSchema, verifyPaymentSchema } from "../validators/payment.validator.js";
import { sendNotification } from "../lib/notifications.js";

export async function uploadBookingAttachments(req: Request, res: Response): Promise<void> {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length === 0) {
    res.status(400).json({ error: "No images uploaded" });
    return;
  }
  try {
    const urls = await Promise.all(
      files.map((f) => uploadToR2(f.buffer, f.mimetype, "booking-attachments", f.originalname))
    );
    console.log("[uploadBookingAttachments] uploaded", urls.length, "image(s)");
    res.json({ urls });
  } catch (err) {
    console.error("[uploadBookingAttachments] Unexpected error:", err);
    res.status(500).json({ error: "Failed to upload images. Please try again." });
  }
}

export async function createOrder(req: Request, res: Response): Promise<void> {
  const farmerId = req.user!.id;
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { expertId, visitDate, bookingType } = parsed.data;

  try {
    const expert = await prisma.expert.findUnique({
      where: { id: expertId },
      select: { id: true, visitRate: true, callRate: true },
    });
    if (!expert) {
      res.status(404).json({ error: "Expert not found" });
      return;
    }
    const rate = bookingType === "CALL" ? expert.callRate : expert.visitRate;
    if (rate <= 0) {
      res.status(400).json({ error: "Expert has not set a rate for this booking type" });
      return;
    }

    const order = await razorpay.orders.create({
      amount: rate * 100, // paise
      currency: "INR",
      receipt: `bk_${farmerId.slice(-6)}_${Date.now()}`,
      notes: { expertId, visitDate, farmerId, bookingType },
    });

    console.log("[createOrder] Razorpay order created:", order.id);
    res.json({
      orderId: order.id,
      amount: rate,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID!,
    });
  } catch (err) {
    console.error("[createOrder] Unexpected error:", err);
    res.status(500).json({ error: "Failed to create payment order. Please try again." });
  }
}

export async function verifyPayment(req: Request, res: Response): Promise<void> {
  const farmerId = req.user!.id;
  const parsed = verifyPaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, expertId, visitDate, bookingType, description, imageUrls } = parsed.data;

  const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!);
  hmac.update(`${razorpayOrderId}|${razorpayPaymentId}`);
  const expectedSignature = hmac.digest("hex");

  if (expectedSignature !== razorpaySignature) {
    console.warn("[verifyPayment] Signature mismatch for order:", razorpayOrderId);
    res.status(400).json({ error: "Invalid payment signature" });
    return;
  }

  try {
    const expert = await prisma.expert.findUnique({
      where: { id: expertId },
      select: { id: true, visitRate: true, callRate: true },
    });
    if (!expert) {
      res.status(404).json({ error: "Expert not found" });
      return;
    }
    const rate = bookingType === "CALL" ? expert.callRate : expert.visitRate;

    const isCall = bookingType === "CALL";
    const booking = await prisma.booking.create({
      data: {
        farmerId,
        expertId,
        visitDate: new Date(visitDate),
        bookingType,
        amount: rate,
        paymentStatus: "PAID",
        razorpayOrderId,
        razorpayPaymentId,
        description: isCall && description ? description : null,
        imageUrls: isCall && imageUrls ? imageUrls : [],
      },
    });

    console.log("[verifyPayment] Booking created after verified payment:", booking.id);

    void prisma.farmer.findUnique({ where: { id: farmerId }, select: { fullName: true } }).then((farmer) => {
      void sendNotification({
        ownerType: "EXPERT",
        ownerId: expertId,
        type: "BOOKING_CREATED",
        title: "New Booking",
        body: `${farmer?.fullName ?? "A farmer"} booked a ${bookingType === "CALL" ? "call" : "field visit"} with you.`,
        data: { bookingId: booking.id },
      });
    });

    res.status(201).json({ booking });
  } catch (err) {
    console.error("[verifyPayment] Unexpected error:", err);
    res.status(500).json({ error: "Failed to create booking after payment. Please contact support." });
  }
}
