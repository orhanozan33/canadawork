import { Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { PAGE_CONTENT_DEFAULTS } from "./pageContent.defaults";

type PageContentRecord = {
  key: string;
  data: unknown;
  createdAt?: Date;
  updatedAt?: Date;
  source: "database" | "default";
};

export async function getPageContent(key: string): Promise<PageContentRecord> {
  const existing = await prisma.pageContent.findUnique({
    where: { key },
    select: {
      key: true,
      data: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (existing) {
    return { ...existing, source: "database" };
  }

  if (Object.prototype.hasOwnProperty.call(PAGE_CONTENT_DEFAULTS, key)) {
    const created = await prisma.pageContent.create({
      data: {
        key,
        data: PAGE_CONTENT_DEFAULTS[key] as Prisma.InputJsonValue,
      },
      select: {
        key: true,
        data: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return { ...created, source: "database" };
  }

  return {
    key,
    data: null,
    source: "default",
  };
}

export async function listPageContent(keys?: string[]): Promise<PageContentRecord[]> {
  if (Array.isArray(keys) && keys.length > 0) {
    const results = await Promise.all(keys.map((key) => getPageContent(key)));
    return results;
  }

  const dbEntries = await prisma.pageContent.findMany({
    select: {
      key: true,
      data: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const records: PageContentRecord[] = dbEntries.map((entry) => ({
    ...entry,
    source: "database",
  }));

  for (const [defaultKey, data] of Object.entries(PAGE_CONTENT_DEFAULTS)) {
    if (!records.some((record) => record.key === defaultKey)) {
      records.push({
        key: defaultKey,
        data,
        source: "default",
      });
    }
  }

  return records;
}

export async function setPageContent(key: string, data: unknown): Promise<PageContentRecord> {
  const updated = await prisma.pageContent.upsert({
    where: { key },
    update: { data: data as Prisma.InputJsonValue },
    create: {
      key,
      data: data as Prisma.InputJsonValue,
    },
    select: {
      key: true,
      data: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return {
    ...updated,
    source: "database",
  };
}


