import type { Request, Response } from "express";
import { createReview, calculateAverageRating, getReviewsForUser } from "./review.service";
import { createReviewSchema } from "./review.schema";

export const ReviewController = {
  async create(req: Request, res: Response) {
    try {
      if (!req.user?.id) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const validated = createReviewSchema.parse(req.body);
      const review = await createReview(req.user.id, validated);
      res.status(201).json({ review });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes("already reviewed")) {
          return res.status(400).json({ message: error.message });
        }
        if (error.message.includes("cannot review yourself")) {
          return res.status(400).json({ message: error.message });
        }
        if (error.message.includes("not found")) {
          return res.status(404).json({ message: error.message });
        }
      }
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },

  async getUserReviews(req: Request, res: Response) {
    try {
      const userId = req.params.userId;
      const reviews = await getReviewsForUser(userId);
      const averageRating = await calculateAverageRating(userId);
      res.json({ reviews, averageRating });
    } catch (error) {
      console.error("Error getting user reviews:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
};

