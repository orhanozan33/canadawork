import { Router } from "express";
import { getServiceSchemaAdmin, listServiceSchemas, updateServiceSchema } from "./serviceSchema.controller";

export const serviceSchemaAdminRouter = Router();

serviceSchemaAdminRouter.get("/", getServiceSchemaAdmin);
serviceSchemaAdminRouter.get("/list", listServiceSchemas);
serviceSchemaAdminRouter.post("/", updateServiceSchema);


