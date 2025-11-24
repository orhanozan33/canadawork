import type { Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { slugify } from "../../utils/slug";

const jobGroupSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  orderNo: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.JobGroupSelect;

export function listPublicJobGroups() {
  return prisma.jobGroup.findMany({
    where: { isActive: true },
    orderBy: { orderNo: "asc" },
    select: jobGroupSelect,
  });
}

export type JobGroupListParams = {
  search?: string;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
};

export async function listAdminJobGroups(params: JobGroupListParams) {
  const { search, isActive } = params;
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(5, params.pageSize ?? 20));

  const where: Prisma.JobGroupWhereInput = {};
  if (typeof search === "string" && search.trim().length) {
    const term = search.trim();
    where.OR = [
      { name: { contains: term, mode: "insensitive" } },
      { slug: { contains: term, mode: "insensitive" } },
      { description: { contains: term, mode: "insensitive" } },
    ];
  }
  if (typeof isActive === "boolean") {
    where.isActive = isActive;
  }

  const total = await prisma.jobGroup.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  const data = await prisma.jobGroup.findMany({
    where,
    orderBy: { orderNo: "asc" },
    skip: (currentPage - 1) * pageSize,
    take: pageSize,
    select: jobGroupSelect,
  });

  return {
    groups: data,
    total,
    page: currentPage,
    pageSize,
    pageCount,
  };
}

export type CreateJobGroupInput = {
  name: string;
  slug?: string | null;
  description?: string | null;
  orderNo?: number | null;
  isActive?: boolean | null;
};

export type UpdateJobGroupInput = Partial<CreateJobGroupInput>;

async function ensureUniqueSlug(name: string, providedSlug?: string | null, currentId?: number) {
  const base = providedSlug?.trim() || slugify(name);
  let candidate = base || `group-${Date.now()}`;
  let counter = 1;

  while (true) {
    const existing = await prisma.jobGroup.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === currentId) {
      return candidate;
    }
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

export async function createJobGroup(data: CreateJobGroupInput) {
  const name = data.name.trim();
  if (!name.length) {
    throw new Error("İş grubu adı gerekli");
  }
  const slug = await ensureUniqueSlug(name, data.slug);

  return prisma.jobGroup.create({
    data: {
      slug,
      name,
      description: data.description?.trim() || null,
      orderNo: Number.isFinite(data.orderNo) ? Number(data.orderNo) : 100,
      isActive: data.isActive ?? true,
    },
    select: jobGroupSelect,
  });
}

export async function updateJobGroup(id: number, data: UpdateJobGroupInput) {
  const existing = await prisma.jobGroup.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("İş grubu bulunamadı");
  }

  const updateData: Prisma.JobGroupUpdateInput = {};

  if (data.name !== undefined) {
    const trimmed = data.name?.trim() ?? "";
    if (trimmed.length) {
      updateData.name = trimmed;
    }
  }

  if (data.description !== undefined) {
    updateData.description = data.description?.trim() || null;
  }

  if (data.orderNo !== undefined) {
    const numeric = Number(data.orderNo);
    if (Number.isFinite(numeric)) {
      updateData.orderNo = numeric;
    }
  }

  if (data.isActive !== undefined) {
    updateData.isActive = data.isActive ?? undefined;
  }

  if (data.slug !== undefined || data.name !== undefined) {
    const nextName = data.name?.trim()?.length ? data.name.trim() : existing.name;
    const nextSlug = await ensureUniqueSlug(nextName, data.slug ?? existing.slug, existing.id);
    updateData.slug = nextSlug;
  }

  return prisma.jobGroup.update({
    where: { id },
    data: updateData,
    select: jobGroupSelect,
  });
}

export async function toggleJobGroup(id: number) {
  const existing = await prisma.jobGroup.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("İş grubu bulunamadı");
  }

  return prisma.jobGroup.update({
    where: { id },
    data: { isActive: !existing.isActive },
    select: jobGroupSelect,
  });
}

export function deleteJobGroup(id: number) {
  return prisma.jobGroup.delete({ where: { id } });
}
