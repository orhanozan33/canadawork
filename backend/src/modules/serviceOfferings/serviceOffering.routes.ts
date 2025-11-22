import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { ServiceOfferingController } from "./serviceOffering.controller";

export const serviceOfferingRouter = Router();

serviceOfferingRouter.get("/public", ServiceOfferingController.publicList);

serviceOfferingRouter.get(
  "/",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  ServiceOfferingController.adminList,
);

serviceOfferingRouter.post(
  "/",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  ServiceOfferingController.create,
);

serviceOfferingRouter.put(
  "/:id",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  ServiceOfferingController.update,
);

serviceOfferingRouter.delete(
  "/:id",
  authGuard(["ADMIN", "SUPER_ADMIN"]),
  ServiceOfferingController.delete,
);





