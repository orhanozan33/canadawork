/**
 * Tracking code'u veritabanında ara
 */

import { prisma } from "../core/prisma";

async function findTrackingCode() {
  try {
    const trackingCode = process.argv[2];
    
    if (!trackingCode) {
      console.error("❌ Lütfen bir tracking code girin!");
      process.exit(1);
    }

    const cleanTrackingCode = trackingCode.startsWith('#') ? trackingCode.substring(1) : trackingCode;

    console.log(`🔍 Aranıyor: ${cleanTrackingCode}...`);

    // Exact match
    const exact = await prisma.quoteRequest.findUnique({
      where: { trackingCode: cleanTrackingCode },
      select: {
        id: true,
        trackingCode: true,
        createdAt: true,
      },
    });

    if (exact) {
      console.log(`✅ Bulundu (exact match):`, exact);
      return;
    }

    // Partial match
    const partial = await prisma.quoteRequest.findMany({
      where: {
        trackingCode: {
          contains: cleanTrackingCode,
        },
      },
      select: {
        id: true,
        trackingCode: true,
        createdAt: true,
      },
      take: 10,
    });

    if (partial.length > 0) {
      console.log(`\n🔍 Benzer tracking code'lar (${partial.length} adet):`);
      partial.forEach((qr) => {
        console.log(`  - ${qr.trackingCode} (ID: ${qr.id}, Tarih: ${qr.createdAt})`);
      });
    } else {
      console.log(`❌ Tracking code bulunamadı: ${cleanTrackingCode}`);
      
      // Son 10 quote request'i göster
      const recent = await prisma.quoteRequest.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          trackingCode: true,
          createdAt: true,
        },
      });
      
      console.log(`\n📋 Son 10 ilan:`);
      recent.forEach((qr) => {
        console.log(`  - ${qr.trackingCode} (${qr.createdAt})`);
      });
    }

  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

findTrackingCode()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

