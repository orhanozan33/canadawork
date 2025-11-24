import { prisma } from "../core/prisma";
import { Role, CategoryGroup } from "@prisma/client";
import { createReview } from "../modules/reviews/review.service";

async function addServicePointsToExistingUsers() {
  try {
    console.log("🚀 Starting to add service points to existing users...");

    // Sistem kullanıcısını bul
    const systemUser = await prisma.user.findFirst({
      where: { role: Role.SUPER_ADMIN },
      select: { id: true },
    });

    if (!systemUser) {
      console.error("❌ No SUPER_ADMIN user found. Cannot add points.");
      return;
    }

    console.log("✅ System user found:", systemUser.id);

    // Tüm kullanıcıları al
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        serviceExpertise: true,
      },
    });

    console.log(`📊 Found ${users.length} users to process`);

    let totalPointsAdded = 0;
    let usersProcessed = 0;

    for (const user of users) {
      if (!user.serviceExpertise || typeof user.serviceExpertise !== "object") {
        continue;
      }

      const expertise = user.serviceExpertise as Record<CategoryGroup, string[] | undefined>;
      const services: string[] = [];

      // Tüm hizmetleri topla
      Object.values(expertise).forEach((serviceList) => {
        if (Array.isArray(serviceList)) {
          services.push(...serviceList);
        }
      });

      if (services.length === 0) {
        continue;
      }

      // Bu kullanıcı için daha önce verilmiş hizmet puanlarını kontrol et
      const existingServiceReviews = await prisma.review.findMany({
        where: {
          revieweeId: user.id,
          reviewerId: systemUser.id,
          comment: {
            contains: "Service added:",
          },
        },
        select: {
          comment: true,
        },
      });

      const existingServices = new Set(
        existingServiceReviews
          .map((review) => {
            const match = review.comment?.match(/Service added: (.+?) - Bonus point/);
            return match ? match[1].toLowerCase().trim() : null;
          })
          .filter((s): s is string => s !== null)
      );

      // Yeni hizmetleri bul ve puan ver
      let pointsAddedForUser = 0;
      for (const serviceName of services) {
        const normalizedService = serviceName.toLowerCase().trim();
        if (!existingServices.has(normalizedService)) {
          try {
            await createReview(systemUser.id, {
              revieweeId: user.id,
              rating: 1,
              comment: `Service added: ${serviceName} - Bonus point (retroactive)`,
              offerId: null,
            });
            pointsAddedForUser++;
            totalPointsAdded++;
          } catch (error) {
            console.warn(`⚠️  Could not add point for service "${serviceName}" to user ${user.id}:`, error instanceof Error ? error.message : String(error));
          }
        }
      }

      if (pointsAddedForUser > 0) {
        usersProcessed++;
        console.log(`✅ Added ${pointsAddedForUser} points to user ${user.email} (${user.id})`);
      }
    }

    console.log(`\n✨ Process completed!`);
    console.log(`📊 Users processed: ${usersProcessed}`);
    console.log(`⭐ Total points added: ${totalPointsAdded}`);
  } catch (error) {
    console.error("❌ Error:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Script'i çalıştır
addServicePointsToExistingUsers()
  .then(() => {
    console.log("✅ Script completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  });



