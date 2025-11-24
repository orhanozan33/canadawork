/**
 * Belirli bir tracking code'a sahip notification'ları silme scripti
 */

import { prisma } from "../core/prisma";

const TRACKING_CODE = process.argv[2] || "CA-T-202511-191887";

async function deleteNotificationsByTrackingCode(trackingCode: string) {
  try {
    console.log(`🔍 ${trackingCode} ile ilgili bildirimler aranıyor...`);

    // Tüm notification'ları çek ve filtrele
    const allNotifications = await prisma.notification.findMany({
      where: {
        template: {
          in: ["quote-request.new", "offer.declined", "offer.awarded", "offer.awarded.customer"],
        },
      },
    });

    let deletedCount = 0;
    const notificationsToDelete: string[] = [];

    for (const notification of allNotifications) {
      const payload = notification.payload as any;
      if (payload?.trackingCode === trackingCode) {
        notificationsToDelete.push(notification.id);
        deletedCount++;
      }
    }

    if (deletedCount === 0) {
      console.log(`⚠️ ${trackingCode} ile ilgili bildirim bulunamadı!`);
      return;
    }

    console.log(`✅ ${deletedCount} bildirim bulundu, siliniyor...`);

    // Notification'ları sil
    for (const notificationId of notificationsToDelete) {
      await prisma.notification.delete({
        where: { id: notificationId },
      });
    }

    console.log(`✨ ${deletedCount} bildirim başarıyla silindi!`);
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Script'i çalıştır
deleteNotificationsByTrackingCode(TRACKING_CODE)
  .then(() => {
    console.log("✨ İşlem tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

