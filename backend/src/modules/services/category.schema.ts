import { z } from "zod";

const CATEGORY_GROUP_VALUES = ["TEMIZLIK", "TADILAT", "NAKLIYAT", "TRANSFER", "TAMIR", "OZEL_DERS", "ORGANIZASYON", "DIGER"] as const;

const baseCategorySchema = {
  title: z.string().trim().min(2, "Başlık gerekli"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug gerekli")
    .regex(/^[a-z0-9\-]+$/, "Slug yalnızca küçük harf, sayı ve tire içerebilir")
    .optional(),
  description: z.string().trim().optional(),
  imageUrl: z.string().trim().min(1).optional(),
  categoryGroup: z.enum(CATEGORY_GROUP_VALUES).optional(),
  professionalsCount: z.union([z.string(), z.number()]).optional(),
  averageRating: z.union([z.string(), z.number()]).optional(),
  reviewCount: z.union([z.string(), z.number()]).optional(),
  isActive: z.boolean().optional(),
};

export const createCategorySchema = z.object(baseCategorySchema);
export const updateCategorySchema = z
  .object(Object.fromEntries(Object.entries(baseCategorySchema).map(([key, schema]) => [key, (schema as z.ZodTypeAny).optional()])))
  .partial();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

