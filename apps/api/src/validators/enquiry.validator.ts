import { z } from "zod";

export const createEnquirySchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  subject: z.enum(["support", "expert", "partnership", "press", "other"]),
  message: z.string().min(10).max(2000),
});
