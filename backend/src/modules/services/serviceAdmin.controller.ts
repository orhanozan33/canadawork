import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { createServiceSchema, updateServiceSchema } from "./serviceAdmin.schema";

const serviceSelect = {
  id: true,
  slug: true,
  title: true,
  description: true,
  isActive: true,
  detailUrl: true,
  link: true,
  estimatedCostMinCad: true,
  estimatedCostMaxCad: true,
  notes: true,
  note: true,
  cost: true,
  sortOrder: true,
  position: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      title: true,
      categoryGroup: true,
    },
  },
} as const;

function slugify(value: string) {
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

async function ensureUniqueSlug(baseTitle: string, providedSlug?: string | null, currentId?: string) {
  const baseSlug = providedSlug && providedSlug.trim().length ? providedSlug.trim() : slugify(baseTitle);
  let candidate = baseSlug || `service-${Date.now()}`;
  let counter = 1;

  while (true) {
    const existing = await prisma.service.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === currentId) {
      return candidate;
    }
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
}

export async function listServices(req: Request, res: Response) {
  const { search, categoryId, status, page = "1", pageSize = "20" } = req.query;
  const where: Prisma.ServiceWhereInput = {};

  if (typeof categoryId === "string" && categoryId.trim()) {
    where.categoryId = categoryId.trim();
  }

  if (typeof search === "string" && search.trim()) {
    const term = search.trim();
    where.OR = [
      { title: { contains: term, mode: "insensitive" } },
      { slug: { contains: term, mode: "insensitive" } },
      { description: { contains: term, mode: "insensitive" } },
    ];
  }

  if (status === "active") {
    where.isActive = true;
  } else if (status === "inactive") {
    where.isActive = false;
  }

  const parsedPage = Math.max(1, Number.parseInt(page as string, 10) || 1);
  const parsedPageSize = Math.min(100, Math.max(5, Number.parseInt(pageSize as string, 10) || 20));

  const total = await prisma.service.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / parsedPageSize));
  const currentPage = Math.min(parsedPage, pageCount);

  const services = await prisma.service.findMany({
    where,
    orderBy: [{ position: "asc" }, { sortOrder: "asc" }, { title: "asc" }],
    skip: (currentPage - 1) * parsedPageSize,
    take: parsedPageSize,
    select: serviceSelect,
  });

  res.json({
    services,
    meta: {
      total,
      page: currentPage,
      pageCount,
      pageSize: parsedPageSize,
    },
  });
}

export async function createService(req: Request, res: Response) {
  const payload = createServiceSchema.parse(req.body);
  const slug = await ensureUniqueSlug(payload.title, payload.slug ?? null);

  const normalizeNullableNumber = (value: unknown): number | null => {
    if (value === null || value === undefined || value === "") {
      return null;
    }
    if (typeof value === "number") {
      return Number.isFinite(value) ? value : null;
    }
    if (typeof value === "string") {
      const trimmed = value.trim().replace(",", ".");
      if (!trimmed.length) {
        return null;
      }
      const parsed = Number(trimmed);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  };

  const normalizeSort = (value: unknown): number => {
    if (value === null || value === undefined || value === "") {
      return 0;
    }
    if (typeof value === "number") {
      return Number.isFinite(value) ? Math.trunc(value) : 0;
    }
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed.length) {
        return 0;
      }
      const parsed = Number.parseInt(trimmed, 10);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  };

  const normalizePositionValue = (value: unknown): number => {
    if (value === null || value === undefined || value === "") {
      return 100;
    }
    if (typeof value === "number") {
      return Number.isFinite(value) ? Math.trunc(value) : 100;
    }
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed.length) {
        return 100;
      }
      const parsed = Number.parseInt(trimmed, 10);
      return Number.isFinite(parsed) ? parsed : 100;
    }
    return 100;
  };

  const normalizeCost = (value: unknown): Prisma.Decimal | null => {
    const numeric = normalizeNullableNumber(value);
    if (numeric === null) {
      return null;
    }
    try {
      return new Prisma.Decimal(numeric);
    } catch {
      return null;
    }
  };

  const linkInput = typeof payload.link === "string" ? payload.link.trim() : "";
  const detailInput = typeof payload.detailUrl === "string" ? payload.detailUrl.trim() : "";
  const finalLink = linkInput.length ? linkInput : detailInput;
  const finalDetailUrl = detailInput.length ? detailInput : finalLink;

  const noteInput = payload.note?.trim() || payload.notes?.trim() || null;
  const positionValue = normalizePositionValue(payload.position ?? payload.sortOrder);
  const sortOrderValue =
    payload.sortOrder !== undefined ? normalizePositionValue(payload.sortOrder) : positionValue;
  const costValue = normalizeCost(payload.cost);

  const service = await prisma.service.create({
    data: {
      slug,
      title: payload.title.trim(),
      categoryId: payload.categoryId,
      description: payload.description?.trim() ?? null,
      detailUrl: finalDetailUrl?.length ? finalDetailUrl : null,
      link: finalLink?.length ? finalLink : null,
      isActive: payload.isActive ?? true,
      estimatedCostMinCad: normalizeNullableNumber(payload.estimatedCostMinCad),
      estimatedCostMaxCad: normalizeNullableNumber(payload.estimatedCostMaxCad),
      notes: noteInput,
      note: noteInput,
      sortOrder: sortOrderValue,
      position: positionValue,
      cost: costValue,
      fieldsSchema: undefined,
    },
    select: serviceSelect,
  });

  res.status(201).json({ service });
}

