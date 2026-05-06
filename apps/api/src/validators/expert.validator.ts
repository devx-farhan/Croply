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

export const sendSignupOtpSchema = z.object({
  email: z.string().email(),
});

export const verifySignupOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});

export const verifyEmailQuerySchema = z.object({
  token: z.string().min(1),
});

export const resendVerificationSchema = z.object({
  email: z.string().email(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});

export const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  password: z.string().min(8),
});

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().min(7).optional(),
  qualification: z.string().min(2).optional(),
  domain: z.string().min(2).optional(),
  yearsOfExp: z.coerce.number().int().min(0).optional(),
  locality: z.string().min(2).optional(),
  district: z.string().min(2).optional(),
  state: z.string().min(2).optional(),
  pincode: z.string().regex(/^\d{6}$/, "Pincode must be 6 digits").optional(),
  visitRate: z.coerce.number().int().min(1, "Visit rate must be at least ₹1").optional(),
  callRate: z.coerce.number().int().min(1, "Call rate must be at least ₹1").optional(),
  accountName: z.string().min(1, "Account name is required").optional(),
  accountNumber: z.string().regex(/^\d{9,18}$/, "Account number must be 9–18 digits").optional(),
  ifscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code").optional(),
});
