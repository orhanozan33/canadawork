/**
 * Mevcut ilanları listeleme scripti
 */

import { prisma } from "../core/prisma";

async function listQuoteRequests() {
  try {
    const quoteRequests = await prisma.quoteRequest.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        trackingCode: true,
        note: true,
        createdAt: true,
        service: {
          select: {
            name: true,
          },
        },
        group: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });

    console.log(`📋 Toplam ${quoteRequests.length} ilan bulundu (son 10):\n`);
    
    quoteRequests.forEach((qr, index) => {
      console.log(`${index + 1}. ID: ${qr.id.toString()}`);
      console.log(`   Tracking Code: ${qr.trackingCode || "Yok"}`);
      console.log(`   Service: ${qr.service?.name || qr.group?.name || "Belirtilmemiş"}`);
      console.log(`   Tarih: ${qr.createdAt.toLocaleDateString("tr-TR")}`);
      console.log("");
    });
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

listQuoteRequests()
  .then(() => {
    console.log("✨ İşlem tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

