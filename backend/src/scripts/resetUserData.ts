import { Role } from "@prisma/client";
import { prisma } from "../core/prisma";

async function main() {
  console.log("🔄 Kullanıcı verileri sıfırlanıyor...");

  // Admin olmayan tüm kullanıcıları bul
  const users = await prisma.user.findMany({
    where: {
      role: {
        notIn: [Role.ADMIN, Role.SUPER_ADMIN],
      },
    },
    select: {
      id: true,
      email: true,
    },
  });

  console.log(`📊 ${users.length} kullanıcı bulundu (admin hariç)`);

  let deletedCounts = {
    quoteRequests: 0,
    offers: 0,
    notifications: 0,
    serviceRequests: 0,
  };

  // Her kullanıcı için verilerini temizle
  for (const user of users) {
    console.log(`\n🧹 ${user.email} (${user.id}) verileri temizleniyor...`);

    // 1. Kullanıcının ilanlarını sil (QuoteRequest)
    const deletedQuoteRequests = await prisma.quoteRequest.deleteMany({
      where: {
        customerId: user.id,
      },
    });
    deletedCounts.quoteRequests += deletedQuoteRequests.count;
    console.log(`  ✅ ${deletedQuoteRequests.count} ilan silindi`);

    // 2. Kullanıcının tekliflerini sil (Offer)
    const deletedOffers = await prisma.offer.deleteMany({
      where: {
        providerId: user.id,
      },
    });
    deletedCounts.offers += deletedOffers.count;
    console.log(`  ✅ ${deletedOffers.count} teklif silindi`);

    // 3. Kullanıcının mesajlarını sil (Notification)
    const deletedNotifications = await prisma.notification.deleteMany({
      where: {
        userId: user.id,
      },
    });
    deletedCounts.notifications += deletedNotifications.count;
    console.log(`  ✅ ${deletedNotifications.count} mesaj silindi`);

    // 4. Kullanıcının ServiceRequest'lerini sil
    const deletedServiceRequests = await prisma.serviceRequest.deleteMany({
      where: {
        customerId: user.id,
      },
    });
    deletedCounts.serviceRequests += deletedServiceRequests.count;
    console.log(`  ✅ ${deletedServiceRequests.count} service request silindi`);
  }

  // İlişkisiz kalan ServiceRequest'leri de temizle (customerId null olanlar)
  const orphanedServiceRequests = await prisma.serviceRequest.deleteMany({
    where: {
      customerId: {
        notIn: users.map((u) => u.id),
      },
    },
  });
  deletedCounts.serviceRequests += orphanedServiceRequests.count;
  console.log(`\n🧹 ${orphanedServiceRequests.count} ilişkisiz service request silindi`);

  // İlişkisiz kalan Offer'leri temizle
  const orphanedOffers = await prisma.offer.deleteMany({
    where: {
      providerId: {
        notIn: users.map((u) => u.id),
      },
    },
  });
  deletedCounts.offers += orphanedOffers.count;
  console.log(`🧹 ${orphanedOffers.count} ilişkisiz teklif silindi`);

  // İlişkisiz kalan Notification'ları temizle
  const orphanedNotifications = await prisma.notification.deleteMany({
    where: {
      userId: {
        notIn: users.map((u) => u.id),
      },
    },
  });
  deletedCounts.notifications += orphanedNotifications.count;
  console.log(`🧹 ${orphanedNotifications.count} ilişkisiz mesaj silindi`);

  // İlişkisiz kalan QuoteRequest'leri temizle (customerId null olanlar)
  const orphanedQuoteRequests = await prisma.quoteRequest.deleteMany({
    where: {
      customerId: null,
    },
  });
  deletedCounts.quoteRequests += orphanedQuoteRequests.count;
  console.log(`🧹 ${orphanedQuoteRequests.count} ilişkisiz ilan silindi`);

  console.log("\n✅ Temizleme tamamlandı!");
  console.log("\n📊 Özet:");
  console.log(`  - İlanlar (QuoteRequest): ${deletedCounts.quoteRequests}`);
  console.log(`  - Teklifler (Offer): ${deletedCounts.offers}`);
  console.log(`  - Mesajlar (Notification): ${deletedCounts.notifications}`);
  console.log(`  - Service Request'ler: ${deletedCounts.serviceRequests}`);
}

main()
  .catch((e) => {
    console.error("❌ Hata:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


