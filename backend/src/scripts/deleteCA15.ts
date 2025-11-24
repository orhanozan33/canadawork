/**
 * CA-15 nolu test ilanını silme scripti
 */

import { prisma } from "../core/prisma";

async function deleteCA15() {
  try {
    console.log("🔍 CA-15 nolu ilan aranıyor...");

    // İlanı bul
    const quoteRequest = await prisma.quoteRequest.findUnique({
      where: { trackingCode: "CA-15" },
      include: {
        serviceRequest: {
          include: {
            offers: true,
          },
        },
      },
    });

    if (!quoteRequest) {
      console.log("⚠️ CA-15 nolu ilan bulunamadı!");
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

    // Notification'ları sil (CA-15 ile ilgili)
    // Önce tüm notification'ları çek ve filtrele
    const allNotifications = await prisma.notification.findMany({
      where: {
        template: {
          in: ["quote-request.new", "offer.declined", "offer.awarded"],
        },
      },
    });

    let deletedCount = 0;
    for (const notification of allNotifications) {
      const payload = notification.payload as any;
      if (payload?.trackingCode === "CA-15" || payload?.quoteRequestId === quoteRequest.id.toString()) {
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

    console.log("✨ CA-15 nolu ilan başarıyla silindi!");
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Script'i çalıştır
deleteCA15()
  .then(() => {
    console.log("✨ İşlem tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

