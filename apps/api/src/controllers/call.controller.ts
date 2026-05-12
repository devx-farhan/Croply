import { prisma } from "@repo/db";
import twilio from "twilio";
import type { Request, Response } from "express";
import { twilioClient, TWILIO_PHONE } from "../lib/twilio.js";
import { toE164India } from "../lib/phone.js";

const API_BASE_URL = process.env.API_BASE_URL ?? "";

export async function initiateCall(req: Request, res: Response): Promise<void> {
  const bookingId = req.params["id"]!;
  const expertId  = (req as any).user.sub as string;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      expert: { select: { id: true, phone: true } },
      farmer: { select: { phone: true } },
    },
  });

  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  if (booking.expert.id !== expertId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  if (booking.bookingType !== "CALL") {
    res.status(400).json({ error: "This booking is not a call booking" });
    return;
  }
  if (booking.status !== "CONFIRMED") {
    res.status(400).json({ error: "Booking must be CONFIRMED to initiate a call" });
    return;
  }

  // Prevent duplicate calls within 2 minutes
  const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
  const activeCall = await prisma.callRecord.findFirst({
    where: {
      bookingId,
      status: { in: ["INITIATED", "IN_PROGRESS"] },
      createdAt: { gte: twoMinutesAgo },
    },
  });
  if (activeCall) {
    res.status(409).json({ error: "A call is already in progress for this booking" });
    return;
  }

  let expertPhone: string;
  let farmerPhone: string;
  try {
    expertPhone = toE164India(booking.expert.phone);
    farmerPhone = toE164India(booking.farmer.phone);
  } catch (err: any) {
    res.status(400).json({ error: err.message ?? "Invalid phone number" });
    return;
  }

  const call = await twilioClient.calls.create({
    to: expertPhone,
    from: TWILIO_PHONE,
    url: `${API_BASE_URL}/api/v1/calls/twiml/${bookingId}`,
    method: "GET",
    statusCallback: `${API_BASE_URL}/api/v1/calls/status`,
    statusCallbackMethod: "POST",
  });

  await prisma.callRecord.create({
    data: { bookingId, twilioCallSid: call.sid, status: "INITIATED" },
  });

  res.json({ callSid: call.sid });
}

export async function twimlWebhook(req: Request, res: Response): Promise<void> {
  const bookingId = req.params["bookingId"]!;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { farmer: { select: { phone: true } } },
  });

  if (!booking) {
    res.status(404).send("Not found");
    return;
  }

  let farmerPhone: string;
  try {
    farmerPhone = toE164India(booking.farmer.phone);
  } catch {
    res.status(400).send("Invalid farmer phone");
    return;
  }

  const twiml = new twilio.twiml.VoiceResponse();
  const dial  = twiml.dial({
    record: "record-from-answer",
    recordingStatusCallback: `${API_BASE_URL}/api/v1/calls/recording`,
    recordingStatusCallbackMethod: "POST",
  });
  dial.number(farmerPhone);

  res.type("text/xml").send(twiml.toString());
}

export async function statusWebhook(req: Request, res: Response): Promise<void> {
  const body      = req.body as Record<string, string>;
  const callSid   = body["CallSid"];
  const rawStatus = body["CallStatus"];

  const statusMap: Record<string, "INITIATED" | "IN_PROGRESS" | "COMPLETED" | "FAILED" | "NO_ANSWER" | "BUSY"> = {
    "initiated":   "INITIATED",
    "ringing":     "INITIATED",
    "in-progress": "IN_PROGRESS",
    "completed":   "COMPLETED",
    "failed":      "FAILED",
    "no-answer":   "NO_ANSWER",
    "busy":        "BUSY",
    "canceled":    "FAILED",
  };

  const status = statusMap[rawStatus ?? ""];
  if (callSid && status) {
    await prisma.callRecord.updateMany({
      where: { twilioCallSid: callSid },
      data:  { status },
    });
  }

  res.sendStatus(200);
}

export async function recordingWebhook(req: Request, res: Response): Promise<void> {
  const body         = req.body as Record<string, string>;
  const callSid      = body["CallSid"];
  const recordingSid = body["RecordingSid"];
  const rawUrl       = body["RecordingUrl"];
  const duration     = body["RecordingDuration"];

  if (callSid && recordingSid && rawUrl) {
    const recordingUrl    = `${rawUrl}.mp3`;
    const durationSeconds = duration ? parseInt(duration, 10) : null;

    await prisma.callRecord.updateMany({
      where: { twilioCallSid: callSid },
      data:  {
        recordingUrl,
        recordingSid,
        ...(durationSeconds !== null ? { durationSeconds } : {}),
      },
    });
  }

  res.sendStatus(200);
}
