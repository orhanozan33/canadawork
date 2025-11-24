import { Router } from "express";
import { JobServiceController } from "./jobService.controller";
import { authGuard } from "../../middleware/authGuard";

export const jobServiceRouter = Router();
export const jobServiceAdminRouter = Router();

jobServiceRouter.get("/", JobServiceController.publicList);
jobServiceRouter.get("/popular", JobServiceController.popular);
jobServiceRouter.get("/members", JobServiceController.getMembers);

jobServiceAdminRouter.use(authGuard(["ADMIN", "SUPER_ADMIN"]));
jobServiceAdminRouter.get("/", JobServiceController.adminList);
jobServiceAdminRouter.post("/", JobServiceController.create);
jobServiceAdminRouter.put("/:id", JobServiceController.update);
jobServiceAdminRouter.post("/:id/toggle", JobServiceController.toggle);
jobServiceAdminRouter.delete("/:id", JobServiceController.delete);
