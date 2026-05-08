import { z } from "zod";

export const estimateChargesSchema = z.object({
  expertId: z.string().cuid(),
  farmerLat: z.coerce.number(),
  farmerLng: z.coerce.number(),
  bookingType: z.enum(["FIELD_VISIT", "CALL"]),
});

export const createOrderSchema = z.object({
  expertId: z.string().cuid(),
  visitDate: z.string().datetime(),
  bookingType: z.enum(["FIELD_VISIT", "CALL"]),
  farmerLat: z.number().optional(),
  farmerLng: z.number().optional(),
  description: z.string().trim().max(2000).optional(),
  imageUrls: z.array(z.string().url()).max(5).optional(),
});

export const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  expertId: z.string().cuid(),
  visitDate: z.string().datetime(),
  bookingType: z.enum(["FIELD_VISIT", "CALL"]),
  description: z.string().trim().max(2000).optional(),
  imageUrls: z.array(z.string().url()).max(5).optional(),
});
