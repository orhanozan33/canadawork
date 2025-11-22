import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { NotificationController } from "./notification.controller";

export const notificationRouter = Router();

notificationRouter.get("/mine", authGuard(), NotificationController.myNotifications);
notificationRouter.get("/", authGuard(["ADMIN", "SUPER_ADMIN"]), NotificationController.adminList);
notificationRouter.delete("/:id", authGuard(), NotificationController.delete);

