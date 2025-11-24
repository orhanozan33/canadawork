/**
 * Belirli bir tracking code'a sahip ilanı silme scripti
 */

import { prisma } from "../core/prisma";

const TRACKING_CODE = process.argv[2] || "CA-T-202511-191887";

async function deleteByTrackingCode(trackingCode: string) {
  try {
    console.log(`🔍 ${trackingCode} nolu ilan aranıyor...`);

    // İlanı bul
    const quoteRequest = await prisma.quoteRequest.findUnique({
      where: { trackingCode },
      include: {
        serviceRequest: {
          include: {
            offers: true,
          },
        },
      },
    });

    if (!quoteRequest) {
      console.log(`⚠️ ${trackingCode} nolu ilan bulunamadı!`);
      return;
    }

    console.log("✅ İlan bulundu:", {
      id: quoteRequest.id.toString(),
      trackingCode: quoteRequest.trackingCode,
    });

    // İlişkili verileri sil
    console.log("🗑️ İlişkili veriler siliniyor...");

    // ServiceRequest'i sil (varsa) - offers'lar cascade delete ile silinecek
    if (quoteRequest.serviceRequestId) {
      const offerCount = quoteRequest.serviceRequest?.offers?.length || 0;
      await prisma.serviceRequest.delete({
        where: { id: quoteRequest.serviceRequestId },
      });
      console.log(`✅ ServiceRequest ve ${offerCount} teklif silindi`);
    }

    // Notification'ları sil (trackingCode ile ilgili)
    // Önce tüm notification'ları çek ve filtrele
    const allNotifications = await prisma.notification.findMany({
      where: {
        template: {
          in: ["quote-request.new", "offer.declined", "offer.awarded", "offer.awarded.customer"],
        },
      },
    });

    let deletedCount = 0;
    for (const notification of allNotifications) {
      const payload = notification.payload as any;
      if (payload?.trackingCode === trackingCode || payload?.quoteRequestId === quoteRequest.id.toString()) {
        await prisma.notification.delete({
          where: { id: notification.id },
        });
        deletedCount++;
      }
    }
    console.log(`✅ ${deletedCount} bildirim silindi`);

    // Son olarak QuoteRequest'i sil
    await prisma.quoteRequest.delete({
      where: { id: quoteRequest.id },
    });
    console.log("✅ QuoteRequest silindi");

    console.log(`✨ ${trackingCode} nolu ilan başarıyla silindi!`);
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Script'i çalıştır
deleteByTrackingCode(TRACKING_CODE)
  .then(() => {
    console.log("✨ İşlem tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

