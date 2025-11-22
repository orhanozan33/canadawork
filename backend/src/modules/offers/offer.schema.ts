import { z } from "zod";

export const submitOfferSchema = z.object({
  requestId: z.string(), // serviceRequestId, quoteRequestId veya trackingCode olabilir
  amount: z.coerce.number().positive(),
  currency: z.string().length(3).default("CAD"),
  message: z.string().optional(),
  expiresAt: z.coerce.date().optional(),
});

export const reviewOfferSchema = z.object({
  status: z.enum(["UNDER_REVIEW", "APPROVED", "DECLINED"]),
  adminNote: z.string().optional(),
});

export const customerDecisionSchema = z.object({
  decision: z.enum(["APPROVED", "DECLINED"]),
});

export type SubmitOfferInput = z.infer<typeof submitOfferSchema>;

