import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { SupportMessageController } from "./supportMessage.controller";

export const supportMessageRouter = Router();

supportMessageRouter.post("/", authGuard(), SupportMessageController.create);
supportMessageRouter.get("/", authGuard(["ADMIN", "SUPER_ADMIN"]), SupportMessageController.adminList);
supportMessageRouter.patch(
  "/:id/read",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  SupportMessageController.markRead,
);
supportMessageRouter.post(
  "/:id/reply",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  SupportMessageController.reply,
);
supportMessageRouter.post(
  "/send-to-user",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  SupportMessageController.sendToUser,
);
