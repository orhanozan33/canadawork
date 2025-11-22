import { type CategoryGroup, type Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";
import type {
  CreateServiceOfferingInput,
  UpdateServiceOfferingInput,
} from "./serviceOffering.schema";

function normalizeUrl(value?: string) {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

function slugify(input: string) {
  return input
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

async function ensureUniqueSlug(baseTitle: string, providedSlug?: string | null, currentId?: string) {
  const baseSlug = providedSlug && providedSlug.trim().length ? providedSlug : slugify(baseTitle);
  let candidate = baseSlug || `service-${Date.now()}`;
  let counter = 1;

  while (true) {
    const existing = await prisma.serviceOffering.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === currentId) {
      return candidate;
    }
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
}

function normalizeCostRange(min?: number | null, max?: number | null) {
  if (min === undefined && max === undefined) {
    return { min: null, max: null };
  }

  const normalizedMin = min !== undefined && min !== null ? Math.max(0, min) : null;
  let normalizedMax = max !== undefined && max !== null ? Math.max(0, max) : null;

  if (normalizedMin !== null && normalizedMax !== null && normalizedMin > normalizedMax) {
    normalizedMax = normalizedMin;
  }

  return { min: normalizedMin, max: normalizedMax };
}

function normalizeServiceName(value: string) {
  return value
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function buildGroupServiceCounts(group: CategoryGroup | null | undefined) {
  const counts = new Map<string, number>();

  if (!group) {
    return counts;
  }

  const users = await prisma.user.findMany({
    select: {
      serviceExpertise: true,
    },
  });

  users.forEach(({ serviceExpertise }) => {
    if (!serviceExpertise || typeof serviceExpertise !== "object") {
      return;
    }

    const expertiseRecord = serviceExpertise as Record<string, unknown>;
    const services = expertiseRecord[group] as unknown;

    if (!Array.isArray(services)) {
      return;
    }

    services
      .map((item) => (typeof item === "string" ? normalizeServiceName(item) : ""))
      .filter((item) => item.length > 0)
      .forEach((name) => {
        counts.set(name, (counts.get(name) ?? 0) + 1);
      });
  });

  return counts;
}

export async function listPublicServiceOfferings(params: {
  group?: CategoryGroup;
  limit?: number;
  includeCounts?: boolean;
}) {
  const { group, limit, includeCounts } = params;
  const offerings = await prisma.serviceOffering.findMany({
    where: {
      isActive: true,
      categoryGroup: group,
    },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    take: limit,
  });

  const normalizedGroup = group ?? offerings[0]?.categoryGroup ?? null;
  const serviceCounts = await buildGroupServiceCounts(normalizedGroup);
  const offeringsWithCounts = offerings.map((offering) => ({
    ...offering,
    registeredUsersCount: serviceCounts.get(normalizeServiceName(offering.title)) ?? 0,
  }));

  return {
    offerings: offeringsWithCounts,
    counts: includeCounts ? Object.fromEntries(serviceCounts) : undefined,
  };
}

export async function listAdminServiceOfferings(params: {
  group?: CategoryGroup;
  search?: string;
  limit?: number;
}) {
  const { group, search, limit } = params;
  return prisma.serviceOffering.findMany({
    where: {
      categoryGroup: group,
      OR: search
        ? [
            { title: { contains: search, mode: "insensitive" } },
            { slug: { contains: search, mode: "insensitive" } },
          ]
        : undefined,
    },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    take: limit,
  });
}

export async function createServiceOffering(payload: CreateServiceOfferingInput) {
  const slug = await ensureUniqueSlug(payload.title, payload.slug ?? null);
  const { min, max } = normalizeCostRange(payload.estimatedCostMinCad, payload.estimatedCostMaxCad);

  const data: Prisma.ServiceOfferingCreateInput = {
    slug,
    title: payload.title.trim(),
    categoryGroup: payload.categoryGroup ?? null,
    detailUrl: normalizeUrl(payload.detailUrl ?? undefined),
    estimatedCostMinCad: min,
    estimatedCostMaxCad: max,
    notes: payload.notes?.trim() || null,
    isActive: payload.isActive ?? true,
    sortOrder: payload.sortOrder ?? 0,
  };

  if (payload.sortOrder === undefined) {
    const { _max } = await prisma.serviceOffering.aggregate({
      where: { categoryGroup: data.categoryGroup ?? undefined },
      _max: { sortOrder: true },
    });
    data.sortOrder = ((_max.sortOrder ?? -1) as number) + 1;
  }

  return prisma.serviceOffering.create({ data });
}

export async function updateServiceOffering(id: string, payload: UpdateServiceOfferingInput) {
  const data: Prisma.ServiceOfferingUpdateInput = {};

  if (payload.title !== undefined) {
    data.title = payload.title.trim();
  }
  if (payload.categoryGroup !== undefined) {
    data.categoryGroup = payload.categoryGroup;
  }
  if (payload.detailUrl !== undefined) {
    data.detailUrl = normalizeUrl(payload.detailUrl);
  }
  if (payload.notes !== undefined) {
    const trimmed = payload.notes?.trim();
    data.notes = trimmed && trimmed.length ? trimmed : null;
  }
  if (payload.isActive !== undefined) {
    data.isActive = payload.isActive;
  }
  if (payload.sortOrder !== undefined) {
    data.sortOrder = payload.sortOrder;
  }

  if (payload.slug !== undefined || payload.title !== undefined) {
    const current = await prisma.serviceOffering.findUnique({ where: { id } });
    if (current) {
      const nextSlug = await ensureUniqueSlug(
        payload.title ?? current.title,
        payload.slug ?? current.slug,
        current.id,
      );
      data.slug = nextSlug;
    }
  }

  if (payload.estimatedCostMinCad !== undefined || payload.estimatedCostMaxCad !== undefined) {
    const { min, max } = normalizeCostRange(payload.estimatedCostMinCad, payload.estimatedCostMaxCad);
    data.estimatedCostMinCad = min;
    data.estimatedCostMaxCad = max;
  }

  return prisma.serviceOffering.update({
    where: { id },
    data,
  });
}

export async function deleteServiceOffering(id: string) {
  await prisma.serviceOffering.delete({ where: { id } });
}




