import { Router } from "express";
import { adminAuthMiddleware } from "../middleware/auth.middleware.js";
import * as admin from "../controllers/admin.controller.js";
import { getPayouts, updatePayoutStatus } from "../controllers/payout.controller.js";

export const adminRouter = Router();

adminRouter.post("/login", admin.login);
adminRouter.get("/bookings", adminAuthMiddleware, admin.getBookings);
adminRouter.get("/bookings/:id", adminAuthMiddleware, admin.getBookingDetail);
adminRouter.patch("/bookings/:id/status", adminAuthMiddleware, admin.updateBookingStatus);
adminRouter.get("/analytics", adminAuthMiddleware, admin.getAnalytics);
adminRouter.get("/experts", adminAuthMiddleware, admin.getExperts);
adminRouter.get("/farmers", adminAuthMiddleware, admin.getFarmers);
adminRouter.get("/payouts", adminAuthMiddleware, getPayouts);
adminRouter.patch("/payouts/:id", adminAuthMiddleware, updatePayoutStatus);
