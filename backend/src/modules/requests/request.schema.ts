import { z } from "zod";

export const createRequestSchema = z.object({
  serviceId: z.string().cuid(),
  title: z.string().min(5),
  details: z.string().min(10),
  city: z.string().optional(),
  district: z.string().optional(),
  budgetMin: z.coerce.number().nonnegative().optional(),
  budgetMax: z.coerce.number().nonnegative().optional(),
  preferredDate: z.coerce.date().optional(),
});

export const reviewRequestSchema = z.object({
  status: z.enum(["PUBLISHED", "DECLINED", "CANCELLED"]),
  adminNote: z.string().optional(),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;

