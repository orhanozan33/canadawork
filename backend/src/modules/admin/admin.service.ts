import { OfferStatus, Role } from "@prisma/client";
import { prisma } from "../../core/prisma";

type ProviderSummary = {
  id: string;
  email: string;
  phone: string | null;
  fullName: string;
  city: string | null;
  country: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  offerStats: {
    total: number;
    approved: number;
    pending: number;
    declined: number;
    expired: number;
  };
  lastActivity: Date | null;
};

type ProviderDetail = ProviderSummary & {
  profile: {
    firstName: string;
    lastName: string;
    bio: string | null;
  } | null;
  offers: Array<{
    id: string;
    amount: string;
    currency: string;
    message: string | null;
    status: OfferStatus;
    submittedAt: Date;
    reviewedAt: Date | null;
    request: {
      id: string;
      title: string;
      status: string;
      city: string | null;
      district: string | null;
      service?: {
        id: string;
        title: string;
        category?: {
          id: string;
          title: string;
        } | null;
      } | null;
      customer: {
        id: string;
        email: string;
        phone: string | null;
        fullName: string;
      };
    } | null;
  }>;
};

export async function listProviders(): Promise<ProviderSummary[]> {
  const providers = await prisma.user.findMany({
    where: { role: Role.PROVIDER },
    include: {
      profile: true,
      offers: {
        select: { id: true, status: true, submittedAt: true },
        orderBy: { submittedAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return providers.map((provider) => {
    const fullName = provider.profile
      ? `${provider.profile.firstName} ${provider.profile.lastName}`
      : provider.email;

    const stats = provider.offers.reduce(
      (acc, offer) => {
        acc.total += 1;
        switch (offer.status) {
          case OfferStatus.APPROVED:
            acc.approved += 1;
            break;
          case OfferStatus.SUBMITTED:
          case OfferStatus.UNDER_REVIEW:
            acc.pending += 1;
            break;
          case OfferStatus.DECLINED:
            acc.declined += 1;
            break;
          case OfferStatus.EXPIRED:
            acc.expired += 1;
            break;
          default:
            break;
        }
        return acc;
      },
      { total: 0, approved: 0, pending: 0, declined: 0, expired: 0 },
    );

    const lastActivity = provider.offers[0]?.submittedAt ?? null;

    return {
      id: provider.id,
      email: provider.email,
      phone: provider.phone ?? null,
      fullName,
      city: provider.profile?.city ?? null,
      country: provider.profile?.country ?? null,
      avatarUrl: provider.profile?.avatarUrl ?? null,
      isActive: provider.isActive,
      createdAt: provider.createdAt,
      updatedAt: provider.updatedAt,
      offerStats: stats,
      lastActivity,
    } satisfies ProviderSummary;
  });
}

export async function getProviderDetail(id: string): Promise<ProviderDetail | null> {
  const provider = await prisma.user.findUnique({
    where: { id, role: Role.PROVIDER },
    include: {
      profile: true,
      offers: {
        include: {
          request: {
            include: {
              service: {
                select: {
                  id: true,
                  title: true,
                  category: {
                    select: {
                      id: true,
                      title: true,
                    },
                  },
                },
              },
              customer: {
                select: {
                  id: true,
                  email: true,
                  phone: true,
                  profile: {
                    select: {
                      firstName: true,
                      lastName: true,
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: { submittedAt: "desc" },
      },
    },
  });

  if (!provider) {
    return null;
  }

  const offerStats = provider.offers.reduce(
    (acc, offer) => {
      acc.total += 1;
      switch (offer.status) {
        case OfferStatus.APPROVED:
          acc.approved += 1;
          break;
        case OfferStatus.SUBMITTED:
        case OfferStatus.UNDER_REVIEW:
          acc.pending += 1;
          break;
        case OfferStatus.DECLINED:
          acc.declined += 1;
          break;
        case OfferStatus.EXPIRED:
          acc.expired += 1;
          break;
        default:
          break;
      }
      return acc;
    },
    { total: 0, approved: 0, pending: 0, declined: 0, expired: 0 },
  );

  const fullName = provider.profile
    ? `${provider.profile.firstName} ${provider.profile.lastName}`
    : provider.email;

  return {
    id: provider.id,
    email: provider.email,
    phone: provider.phone ?? null,
    fullName,
    city: provider.profile?.city ?? null,
    country: provider.profile?.country ?? null,
    avatarUrl: provider.profile?.avatarUrl ?? null,
    isActive: provider.isActive,
    createdAt: provider.createdAt,
    updatedAt: provider.updatedAt,
    offerStats,
    lastActivity: provider.offers[0]?.submittedAt ?? null,
    profile: provider.profile
      ? {
          firstName: provider.profile.firstName,
          lastName: provider.profile.lastName,
          bio: provider.profile.bio,
        }
      : null,
    offers: provider.offers.map((offer) => ({
      id: offer.id,
      amount: offer.amount.toFixed(2),
      currency: offer.currency,
      message: offer.message,
      status: offer.status,
      submittedAt: offer.submittedAt,
      reviewedAt: offer.reviewedAt,
      request: offer.request
        ? {
            id: offer.request.id,
            title: offer.request.title,
            status: offer.request.status,
            city: offer.request.city,
            district: offer.request.district,
            service: offer.request.service
              ? {
                  id: offer.request.service.id,
                  title: offer.request.service.title,
                  category: offer.request.service.category
                    ? {
                        id: offer.request.service.category.id,
                        title: offer.request.service.category.title,
                      }
                    : null,
                }
              : null,
            customer: {
              id: offer.request.customer.id,
              email: offer.request.customer.email,
              phone: offer.request.customer.phone,
              fullName: offer.request.customer.profile
                ? `${offer.request.customer.profile.firstName} ${offer.request.customer.profile.lastName}`
                : offer.request.customer.email,
            },
          }
        : null,
    })),
  } satisfies ProviderDetail;
}

