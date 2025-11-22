import { Router } from "express";
import { KanbanController } from "./kanban.controller";

export const kanbanRouter = Router();

kanbanRouter.get("/", KanbanController.getBoard);
kanbanRouter.post("/columns", KanbanController.createColumn);
kanbanRouter.patch("/columns/:id", KanbanController.updateColumn);
kanbanRouter.post("/columns/:id/move", KanbanController.moveColumn);
kanbanRouter.delete("/columns/:id", KanbanController.deleteColumn);

kanbanRouter.post("/cards", KanbanController.createCard);
kanbanRouter.patch("/cards/:id", KanbanController.updateCard);
kanbanRouter.post("/cards/:id/move", KanbanController.moveCard);
kanbanRouter.delete("/cards/:id", KanbanController.deleteCard);

