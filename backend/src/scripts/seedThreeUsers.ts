import { prisma } from "../core/prisma";
import argon2 from "argon2";

async function main() {
  const password = "33333333";
  const hash = await argon2.hash(password);

  const users = [
    { email: "orhanozan33@canadawork.com", firstName: "Orhan", lastName: "Ozan" },
    { email: "emir@canadawork.com", firstName: "Emir", lastName: "Kullanici" },
    { email: "aslan@canadawork.com", firstName: "Aslan", lastName: "Kullanici" },
  ] as const;

  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        password: hash,
        isActive: true,
      },
      create: {
        email: u.email,
        password: hash,
        role: "PROVIDER",
        isEmployer: false,
        isActive: true,
        serviceAreas: ["TEMIZLIK"],
        profile: {
          create: {
            firstName: u.firstName,
            lastName: u.lastName,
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
    console.log(`Seeded user: ${user.email}`);
  }
}

main()
  .then(() => {
    // eslint-disable-next-line no-console
    console.log("Done.");
    return prisma.$disconnect();
  })
  .catch(async (err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });


