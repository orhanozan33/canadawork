import type { Request, Response } from "express";
import { Role } from "@prisma/client";
import { getUserById, listUsers, updateUser } from "./user.service";
import { listQuoteRequestsByCustomer } from "../quoteRequests/quoteRequest.service";
import { mapQuoteRequestRecord } from "../quoteRequests/quoteRequest.controller";

export const UserController = {
  async list(req: Request, res: Response) {
    const { search, roles, status, page = "1", pageSize = "10" } = req.query;

    const parsedRoles = Array.isArray(roles)
      ? (roles as string[])
      : roles
      ? (roles as string)
          .split(",")
          .map((role) => role.trim().toUpperCase())
          .filter(Boolean)
      : [];

    const validRoles = parsedRoles
      .map((role) => (Object.prototype.hasOwnProperty.call(Role, role) ? (role as Role) : null))
      .filter((role): role is Role => Boolean(role));

    const isActive = status === "active" ? true : status === "inactive" ? false : undefined;
    const safePage = Math.max(1, Number.parseInt(page as string, 10) || 1);
    const safePageSize = Math.min(50, Math.max(5, Number.parseInt(pageSize as string, 10) || 10));

    const result = await listUsers({
      search: typeof search === "string" ? search.trim() : undefined,
      roles: validRoles.length ? validRoles : undefined,
      isActive,
      page: safePage,
      pageSize: safePageSize,
    });

    res.json(result);
  },

  async update(req: Request, res: Response) {
    const { role, isActive } = req.body as { role?: Role; isActive?: boolean };

    const updateData: { role?: Role; isActive?: boolean } = {};
    if (role) {
      updateData.role = role;
    }
    if (typeof isActive === "boolean") {
      updateData.isActive = isActive;
    }

    if (!Object.keys(updateData).length) {
      return res.status(400).json({ message: "No changes provided" });
    }

    const user = await updateUser(req.params.id, updateData);
    res.json({ user });
  },

  async getOne(req: Request, res: Response) {
    const user = await getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ user });
  },

  async getUserQuoteRequests(req: Request, res: Response) {
    const userId = req.params.id;
    const records = await listQuoteRequestsByCustomer(userId);
    const requests = records.map(mapQuoteRequestRecord);
    res.json({ requests });
  },
};





