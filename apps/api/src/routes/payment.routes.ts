import { Router } from "express";
import { createOrder, estimateCharges, uploadBookingAttachments, verifyPayment } from "../controllers/payment.controller.js";
import { farmerAuthMiddleware } from "../middleware/auth.middleware.js";
import { uploadBookingImages } from "../middleware/upload.middleware.js";

export const paymentRouter = Router();

paymentRouter.get("/estimate", farmerAuthMiddleware, estimateCharges);
paymentRouter.post("/create-order", farmerAuthMiddleware, createOrder);
paymentRouter.post("/verify", farmerAuthMiddleware, verifyPayment);
paymentRouter.post(
  "/upload-images",
  farmerAuthMiddleware,
  uploadBookingImages,
  uploadBookingAttachments
);
