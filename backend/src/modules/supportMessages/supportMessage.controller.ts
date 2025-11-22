import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middleware/authGuard";
import {
  listSupportMessages,
  markSupportMessageRead,
  replySupportMessage,
  sendSupportMessageToUser,
  submitSupportMessage,
} from "./supportMessage.service";

export const SupportMessageController = {
  create: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Yetkisiz erişim" });
    }

    const { department, message, attachment, attachmentName, attachmentType } = req.body as {
      department?: string;
      message?: string;
      attachment?: string | null;
      attachmentName?: string | null;
      attachmentType?: string | null;
    };

    if (!department || !message) {
      return res.status(400).json({ message: "Departman ve mesaj alanları zorunludur" });
    }

    try {
      const payload = await submitSupportMessage(req.user.id, {
        department,
        message,
        attachment: attachment ?? null,
        attachmentName: attachmentName ?? null,
        attachmentType: attachmentType ?? null,
      });

      return res.status(201).json({ message: "Mesajınız alınmıştır", payload });
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Mesaj gönderilirken hata oluştu";
      return res.status(400).json({ message: messageText });
    }
  },

  adminList: async (req: AuthenticatedRequest, res: Response) => {
    const departmentParam = typeof req.query.department === "string" ? req.query.department : undefined;

    try {
      const result = await listSupportMessages(departmentParam);
      return res.json(result);
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Mesajlar yüklenemedi";
      return res.status(400).json({ message: messageText });
    }
  },

  markRead: async (req: AuthenticatedRequest, res: Response) => {
    try {
      await markSupportMessageRead(req.params.id);
      return res.status(204).send();
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Mesaj güncellenemedi";
      return res.status(400).json({ message: messageText });
    }
  },

  reply: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Yetkisiz erişim" });
    }

    const { message, attachment, attachmentName, attachmentType } = req.body as {
      message?: string;
      attachment?: string | null;
      attachmentName?: string | null;
      attachmentType?: string | null;
    };

    if (!message) {
      return res.status(400).json({ message: "Yanıt metni zorunludur" });
    }

    try {
      const payload = await replySupportMessage(req.user.id, req.params.id, {
        message,
        attachment: attachment ?? null,
        attachmentName: attachmentName ?? null,
        attachmentType: attachmentType ?? null,
      });
      return res.status(201).json({ message: "Yanıt iletildi", payload });
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Yanıt iletilemedi";
      return res.status(400).json({ message: messageText });
    }
  },

  sendToUser: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Yetkisiz erişim" });
    }

    const { userId, department, message, attachment, attachmentName, attachmentType } = req.body as {
      userId?: string;
      department?: string;
      message?: string;
      attachment?: string | null;
      attachmentName?: string | null;
      attachmentType?: string | null;
    };

    if (!userId || !department || !message) {
      return res.status(400).json({ message: "Kullanıcı ID, departman ve mesaj alanları zorunludur" });
    }

    try {
      const payload = await sendSupportMessageToUser(req.user.id, userId, {
        department,
        message,
        attachment: attachment ?? null,
        attachmentName: attachmentName ?? null,
        attachmentType: attachmentType ?? null,
      });
      return res.status(201).json({ message: "Mesaj gönderildi", payload });
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Mesaj gönderilemedi";
      return res.status(400).json({ message: messageText });
    }
  },
};
