import { CategoryFeatureCardType, CategoryGroup } from "@prisma/client";
import { z } from "zod";

export const featureCardPublicQuerySchema = z.object({
  group: z.nativeEnum(CategoryGroup),
});

export const featureCardAdminQuerySchema = z.object({
  group: z.nativeEnum(CategoryGroup).optional(),
  cardType: z.nativeEnum(CategoryFeatureCardType).optional(),
});

const imageSchema = z
  .union([
    z.string().trim().refine(
    (value) => {
      if (!value) {
        return true;
      }

      if (value.startsWith("data:image/")) {
        return true;
      }

      try {
        // eslint-disable-next-line no-new
        new URL(value);
        return true;
      } catch (error) {
        return false;
      }
    },
    { message: "Geçersiz görsel adresi" },
    ),
    z.null(),
  ])
  .optional();

export const createFeatureCardSchema = z.object({
  categoryGroup: z.nativeEnum(CategoryGroup),
  title: z.string().min(1, "Başlık gerekli"),
  description: z
    .union([
      z.string().trim().max(250, "Açıklama en fazla 250 karakter olabilir"),
      z.null(),
    ])
    .optional(),
  imageUrl: imageSchema,
  order: z.number().int().min(0).optional(),
  cardType: z.nativeEnum(CategoryFeatureCardType).default("POPULAR"),
});

export const updateFeatureCardSchema = createFeatureCardSchema.partial();

export const updateFeatureCardOrdersSchema = z.object({
  updates: z.array(
    z.object({
      id: z.string(),
      order: z.number().int().min(0),
    }),
  ),
});

export type CreateFeatureCardInput = z.infer<typeof createFeatureCardSchema>;
export type UpdateFeatureCardInput = z.infer<typeof updateFeatureCardSchema>;
export type UpdateFeatureCardOrdersInput = z.infer<typeof updateFeatureCardOrdersSchema>;

