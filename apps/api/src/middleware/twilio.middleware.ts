import twilio from "twilio";
import type { Request, Response, NextFunction } from "express";

export function twilioWebhookMiddleware(req: Request, res: Response, next: NextFunction): void {
  const baseUrl = process.env.API_BASE_URL ?? "";
  const fullUrl = `${baseUrl}${req.originalUrl}`;

  console.log(`[twilio-webhook] ${req.method} ${fullUrl}`);
  console.log(`[twilio-webhook] headers: content-type=${req.headers["content-type"]} x-twilio-signature=${req.headers["x-twilio-signature"] ?? "(none)"}`);
  console.log(`[twilio-webhook] body:`, req.body);

  if (process.env.SKIP_TWILIO_VALIDATION === "true") {
    console.log("[twilio-webhook] signature validation SKIPPED (SKIP_TWILIO_VALIDATION=true)");
    next();
    return;
  }

  const authToken = process.env.TWILIO_AUTH_TOKEN ?? "";
  const signature = (req.headers["x-twilio-signature"] as string) ?? "";
  const params    = req.method === "POST" ? (req.body as Record<string, string>) : {};

  const valid = twilio.validateRequest(authToken, signature, fullUrl, params);
  console.log(`[twilio-webhook] signature valid=${valid} url=${fullUrl}`);

  if (!valid) {
    console.warn("[twilio-webhook] REJECTED — invalid signature");
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  next();
}
