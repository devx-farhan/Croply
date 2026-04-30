import { Router } from "express";
import { getMe, login, signup } from "../controllers/farmer.controller.js";
import { uploadSingle } from "../middleware/upload.middleware.js";
import { farmerAuthMiddleware } from "../middleware/auth.middleware.js";

export const farmerRouter = Router();

farmerRouter.post("/signup", uploadSingle, signup);
farmerRouter.post("/login", login);
farmerRouter.get("/me", farmerAuthMiddleware, getMe);
