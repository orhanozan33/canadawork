import { CategoryGroup } from "@prisma/client";
import { z } from "zod";

const urlSchema = z
  .string()
  .trim()
  .url({ message: "Geçerli bir bağlantı girin" });

export const serviceOfferingPublicQuerySchema = z.object({
  group: z.nativeEnum(CategoryGroup).optional(),
  limit: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .optional(),
  includeCounts: z
    .string()
    .optional()
    .transform((value) => (value ? value === "1" || value.toLowerCase() === "true" : false)),
});

export const serviceOfferingAdminQuerySchema = z.object({
  group: z.nativeEnum(CategoryGroup).optional(),
  search: z.string().optional(),
  limit: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .optional(),
});

export const createServiceOfferingSchema = z.object({
  title: z.string().min(1, "Başlık gerekli"),
  slug: z
    .string()
    .min(1, "Slug gerekli")
    .regex(/^[a-z0-9\-._]+$/, "Slug yalnızca küçük harf, sayı ve -._ karakterlerini içerebilir")
    .optional(),
  categoryGroup: z.nativeEnum(CategoryGroup).optional(),
  detailUrl: urlSchema.optional(),
  estimatedCostMinCad: z.number().min(0, "Minimum maliyet sıfırdan küçük olamaz").optional(),
  estimatedCostMaxCad: z.number().min(0, "Maksimum maliyet sıfırdan küçük olamaz").optional(),
  notes: z.string().max(1000).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export const updateServiceOfferingSchema = createServiceOfferingSchema.partial();

export type CreateServiceOfferingInput = z.infer<typeof createServiceOfferingSchema>;
export type UpdateServiceOfferingInput = z.infer<typeof updateServiceOfferingSchema>;





