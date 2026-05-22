import crypto from "crypto";
import { prisma } from "@repo/db";
import type { Request, Response } from "express";
import { razorpay } from "../lib/razorpay.js";
import { uploadToR2 } from "../lib/r2.js";
import { createOrderSchema, estimateChargesSchema, verifyPaymentSchema } from "../validators/payment.validator.js";
import { sendNotification } from "../lib/notifications.js";
import { calculateDrivingDistance } from "../services/distance.service.js";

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

function computePlatformFee(expertFee: number, bookingType: string): number {
  const rate =
    bookingType === "CALL"
      ? Number(process.env.COMMISSION_CALL ?? 0.20)
      : Number(process.env.COMMISSION_FIELD_VISIT ?? 0.18);
  return Math.round(expertFee * rate);
}

export async function estimateCharges(req: Request, res: Response): Promise<void> {
  const parsed = estimateChargesSchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const { expertId, farmerLat, farmerLng, bookingType } = parsed.data;
  try {
    const expert = await prisma.expert.findUnique({
      where: { id: expertId },
      select: { visitRate: true, callRate: true, locality: true, district: true, state: true, pincode: true },
    });
    if (!expert) {
      res.status(404).json({ error: "Expert not found" });
      return;
    }
    const expertFee = bookingType === "CALL" ? expert.callRate : expert.visitRate;
    if (bookingType === "CALL") {
      const platformFee = computePlatformFee(expertFee, "CALL");
      res.json({ expertFee, travelCharge: 0, distanceKm: 0, totalAmount: expertFee, platformFee, expertNet: expertFee - platformFee });
      return;
    }
    const expertAddress = [expert.locality, expert.district, expert.state, expert.pincode]
      .filter(Boolean)
      .join(", ");
    const rawDistance = await calculateDrivingDistance(farmerLat, farmerLng, expertAddress);
    console.log(rawDistance,'getting rawDistance............')
    const costPerKm = Number(process.env.COST_PER_KM ?? 3);
    const travelCharge = Math.ceil(rawDistance * costPerKm);
    const distanceKm = Math.round(rawDistance * 10) / 10;
    const platformFee = computePlatformFee(expertFee, "FIELD_VISIT");
    res.json({ expertFee, travelCharge, distanceKm, totalAmount: expertFee + travelCharge, platformFee, expertNet: expertFee - platformFee + travelCharge });
  } catch (err) {
    console.error("[estimateCharges] error:", err);
    res.status(500).json({ error: "Failed to calculate travel charges. Please try again." });
  }
}

export async function createOrder(req: Request, res: Response): Promise<void> {
  const farmerId = req.user!.id;
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { expertId, visitDate, bookingType, farmerLat, farmerLng } = parsed.data;

  if (bookingType === "FIELD_VISIT" && (farmerLat == null || farmerLng == null)) {
    res.status(400).json({ error: "Location is required for field visit bookings." });
    return;
  }

  try {
    const expert = await prisma.expert.findUnique({
      where: { id: expertId },
      select: {
        id: true,
        visitRate: true,
        callRate: true,
        locality: true,
        district: true,
        state: true,
        pincode: true,
      },
    });
    if (!expert) {
      res.status(404).json({ error: "Expert not found" });
      return;
    }
    const expertFee = bookingType === "CALL" ? expert.callRate : expert.visitRate;
    if (expertFee <= 0) {
      res.status(400).json({ error: "Expert has not set a rate for this booking type" });
      return;
    }

    let travelCharge = 0;
    let distanceKm = 0;

    if (bookingType === "FIELD_VISIT") {
      const expertAddress = [expert.locality, expert.district, expert.state, expert.pincode]
        .filter(Boolean)
        .join(", ");
      const rawDistance = await calculateDrivingDistance(farmerLat!, farmerLng!, expertAddress);
      const costPerKm = Number(process.env.COST_PER_KM ?? 3);
      travelCharge = Math.ceil(rawDistance * costPerKm);
      distanceKm = Math.round(rawDistance * 10) / 10;
    }

    const totalAmount = expertFee + travelCharge;
    const platformFee = computePlatformFee(expertFee, bookingType);

    const order = await razorpay.orders.create({
      amount: totalAmount * 100, // paise
      currency: "INR",
      receipt: `bk_${farmerId.slice(-6)}_${Date.now()}`,
      notes: {
        expertId,
        visitDate,
        farmerId,
        bookingType,
        expertFee: String(expertFee),
        travelCharge: String(travelCharge),
        distanceKm: String(distanceKm),
        platformFee: String(platformFee),
      },
    });

    console.log("[createOrder] Razorpay order created:", order.id, "total:", totalAmount, "platformFee:", platformFee);
    res.json({
      orderId: order.id,
      amount: totalAmount,
      expertFee,
      travelCharge,
      distanceKm,
      platformFee,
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

  const {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    expertId,
    visitDate,
    bookingType,
    description,
    imageUrls,
  } = parsed.data;

  const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!);
  hmac.update(`${razorpayOrderId}|${razorpayPaymentId}`);
  const expectedSignature = hmac.digest("hex");

  if (expectedSignature !== razorpaySignature) {
    console.warn("[verifyPayment] Signature mismatch for order:", razorpayOrderId);
    res.status(400).json({ error: "Invalid payment signature" });
    return;
  }

  try {
    // Retrieve charges stored in the Razorpay order notes at create time
    const razorpayOrder = await razorpay.orders.fetch(razorpayOrderId);
    const travelCharge = Number(razorpayOrder.notes?.travelCharge ?? 0);
    const distanceKm = Number(razorpayOrder.notes?.distanceKm ?? 0);
    const platformFee = Number(razorpayOrder.notes?.platformFee ?? 0);

    const expert = await prisma.expert.findUnique({
      where: { id: expertId },
      select: { id: true, visitRate: true, callRate: true },
    });
    if (!expert) {
      res.status(404).json({ error: "Expert not found" });
      return;
    }
    const expertFee = bookingType === "CALL" ? expert.callRate : expert.visitRate;
    const amount = expertFee + travelCharge;

    const isCall = bookingType === "CALL";
    const booking = await prisma.booking.create({
      data: {
        farmerId,
        expertId,
        visitDate: new Date(visitDate),
        bookingType,
        amount,
        travelCharge,
        distanceKm,
        platformFee,
        paymentStatus: "PAID",
        razorpayOrderId,
        razorpayPaymentId,
        description: isCall && description ? description : null,
        imageUrls: isCall && imageUrls ? imageUrls : [],
      },
    });

    console.log("[verifyPayment] Booking created after verified payment:", booking.id);

    void prisma.farmer
      .findUnique({ where: { id: farmerId }, select: { fullName: true } })
      .then((farmer) => {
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
