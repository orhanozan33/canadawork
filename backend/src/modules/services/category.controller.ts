import type { Request, Response } from "express";
import {
  createCategory,
  deleteCategory,
  listAdminCategories,
  listCategories,
  toggleCategory,
  updateCategory,
} from "./category.service";
import { createCategorySchema, updateCategorySchema } from "./category.schema";
import { translate } from "../../utils/translations";

export const CategoryController = {
  publicList: async (req: Request, res: Response) => {
    const lang = typeof req.query.lang === "string" ? req.query.lang : undefined;
    const categories = await listCategories();
    // Translate category titles and descriptions
    const translatedCategories = categories.map((category) => ({
      ...category,
      title: translate(category.title, lang),
      description: category.description ? translate(category.description, lang) : null,
    }));
    res.json({ categories: translatedCategories });
  },

  adminList: async (req: Request, res: Response) => {
    const { search, status, orderBy, order, page = "1", pageSize = "10" } = req.query;

    const allowedOrderBy = ["title", "createdAt", "updatedAt", "professionalsCount", "averageRating"] as const;
    const sortField = allowedOrderBy.includes(orderBy as typeof allowedOrderBy[number])
      ? (orderBy as typeof allowedOrderBy[number])
      : "updatedAt";
    const sortOrder = order === "asc" ? "asc" : "desc";
    const parsedPage = Number.parseInt(page as string, 10);
    const safePage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
    const parsedPageSize = Math.min(50, Math.max(5, Number.parseInt(pageSize as string, 10) || 10));

    const normalizedSearch = typeof search === "string" && search.trim().length ? search.trim() : undefined;
    let normalizedStatus: boolean | undefined;
    if (status === "active") {
      normalizedStatus = true;
    } else if (status === "inactive") {
      normalizedStatus = false;
    }

    const { categories, total, page: currentPage, pageCount, pageSize: resolvedPageSize } = await listAdminCategories({
      search: normalizedSearch,
      isActive: normalizedStatus,
      orderBy: sortField,
      order: sortOrder,
      page: safePage,
      pageSize: parsedPageSize,
    });

    res.json({
      categories,
      meta: {
        total,
        page: currentPage,
        pageSize: resolvedPageSize,
        pageCount,
      },
    });
  },

  create: async (req: Request, res: Response) => {
    const payload = createCategorySchema.parse(req.body);
    const category = await createCategory(payload);
    res.status(201).json({ category });
  },

  update: async (req: Request, res: Response) => {
    const payload = updateCategorySchema.parse(req.body);
    const category = await updateCategory(req.params.id, payload);
    res.json({ category });
  },

  delete: async (req: Request, res: Response) => {
    await deleteCategory(req.params.id);
    res.status(204).send();
  },

  toggle: async (req: Request, res: Response) => {
    try {
      const category = await toggleCategory(req.params.id);
      res.json({ category });
    } catch (error) {
      res.status(404).json({ message: (error as Error).message });
    }
  },
};

