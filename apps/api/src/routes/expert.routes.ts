import { Router } from "express";
import { login, signup, listExperts, getExpert, getMe, updateProfile, getEarnings } from "../controllers/expert.controller.js";
import { uploadSingle } from "../middleware/upload.middleware.js";
import { farmerAuthMiddleware, expertAuthMiddleware } from "../middleware/auth.middleware.js";

export const expertRouter = Router();

expertRouter.post("/signup", uploadSingle, signup);
expertRouter.post("/login", login);
expertRouter.get("/me", expertAuthMiddleware, getMe);
expertRouter.get("/earnings", expertAuthMiddleware, getEarnings);
expertRouter.patch("/profile", expertAuthMiddleware, uploadSingle, updateProfile);
expertRouter.get("/", farmerAuthMiddleware, listExperts);
expertRouter.get("/:id", farmerAuthMiddleware, getExpert);
