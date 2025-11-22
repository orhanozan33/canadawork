import type { Request, Response } from "express";
import { getEstimatedPrice } from "./servicePrice.service";

export class ServicePriceController {
  static async estimate(req: Request, res: Response) {
    try {
      const serviceSlug = typeof req.query.serviceSlug === "string" ? req.query.serviceSlug.trim() : null;
      const province = typeof req.query.province === "string" ? req.query.province.trim() : null;
      const fieldsParam = typeof req.query.fields === "string" ? req.query.fields.trim() : null;

      if (!serviceSlug) {
        res.status(400).json({ error: "serviceSlug is required" });
        return;
      }

      if (!province) {
        res.status(400).json({ error: "province is required" });
        return;
      }

      let fields: Record<string, unknown> | undefined;
      if (fieldsParam) {
        try {
          fields = JSON.parse(fieldsParam) as Record<string, unknown>;
        } catch {
          // Invalid JSON, ignore
          fields = undefined;
        }
      }

      // Debug: Log request parameters
      console.log("[Price Estimate] Request:", { serviceSlug, province, fieldsCount: fields ? Object.keys(fields).length : 0 });
      
      const price = await getEstimatedPrice({
        serviceSlug,
        province,
        fields,
      });

      // Debug: Log response
      console.log("[Price Estimate] Response:", { serviceSlug, province, price });

      if (!price) {
        console.log("[Price Estimate] No price found for:", { serviceSlug, province });
        res.json({});
        return;
      }

      res.json({
        base: price.base,
        min: price.min,
        max: price.max,
      });
    } catch (error) {
      console.error("Error estimating service price:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      const errorStack = error instanceof Error ? error.stack : undefined;
      console.error("Error details:", { errorMessage, errorStack });
      res.status(500).json({ 
        error: "Internal server error",
        message: errorMessage,
        ...(process.env.NODE_ENV === "development" && { stack: errorStack })
      });
    }
  }
}

