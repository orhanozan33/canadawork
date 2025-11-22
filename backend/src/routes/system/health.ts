import { Router } from "express";
import { prisma } from "../../core/prisma";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  const dbStatus = await prisma.$queryRawUnsafe("SELECT 1 AS ok");

  res.json({
    status: "ok",
    database: Array.isArray(dbStatus) ? "connected" : "unknown",
    timestamp: new Date().toISOString(),
    service: "servisbul-backend",
  });
});

