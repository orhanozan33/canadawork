import { z } from "zod";

export const layoutSectionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["hero", "categories", "howItWorks", "featured", "testimonials", "faq", "app", "custom"]),
  title: z.string().min(1),
  enabled: z.boolean().default(true),
  settings: z.record(z.string(), z.unknown()).optional(),
});

export const layoutUpdateSchema = z.object({
  title: z.string().min(1),
  layout: z.array(layoutSectionSchema),
});

export type LayoutUpdateInput = z.infer<typeof layoutUpdateSchema>;





