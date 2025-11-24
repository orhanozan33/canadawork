import type { Request, Response } from "express";
import {
  createJobService,
  deleteJobService,
  getPopularServicesByGroup,
  getServiceMembers,
  listAdminJobServices,
  listPublicJobServices,
  toggleJobService,
  updateJobService,
} from "./jobService.service";
import { createFullBackup } from "../../utils/backup";
import { translate } from "../../utils/translations";

export const JobServiceController = {
  publicList: async (req: Request, res: Response) => {
    const groupSlug = typeof req.query.group === "string" ? req.query.group : undefined;
    const lang = typeof req.query.lang === "string" ? req.query.lang : undefined;
    const services = await listPublicJobServices(groupSlug);
    // Don't translate here - let frontend handle translations using SERVICE_TRANSLATIONS
    // Frontend will translate using translateServiceName function
    res.json({ services });
  },

  adminList: async (req: Request, res: Response) => {
    const { search, group, published } = req.query;
    const services = await listAdminJobServices({
      search: typeof search === "string" ? search : undefined,
      groupSlug: typeof group === "string" ? group : undefined,
      isPublished:
        published === "active" ? true : published === "inactive" ? false : undefined,
    });
    res.json({ services });
  },

  create: async (req: Request, res: Response) => {
    const service = await createJobService(req.body ?? {});
    // Kayıt sonrası otomatik yedekleme (arka planda)
    void createFullBackup().catch((error) => {
      console.error("Backup failed after create:", error);
    });
    res.status(201).json({ service });
  },

  update: async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "Geçersiz id" });
    }
    const service = await updateJobService(id, req.body ?? {});
    // Kayıt sonrası otomatik yedekleme (arka planda)
    void createFullBackup().catch((error) => {
      console.error("Backup failed after update:", error);
    });
    res.json({ service });
  },

  toggle: async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "Geçersiz id" });
    }
    const service = await toggleJobService(id);
    res.json({ service });
  },

  delete: async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "Geçersiz id" });
    }
    await deleteJobService(id);
    res.status(204).send();
  },

  popular: async (req: Request, res: Response) => {
    const groupSlug = typeof req.query.group === "string" ? req.query.group : undefined;
    const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : 4;
    
    if (!groupSlug) {
      return res.status(400).json({ message: "Group slug gerekli" });
    }
    
    const services = await getPopularServicesByGroup(groupSlug, limit);
    res.json({ services });
  },

  getMembers: async (req: Request, res: Response) => {
    try {
      const serviceName = typeof req.query.serviceName === "string" ? req.query.serviceName : undefined;
      const categoryGroup = typeof req.query.categoryGroup === "string" ? req.query.categoryGroup : undefined;

      if (!serviceName) {
        return res.status(400).json({ message: "Service name is required" });
      }

      const result = await getServiceMembers(serviceName, categoryGroup);
      res.json(result);
    } catch (error) {
      console.error("Error getting service members:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  },
};
