import type { Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { type CreateCategoryInput, type UpdateCategoryInput } from "./category.schema";

const categorySelect = {
  id: true,
  title: true,
  slug: true,
  description: true,
  imageUrl: true,
  categoryGroup: true,
  professionalsCount: true,
  averageRating: true,
  reviewCount: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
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
  const baseSlug = providedSlug?.trim() || slugify(baseTitle);
  let candidate = baseSlug || `category-${Date.now()}`;
  let counter = 1;

  while (true) {
    const existing = await prisma.serviceCategory.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === currentId) {
      return candidate;
    }
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
}

const normalizeInt = (value: unknown, fallback = 0) => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : fallback;
  }
  if (typeof value === "string") {
    const parsed = Number.parseInt(value.trim(), 10);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : fallback;
  }
  return fallback;
};

const normalizeFloat = (value: unknown, fallback = 0) => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : fallback;
  }
  if (typeof value === "string") {
    const trimmed = value.trim().replace(",", ".");
    if (!trimmed.length) {
      return fallback;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
};

export function listCategories() {
  return prisma.serviceCategory.findMany({
    where: { isActive: true },
    orderBy: { title: "asc" },
    select: categorySelect,
  });
}

export type CategoryListParams = {
  search?: string;
  isActive?: boolean;
  orderBy?: "title" | "createdAt" | "updatedAt" | "professionalsCount" | "averageRating";
  order?: "asc" | "desc";
  page: number;
  pageSize: number;
};

export async function listAdminCategories(params: CategoryListParams) {
  const { search, isActive, orderBy = "updatedAt", order = "desc", page, pageSize } = params;

  const where: Prisma.ServiceCategoryWhereInput = {};

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { slug: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  if (typeof isActive === "boolean") {
    where.isActive = isActive;
  }

  const total = await prisma.serviceCategory.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, pageCount);

  const categories = await prisma.serviceCategory.findMany({
    where,
    orderBy: { [orderBy]: order },
    skip: (safePage - 1) * pageSize,
    take: pageSize,
    select: categorySelect,
  });

  return {
    categories,
    total,
    page: safePage,
    pageCount,
    pageSize,
  };
}

export async function createCategory(data: CreateCategoryInput) {
  const title = data.title?.trim() ?? "";
  if (!title.length) {
    throw new Error("Kategori başlığı gerekli");
  }

  const slug = await ensureUniqueSlug(title, data.slug ?? null);
  const category = await prisma.serviceCategory.create({
    data: {
      slug,
      title,
      description: data.description?.trim() || null,
      imageUrl: data.imageUrl?.trim() || null,
      categoryGroup: data.categoryGroup ?? "DIGER",
      professionalsCount: normalizeInt(data.professionalsCount, 0),
      averageRating: Math.min(5, Math.max(0, normalizeFloat(data.averageRating, 0))),
      reviewCount: normalizeInt(data.reviewCount, 0),
      isActive: data.isActive ?? true,
    },
    select: categorySelect,
  });

  return category;
}

export async function updateCategory(id: string, data: UpdateCategoryInput) {
  const existing = await prisma.serviceCategory.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Category not found");
  }

  const updateData: Prisma.ServiceCategoryUpdateInput = {};

  if (data.title !== undefined) {
    const trimmed = data.title?.trim() ?? "";
    if (trimmed.length) {
      updateData.title = trimmed;
    }
  }

  if (data.description !== undefined) {
    updateData.description = data.description?.trim() || null;
  }

  if (data.imageUrl !== undefined) {
    const trimmed = data.imageUrl?.trim() ?? "";
    updateData.imageUrl = trimmed.length ? trimmed : null;
  }

  if (data.categoryGroup !== undefined) {
    updateData.categoryGroup = data.categoryGroup;
  }

  if (data.professionalsCount !== undefined) {
    updateData.professionalsCount = normalizeInt(data.professionalsCount, existing.professionalsCount);
  }

  if (data.averageRating !== undefined) {
    updateData.averageRating = Math.min(5, Math.max(0, normalizeFloat(data.averageRating, existing.averageRating)));
  }

  if (data.reviewCount !== undefined) {
    updateData.reviewCount = normalizeInt(data.reviewCount, existing.reviewCount);
  }

  if (data.isActive !== undefined) {
    updateData.isActive = data.isActive;
  }

  if (data.slug !== undefined || data.title !== undefined) {
    const nextTitle = data.title?.trim() && data.title.trim().length ? data.title.trim() : existing.title;
    const nextSlug = await ensureUniqueSlug(nextTitle, data.slug ?? existing.slug, existing.id);
    updateData.slug = nextSlug;
  }

  const updated = await prisma.serviceCategory.update({
    where: { id },
    data: updateData,
    select: categorySelect,
  });

  return updated;
}

export function deleteCategory(id: string) {
  return prisma.serviceCategory.delete({ where: { id } });
}

export async function toggleCategory(id: string) {
  const existing = await prisma.serviceCategory.findUnique({
    where: { id },
    select: categorySelect,
  });

  if (!existing) {
    throw new Error("Category not found");
  }

  return prisma.serviceCategory.update({
    where: { id },
    data: { isActive: !existing.isActive },
    select: categorySelect,
  });
}

