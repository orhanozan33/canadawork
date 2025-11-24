/**
 * Belirli bir requestId'ye ait tüm declined offer notification'larını silme scripti
 */

import { prisma } from "../core/prisma";

const REQUEST_ID = "cmiapzbzy03iwspuocg6dgosh";

async function deleteAllDeclinedOffersForRequest() {
  try {
    console.log(`🔍 ${REQUEST_ID} requestId'ye ait tüm notification'lar aranıyor...`);

    // Tüm notification'ları çek
    const allNotifications = await prisma.notification.findMany({
      where: {
        template: {
          in: ["offer.declined", "offer.awarded", "offer.awarded.customer", "quote-request.new"],
        },
      },
    });

    let deletedCount = 0;
    for (const notification of allNotifications) {
      const payload = notification.payload as any;
      if (payload?.requestId === REQUEST_ID) {
        await prisma.notification.delete({
          where: { id: notification.id },
        });
        deletedCount++;
        console.log(`✅ Silindi: ${notification.id} (${notification.template})`);
      }
    }

    console.log(`\n✨ Toplam ${deletedCount} notification silindi!`);
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

deleteAllDeclinedOffersForRequest()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

