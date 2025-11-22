import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { LayoutController } from "./layout.controller";

export const layoutRouter = Router();

layoutRouter.use(authGuard(["SUPER_ADMIN"]));
layoutRouter.get("/:key", LayoutController.get);
layoutRouter.put("/:key", LayoutController.update);





