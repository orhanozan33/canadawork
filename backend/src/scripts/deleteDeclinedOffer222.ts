/**
 * 222 CAD tutarlı declined offer notification'ını ve ilişkili verileri silme scripti
 */

import { prisma } from "../core/prisma";

async function deleteDeclinedOffer222() {
  try {
    console.log("🔍 222 CAD tutarlı declined offer notification aranıyor...");

    // Notification'ı bul
    const notification = await prisma.notification.findUnique({
      where: { id: "cmiasqw49001lspswao8wvxbm" },
    });

    if (!notification) {
      console.log("⚠️ Notification bulunamadı!");
      return;
    }

    const payload = notification.payload as any;
    const requestId = payload?.requestId;

    console.log("✅ Notification bulundu:", {
      id: notification.id,
      userId: notification.userId,
      requestId: requestId,
      amount: payload?.amount,
    });

    // Notification'ı sil
    await prisma.notification.delete({
      where: { id: notification.id },
    });
    console.log("✅ Notification silindi");

    // Eğer requestId varsa, ilişkili offer'ı da kontrol et
    if (requestId) {
      const offer = await prisma.offer.findFirst({
        where: {
          requestId: requestId,
          amount: 222,
          status: "DECLINED",
        },
      });

      if (offer) {
        console.log("✅ İlişkili offer bulundu:", offer.id);
        // Offer'ı sil (isteğe bağlı - notification zaten silindi)
        // await prisma.offer.delete({ where: { id: offer.id } });
        // console.log("✅ Offer silindi");
      }
    }

    console.log("✨ İşlem tamamlandı!");
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

deleteDeclinedOffer222()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

