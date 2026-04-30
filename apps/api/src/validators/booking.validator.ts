import { z } from "zod";

export const createBookingSchema = z.object({
  expertId: z.string().cuid(),
  visitDate: z.string().datetime(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(["CONFIRMED", "COMPLETED", "CANCELLED"]),
});
