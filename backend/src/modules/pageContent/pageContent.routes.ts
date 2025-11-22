import { Router } from "express";
import { PageContentController } from "./pageContent.controller";
import { authGuard } from "../../middleware/authGuard";

export const pageContentRouter = Router();

pageContentRouter.get("/", PageContentController.list);
pageContentRouter.get("/:key", PageContentController.get);
pageContentRouter.put("/:key", authGuard(["ADMIN", "SUPER_ADMIN"]), PageContentController.update);


