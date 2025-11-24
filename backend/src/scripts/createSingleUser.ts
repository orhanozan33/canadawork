import { prisma } from "../core/prisma";
import argon2 from "argon2";

async function main() {
  const email = "orhan@canadawork.com";
  const firstName = "Orhan";
  const lastName = "Kullanici";
  const password = "33333333";
  const passwordHash = await argon2.hash(password);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      isActive: true,
    },
    create: {
      email,
      passwordHash,
      role: "PROVIDER",
      isEmployer: false,
      isActive: true,
      serviceAreas: ["TEMIZLIK"] as any,
      serviceExpertise: { TEMIZLIK: ["Ev Temizliği"] } as any,
      profile: {
        create: {
          firstName,
          lastName,
          province: "Ontario",
          city: "Toronto",
          addressLine: "Test Address",
        },
      },
    },
    select: {
      id: true,
      email: true,
      profile: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  // eslint-disable-next-line no-console
  console.log(`User ready: ${user.email}`);
}

main()
  .then(() => process.exit(0))
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

