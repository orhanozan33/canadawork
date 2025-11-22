import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { OfferController } from "./offer.controller";

export const offerRouter = Router();

offerRouter.post("/", authGuard(["PROVIDER", "ADMIN", "SUPER_ADMIN"]), OfferController.submit);
offerRouter.get("/mine", authGuard(["PROVIDER", "ADMIN", "SUPER_ADMIN"]), OfferController.providerList);
offerRouter.get("/request/:requestId", authGuard(["CUSTOMER", "ADMIN", "SUPER_ADMIN"]), OfferController.requestOffers);
offerRouter.get("/queue", authGuard(["ADMIN", "SUPER_ADMIN"]), OfferController.adminQueue);
offerRouter.get("/", authGuard(["ADMIN", "SUPER_ADMIN"]), OfferController.adminList);
offerRouter.patch("/:id/review", authGuard(["ADMIN", "SUPER_ADMIN"]), OfferController.adminReview);
offerRouter.patch(
  "/:id/decision",
  authGuard(["CUSTOMER", "PROVIDER", "ADMIN", "SUPER_ADMIN"]),
  OfferController.customerDecision,
);
offerRouter.delete("/:id", authGuard(), OfferController.delete);

