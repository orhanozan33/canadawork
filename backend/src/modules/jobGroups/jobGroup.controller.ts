import type { Request, Response } from "express";
import {
  createJobGroup,
  deleteJobGroup,
  listAdminJobGroups,
  listPublicJobGroups,
  toggleJobGroup,
  updateJobGroup,
} from "./jobGroup.service";
import { createFullBackup } from "../../utils/backup";
import { translate } from "../../utils/translations";

export const JobGroupController = {
  publicList: async (req: Request, res: Response) => {
    const lang = typeof req.query.lang === "string" ? req.query.lang : undefined;
    const groups = await listPublicJobGroups();
    // Translate group names and descriptions
    const translatedGroups = groups.map((group) => ({
      ...group,
      name: translate(group.name, lang),
      description: group.description ? translate(group.description, lang) : null,
    }));
    res.json({ groups: translatedGroups });
  },

  adminList: async (req: Request, res: Response) => {
    const { search, status, page, pageSize } = req.query;
    const isActive = status === "active" ? true : status === "inactive" ? false : undefined;
    const result = await listAdminJobGroups({
      search: typeof search === "string" ? search : undefined,
      isActive,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
    res.json(result);
  },

  create: async (req: Request, res: Response) => {
    const group = await createJobGroup(req.body ?? {});
    // Kayıt sonrası otomatik yedekleme (arka planda)
    void createFullBackup().catch((error) => {
      console.error("Backup failed after create:", error);
    });
    res.status(201).json({ group });
  },

  update: async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "Geçersiz id" });
    }
    const group = await updateJobGroup(id, req.body ?? {});
    // Kayıt sonrası otomatik yedekleme (arka planda)
    void createFullBackup().catch((error) => {
      console.error("Backup failed after update:", error);
    });
    res.json({ group });
  },

  toggle: async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "Geçersiz id" });
    }
    const group = await toggleJobGroup(id);
    res.json({ group });
  },

  delete: async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ message: "Geçersiz id" });
    }
    await deleteJobGroup(id);
    res.status(204).send();
  },
};
