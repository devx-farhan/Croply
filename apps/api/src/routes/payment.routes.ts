import { Router } from "express";
import { createOrder, verifyPayment } from "../controllers/payment.controller.js";
import { farmerAuthMiddleware } from "../middleware/auth.middleware.js";

export const paymentRouter = Router();

paymentRouter.post("/create-order", farmerAuthMiddleware, createOrder);
paymentRouter.post("/verify", farmerAuthMiddleware, verifyPayment);
