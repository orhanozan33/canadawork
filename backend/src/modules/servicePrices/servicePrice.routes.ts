import { Router } from "express";
import { ServicePriceController } from "./servicePrice.controller";

export const servicePriceRouter = Router();

servicePriceRouter.get("/estimate", ServicePriceController.estimate);

