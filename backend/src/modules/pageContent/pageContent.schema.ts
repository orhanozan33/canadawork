import { z } from "zod";

export const pageContentKeySchema = z
  .string()
  .min(1, "İçerik anahtarı gereklidir")
  .max(200, "İçerik anahtarı çok uzun");

export const pageContentUpdateSchema = z.object({
  data: z.unknown(),
});

export type PageContentUpdateInput = z.infer<typeof pageContentUpdateSchema>;


