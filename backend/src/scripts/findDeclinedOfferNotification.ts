/**
 * Declined offer notification'larını bulma scripti
 */

import { prisma } from "../core/prisma";

async function findDeclinedOfferNotifications() {
  try {
    console.log("🔍 Declined offer notification'ları aranıyor...");

    const notifications = await prisma.notification.findMany({
      where: {
        template: "offer.declined",
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    console.log(`\n📋 Toplam ${notifications.length} declined offer notification bulundu:\n`);

    for (const notification of notifications) {
      const payload = notification.payload as any;
      console.log(`ID: ${notification.id}`);
      console.log(`User ID: ${notification.userId}`);
      console.log(`Created: ${notification.createdAt}`);
      console.log(`Amount: ${payload?.amount || "N/A"}`);
      console.log(`Tracking Code: ${payload?.trackingCode || "N/A"}`);
      console.log(`Request ID: ${payload?.requestId || "N/A"}`);
      console.log(`Quote Request ID: ${payload?.quoteRequestId || "N/A"}`);
      console.log(`Service Request ID: ${payload?.serviceRequestId || "N/A"}`);
      console.log("---\n");
    }
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

findDeclinedOfferNotifications()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

