import { Router } from "express";
import { QuoteRequestController } from "./quoteRequest.controller";
import { authGuard } from "../../middleware/authGuard";

export const quoteRequestRouter = Router();
export const quotePublicRouter = Router();

quoteRequestRouter.post("/", authGuard(), QuoteRequestController.create);
quoteRequestRouter.get("/mine", authGuard(), QuoteRequestController.mine);
quoteRequestRouter.get("/feed", authGuard(), QuoteRequestController.feed);
quoteRequestRouter.get("/:id", authGuard(), QuoteRequestController.show);
quoteRequestRouter.patch("/:id/status", authGuard(), QuoteRequestController.updateStatus);
quoteRequestRouter.patch("/:id", authGuard(), QuoteRequestController.update);
quoteRequestRouter.delete("/:id", authGuard(), QuoteRequestController.remove);
quoteRequestRouter.post(
  "/:id/accept-fixed-price",
  authGuard(["PROVIDER", "ADMIN", "SUPER_ADMIN"]),
  QuoteRequestController.acceptFixedPrice,
);
quoteRequestRouter.get("/average/:slug", QuoteRequestController.average);
quoteRequestRouter.get("/examples/:slug", QuoteRequestController.examples);

quotePublicRouter.post("/", QuoteRequestController.createSimple);
quotePublicRouter.get("/examples", QuoteRequestController.examples);
quotePublicRouter.get("/show", QuoteRequestController.showPublic);


