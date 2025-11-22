import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { CategoryController } from "./category.controller";

export const categoryRouter = Router();

categoryRouter.get("/public", CategoryController.publicList);

categoryRouter.get("/", authGuard(["ADMIN", "SUPER_ADMIN"]), CategoryController.adminList);
categoryRouter.post("/", authGuard(["ADMIN", "SUPER_ADMIN"]), CategoryController.create);
categoryRouter.put("/:id", authGuard(["ADMIN", "SUPER_ADMIN"]), CategoryController.update);
categoryRouter.post("/:id/toggle", authGuard(["ADMIN", "SUPER_ADMIN"]), CategoryController.toggle);
categoryRouter.delete("/:id", authGuard(["ADMIN", "SUPER_ADMIN"]), CategoryController.delete);

