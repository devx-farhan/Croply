import { Router } from "express";
import express from "express";
import { expertAuthMiddleware } from "../middleware/auth.middleware.js";
import { twilioWebhookMiddleware } from "../middleware/twilio.middleware.js";
import {
  initiateCall,
  twimlWebhook,
  statusWebhook,
  dialStatusWebhook,
  recordingWebhook,
} from "../controllers/call.controller.js";

const urlencodedParser = express.urlencoded({ extended: false });

export const callRouter = Router();

callRouter.post("/expert/:id/call", expertAuthMiddleware, initiateCall);

// Twilio webhooks: urlencoded bodies + signature validation
callRouter.get("/twiml/:bookingId", urlencodedParser, twilioWebhookMiddleware, twimlWebhook);
callRouter.post("/status",          urlencodedParser, twilioWebhookMiddleware, statusWebhook);
callRouter.post("/dial-status",     urlencodedParser, twilioWebhookMiddleware, dialStatusWebhook);
callRouter.post("/recording",       urlencodedParser, twilioWebhookMiddleware, recordingWebhook);
