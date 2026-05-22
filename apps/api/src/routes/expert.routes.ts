import { Router } from "express";
import {
  login, signup, listExperts, getExpert, getMe, updateProfile, getEarnings, getCommissionRates,
  sendSignupOtp, verifySignupOtp,
  verifyEmail, resendVerification, forgotPassword, verifyOtp, resetPassword,
} from "../controllers/expert.controller.js";
import { uploadSingle } from "../middleware/upload.middleware.js";
import { farmerAuthMiddleware, expertAuthMiddleware } from "../middleware/auth.middleware.js";

export const expertRouter = Router();

expertRouter.post("/send-signup-otp", sendSignupOtp);
expertRouter.post("/verify-signup-otp", verifySignupOtp);
expertRouter.post("/signup", uploadSingle, signup);
expertRouter.post("/login", login);
expertRouter.get("/verify-email", verifyEmail);
expertRouter.post("/resend-verification", resendVerification);
expertRouter.post("/forgot-password", forgotPassword);
expertRouter.post("/verify-otp", verifyOtp);
expertRouter.post("/reset-password", resetPassword);
expertRouter.get("/me", expertAuthMiddleware, getMe);
expertRouter.get("/earnings", expertAuthMiddleware, getEarnings);
expertRouter.get("/commission-rates", expertAuthMiddleware, getCommissionRates);
expertRouter.patch("/profile", expertAuthMiddleware, uploadSingle, updateProfile);
expertRouter.get("/", farmerAuthMiddleware, listExperts);
expertRouter.get("/:id", farmerAuthMiddleware, getExpert);
