import { Router } from "express";
import { createEnquiry } from "../controllers/enquiry.controller.js";

export const enquiryRouter = Router();

enquiryRouter.post("/", createEnquiry);
