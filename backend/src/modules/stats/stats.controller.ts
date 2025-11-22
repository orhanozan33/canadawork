import type { Request, Response } from "express";
import { getStats } from "./stats.service";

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
}

