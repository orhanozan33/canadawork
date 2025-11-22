import type { Request, Response } from "express";
import { z } from "zod";
import {
  createCard,
  createColumn,
  deleteCard,
  deleteColumn,
  getKanbanBoard,
  moveCard,
  moveColumn,
  updateCard,
  updateColumn,
} from "./kanban.service";

const createColumnSchema = z.object({
  title: z.string().min(1),
});

const updateColumnSchema = z.object({
  title: z.string().min(1),
});

const moveColumnSchema = z.object({
  targetIndex: z.number().int().nonnegative(),
});

const createCardSchema = z.object({
  columnId: z.string().cuid(),
  title: z.string().min(1),
  description: z.string().optional(),
});

const updateCardSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
});

const moveCardSchema = z.object({
  columnId: z.string().cuid(),
  targetIndex: z.number().int().nonnegative(),
});

export const KanbanController = {
  async getBoard(_req: Request, res: Response) {
    const board = await getKanbanBoard();
    res.json({ board });
  },

  async createColumn(req: Request, res: Response) {
    const payload = createColumnSchema.parse(req.body);
    const board = await createColumn(payload.title);
    res.status(201).json({ board });
  },

  async updateColumn(req: Request, res: Response) {
    const { id } = req.params;
    const payload = updateColumnSchema.parse(req.body);
    const board = await updateColumn(id, payload.title);
    res.json({ board });
  },

  async moveColumn(req: Request, res: Response) {
    const { id } = req.params;
    const payload = moveColumnSchema.parse(req.body);
    const board = await moveColumn(id, payload.targetIndex);
    res.json({ board });
  },

  async deleteColumn(req: Request, res: Response) {
    const { id } = req.params;
    const board = await deleteColumn(id);
    res.json({ board });
  },

  async createCard(req: Request, res: Response) {
    const payload = createCardSchema.parse(req.body);
    const board = await createCard(payload.columnId, payload.title, payload.description);
    res.status(201).json({ board });
  },

  async updateCard(req: Request, res: Response) {
    const { id } = req.params;
    const payload = updateCardSchema.parse(req.body);
    const board = await updateCard(id, payload);
    res.json({ board });
  },

  async moveCard(req: Request, res: Response) {
    const { id } = req.params;
    const payload = moveCardSchema.parse(req.body);
    const board = await moveCard(id, payload.columnId, payload.targetIndex);
    res.json({ board });
  },

  async deleteCard(req: Request, res: Response) {
    const { id } = req.params;
    const board = await deleteCard(id);
    res.json({ board });
  },
};

