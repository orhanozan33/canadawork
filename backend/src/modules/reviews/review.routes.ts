import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { ReviewController } from "./review.controller";

export const reviewRouter = Router();

// Yorum oluşturma (authenticated users için)
reviewRouter.post(
  "/",
  authGuard(["CUSTOMER", "PROVIDER", "ADMIN", "SUPER_ADMIN"]),
  ReviewController.create,
);

// Kullanıcının yorumlarını getir (public)
reviewRouter.get("/user/:userId", ReviewController.getUserReviews);

