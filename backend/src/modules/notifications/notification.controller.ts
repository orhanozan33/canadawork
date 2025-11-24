import type { Response } from "express";
import { type AuthenticatedRequest } from "../../middleware/authGuard";
import { listAllNotifications, listNotifications, deleteNotification } from "./notification.service";

export const NotificationController = {
  myNotifications: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      console.log("📬 Fetching notifications for user:", req.user.id);
      const notifications = await listNotifications(req.user.id);
      console.log("✅ Notifications fetched successfully, count:", notifications.length);
      res.json({ notifications });
    } catch (error) {
      console.error("❌ Notifications fetch failed:", {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        userId: req.user?.id,
      });
      return res.status(500).json({ 
        message: "Mesajlar yüklenemedi. Lütfen tekrar deneyin.",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },

  adminList: async (_req: AuthenticatedRequest, res: Response) => {
    const notifications = await listAllNotifications();
    res.json({ notifications });
  },

  delete: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: "Mesaj kimliği gerekli" });
    }

    try {
      // Admin ise userId kontrolünü atla
      const isAdmin = req.user.role === "ADMIN" || req.user.role === "SUPER_ADMIN";
      await deleteNotification(id, isAdmin ? undefined : req.user.id);
      return res.status(204).send();
    } catch (error) {
      if (error instanceof Error && error.message === "Notification not found") {
        return res.status(404).json({ message: "Mesaj bulunamadı" });
      }
      console.error("Notification delete failed", error);
      return res.status(500).json({ message: "Mesaj silinemedi" });
    }
  },
};

