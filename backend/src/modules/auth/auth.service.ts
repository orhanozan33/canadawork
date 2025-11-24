import argon2 from "argon2";
import { Role } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { logger } from "../../utils/logger";
import { RegisterInput } from "./auth.schema";
import { signAccessToken, signRefreshToken } from "./token.service";
import { backfillQuoteNotificationsForProvider } from "../quoteRequests/quoteRequest.service";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export async function registerUser(data: RegisterInput) {
  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email: data.email }, data.phone ? { phone: data.phone } : undefined].filter(Boolean) as [
        | { email: string }
        | { phone: string }
      ],
    },
  });

  if (existing) {
    throw new Error("Email or phone already registered");
  }

  const passwordHash = await argon2.hash(data.password);

  const allowedServiceExpertise = Object.fromEntries(
    (data.serviceAreas ?? []).map((group) => [
      group,
      (data.serviceExpertise?.[group] ?? []).filter(Boolean),
    ]),
  );

  const hasServiceAreas = Array.isArray(data.serviceAreas) && data.serviceAreas.length > 0;
  const initialRole = hasServiceAreas ? Role.PROVIDER : Role.CUSTOMER;

  const user = await prisma.user.create({
    data: {
      email: data.email,
      phone: data.phone,
      passwordHash,
      role: initialRole,
      isEmployer: data.isEmployer ?? false,
      serviceAreas: data.serviceAreas,
      serviceExpertise: allowedServiceExpertise,
      // preferredLanguage: data.preferredLanguage ?? "en", // Kolon veritabanında yok, şimdilik kaldırıldı
      profile: {
        create: {
          firstName: data.firstName,
          lastName: data.lastName,
          province: data.province,
          city: data.city,
          district: data.district ?? null,
          neighborhood: data.neighborhood ?? null,
          addressLine: data.addressLine,
          postalCode: data.postalCode ?? null,
        },
      },
    },
    include: {
      profile: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          province: true,
          city: true,
          district: true,
          neighborhood: true,
          addressLine: true,
          postalCode: true,
        },
      },
    },
  });

  const tokens = createTokens(user.id, user.role);

  if (user.role === Role.PROVIDER) {
    await backfillQuoteNotificationsForProvider(user.id);
  }

  // Yeni kullanıcıya otomatik olarak 1 puan ver (hoş geldin puanı)
  try {
    // İlk SUPER_ADMIN kullanıcısını bul (sistem kullanıcısı olarak)
    const systemUser = await prisma.user.findFirst({
      where: { role: Role.SUPER_ADMIN },
      select: { id: true },
    });

    if (systemUser) {
      await prisma.review.create({
        data: {
          reviewerId: systemUser.id,
          revieweeId: user.id,
          rating: 1,
          comment: "Welcome bonus - New user registration",
          offerId: null,
        },
      });
      logger.info("Welcome rating (1 point) given to new user", { userId: user.id });
    } else {
      logger.warn("No SUPER_ADMIN user found to give welcome rating", { userId: user.id });
    }
  } catch (error) {
    // Review tablosu yoksa veya başka bir hata varsa sessizce geç
    logger.warn("Could not give welcome rating to new user", { userId: user.id, error: error instanceof Error ? error.message : String(error) });
  }

  logger.info("New user registered", { userId: user.id, role: user.role });

  return { user, tokens };
}

export async function validateUserByIdentifier(identifier: string, password: string) {
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: identifier },
        { username: identifier },
      ],
    },
    select: {
      id: true,
      email: true,
      role: true,
      serviceAreas: true,
      serviceExpertise: true,
      isEmployer: true,
      // preferredLanguage: true, // Kolon veritabanında yok, şimdilik kaldırıldı
      profile: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          province: true,
          city: true,
          district: true,
          neighborhood: true,
          addressLine: true,
          postalCode: true,
        },
      },
      passwordHash: true,
      isActive: true,
    },
  });

  if (!user) {
    return null;
  }

  if (!user.passwordHash) {
    logger.warn("User has no password hash", { userId: user.id, email: user.email });
    return null;
  }

  const isValid = await argon2.verify(user.passwordHash, password);

  if (!isValid) {
    return null;
  }

  if (!user.isActive) {
    throw new Error("User account is inactive");
  }

  try {
    console.log("🔑 Creating tokens for user:", { userId: user.id, role: user.role });
    const tokens = createTokens(user.id, user.role);
    console.log("✅ Tokens created successfully");
    return { user, tokens };
  } catch (tokenError: any) {
    console.error("❌ Token creation failed:", {
      message: tokenError.message,
      stack: tokenError.stack,
      userId: user.id,
      role: user.role,
    });
    logger.error("Token creation failed", tokenError);
    throw new Error("Token creation failed: " + (tokenError instanceof Error ? tokenError.message : String(tokenError)));
  }
}

function createTokens(userId: string, role: Role): AuthTokens {
  return {
    accessToken: signAccessToken({ sub: userId, role }),
    refreshToken: signRefreshToken({ sub: userId, role }),
  };
}

