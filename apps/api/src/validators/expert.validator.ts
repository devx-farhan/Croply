import { z } from "zod";

export const signupSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  qualification: z.string().min(2),
  domain: z.string().min(2),
  yearsOfExp: z.coerce.number().int().min(0),
  visitRate: z.coerce.number().int().min(1, "Visit rate must be at least ₹1"),
  callRate: z.coerce.number().int().min(1, "Call rate must be at least ₹1"),
  password: z.string().min(8),
  locality: z.string().min(2),
  district: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be 6 digits"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const updateProfileSchema = z.object({
  visitRate: z.coerce.number().int().min(1, "Visit rate must be at least ₹1").optional(),
  callRate: z.coerce.number().int().min(1, "Call rate must be at least ₹1").optional(),
});
