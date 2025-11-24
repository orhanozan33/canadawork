/**
 * Bir ilanın tracking code'unu CA-15 olarak güncelleme scripti
 */

import { prisma } from "../core/prisma";

async function updateTrackingCodeToCA15() {
  try {
    // En son ilanı bul
    const latestRequest = await prisma.quoteRequest.findFirst({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        trackingCode: true,
      },
    });

    if (!latestRequest) {
      console.error("❌ Hiç ilan bulunamadı!");
      return;
    }

    console.log(`📝 İlan bulundu: ID ${latestRequest.id.toString()}, Tracking Code: ${latestRequest.trackingCode}`);

    // Tracking code'u CA-15 olarak güncelle
    await prisma.quoteRequest.update({
      where: { id: latestRequest.id },
      data: { trackingCode: "CA-15" },
    });

    console.log(`✅ Tracking code "CA-15" olarak güncellendi!`);
    console.log(`📋 Şimdi "npm run notify:ca15" komutu ile bildirim gönderebilirsiniz.`);
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

updateTrackingCodeToCA15()
  .then(() => {
    console.log("✨ İşlem tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

