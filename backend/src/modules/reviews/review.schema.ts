import { z } from "zod";

export const createReviewSchema = z.object({
  revieweeId: z.string().min(1, "Reviewee ID is required"),
  rating: z.number().int().min(1).max(10, "Rating must be between 1 and 10"),
  comment: z.string().optional().nullable(),
  offerId: z.string().optional().nullable(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;

