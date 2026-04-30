import { Router } from "express";
import { expertAuthMiddleware, adminAuthMiddleware } from "../middleware/auth.middleware.js";
import { requestPayout, getMyPayouts, getPayouts, updatePayoutStatus } from "../controllers/payout.controller.js";

export const payoutRouter = Router();

payoutRouter.post("/", expertAuthMiddleware, requestPayout);
payoutRouter.get("/my", expertAuthMiddleware, getMyPayouts);
payoutRouter.get("/", adminAuthMiddleware, getPayouts);
payoutRouter.patch("/:id", adminAuthMiddleware, updatePayoutStatus);
