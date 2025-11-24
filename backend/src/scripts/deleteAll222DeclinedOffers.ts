/**
 * 222 CAD tutarlı tüm declined offer notification'larını silme scripti
 */

import { prisma } from "../core/prisma";

async function deleteAll222DeclinedOffers() {
  try {
    console.log("🔍 222 CAD tutarlı tüm declined offer notification'ları aranıyor...");

    const allNotifications = await prisma.notification.findMany({
      where: {
        template: "offer.declined",
      },
    });

    let deletedCount = 0;
    for (const notification of allNotifications) {
      const payload = notification.payload as any;
      if (payload?.amount === 222) {
        await prisma.notification.delete({
          where: { id: notification.id },
        });
        deletedCount++;
        console.log(`✅ Silindi: ${notification.id} (User: ${notification.userId}, Created: ${notification.createdAt})`);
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

deleteAll222DeclinedOffers()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

