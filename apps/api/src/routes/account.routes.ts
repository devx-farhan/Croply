import { Router } from "express";
import { requestAccountDelete, confirmAccountDelete } from "../controllers/account.controller.js";

export const accountRouter = Router();

accountRouter.post("/request-delete", requestAccountDelete);
accountRouter.post("/confirm-delete", confirmAccountDelete);
