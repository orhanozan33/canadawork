import { Notification } from "@prisma/client";
import { prisma } from "../../core/prisma";

export type NotificationChannel = "EMAIL" | "SMS" | "IN_APP";

export function queueNotification(userId: string, channel: NotificationChannel, template: string, payload: Record<string, unknown>) {
  return prisma.notification.create({
    data: {
      userId,
      channel,
      template,
      payload,
    },
  });
}

export function listNotifications(userId: string): Promise<Notification[]> {
  try {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("listNotifications failed:", error);
    throw error;
  }
}

export function listAllNotifications() {
  return prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function deleteNotification(id: string, userId?: string): Promise<void> {
  const notification = await prisma.notification.findUnique({
    where: { id },
  });

  if (!notification) {
    throw new Error("Notification not found");
  }

  // Admin değilse, sadece kendi mesajını silebilir
  if (userId && notification.userId !== userId) {
    throw new Error("Notification not found");
  }

  await prisma.notification.delete({
    where: { id },
  });
}

