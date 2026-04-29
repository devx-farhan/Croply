import { Router } from "express";
import {
  createBooking,
  getFarmerBookings,
  getFarmerBookingDetail,
  getExpertBookings,
  getExpertBookingDetail,
  updateBookingStatus,
} from "../controllers/booking.controller.js";
import { expertAuthMiddleware, farmerAuthMiddleware } from "../middleware/auth.middleware.js";

export const bookingRouter = Router();

bookingRouter.post("/", farmerAuthMiddleware, createBooking);
bookingRouter.get("/farmer", farmerAuthMiddleware, getFarmerBookings);
bookingRouter.get("/farmer/:id", farmerAuthMiddleware, getFarmerBookingDetail);
bookingRouter.get("/expert", expertAuthMiddleware, getExpertBookings);
bookingRouter.get("/expert/:id", expertAuthMiddleware, getExpertBookingDetail);
bookingRouter.patch("/expert/:id/status", expertAuthMiddleware, updateBookingStatus);
