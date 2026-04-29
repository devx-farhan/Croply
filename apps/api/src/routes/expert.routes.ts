import { Router } from "express";
import { login, signup, listExperts, getExpert } from "../controllers/expert.controller.js";
import { uploadSingle } from "../middleware/upload.middleware.js";
import { farmerAuthMiddleware } from "../middleware/auth.middleware.js";

export const expertRouter = Router();

expertRouter.post("/signup", uploadSingle, signup);
expertRouter.post("/login", login);
expertRouter.get("/", farmerAuthMiddleware, listExperts);
expertRouter.get("/:id", farmerAuthMiddleware, getExpert);
