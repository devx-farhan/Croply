import { Router } from "express";
import { login, signup } from "../controllers/expert.controller.js";
import { uploadSingle } from "../middleware/upload.middleware.js";

export const expertRouter = Router();

expertRouter.post("/signup", uploadSingle, signup);
expertRouter.post("/login", login);
