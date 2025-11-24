import type { Request, Response } from "express";
import { Role } from "@prisma/client";
import { getUserById, listUsers, updateUser, getUserPublicProfile, getUserServices, updateUserAvatar, updateUserProfile } from "./user.service";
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

  async getPublicProfile(req: Request, res: Response) {
    try {
      const userId = req.params.id;
      console.log("🔵 Getting public profile for userId:", userId);
      const profile = await getUserPublicProfile(userId);
      if (!profile) {
        console.log("🔵 Profile not found for userId:", userId);
        return res.status(404).json({ message: "User not found" });
      }
      console.log("🔵 Profile found, returning data");
      res.json(profile);
    } catch (error) {
      console.error("🔵 Error getting user public profile:", error);
      console.error("🔵 Error stack:", error instanceof Error ? error.stack : "No stack");
      res.status(500).json({ 
        message: "Internal server error",
        error: process.env.NODE_ENV === "development" ? (error instanceof Error ? error.message : String(error)) : undefined
      });
    }
  },

  async getUserServices(req: Request, res: Response) {
    try {
      const userId = req.params.id;
      const result = await getUserServices(userId);
      res.json(result);
    } catch (error) {
      console.error("Error getting user services:", error);
      res.status(500).json({ 
        message: "Internal server error",
        error: process.env.NODE_ENV === "development" ? (error instanceof Error ? error.message : String(error)) : undefined
      });
    }
  },

  async updateAvatar(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const { avatarDataUrl } = req.body as { avatarDataUrl?: string };
      
      if (!avatarDataUrl) {
        return res.status(400).json({ message: "Avatar data URL is required" });
      }

      const result = await updateUserAvatar(userId, avatarDataUrl);
      res.json(result);
    } catch (error) {
      console.error("Error updating user avatar:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Internal server error",
        error: process.env.NODE_ENV === "development" ? (error instanceof Error ? error.stack : String(error)) : undefined
      });
    }
  },

  async updateProfile(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const {
        firstName,
        lastName,
        phone,
        province,
        city,
        district,
        neighborhood,
        addressLine,
        postalCode,
      } = req.body;

      const result = await updateUserProfile(userId, {
        firstName,
        lastName,
        phone,
        province,
        city,
        district,
        neighborhood,
        addressLine,
        postalCode,
      });

      res.json({ user: result });
    } catch (error) {
      console.error("Error updating user profile:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Internal server error",
        error: process.env.NODE_ENV === "development" ? (error instanceof Error ? error.stack : String(error)) : undefined
      });
    }
  },
};





