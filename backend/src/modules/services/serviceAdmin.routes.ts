import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { createService, deleteService, listServices, toggleServiceStatus, updateService } from "./serviceAdmin.controller";

export const serviceAdminRouter = Router();

serviceAdminRouter.use(authGuard(["ADMIN", "SUPER_ADMIN"]));

serviceAdminRouter.get("/", listServices);
serviceAdminRouter.post("/", createService);
serviceAdminRouter.put("/:id", updateService);
serviceAdminRouter.post("/:id/toggle", toggleServiceStatus);
serviceAdminRouter.delete("/:id", deleteService);



