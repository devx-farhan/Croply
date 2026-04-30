import { Router } from "express";
import { createOrder, uploadBookingAttachments, verifyPayment } from "../controllers/payment.controller.js";
import { farmerAuthMiddleware } from "../middleware/auth.middleware.js";
import { uploadBookingImages } from "../middleware/upload.middleware.js";

export const paymentRouter = Router();

paymentRouter.post("/create-order", farmerAuthMiddleware, createOrder);
paymentRouter.post("/verify", farmerAuthMiddleware, verifyPayment);
paymentRouter.post(
  "/upload-images",
  farmerAuthMiddleware,
  uploadBookingImages,
  uploadBookingAttachments
);
