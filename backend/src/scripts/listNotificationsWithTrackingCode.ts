/**
 * Tracking code içeren notification'ları listeleme scripti
 */

import { prisma } from "../core/prisma";

async function listNotificationsWithTrackingCode() {
  try {
    console.log("🔍 Tracking code içeren bildirimler aranıyor...");

    // Tüm notification'ları çek
    const allNotifications = await prisma.notification.findMany({
      where: {
        template: {
          in: ["quote-request.new", "offer.declined", "offer.awarded", "offer.awarded.customer"],
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    console.log(`\n📋 Toplam ${allNotifications.length} bildirim bulundu:\n`);

    for (const notification of allNotifications) {
      const payload = notification.payload as any;
      const trackingCode = payload?.trackingCode;
      const quoteRequestId = payload?.quoteRequestId;
      const requestId = payload?.requestId;
      
      if (trackingCode || quoteRequestId || requestId) {
        console.log(`ID: ${notification.id}`);
        console.log(`Template: ${notification.template}`);
        console.log(`Tracking Code: ${trackingCode || "N/A"}`);
        console.log(`Quote Request ID: ${quoteRequestId || "N/A"}`);
        console.log(`Request ID: ${requestId || "N/A"}`);
        console.log(`Created: ${notification.createdAt}`);
        console.log("---\n");
      }
    }
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Script'i çalıştır
listNotificationsWithTrackingCode()
  .then(() => {
    console.log("✨ İşlem tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

