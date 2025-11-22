import { prisma } from "../core/prisma";
import argon2 from "argon2";

async function main() {
  const passwordHash = await argon2.hash("33333333");

  const users = [
    { email: "orhanozan33@canadawork.com", username: "orhanozan33", firstName: "Orhan", lastName: "Ozan" },
    { email: "emir@canadawork.com", username: "emir", firstName: "Emir", lastName: "Kullanici" },
    { email: "aslan@canadawork.com", username: "aslan", firstName: "Aslan", lastName: "Kullanici" },
  ];

  for (const u of users) {
    try {
      await prisma.user.upsert({
        where: { email: u.email },
        update: { isActive: true, passwordHash, username: u.username },
        create: {
          email: u.email,
          username: u.username,
          passwordHash,
          role: "PROVIDER",
          isEmployer: false,
          isActive: true,
          serviceAreas: ["TEMIZLIK"] as any,
          serviceExpertise: { TEMIZLIK: ["Ev Temizliği"] } as any,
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
      });
      // eslint-disable-next-line no-console
      console.log(`Created: ${u.email}`);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.log(`Skipped (exists?): ${u.email}`);
    }
  }
}

main().then(() => process.exit(0));

