import { prisma } from "@repo/db";
import type { Request, Response } from "express";
import { updateBookingStatusSchema } from "../validators/booking.validator.js";
import { razorpay } from "../lib/razorpay.js";
import { sendNotification } from "../lib/notifications.js";
import type { NotificationType } from "@repo/db";

export async function getExpertBookings(req: Request, res: Response): Promise<void> {
  const expertId = req.user!.id;
  try {
    const bookings = await prisma.booking.findMany({
      where: { expertId },
      orderBy: { visitDate: "asc" },
      select: {
        id: true,
        visitDate: true,
        status: true,
        bookingType: true,
        paymentStatus: true,
        amount: true,
        createdAt: true,
        farmer: {
          select: { id: true, fullName: true, profilePicUrl: true },
        },
      },
    });
    res.json({ bookings });
  } catch (err) {
    console.error("[getExpertBookings] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function getExpertBookingDetail(req: Request, res: Response): Promise<void> {
  const expertId = req.user!.id;
  const { id } = req.params;
  try {
    const booking = await prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        expertId: true,
        visitDate: true,
        status: true,
        bookingType: true,
        paymentStatus: true,
        amount: true,
        travelCharge: true,
        platformFee: true,
        description: true,
        imageUrls: true,
        createdAt: true,
        farmer: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            profilePicUrl: true,
            locality: true,
            district: true,
            state: true,
            pincode: true,
          },
        },
        callRecords: {
          select: { farmerAnswered: true },
        },
      },
    });

    if (!booking) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    if (booking.expertId !== expertId) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    const { expertId: _eid, callRecords, ...safeBooking } = booking;

    if (safeBooking.bookingType === 'CALL') {
      const { phone: _phone, ...farmerWithoutPhone } = safeBooking.farmer;
      const farmerAnswered = callRecords.some(r => r.farmerAnswered);
      console.log(`[getExpertBookingDetail] bookingId=${id} callRecords=${JSON.stringify(callRecords)} farmerAnswered=${farmerAnswered}`);
      res.json({ booking: { ...safeBooking, farmer: farmerWithoutPhone, farmerAnswered } });
      return;
    }

    res.json({ booking: safeBooking });
  } catch (err) {
    console.error("[getExpertBookingDetail] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function getFarmerBookings(req: Request, res: Response): Promise<void> {
  const farmerId = req.user!.id;
  try {
    const bookings = await prisma.booking.findMany({
      where: { farmerId },
      orderBy: { visitDate: "asc" },
      select: {
        id: true,
        visitDate: true,
        status: true,
        bookingType: true,
        paymentStatus: true,
        amount: true,
        createdAt: true,
        expert: {
          select: { id: true, fullName: true, domain: true, profilePicUrl: true },
        },
      },
    });
    res.json({ bookings });
  } catch (err) {
    console.error("[getFarmerBookings] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function getFarmerBookingDetail(req: Request, res: Response): Promise<void> {
  const farmerId = req.user!.id;
  const { id } = req.params;
  try {
    const booking = await prisma.booking.findUnique({
      where: { id },
      select: {
        id: true,
        farmerId: true,
        visitDate: true,
        status: true,
        bookingType: true,
        paymentStatus: true,
        amount: true,
        description: true,
        imageUrls: true,
        createdAt: true,
        expert: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            domain: true,
            qualification: true,
            yearsOfExp: true,
            profilePicUrl: true,
            locality: true,
            district: true,
            state: true,
            pincode: true,
          },
        },
        review: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
          },
        },
      },
    });

    if (!booking) {
      res.status(404).json({ error: "Booking not found" });
      return;
    }

    if (booking.farmerId !== farmerId) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    const { farmerId: _fid, ...safeBooking } = booking;
    res.json({ booking: safeBooking });
  } catch (err) {
    console.error("[getFarmerBookingDetail] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}

export async function updateBookingStatus(req: Request, res: Response): Promise<void> {
  const expertId = req.user!.id;
  const { id } = req.params;

  const parsed = updateBookingStatusSchema.safeParse(req.body);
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
    if (booking.expertId !== expertId) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    if (parsed.data.status === "COMPLETED" && booking.bookingType === "CALL") {
      const hasAnsweredCall = await prisma.callRecord.findFirst({
        where: { bookingId: id, farmerAnswered: true },
      });
      if (!hasAnsweredCall) {
        res.status(400).json({ error: "Cannot complete — the farmer has not answered any call yet." });
        return;
      }
    }

    const isCancelling = parsed.data.status === "CANCELLED";
    const isPaid = booking.paymentStatus === "PAID" && booking.razorpayPaymentId;

    let newPaymentStatus = booking.paymentStatus;

    if (isCancelling && isPaid) {
      try {
        await razorpay.payments.refund(booking.razorpayPaymentId!, {
          amount: booking.amount * 100, // paise
          notes: { reason: "Expert cancelled booking", bookingId: id },
        });
        newPaymentStatus = "REFUNDED";
        console.log("[updateBookingStatus] Refund issued for booking:", id);
      } catch (refundErr) {
        // Log but don't block the cancellation — handle refund failures separately in production
        console.error("[updateBookingStatus] Refund API failed:", refundErr);
      }
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status: parsed.data.status, paymentStatus: newPaymentStatus },
      select: {
        id: true,
        visitDate: true,
        status: true,
        bookingType: true,
        createdAt: true,
        farmer: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            profilePicUrl: true,
            locality: true,
            district: true,
            state: true,
            pincode: true,
          },
        },
      },
    });
    const statusMessages: Record<string, { title: string; body: string; type: NotificationType }> = {
      CONFIRMED: { title: "Booking Confirmed", body: "Your booking has been confirmed by the expert.", type: "BOOKING_CONFIRMED" },
      COMPLETED: { title: "Booking Completed", body: "Your booking has been marked as completed.", type: "BOOKING_COMPLETED" },
      CANCELLED: {
        title: "Booking Cancelled",
        body: isCancelling && isPaid ? "Your booking was cancelled. A refund has been initiated." : "Your booking has been cancelled.",
        type: "BOOKING_CANCELLED",
      },
    };
    const msg = statusMessages[parsed.data.status];
    if (msg) {
      void sendNotification({
        ownerType: "FARMER",
        ownerId: booking.farmerId,
        type: msg.type,
        title: msg.title,
        body: msg.body,
        data: { bookingId: id },
      });
    }

    res.json({ booking: updated });
  } catch (err) {
    console.error("[updateBookingStatus] Unexpected error:", err);
    res.status(500).json({ error: "Internal server error. Please try again." });
  }
}
