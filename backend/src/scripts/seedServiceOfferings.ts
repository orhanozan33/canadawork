import path from "path";
import { pathToFileURL } from "url";
import { CategoryGroup } from "@prisma/client";
import { prisma } from "../core/prisma";

type CategoryServiceDataModule = typeof import("../../../frontend/src/pages/categoryServiceData");

async function loadCategoryServiceData(): Promise<CategoryServiceDataModule> {
  const moduleUrl = pathToFileURL(
    path.resolve(__dirname, "../../../frontend/src/pages/categoryServiceData.ts"),
  ).href;
  const dynamicImport = new Function("specifier", "return import(specifier);") as (
    specifier: string,
  ) => Promise<CategoryServiceDataModule>;
  return dynamicImport(moduleUrl);
}

async function seedServiceOfferings() {
  let created = 0;
  let updated = 0;

  const { CATEGORY_SERVICE_LISTS, getServiceFallbackDetail } = await loadCategoryServiceData();

  const groups = Object.keys(CATEGORY_SERVICE_LISTS) as CategoryGroup[];

  for (const group of groups) {
    const config = CATEGORY_SERVICE_LISTS[group];
    if (!config) {
      continue;
    }

    const titles = config.items;
    for (const [index, title] of titles.entries()) {
      const fallback = getServiceFallbackDetail(title, group);

      const payload = {
        title,
        slug: fallback.slug,
        categoryGroup: group,
        detailUrl: fallback.detailUrl,
        notes: fallback.description,
        isActive: true,
        sortOrder: index,
      } as const;

      const existing = await prisma.serviceOffering.findUnique({
        where: { slug: payload.slug },
        select: { id: true },
      });

      if (existing) {
        await prisma.serviceOffering.update({
          where: { id: existing.id },
          data: {
            title: payload.title,
            categoryGroup: payload.categoryGroup,
            detailUrl: payload.detailUrl,
            notes: payload.notes,
            isActive: true,
            sortOrder: payload.sortOrder,
          },
        });
        updated += 1;
      } else {
        await prisma.serviceOffering.create({
          data: {
            slug: payload.slug,
            title: payload.title,
            categoryGroup: payload.categoryGroup,
            detailUrl: payload.detailUrl,
            notes: payload.notes,
            isActive: payload.isActive,
            sortOrder: payload.sortOrder,
          },
        });
        created += 1;
      }
    }
  }

  return { created, updated };
}

seedServiceOfferings()
  .then(async ({ created, updated }) => {
    console.log(`Service offerings sync completed. Created: ${created}, Updated: ${updated}`);
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Service offerings sync failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  });

