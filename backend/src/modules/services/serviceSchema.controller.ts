import type { Request, Response } from "express";
import { prisma } from "../../core/prisma";
import { SERVICE_SCHEMA_BY_SLUG } from "./serviceSchema.data";
import type { ServiceSchemaField } from "./serviceSchema.types";
import { translate } from "../../utils/translations";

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

function normalizeFieldsSchema(fields: unknown): ServiceSchemaField[] {
  if (!Array.isArray(fields)) {
    return [];
  }
  return fields.filter((item): item is ServiceSchemaField => typeof item?.key === "string" && typeof item?.label === "string" && typeof item?.type === "string");
}

function mergeSchema(slug: string, dbSchema: ServiceSchemaField[] | null | undefined) {
  const sanitizedDb = dbSchema ? normalizeFieldsSchema(dbSchema) : [];
  if (sanitizedDb.length) {
    return sanitizedDb;
  }
  return SERVICE_SCHEMA_BY_SLUG[slug] ?? [];
}

export async function getServiceSchema(req: Request, res: Response) {
  const nameParam = (req.query.name as string | undefined)?.trim();
  const slugParam = (req.query.slug as string | undefined)?.trim();

  const slug = slugParam?.length ? slugParam : nameParam ? slugify(nameParam) : null;
  if (!slug) {
    return res.status(400).json({ error: "missing service identifier" });
  }

  const serviceRecord = await prisma.service.findFirst({
    where: {
      OR: [{ slug }, { title: nameParam ?? "" }],
    },
    select: {
      fieldsSchema: true,
    },
  });

  const schema = mergeSchema(slug, serviceRecord?.fieldsSchema as ServiceSchemaField[] | undefined);

  return res.json(schema);
}

export async function getServiceSchemaAdmin(req: Request, res: Response) {
  const idParam = (req.query.id as string | undefined)?.trim();
  if (!idParam) {
    return res.status(400).json({ error: "missing id" });
  }

  const includeHistory = (req.query.history as string | undefined) === "true";

  const serviceRecord = await prisma.service.findUnique({
    where: { id: idParam },
    select: {
      slug: true,
      title: true,
      fieldsSchema: true,
    },
  });

  if (!serviceRecord) {
    return res.status(404).json({ error: "service not found" });
  }

  const slug = serviceRecord.slug ?? slugify(serviceRecord.title);
  const schema = mergeSchema(slug, serviceRecord.fieldsSchema as ServiceSchemaField[] | undefined);

  if (!includeHistory) {
    return res.json({ name: serviceRecord.title, slug, fields_schema: schema });
  }

  const history = await prisma.formSchemaHistory.findMany({
    where: { serviceId: idParam },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: {
      id: true,
      snapshot: true,
      createdAt: true,
    },
  });

  return res.json({
    name: serviceRecord.title,
    slug,
    fields_schema: schema,
    history,
  });
}

export async function updateServiceSchema(req: Request, res: Response) {
  try {
    const body = await req.json();
    const idParam = typeof body.id === "string" ? body.id.trim() : typeof body.id === "number" ? String(body.id) : "";
    if (!idParam) {
      return res.status(400).json({ error: "missing id" });
    }

    const fields = body.fields_schema ?? body.fieldsSchema;
    if (!Array.isArray(fields)) {
      return res.status(400).json({ error: "fields_schema must be an array" });
    }

    const normalized = normalizeFieldsSchema(fields);

    const existing = await prisma.service.findUnique({
      where: { id: idParam },
      select: {
        slug: true,
        title: true,
        fieldsSchema: true,
      },
    });

    if (!existing) {
      return res.status(404).json({ error: "service not found" });
    }

    await prisma.$transaction(async (tx) => {
      if (existing.fieldsSchema) {
        await tx.formSchemaHistory.create({
          data: {
            serviceId: idParam,
            snapshot: existing.fieldsSchema,
          },
        });
      }

      await tx.service.update({
        where: { id: idParam },
        data: {
          fieldsSchema: normalized,
        },
      });
    });

    const slug = existing.slug ?? slugify(existing.title);

    return res.json({
      ok: true,
      slug,
      fields_schema: normalized,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "update failed" });
  }
}

export async function listPublicServices(req: Request, res: Response) {
  const lang = typeof req.query.lang === "string" ? req.query.lang : undefined;
  const services = await prisma.service.findMany({
    where: { isActive: true },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      category: {
        select: {
          categoryGroup: true,
          title: true,
          slug: true,
        },
      },
    },
    orderBy: [{ title: "asc" }],
  });

  return res.json({
    services: services.map((service) => ({
      id: service.id,
      slug: service.slug,
      title: translate(service.title, lang),
      description: service.description ? translate(service.description, lang) : null,
      categoryGroup: service.category?.categoryGroup ?? null,
      categoryTitle: service.category?.title ? translate(service.category.title, lang) : null,
      categorySlug: service.category?.slug ?? null,
    })),
  });
}

export async function listServiceSchemas(req: Request, res: Response) {
  const query = (req.query.q as string | undefined)?.trim();
  const lang = typeof req.query.lang === "string" ? req.query.lang : undefined;
  const services = await prisma.service.findMany({
    where: {
      title: query
        ? {
            contains: query,
            mode: "insensitive",
          }
        : undefined,
    },
    select: {
      id: true,
      slug: true,
      title: true,
      fieldsSchema: true,
      category: {
        select: {
          title: true,
        },
      },
    },
    orderBy: [
      {
        title: "asc",
      },
    ],
    take: 250,
  });

  return res.json({
    services: services.map((service) => ({
      id: service.id,
      slug: service.slug,
      title: translate(service.title, lang),
      categoryTitle: service.category?.title ? translate(service.category.title, lang) : null,
      hasCustomSchema: Array.isArray(service.fieldsSchema) && service.fieldsSchema.length > 0,
    })),
  });
}

