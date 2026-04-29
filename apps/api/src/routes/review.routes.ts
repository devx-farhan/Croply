import { Router } from "express";
import { getReviewsForExpert } from "../controllers/review.controller.js";
import { farmerAuthMiddleware } from "../middleware/auth.middleware.js";

export const reviewRouter = Router();

reviewRouter.get("/expert/:expertId", farmerAuthMiddleware, getReviewsForExpert);
