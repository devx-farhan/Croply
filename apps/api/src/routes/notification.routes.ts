import { Router } from "express";
import { anyUserAuthMiddleware } from "../middleware/auth.middleware.js";
import {
  registerToken,
  unregisterToken,
  getNotifications,
  markRead,
  getUnreadCount,
} from "../controllers/notification.controller.js";

export const notificationRouter = Router();

notificationRouter.use(anyUserAuthMiddleware);

notificationRouter.post("/register-token", registerToken);
notificationRouter.post("/unregister-token", unregisterToken);
notificationRouter.get("/unread-count", getUnreadCount);
notificationRouter.get("/", getNotifications);
notificationRouter.post("/:id/read", markRead);
