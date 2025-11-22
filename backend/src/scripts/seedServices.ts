import { Prisma } from "@prisma/client";
import { prisma } from "../core/prisma";
import { SERVICE_SCHEMA_BY_SLUG } from "../modules/services/serviceSchema.data";

function simpleSlug(value: string) {
  return value
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .toLocaleLowerCase("tr-TR")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  const categoryMap = new Map<string, string>();
  const categories = await prisma.serviceCategory.findMany({
    select: { id: true, slug: true, title: true },
  });
  categories.forEach((category) => {
    categoryMap.set(category.slug, category.id);
    const simplified = simpleSlug(category.title);
    categoryMap.set(simplified, category.id);
  });

  let created = 0;
  let updated = 0;

  for (const [serviceSlug, schema] of Object.entries(SERVICE_SCHEMA_BY_SLUG)) {
    let categoryId = categoryMap.get(serviceSlug);

    if (!categoryId) {
      const title = serviceSlug
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
      const placeholderImage = `https://via.placeholder.com/640x360.png?text=${encodeURIComponent(title)}`;
      const category = await prisma.serviceCategory.upsert({
        where: { slug: serviceSlug },
        update: {},
        create: {
          slug: serviceSlug,
          title,
          imageUrl: placeholderImage,
          isActive: true,
          categoryGroup: "DIGER",
        },
      });
      categoryId = category.id;
      categoryMap.set(serviceSlug, categoryId);
    }

    const schemaJson = schema ? (schema as unknown as Prisma.InputJsonValue) : Prisma.JsonNull;
    const title = serviceSlug
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");

    const existing = await prisma.service.findUnique({
      where: { slug: serviceSlug },
      select: { id: true },
    });

    if (existing) {
      await prisma.service.update({
        where: { id: existing.id },
        data: {
          categoryId,
          title,
          description: null,
          isActive: true,
          fieldsSchema: schemaJson,
        },
      });
      updated += 1;
    } else {
      await prisma.service.create({
        data: {
          categoryId,
          slug: serviceSlug,
          title,
          description: null,
          isActive: true,
          fieldsSchema: schemaJson,
        },
      });
      created += 1;
    }
  }

  console.log(`Services sync completed. Created: ${created}, Updated: ${updated}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });



