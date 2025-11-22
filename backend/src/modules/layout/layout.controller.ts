import type { Request, Response } from "express";
import { getPageLayout, updatePageLayout } from "./layout.service";
import { layoutUpdateSchema } from "./layout.schema";

export const LayoutController = {
  async get(req: Request, res: Response) {
    const layout = await getPageLayout(req.params.key);
    res.json({ layout });
  },

  async update(req: Request, res: Response) {
    const payload = layoutUpdateSchema.parse(req.body);
    const layout = await updatePageLayout(req.params.key, payload);
    res.json({ layout });
  },
};





