import type { Request, Response } from "express";
import { prisma } from "../../core/prisma";
import { logger } from "../../utils/logger";
import { loginSchema, registerSchema, updateServiceExpertiseSchema } from "./auth.schema";
import { registerUser, validateUserByIdentifier } from "./auth.service";
import { verifyRefreshToken, signAccessToken, signRefreshToken } from "./token.service";
import type { AuthenticatedRequest } from "../../middleware/authGuard";
import { type CategoryGroup, Role } from "@prisma/client";
import { backfillQuoteNotificationsForProvider } from "../quoteRequests/quoteRequest.service";
import { createReview } from "../reviews/review.service";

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
          preferredLanguage: "en", // Default value - preferredLanguage column doesn't exist in DB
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
      
      let payload;
      try {
        payload = loginSchema.parse(req.body);
      } catch (schemaError: any) {
        console.error("❌ Schema validation error:", schemaError);
        return res.status(400).json({ 
          message: "Invalid payload",
          errors: schemaError.errors || schemaError.message 
        });
      }
      
      const identifier = (payload as any).identifier ?? (payload as any).email ?? "";
      if (!identifier) {
        return res.status(400).json({ message: "Email or identifier is required" });
      }
      
      console.log("🔍 Validating user:", { identifier });
      let result;
      try {
        result = await validateUserByIdentifier(identifier, payload.password);
      } catch (validationError: any) {
        console.error("❌ Validation error:", validationError);
        throw validationError;
      }

      if (!result) {
        console.log("❌ Invalid credentials for:", identifier);
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const { user, tokens } = result;
      console.log("✅ Login successful for:", user.email);
      console.log("📦 User data:", {
        id: user.id,
        email: user.email,
        role: user.role,
        hasProfile: !!user.profile,
        hasServiceAreas: Array.isArray(user.serviceAreas),
      });

      try {
        const responseData = {
          user: {
            id: user.id,
            email: user.email,
            role: user.role,
            serviceAreas: Array.isArray(user.serviceAreas) ? user.serviceAreas : [],
            serviceExpertise: user.serviceExpertise && typeof user.serviceExpertise === 'object' ? user.serviceExpertise : {},
            isEmployer: user.isEmployer ?? false,
            preferredLanguage: "en", // Default value - preferredLanguage column doesn't exist in DB
            profile: user.profile ?? null,
          },
          tokens: {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
          },
        };
        
        console.log("📤 Sending response...");
        res.json(responseData);
        console.log("✅ Response sent successfully");
      } catch (responseError: any) {
        console.error("❌ Response serialization error:", {
          message: responseError.message,
          stack: responseError.stack,
          userData: {
            id: user.id,
            email: user.email,
            role: user.role,
          },
        });
        throw new Error("Failed to serialize response: " + responseError.message);
      }
    } catch (error: any) {
      console.error("❌ Login error:", {
        message: error.message,
        stack: error.stack,
        body: req.body,
        errorName: error.name,
        errorType: error.constructor?.name,
      });
      logger.warn("Login failed", error);
      
      if (error.name === "ZodError") {
        return res.status(400).json({ 
          message: "Invalid payload",
          errors: error.errors 
        });
      }
      
      // JWT secret hatası
      if (error.message?.includes("JWT_SECRET") || error.message?.includes("REFRESH_TOKEN_SECRET") || error.message?.includes("Token creation failed")) {
        console.error("🔴 JWT Configuration Error:", {
          JWT_SECRET_length: process.env.JWT_SECRET?.length || 0,
          REFRESH_TOKEN_SECRET_length: process.env.REFRESH_TOKEN_SECRET?.length || 0,
        });
        return res.status(500).json({ 
          message: "Server configuration error",
          error: process.env.NODE_ENV === "development" ? error.message : undefined,
        });
      }
      
      res.status(500).json({ 
        message: "Internal server error",
        error: process.env.NODE_ENV === "development" ? error.message : undefined,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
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

      // Mevcut kullanıcıyı al (eski hizmetleri karşılaştırmak için)
      const oldUser = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: {
          serviceExpertise: true,
        },
      });

      const oldExpertise = (oldUser?.serviceExpertise as Record<CategoryGroup, string[] | undefined>) ?? {};
      const oldServices = new Set<string>();
      Object.values(oldExpertise).forEach((services) => {
        if (Array.isArray(services)) {
          services.forEach((service) => oldServices.add(service.toLowerCase().trim()));
        }
      });

      // Yeni hizmetleri bul
      const newServices: string[] = [];
      Object.values(sanitizedMap).forEach((services) => {
        if (Array.isArray(services)) {
          services.forEach((service) => {
            const normalizedService = service.toLowerCase().trim();
            if (!oldServices.has(normalizedService)) {
              newServices.push(service);
            }
          });
        }
      });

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

      // Her yeni hizmet için 1 puan ver
      if (newServices.length > 0) {
        try {
          // İlk SUPER_ADMIN kullanıcısını bul (sistem kullanıcısı olarak)
          const systemUser = await prisma.user.findFirst({
            where: { role: Role.SUPER_ADMIN },
            select: { id: true },
          });

          if (systemUser) {
            // Her yeni hizmet için ayrı bir review oluştur
            for (const serviceName of newServices) {
              await createReview(systemUser.id, {
                revieweeId: user.id,
                rating: 1,
                comment: `Service added: ${serviceName} - Bonus point`,
                offerId: null,
              });
            }
            logger.info(`Service bonus points (${newServices.length} points) given to user:`, { userId: user.id, services: newServices });
          }
        } catch (error) {
          // Review tablosu yoksa veya başka bir hata varsa sessizce geç
          logger.warn("Could not give service bonus points", { userId: user.id, error: error instanceof Error ? error.message : String(error) });
        }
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

