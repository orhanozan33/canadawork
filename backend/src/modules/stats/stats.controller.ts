import type { Request, Response } from "express";
import { getStats, getDashboardStats } from "./stats.service";

export class StatsController {
  static async getStats(req: Request, res: Response) {
    try {
      const stats = await getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }

  static async getDashboardStats(req: Request, res: Response) {
    try {
      console.log("📊 Dashboard stats requested");
      const stats = await getDashboardStats();
      console.log("📊 Dashboard stats retrieved:", stats);
      res.json(stats);
    } catch (error) {
      console.error("❌ Error fetching dashboard stats:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
}

