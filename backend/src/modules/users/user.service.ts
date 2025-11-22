import type { Prisma, Role } from "@prisma/client";
import { OfferStatus } from "@prisma/client";
import { prisma } from "../../core/prisma";

const userSelect = {
  id: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  isEmployer: true,
  serviceAreas: true,
  serviceExpertise: true,
  createdAt: true,
  updatedAt: true,
  profile: {
    select: {
      firstName: true,
      lastName: true,
      city: true,
      country: true,
      province: true,
      district: true,
      neighborhood: true,
      addressLine: true,
      postalCode: true,
      avatarUrl: true,
    },
  },
} as const;

export type UserListParams = {
  search?: string;
  roles?: Role[];
  isActive?: boolean;
  page: number;
  pageSize: number;
};

export async function listUsers(params: UserListParams) {
  const { search, roles, isActive, page, pageSize } = params;

  const where: Prisma.UserWhereInput = {};

  if (search) {
    where.OR = [
      { email: { contains: search, mode: "insensitive" } },
      { phone: { contains: search } },
      {
        profile: {
          OR: [
            { firstName: { contains: search, mode: "insensitive" } },
            { lastName: { contains: search, mode: "insensitive" } },
            {
              city: {
                contains: search,
                mode: "insensitive",
              },
            },
          ],
        },
      },
    ];
  }

  if (roles && roles.length) {
    where.role = { in: roles };
  }

  if (typeof isActive === "boolean") {
    where.isActive = isActive;
  }

  const total = await prisma.user.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, pageCount);

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (safePage - 1) * pageSize,
    take: pageSize,
    select: {
      id: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      isEmployer: true,
      serviceAreas: true,
      serviceExpertise: true,
      createdAt: true,
      updatedAt: true,
      profile: {
        select: {
          firstName: true,
          lastName: true,
          city: true,
          country: true,
          province: true,
          district: true,
          neighborhood: true,
          addressLine: true,
          postalCode: true,
          avatarUrl: true,
        },
      },
      offers: {
        select: {
          id: true,
          status: true,
          amount: true,
          currency: true,
        },
      },
    },
  });

  const usersWithStats = users.map((user) => {
    const offers = user.offers ?? [];
    const approvedOffers = offers.filter((o) => o.status === OfferStatus.APPROVED);
    const totalEarnings = approvedOffers.reduce((sum, offer) => {
      const amount = typeof offer.amount === "object" && offer.amount !== null && "toNumber" in offer.amount
        ? (offer.amount as { toNumber: () => number }).toNumber()
        : typeof offer.amount === "number"
        ? offer.amount
        : typeof offer.amount === "string"
        ? parseFloat(offer.amount)
        : 0;
      return sum + (isNaN(amount) ? 0 : amount);
    }, 0);
    
    const offerStats = {
      total: offers.length,
      pending: offers.filter((o) => o.status === OfferStatus.SUBMITTED || o.status === OfferStatus.UNDER_REVIEW).length,
      approved: approvedOffers.length,
      declined: offers.filter((o) => o.status === OfferStatus.DECLINED).length,
      totalEarnings,
    };
    const { offers: _offers, ...userWithoutOffers } = user;
    return {
      ...userWithoutOffers,
      offerStats,
    };
  });

  return {
    users: usersWithStats,
    total,
    page: safePage,
    pageCount,
    pageSize,
  };
}

export type UpdateUserRoleInput = {
  role?: Role;
  isActive?: boolean;
};

export function updateUser(id: string, data: UpdateUserRoleInput) {
  return prisma.user.update({
    where: { id },
    data,
    select: userSelect,
  });
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      isEmployer: true,
      serviceAreas: true,
      serviceExpertise: true,
      createdAt: true,
      updatedAt: true,
      profile: {
        select: {
          firstName: true,
          lastName: true,
          city: true,
          country: true,
          province: true,
          district: true,
          neighborhood: true,
          addressLine: true,
          postalCode: true,
          avatarUrl: true,
        },
      },
      offers: {
        select: {
          id: true,
          status: true,
          amount: true,
          currency: true,
        },
      },
      quoteRequests: {
        select: {
          id: true,
          status: true,
        },
      },
    },
  });

  if (!user) {
    return null;
  }

  const offers = user.offers ?? [];
  const quoteRequests = user.quoteRequests ?? [];
  const approvedOffers = offers.filter((o) => o.status === OfferStatus.APPROVED);
  const totalEarnings = approvedOffers.reduce((sum, offer) => {
    const amount = typeof offer.amount === "object" && offer.amount !== null && "toNumber" in offer.amount
      ? (offer.amount as { toNumber: () => number }).toNumber()
      : typeof offer.amount === "number"
      ? offer.amount
      : typeof offer.amount === "string"
      ? parseFloat(offer.amount)
      : 0;
    return sum + (isNaN(amount) ? 0 : amount);
  }, 0);

  const offerStats = {
    total: offers.length,
    pending: offers.filter((o) => o.status === OfferStatus.SUBMITTED || o.status === OfferStatus.UNDER_REVIEW).length,
    approved: approvedOffers.length,
    declined: offers.filter((o) => o.status === OfferStatus.DECLINED).length,
    totalEarnings,
  };

  const quoteRequestStats = {
    total: quoteRequests.length,
  };

  const { offers: _offers, quoteRequests: _quoteRequests, ...userWithoutRelations } = user;

  return {
    ...userWithoutRelations,
    offerStats,
    quoteRequestStats,
  };
}





