import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { CategoryFeatureCardController } from "./featureCard.controller";

export const featureCardRouter = Router();

featureCardRouter.get("/public", CategoryFeatureCardController.publicList);

featureCardRouter.get(
  "/",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  CategoryFeatureCardController.adminList,
);

featureCardRouter.post(
  "/",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  CategoryFeatureCardController.create,
);

featureCardRouter.put(
  "/:id",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  CategoryFeatureCardController.update,
);

featureCardRouter.delete(
  "/:id",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  CategoryFeatureCardController.delete,
);

featureCardRouter.post(
  "/update-orders",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  CategoryFeatureCardController.updateOrders,
);

