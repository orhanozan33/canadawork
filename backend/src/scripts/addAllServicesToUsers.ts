import { CategoryGroup } from "@prisma/client";
import { prisma } from "../../core/prisma";

async function main() {
  const userNames = ["orhan", "emir", "aslan"];
  
  // Tüm CategoryGroup değerlerini al
  const allServiceAreas = Object.values(CategoryGroup);
  
  console.log("Tüm hizmet alanları:", allServiceAreas);
  
  // Kullanıcıları bul (email veya profile firstName/lastName'e göre)
  const users = await prisma.user.findMany({
    where: {
      OR: [
        { email: { contains: "orhan", mode: "insensitive" } },
        { email: { contains: "emir", mode: "insensitive" } },
        { email: { contains: "aslan", mode: "insensitive" } },
        {
          profile: {
            OR: [
              { firstName: { contains: "orhan", mode: "insensitive" } },
              { firstName: { contains: "emir", mode: "insensitive" } },
              { firstName: { contains: "aslan", mode: "insensitive" } },
              { lastName: { contains: "orhan", mode: "insensitive" } },
              { lastName: { contains: "emir", mode: "insensitive" } },
              { lastName: { contains: "aslan", mode: "insensitive" } },
            ],
          },
        },
      ],
    },
    include: {
      profile: true,
    },
  });
  
  console.log(`Bulunan kullanıcı sayısı: ${users.length}`);
  
  for (const user of users) {
    const userName = user.profile 
      ? `${user.profile.firstName} ${user.profile.lastName}`.trim() 
      : user.email;
    
    console.log(`\nKullanıcı: ${userName} (${user.email})`);
    console.log(`Mevcut serviceAreas: ${JSON.stringify(user.serviceAreas)}`);
    
    // Tüm hizmet alanlarını ekle
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        serviceAreas: allServiceAreas,
        role: user.role === "CUSTOMER" ? "PROVIDER" : user.role, // CUSTOMER ise PROVIDER'a yükselt
      },
    });
    
    console.log(`Güncellenmiş serviceAreas: ${JSON.stringify(updatedUser.serviceAreas)}`);
    console.log(`Yeni rol: ${updatedUser.role}`);
  }
  
  console.log("\n✅ Tüm kullanıcılar güncellendi!");
}

main()
  .catch((error) => {
    console.error("Hata:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

