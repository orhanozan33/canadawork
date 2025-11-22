import { Router } from "express";
import { JobGroupController } from "./jobGroup.controller";
import { authGuard } from "../../middleware/authGuard";

export const jobGroupRouter = Router();
export const jobGroupAdminRouter = Router();

jobGroupRouter.get("/", JobGroupController.publicList);

jobGroupAdminRouter.use(authGuard(["ADMIN", "SUPER_ADMIN"]));
jobGroupAdminRouter.get("/", JobGroupController.adminList);
jobGroupAdminRouter.post("/", JobGroupController.create);
jobGroupAdminRouter.put("/:id", JobGroupController.update);
jobGroupAdminRouter.post("/:id/toggle", JobGroupController.toggle);
jobGroupAdminRouter.delete("/:id", JobGroupController.delete);
