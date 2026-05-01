import { z } from "zod";

export const registerTokenSchema = z.object({
  token: z.string().min(1),
  platform: z.literal("android"),
});

export const unregisterTokenSchema = z.object({
  token: z.string().min(1),
});