export async function updateService(req: Request, res: Response) {
  const serviceId = req.params.id;
  const payload = updateServiceSchema.parse(req.body);

  const existing = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!existing) {
    return res.status(404).json({ message: "Service not found" });
  }

  const data: Prisma.ServiceUpdateInput = {};

  if (payload.title !== undefined) {
    data.title = payload.title.trim();
  }
  if (payload.categoryId !== undefined) {
    data.categoryId = payload.categoryId;
  }
  if (payload.description !== undefined) {
    data.description = payload.description?.trim() || null;
  }
  if (payload.detailUrl !== undefined) {
    const trimmed = typeof payload.detailUrl === "string" ? payload.detailUrl.trim() : "";
    data.detailUrl = trimmed.length ? trimmed : null;
  }
  if (payload.link !== undefined) {
    const trimmed =
      typeof payload.link === "string"
        ? payload.link
            .trim()
            .replace(/\s+/g, (match) => (match.length ? " " : match))
        : "";
    const normalizedLink = trimmed.length ? trimmed : null;
    data.link = normalizedLink;
    if (payload.detailUrl === undefined) {
      data.detailUrl = normalizedLink;
    }
  }
  if (payload.isActive !== undefined) {
    data.isActive = payload.isActive;
  }
  const normalizeNullableNumber = (value: unknown): number | null => {
    if (value === null || value === undefined || value === "") {
      return null;
    }
    if (typeof value === "number") {
      return Number.isFinite(value) ? value : null;
    }
    if (typeof value === "string") {
      const trimmed = value.trim().replace(",", ".");
      if (!trimmed.length) {
        return null;
      }
      const parsed = Number(trimmed);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  };
  const normalizeSort = (value: unknown): number | null => {
    if (value === null || value === undefined || value === "") {
      return null;
    }
    if (typeof value === "number") {
      return Number.isFinite(value) ? Math.trunc(value) : null;
    }
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed.length) {
        return null;
      }
      const parsed = Number.parseInt(trimmed, 10);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  };
  if (payload.estimatedCostMinCad !== undefined) {
    data.estimatedCostMinCad = normalizeNullableNumber(payload.estimatedCostMinCad);
  }
  if (payload.estimatedCostMaxCad !== undefined) {
    data.estimatedCostMaxCad = normalizeNullableNumber(payload.estimatedCostMaxCad);
  }
  if (payload.notes !== undefined) {
    data.notes = payload.notes?.trim() || null;
  }
  if (payload.sortOrder !== undefined) {
    const normalized = normalizeSort(payload.sortOrder);
    if (normalized !== null) {
      data.sortOrder = normalized;
    }
  }
  if (payload.note !== undefined) {
    const trimmed = payload.note?.trim() ?? "";
    const normalizedNote = trimmed.length ? trimmed : null;
    data.note = normalizedNote;
    if (payload.notes === undefined) {
      data.notes = normalizedNote;
    }
  }
  const normalizePositionValue = (value: unknown): number | null => {
    if (value === null || value === undefined || value === "") {
      return null;
    }
    if (typeof value === "number") {
      return Number.isFinite(value) ? Math.trunc(value) : null;
    }
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed.length) {
        return null;
      }
      const parsed = Number.parseInt(trimmed, 10);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  };
  if (payload.position !== undefined) {
    const normalizedPosition = normalizePositionValue(payload.position);
    if (normalizedPosition !== null) {
      data.position = normalizedPosition;
      if (payload.sortOrder === undefined) {
        data.sortOrder = normalizedPosition;
      }
    }
  }
  const normalizeCost = (value: unknown): Prisma.Decimal | null => {
    if (value === null || value === undefined || value === "") {
      return null;
    }
    if (value instanceof Prisma.Decimal) {
      return value;
    }
    if (typeof value === "number") {
      return Number.isFinite(value) ? new Prisma.Decimal(value) : null;
    }
    if (typeof value === "string") {
      const trimmed = value.trim().replace(",", ".");
      if (!trimmed.length) {
        return null;
      }
      const parsed = Number(trimmed);
      if (!Number.isFinite(parsed)) {
        return null;
      }
      return new Prisma.Decimal(parsed);
    }
    return null;
  };
  if (payload.cost !== undefined) {
    data.cost = normalizeCost(payload.cost);
  }

  if (payload.slug !== undefined || payload.title !== undefined) {
    const nextSlug = await ensureUniqueSlug(payload.title ?? existing.title, payload.slug ?? existing.slug, existing.id);
    data.slug = nextSlug;
  }

  const updated = await prisma.service.update({
    where: { id: serviceId },
    data,
    select: serviceSelect,
  });

  res.json({ service: updated });
}

export async function deleteService(req: Request, res: Response) {
  const serviceId = req.params.id;
  await prisma.service.delete({ where: { id: serviceId } });
  res.status(204).send();
}

export async function toggleServiceStatus(req: Request, res: Response) {
  const serviceId = req.params.id;
  const existing = await prisma.service.findUnique({
    where: { id: serviceId },
    select: { id: true, isActive: true },
  });

  if (!existing) {
    return res.status(404).json({ message: "Service not found" });
  }

  const updated = await prisma.service.update({
    where: { id: serviceId },
    data: { isActive: !existing.isActive },
    select: serviceSelect,
  });

  res.json({ service: updated });
}


