/**
 * T-202511-191887 tracking code'lu ilan ve notification'ları silme scripti
 */

import { prisma } from "../core/prisma";

async function deleteT202511191887() {
  try {
    console.log("🔍 T-202511-191887 ile ilgili veriler aranıyor...");

    // Önce quote request'i bul
    const quoteRequest = await prisma.quoteRequest.findUnique({
      where: { trackingCode: "T-202511-191887" },
      include: {
        serviceRequest: {
          include: {
            offers: true,
          },
        },
      },
    });

    if (quoteRequest) {
      console.log("✅ İlan bulundu:", {
        id: quoteRequest.id.toString(),
        trackingCode: quoteRequest.trackingCode,
      });

      // ServiceRequest'i sil (varsa)
      if (quoteRequest.serviceRequestId) {
        const offerCount = quoteRequest.serviceRequest?.offers?.length || 0;
        await prisma.serviceRequest.delete({
          where: { id: quoteRequest.serviceRequestId },
        });
        console.log(`✅ ServiceRequest ve ${offerCount} teklif silindi`);
      }

      // QuoteRequest'i sil
      await prisma.quoteRequest.delete({
        where: { id: quoteRequest.id },
      });
      console.log("✅ QuoteRequest silindi");
    } else {
      console.log("⚠️ İlan bulunamadı, sadece notification'lar silinecek");
    }

    // Notification'ları sil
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
      const shouldDelete = 
        payload?.trackingCode === "T-202511-191887" ||
        payload?.quoteRequestId === "13" ||
        (quoteRequest && payload?.quoteRequestId === quoteRequest.id.toString());
      
      if (shouldDelete) {
        await prisma.notification.delete({
          where: { id: notification.id },
        });
        deletedCount++;
      }
    }

    console.log(`✅ ${deletedCount} bildirim silindi`);
    console.log("✨ İşlem tamamlandı!");
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Script'i çalıştır
deleteT202511191887()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

