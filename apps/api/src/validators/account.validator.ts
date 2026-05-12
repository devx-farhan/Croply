import { z } from "zod";

export const requestDeleteSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const confirmDeleteSchema = z.object({
  email: z.string().email("Invalid email address"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});
