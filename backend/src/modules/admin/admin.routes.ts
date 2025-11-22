import { Router } from "express";
import { authGuard } from "../../middleware/authGuard";
import { AdminController } from "./admin.controller";
import { UserController } from "../users/user.controller";
import { layoutRouter } from "../layout/layout.routes";
import { kanbanRouter } from "../kanban/kanban.routes";
import { serviceSchemaAdminRouter } from "../services/serviceSchemaAdmin.routes";
import { serviceAdminRouter } from "../services/serviceAdmin.routes";
import { CategoryController } from "../services/category.controller";
import { generateServiceFormFromAi } from "../services/serviceAi.controller";
import { jobGroupAdminRouter } from "../jobGroups/jobGroup.routes";
import { jobServiceAdminRouter } from "../jobServices/jobService.routes";

export const adminRouter = Router();

adminRouter.use(authGuard(["ADMIN", "SUPER_ADMIN"]));
adminRouter.get("/providers", AdminController.listProviders);
adminRouter.get("/providers/:id", AdminController.getProvider);
adminRouter.get("/users", UserController.list);
adminRouter.get("/users/:id", UserController.getOne);
adminRouter.patch("/users/:id", UserController.update);
adminRouter.get("/users/:id/quote-requests", UserController.getUserQuoteRequests);
adminRouter.use("/layouts", layoutRouter);
adminRouter.use("/kanban", kanbanRouter);
adminRouter.use("/service-schema", serviceSchemaAdminRouter);
adminRouter.use("/services", serviceAdminRouter);
adminRouter.use("/job-groups", jobGroupAdminRouter);
adminRouter.use("/job-services", jobServiceAdminRouter);
adminRouter.post("/ai-form", generateServiceFormFromAi);

const categoryAdminRouter = Router();
categoryAdminRouter.get("/", CategoryController.adminList);
categoryAdminRouter.post("/", CategoryController.create);
categoryAdminRouter.post("/:id/toggle", CategoryController.toggle);
categoryAdminRouter.delete("/:id", CategoryController.delete);

adminRouter.use("/categories", categoryAdminRouter);

