import argon2 from "argon2";
import { config } from "dotenv";
import { Role } from "@prisma/client";
import { prisma } from "../core/prisma";
import { logger } from "../utils/logger";

async function main() {
  config();

  const email = "aslan@canadawork.com";
  const password = "333333";

  const passwordHash = await argon2.hash(password);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: Role.PROVIDER,
      isActive: true,
      profile: {
        upsert: {
          update: {
            firstName: "Aslan",
            lastName: "Kaya",
            city: "İstanbul",
            country: "TR",
            bio: "Profesyonel nakliye ve taşıma hizmetleri sunarım.",
          },
          create: {
            firstName: "Aslan",
            lastName: "Kaya",
            city: "İstanbul",
            country: "TR",
            bio: "Profesyonel nakliye ve taşıma hizmetleri sunarım.",
          },
        },
      },
    },
    create: {
      email,
      passwordHash,
      role: Role.PROVIDER,
      isActive: true,
      phone: "+905551112233",
      profile: {
        create: {
          firstName: "Aslan",
          lastName: "Kaya",
          city: "İstanbul",
          country: "TR",
          bio: "Profesyonel nakliye ve taşıma hizmetleri sunarım.",
        },
      },
    },
    include: {
      profile: true,
    },
  });

  logger.info("Provider ensured", { userId: user.id, email: user.email });
}

main()
  .catch((error) => {
    logger.error("Failed to create provider", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


