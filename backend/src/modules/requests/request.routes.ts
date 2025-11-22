import { Router } from "express";
import { RequestController, adminGuard, customerGuard, providerGuard } from "./request.controller";

export const requestRouter = Router();

requestRouter.post("/", customerGuard, RequestController.create);
requestRouter.get("/mine", customerGuard, RequestController.customerList);
requestRouter.get("/queue", adminGuard, RequestController.adminReviewList);
requestRouter.patch("/:id/review", adminGuard, RequestController.adminReview);
requestRouter.get("/published", providerGuard, RequestController.publishedList);

