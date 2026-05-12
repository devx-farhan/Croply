import "dotenv/config";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import cors from "cors";
import { expertRouter } from "./routes/expert.routes.js";
import { farmerRouter } from "./routes/farmer.routes.js";
import { bookingRouter } from "./routes/booking.routes.js";
import { reviewRouter } from "./routes/review.routes.js";
import { paymentRouter } from "./routes/payment.routes.js";
import { adminRouter } from "./routes/admin.routes.js";
import { payoutRouter } from "./routes/payout.routes.js";
import { notificationRouter } from "./routes/notification.routes.js";
import { enquiryRouter } from "./routes/enquiry.routes.js";
import { accountRouter } from "./routes/account.routes.js";
import { callRouter } from "./routes/call.routes.js";

const app = express();
const PORT = process.env["PORT"] ?? 3001;

app.use(cors());
app.use(express.json());

app.use((req, _res, next) => {
  console.log(`[http] ${req.method} ${req.path}`);
  next();
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/v1/experts", expertRouter);
app.use("/api/v1/farmers", farmerRouter);
app.use("/api/v1/bookings", bookingRouter);
app.use("/api/v1/reviews", reviewRouter);
app.use("/api/v1/payments", paymentRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/payouts", payoutRouter);
app.use("/api/v1/notifications", notificationRouter);
app.use("/api/v1/enquiries", enquiryRouter);
app.use("/api/v1/account", accountRouter);
app.use("/api/v1/calls", callRouter);

// Global error handler — catches multer errors, unhandled throws, etc.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[express] Unhandled error:", err.message, err.stack);
  res.status(500).json({ error: err.message ?? "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`[server] API running on port ${PORT}`);
});
