import { Router } from "express";
import { getMe, login, signup, forgotPassword, verifyOtp, resetPassword } from "../controllers/farmer.controller.js";
import { uploadSingle } from "../middleware/upload.middleware.js";
import { farmerAuthMiddleware } from "../middleware/auth.middleware.js";

export const farmerRouter = Router();

farmerRouter.post("/signup", uploadSingle, signup);
farmerRouter.post("/login", login);
farmerRouter.post("/forgot-password", forgotPassword);
farmerRouter.post("/verify-otp", verifyOtp);
farmerRouter.post("/reset-password", resetPassword);
farmerRouter.get("/me", farmerAuthMiddleware, getMe);
