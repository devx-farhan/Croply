import twilio from "twilio";
import type { Request, Response, NextFunction } from "express";

export function twilioWebhookMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (process.env.SKIP_TWILIO_VALIDATION === "true") {
    next();
    return;
  }
  const authToken = process.env.TWILIO_AUTH_TOKEN ?? "";
  const baseUrl   = process.env.API_BASE_URL ?? "";
  const fullUrl   = `${baseUrl}${req.originalUrl}`;
  const signature = (req.headers["x-twilio-signature"] as string) ?? "";
  const params    = req.method === "POST" ? (req.body as Record<string, string>) : {};

  if (!twilio.validateRequest(authToken, signature, fullUrl, params)) {
    console.warn("[twilio] Invalid signature for", fullUrl);
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  next();
}
