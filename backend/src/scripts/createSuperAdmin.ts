import argon2 from "argon2";
import { config } from "dotenv";
import { prisma } from "../core/prisma";
import { logger } from "../utils/logger";

async function main() {
  config();

  const email = "orhanozan33@canadawork.com";
  const password = "333333";

  const passwordHash = await argon2.hash(password);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
      profile: {
        update: {
          firstName: "Orhan",
          lastName: "Ozan",
        },
      },
    },
    create: {
      email,
      passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
      profile: {
        create: {
          firstName: "Orhan",
          lastName: "Ozan",
        },
      },
    },
    include: {
      profile: true,
    },
  });

  logger.info("Super admin ensured", { userId: user.id, email: user.email });
}

main()
  .catch((error) => {
    logger.error("Failed to create super admin", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


