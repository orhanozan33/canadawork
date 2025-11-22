import type { Request, Response } from "express";
import { prisma } from "../../core/prisma";
import { logger } from "../../utils/logger";
import { loginSchema, registerSchema, updateServiceExpertiseSchema } from "./auth.schema";
import { registerUser, validateUserByIdentifier } from "./auth.service";
import { verifyRefreshToken, signAccessToken, signRefreshToken } from "./token.service";
import type { AuthenticatedRequest } from "../../middleware/authGuard";
import { type CategoryGroup, Role } from "@prisma/client";
import { backfillQuoteNotificationsForProvider } from "../quoteRequests/quoteRequest.service";

export const AuthController = {
  register: async (req: Request, res: Response) => {
    try {
      const payload = registerSchema.parse(req.body);
      const { user, tokens } = await registerUser(payload);

      res.status(201).json({
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          serviceAreas: user.serviceAreas,
          serviceExpertise: user.serviceExpertise ?? {},
          isEmployer: user.isEmployer,
          profile: user.profile,
        },
        tokens,
      });
    } catch (error) {
      logger.warn("Registration failed", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid payload" });
    }
  },

  login: async (req: Request, res: Response) => {
    try {
      console.log("🔐 Login attempt:", { email: req.body?.email, hasPassword: !!req.body?.password });
      const payload = loginSchema.parse(req.body);
      const identifier = (payload as any).identifier ?? (payload as any).email;
      console.log("🔍 Validating user:", { identifier });
      const result = await validateUserByIdentifier(identifier, payload.password);

      if (!result) {
        console.log("❌ Invalid credentials for:", identifier);
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const { user, tokens } = result;
      console.log("✅ Login successful for:", user.email);

      res.json({
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          serviceAreas: user.serviceAreas,
          serviceExpertise: user.serviceExpertise ?? {},
          isEmployer: user.isEmployer,
          profile: user.profile,
        },
        tokens,
      });
    } catch (error: any) {
      console.error("❌ Login error:", {
        message: error.message,
        stack: error.stack,
        body: req.body,
      });
      logger.warn("Login failed", error);
      
      if (error.name === "ZodError") {
        return res.status(400).json({ 
          message: "Invalid payload",
          errors: error.errors 
        });
      }
      
      res.status(500).json({ 
        message: "Internal server error",
        error: process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  },

  refresh: async (req: Request, res: Response) => {
    const { refreshToken } = req.body as { refreshToken?: string };

    if (!refreshToken) {
      return res.status(400).json({ message: "refreshToken is required" });
    }

    try {
      const payload = verifyRefreshToken(refreshToken);
      const user = await prisma.user.findUnique({ where: { id: payload.sub } });

      if (!user) {
        return res.status(401).json({ message: "Invalid token" });
      }

      const accessToken = signAccessToken({ sub: user.id, role: user.role });
      const newRefreshToken = signRefreshToken({ sub: user.id, role: user.role });

      res.json({
        accessToken,
        refreshToken: newRefreshToken,
      });
    } catch (error) {
      logger.warn("Refresh token error", error);
      res.status(401).json({ message: "Invalid refresh token" });
    }
  },

  updateServiceExpertise: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Yetkilendirme gerekli" });
    }

    try {
      const payload = updateServiceExpertiseSchema.parse(req.body);

      const sanitizedMap = Object.entries(payload.serviceExpertise ?? {}).reduce(
        (acc, [groupKey, services]) => {
          const group = groupKey as CategoryGroup;
          const normalizedList = Array.isArray(services)
            ? Array.from(
                new Set(
                  services
                    .map((item) => (typeof item === "string" ? item.trim() : ""))
                    .filter((item) => item.length > 0),
                ),
              )
            : [];
          if (normalizedList.length > 0) {
            acc[group] = normalizedList;
          }
          return acc;
        },
        {} as Record<CategoryGroup, string[]>,
      );

      const areasFromPayload = Array.isArray(payload.serviceAreas) ? payload.serviceAreas : [];
      const mergedAreas = Array.from(
        new Set([
          ...areasFromPayload,
          ...Object.keys(sanitizedMap).map((key) => key as CategoryGroup),
        ]),
      ).filter((group) => (sanitizedMap[group as CategoryGroup]?.length ?? 0) > 0) as CategoryGroup[];

      const shouldPromoteToProvider = mergedAreas.length > 0 && req.user.role === "CUSTOMER";

      const user = await prisma.user.update({
        where: { id: req.user.id },
        data: {
          role: shouldPromoteToProvider ? Role.PROVIDER : undefined,
          serviceAreas: mergedAreas,
          serviceExpertise: sanitizedMap,
        },
        include: {
          profile: true,
        },
      });

      if (user.role === Role.PROVIDER) {
        await backfillQuoteNotificationsForProvider(user.id);
      }

      res.json({
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          serviceAreas: user.serviceAreas,
          serviceExpertise: user.serviceExpertise ?? {},
          isEmployer: user.isEmployer,
          profile: user.profile,
        },
      });
    } catch (error) {
      logger.warn("Service expertise update failed", error);
      res.status(400).json({ message: error instanceof Error ? error.message : "Geçersiz istek" });
    }
  },
};

