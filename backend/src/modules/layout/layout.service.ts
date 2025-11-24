import type { Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { defaultHomeLayout, type LayoutSection } from "./layout.defaults";

const layoutSelect = {
  key: true,
  title: true,
  layout: true,
  updatedAt: true,
} as const;

const DEFAULT_LAYOUTS: Record<string, { title: string; layout: LayoutSection[] }> = {
  homepage: {
    title: "Ana Sayfa",
    layout: defaultHomeLayout,
  },
};

export async function getPageLayout(key: string) {
  const existing = await prisma.pageLayout.findUnique({ where: { key }, select: layoutSelect });
  if (existing) {
    return existing;
  }

  const fallback = DEFAULT_LAYOUTS[key] ?? {
    title: key,
    layout: [],
  };

  return prisma.pageLayout.create({
    data: {
      key,
      title: fallback.title,
      layout: JSON.parse(JSON.stringify(fallback.layout)) as Prisma.InputJsonValue,
    },
    select: layoutSelect,
  });
}

export async function updatePageLayout(key: string, data: { title: string; layout: LayoutSection[] }) {
  return prisma.pageLayout.upsert({
    where: { key },
    update: {
      title: data.title,
      layout: JSON.parse(JSON.stringify(data.layout)) as Prisma.InputJsonValue,
    },
    create: {
      key,
      title: data.title,
      layout: JSON.parse(JSON.stringify(data.layout)) as Prisma.InputJsonValue,
    },
    select: layoutSelect,
  });
}





