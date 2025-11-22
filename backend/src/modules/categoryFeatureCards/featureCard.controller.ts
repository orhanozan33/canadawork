import type { Request, Response } from "express";
import {
  createFeatureCard,
  deleteFeatureCard,
  listAdminFeatureCards,
  listPublicFeatureCards,
  updateFeatureCard,
  updateFeatureCardOrders,
} from "./featureCard.service";
import {
  createFeatureCardSchema,
  featureCardAdminQuerySchema,
  featureCardPublicQuerySchema,
  updateFeatureCardSchema,
  updateFeatureCardOrdersSchema,
} from "./featureCard.schema";
import { createFullBackup } from "../../utils/backup";

export const CategoryFeatureCardController = {
  publicList: async (req: Request, res: Response) => {
    const { group } = featureCardPublicQuerySchema.parse(req.query);
    const cards = await listPublicFeatureCards(group);
    res.json(cards);
  },

  adminList: async (req: Request, res: Response) => {
    const { group, cardType } = featureCardAdminQuerySchema.parse(req.query);
    const cards = await listAdminFeatureCards({ categoryGroup: group, cardType });
    res.json({ cards });
  },

  create: async (req: Request, res: Response) => {
    try {
    const payload = createFeatureCardSchema.parse(req.body);
    const card = await createFeatureCard(payload);
    // Kayıt sonrası otomatik yedekleme (arka planda)
    void createFullBackup().catch((error) => {
      console.error("Backup failed after create:", error);
    });
    res.status(201).json({ card });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
        return;
      }
      throw error;
    }
  },

  update: async (req: Request, res: Response) => {
    const payload = updateFeatureCardSchema.parse(req.body);
    const card = await updateFeatureCard(req.params.id, payload);
    // Kayıt sonrası otomatik yedekleme (arka planda)
    void createFullBackup().catch((error) => {
      console.error("Backup failed after update:", error);
    });
    res.json({ card });
  },

  delete: async (req: Request, res: Response) => {
    await deleteFeatureCard(req.params.id);
    res.status(204).send();
  },

  updateOrders: async (req: Request, res: Response) => {
    const payload = updateFeatureCardOrdersSchema.parse(req.body);
    await updateFeatureCardOrders(payload.updates);
    res.json({ success: true });
  },
};

