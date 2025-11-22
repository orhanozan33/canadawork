import { Router } from "express";
import { StatsController } from "./stats.controller";

export const statsRouter = Router();

statsRouter.get("/", StatsController.getStats);

