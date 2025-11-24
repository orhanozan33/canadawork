import { Notification, Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";

export type NotificationChannel = "EMAIL" | "SMS" | "IN_APP";

export function queueNotification(userId: string, channel: NotificationChannel, template: string, payload: Record<string, unknown>) {
  // ⚠️ E-POSTA GÖNDERME GEÇİCİ OLARAK DEVRE DIŞI
  // EMAIL channel'ı şimdilik IN_APP olarak kaydediliyor (e-posta gönderilmiyor)
  const actualChannel = channel === "EMAIL" ? "IN_APP" : channel;
  
  return prisma.notification.create({
    data: {
      userId,
      channel: actualChannel,
      template,
      payload: payload as Prisma.InputJsonValue,
    },
  });
}

export async function listNotifications(userId: string): Promise<Notification[]> {
  try {
    console.log("🔍 Querying notifications for userId:", userId);
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    console.log("✅ Found notifications:", notifications.length);
    return notifications;
  } catch (error) {
    console.error("❌ listNotifications failed:", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      userId,
    });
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

