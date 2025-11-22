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
      profile: true,
    },
  });

  const tokens = createTokens(user.id, user.role);

  if (user.role === Role.PROVIDER) {
    await backfillQuoteNotificationsForProvider(user.id);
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
    include: {
      profile: true,
    },
  });

  if (!user) {
    return null;
  }

  const isValid = await argon2.verify(user.passwordHash, password);

  if (!isValid) {
    return null;
  }

  if (!user.isActive) {
    throw new Error("User account is inactive");
  }

  const tokens = createTokens(user.id, user.role);

  return { user, tokens };
}

function createTokens(userId: string, role: Role): AuthTokens {
  return {
    accessToken: signAccessToken({ sub: userId, role }),
    refreshToken: signRefreshToken({ sub: userId, role }),
  };
}

