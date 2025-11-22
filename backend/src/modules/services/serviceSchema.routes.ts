import { Router } from "express";
import { getServiceSchema, listPublicServices } from "./serviceSchema.controller";

export const serviceSchemaRouter = Router();

serviceSchemaRouter.get("/", getServiceSchema);
serviceSchemaRouter.get("/list", listPublicServices);



