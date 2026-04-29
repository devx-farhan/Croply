import { Router } from "express";
import { login, signup } from "../controllers/farmer.controller.js";
import { uploadSingle } from "../middleware/upload.middleware.js";

export const farmerRouter = Router();

farmerRouter.post("/signup", uploadSingle, signup);
farmerRouter.post("/login", login);
