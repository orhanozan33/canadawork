import { z } from "zod";

const stringOrNumber = z.union([z.string(), z.number()]);

const baseServiceFields = {
  title: z.string().trim().min(1, "Başlık gerekli"),
  slug: z.string().trim().min(1).optional(),
  categoryId: z.string().trim().min(1, "Kategori gerekli"),
  description: z.string().trim().optional(),
  detailUrl: z.string().trim().url().or(z.literal("")).optional(),
  link: z.string().trim().url().or(z.literal("")).optional(),
  isActive: z.boolean().optional(),
  estimatedCostMinCad: stringOrNumber.optional(),
  estimatedCostMaxCad: stringOrNumber.optional(),
  notes: z.string().trim().optional(),
  note: z.string().trim().optional(),
  sortOrder: stringOrNumber.optional(),
  position: stringOrNumber.optional(),
  cost: stringOrNumber.optional(),
};

export const createServiceSchema = z.object(baseServiceFields);

export const updateServiceSchema = z.object(
  Object.fromEntries(
    Object.entries(baseServiceFields).map(([key, schema]) => [key, (schema as z.ZodTypeAny).optional()]),
  ),
);

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;



