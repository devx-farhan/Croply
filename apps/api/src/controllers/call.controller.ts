import { prisma } from "@repo/db";
import twilio from "twilio";
import type { Request, Response } from "express";
import { twilioClient, TWILIO_PHONE } from "../lib/twilio.js";
import { toE164India } from "../lib/phone.js";
import { sendMissedCallEmail } from "../lib/mailer.js";

const API_BASE_URL = process.env.API_BASE_URL ?? "";

export async function initiateCall(req: Request, res: Response): Promise<void> {
  const bookingId = req.params["id"]!;
  const expertId  = req.user!.id;

  console.log(`[initiateCall] bookingId=${bookingId} expertId=${expertId}`);

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      expert: { select: { id: true, phone: true } },
      farmer: { select: { phone: true } },
    },
  });

  if (!booking) {
    console.log(`[initiateCall] booking not found: ${bookingId}`);
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  console.log(`[initiateCall] booking found — type=${booking.bookingType} status=${booking.status} expertId=${booking.expert.id} expertPhone=${booking.expert.phone} farmerPhone=${booking.farmer.phone}`);

  if (booking.expert.id !== expertId) {
    console.log(`[initiateCall] forbidden — token expertId=${expertId} != booking expertId=${booking.expert.id}`);
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  if (booking.bookingType !== "CALL") {
    console.log(`[initiateCall] wrong booking type: ${booking.bookingType}`);
    res.status(400).json({ error: "This booking is not a call booking" });
    return;
  }
  if (booking.status !== "CONFIRMED") {
    console.log(`[initiateCall] booking not confirmed: ${booking.status}`);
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
    console.log(`[initiateCall] duplicate call blocked — existing callSid=${activeCall.twilioCallSid} status=${activeCall.status}`);
    res.status(409).json({ error: "A call is already in progress for this booking" });
    return;
  }

  let expertPhone: string;
  let farmerPhone: string;
  try {
    expertPhone = toE164India(booking.expert.phone);
    farmerPhone = toE164India(booking.farmer.phone);
    console.log(`[initiateCall] phones resolved — expert=${expertPhone} farmer=${farmerPhone}`);
  } catch (err: any) {
    console.log(`[initiateCall] phone normalisation failed:`, err.message);
    res.status(400).json({ error: err.message ?? "Invalid phone number" });
    return;
  }

  const twimlUrl      = `${API_BASE_URL}/api/v1/calls/twiml/${bookingId}`;
  const statusCbUrl   = `${API_BASE_URL}/api/v1/calls/status`;
  console.log(`[initiateCall] creating Twilio call — to=${expertPhone} from=${TWILIO_PHONE} twimlUrl=${twimlUrl} statusCallback=${statusCbUrl}`);

  const call = await twilioClient.calls.create({
    to: expertPhone,
    from: TWILIO_PHONE,
    url: twimlUrl,
    method: "GET",
    statusCallback: statusCbUrl,
    statusCallbackMethod: "POST",
  });

  console.log(`[initiateCall] Twilio call created — sid=${call.sid} status=${call.status}`);

  await prisma.callRecord.create({
    data: { bookingId, twilioCallSid: call.sid, status: "INITIATED" },
  });

  res.json({ callSid: call.sid });
}

export async function twimlWebhook(req: Request, res: Response): Promise<void> {
  const bookingId = req.params["bookingId"]!;
  console.log(`[twimlWebhook] called — bookingId=${bookingId}`);

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { farmer: { select: { phone: true } } },
  });

  if (!booking) {
    console.log(`[twimlWebhook] booking not found: ${bookingId}`);
    res.status(404).send("Not found");
    return;
  }

  let farmerPhone: string;
  try {
    farmerPhone = toE164India(booking.farmer.phone);
    console.log(`[twimlWebhook] dialling farmer — farmerPhone=${farmerPhone}`);
  } catch {
    console.log(`[twimlWebhook] invalid farmer phone: ${booking.farmer.phone}`);
    res.status(400).send("Invalid farmer phone");
    return;
  }

  const twiml = new twilio.twiml.VoiceResponse();
  const dial  = twiml.dial({
    action: `${API_BASE_URL}/api/v1/calls/dial-status`,
    method: "POST",
    record: "record-from-answer",
    recordingStatusCallback: `${API_BASE_URL}/api/v1/calls/recording`,
    recordingStatusCallbackMethod: "POST",
  });
  dial.number(farmerPhone);

  const xml = twiml.toString();
  console.log(`[twimlWebhook] responding with TwiML:\n${xml}`);
  res.type("text/xml").send(xml);
}

export async function statusWebhook(req: Request, res: Response): Promise<void> {
  const body      = req.body as Record<string, string>;
  const callSid   = body["CallSid"];
  const rawStatus = body["CallStatus"];
  const to        = body["To"];
  const from      = body["From"];

  console.log(`[statusWebhook] callSid=${callSid} rawStatus=${rawStatus} to=${to} from=${from}`);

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
    console.log(`[statusWebhook] updating callRecord — callSid=${callSid} status=${status}`);
    await prisma.callRecord.updateMany({
      where: { twilioCallSid: callSid },
      data:  { status },
    });
  } else {
    console.log(`[statusWebhook] skipped update — callSid=${callSid} unmapped rawStatus=${rawStatus}`);
  }

  res.sendStatus(200);
}

// Fires when the farmer's leg of the <Dial> ends (action URL on the <Dial> verb).
// DialCallStatus tells us specifically whether the farmer answered or not.
const FARMER_MISSED_STATUSES = new Set(["no-answer", "busy", "failed", "canceled"]);

export async function dialStatusWebhook(req: Request, res: Response): Promise<void> {
  const body           = req.body as Record<string, string>;
  const callSid        = body["CallSid"];        // parent call SID (expert leg)
  const dialCallStatus = body["DialCallStatus"]; // farmer leg outcome
  const dialCallSid    = body["DialCallSid"];    // farmer leg SID

  console.log(`[dialStatusWebhook] callSid=${callSid} dialCallSid=${dialCallSid} dialCallStatus=${dialCallStatus}`);

  if (callSid && dialCallStatus === "completed") {
    await prisma.callRecord.updateMany({
      where: { twilioCallSid: callSid },
      data:  { farmerAnswered: true },
    });
    console.log(`[dialStatusWebhook] farmer answered — callSid=${callSid}`);
  }

  if (callSid && dialCallStatus && FARMER_MISSED_STATUSES.has(dialCallStatus)) {
    try {
      const record = await prisma.callRecord.findUnique({
        where: { twilioCallSid: callSid },
        include: {
          booking: {
            include: {
              farmer: { select: { email: true, fullName: true } },
              expert: { select: { fullName: true } },
            },
          },
        },
      });
      if (record) {
        await sendMissedCallEmail(
          record.booking.farmer.email,
          record.booking.farmer.fullName,
          record.booking.expert.fullName,
          record.createdAt,
        );
        console.log(`[dialStatusWebhook] missed-call email sent to ${record.booking.farmer.email}`);
      } else {
        console.warn(`[dialStatusWebhook] no CallRecord found for callSid=${callSid}`);
      }
    } catch (err) {
      console.error("[dialStatusWebhook] failed to send missed-call email:", err);
    }
  }

  // Must respond with TwiML so Twilio doesn't retry
  res.type("text/xml").send("<Response/>");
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
