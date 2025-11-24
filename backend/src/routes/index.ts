import { type Express, Router } from "express";
import { authRouter } from "../modules/auth/auth.routes";
import { adminRouter } from "../modules/admin/admin.routes";
import { categoryRouter } from "../modules/services/category.routes";
import { featureCardRouter } from "../modules/categoryFeatureCards/featureCard.routes";
import { requestRouter } from "../modules/requests/request.routes";
import { offerRouter } from "../modules/offers/offer.routes";
import { notificationRouter } from "../modules/notifications/notification.routes";
import { serviceOfferingRouter } from "../modules/serviceOfferings/serviceOffering.routes";
import { geocoderRouter } from "../modules/geocoder/geocoder.routes";
import { healthRouter } from "./system/health";
import { pageContentRouter } from "../modules/pageContent/pageContent.routes";
import { quotePublicRouter, quoteRequestRouter } from "../modules/quoteRequests/quoteRequest.routes";
import { serviceSchemaRouter } from "../modules/services/serviceSchema.routes";
import { jobGroupRouter } from "../modules/jobGroups/jobGroup.routes";
import { jobServiceRouter } from "../modules/jobServices/jobService.routes";
import { supportMessageRouter } from "../modules/supportMessages/supportMessage.routes";
import { servicePriceRouter } from "../modules/servicePrices/servicePrice.routes";
import { statsRouter } from "../modules/stats/stats.routes";
import translationsRouter from "../modules/translations/translations.routes";
import { reviewRouter } from "../modules/reviews/review.routes";
import { userRouter } from "../modules/users/user.routes";

export function registerRoutes(app: Express) {
  const apiRouter = Router();

  apiRouter.use("/health", healthRouter);
  apiRouter.use("/auth", authRouter);
  apiRouter.use("/admin", adminRouter);
  apiRouter.use("/categories", categoryRouter);
  apiRouter.use("/job-groups", jobGroupRouter);
  apiRouter.use("/job-services", jobServiceRouter);
  apiRouter.use("/category-feature-cards", featureCardRouter);
  apiRouter.use("/service-offerings", serviceOfferingRouter);
  apiRouter.use("/service-prices", servicePriceRouter);
  apiRouter.use("/services/schema", serviceSchemaRouter);
  apiRouter.use("/geocode", geocoderRouter);
  apiRouter.use("/requests", requestRouter);
  apiRouter.use("/offers", offerRouter);
  apiRouter.use("/notifications", notificationRouter);
  apiRouter.use("/support-messages", supportMessageRouter);
  apiRouter.use("/quote-requests", quoteRequestRouter);
  apiRouter.use("/quote", quotePublicRouter);
  apiRouter.use("/content", pageContentRouter);
  apiRouter.use("/stats", statsRouter);
  apiRouter.use("/translations", translationsRouter);
  apiRouter.use("/reviews", reviewRouter);
  apiRouter.use("/users", userRouter);

  app.use("/api/v1", apiRouter);
}

