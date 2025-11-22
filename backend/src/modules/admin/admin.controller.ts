import type { Request, Response } from "express";
import { getProviderDetail, listProviders } from "./admin.service";

export const AdminController = {
  async listProviders(_req: Request, res: Response) {
    const providers = await listProviders();
    res.json({ providers });
  },

  async getProvider(req: Request, res: Response) {
    const provider = await getProviderDetail(req.params.id);

    if (!provider) {
      return res.status(404).json({ message: "Provider not found" });
    }

    return res.json({ provider });
  },
};

