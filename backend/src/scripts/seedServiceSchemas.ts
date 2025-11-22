import { PrismaClient } from "@prisma/client";
import { SERVICE_SCHEMA_BY_SLUG } from "../modules/services/serviceSchema.data";

const prisma = new PrismaClient();

async function main() {
  const services = await prisma.service.findMany({
    select: {
      id: true,
      slug: true,
      fieldsSchema: true,
    },
  });

  if (!services.length) {
    console.warn("No services found. Seed service categories/services before running this script.");
    return;
  }

  let updatedCount = 0;

  for (const service of services) {
    const slug = service.slug;
    if (!slug) {
      continue;
    }
    const fallbackSchema = SERVICE_SCHEMA_BY_SLUG[slug];
    if (!fallbackSchema?.length) {
      continue;
    }
    const hasSchema = Array.isArray(service.fieldsSchema) && service.fieldsSchema.length > 0;
    if (hasSchema) {
      continue;
    }

    await prisma.service.update({
      where: { id: service.id },
      data: {
        fieldsSchema: fallbackSchema,
      },
    });
    updatedCount += 1;
  }

  console.log(`Updated ${updatedCount} service schemas.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


