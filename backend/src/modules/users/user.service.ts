import type { Prisma, Role } from "@prisma/client";
import { OfferStatus } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { calculateAverageRating, calculateTotalRating, getReviewsForUser, createReview } from "../reviews/review.service";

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

export type UpdateUserProfileInput = {
  firstName?: string;
  lastName?: string;
  phone?: string;
  province?: string;
  city?: string;
  district?: string;
  neighborhood?: string;
  addressLine?: string;
  postalCode?: string;
};

export async function updateUserProfile(userId: string, data: UpdateUserProfileInput) {
  // Kullanıcının profilini bul veya oluştur
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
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
          avatarUrl: true,
        },
      },
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Profile bilgilerini güncelle veya oluştur
  const profileUpdateData: Prisma.ProfileUpdateInput = {};
  const profileCreateData: Prisma.ProfileCreateInput = {
    userId: userId,
  };

  // Sadece gönderilen alanları güncelle
  if (data.firstName !== undefined) {
    profileUpdateData.firstName = data.firstName;
    profileCreateData.firstName = data.firstName;
  }
  if (data.lastName !== undefined) {
    profileUpdateData.lastName = data.lastName;
    profileCreateData.lastName = data.lastName;
  }
  if (data.province !== undefined) {
    profileUpdateData.province = data.province || null;
    profileCreateData.province = data.province || null;
  }
  if (data.city !== undefined) {
    profileUpdateData.city = data.city || null;
    profileCreateData.city = data.city || null;
  }
  if (data.district !== undefined) {
    profileUpdateData.district = data.district || null;
    profileCreateData.district = data.district || null;
  }
  if (data.neighborhood !== undefined) {
    profileUpdateData.neighborhood = data.neighborhood || null;
    profileCreateData.neighborhood = data.neighborhood || null;
  }
  if (data.addressLine !== undefined) {
    profileUpdateData.addressLine = data.addressLine || null;
    profileCreateData.addressLine = data.addressLine || null;
  }
  if (data.postalCode !== undefined) {
    profileUpdateData.postalCode = data.postalCode || null;
    profileCreateData.postalCode = data.postalCode || null;
  }

  if (user.profile) {
    // Profil varsa güncelle
    if (Object.keys(profileUpdateData).length > 0) {
      await prisma.profile.update({
        where: { userId: userId },
        data: profileUpdateData,
      });
    }
  } else {
    // Profil yoksa oluştur (en az firstName ve lastName gerekli)
    if (!profileCreateData.firstName) {
      profileCreateData.firstName = "";
    }
    if (!profileCreateData.lastName) {
      profileCreateData.lastName = "";
    }
    await prisma.profile.create({
      data: profileCreateData,
    });
  }

  // Phone bilgisini User tablosunda güncelle
  if (data.phone !== undefined) {
    await prisma.user.update({
      where: { id: userId },
      data: { phone: data.phone || null },
    });
  }

  // Güncellenmiş kullanıcı bilgilerini döndür
  return getUserById(userId);
}

/**
 * Kullanıcının profil resmini güncelle
 */
export async function updateUserAvatar(userId: string, avatarDataUrl: string) {
  // Base64 data URL'i kontrol et
  if (!avatarDataUrl || typeof avatarDataUrl !== "string") {
    throw new Error("Invalid avatar data");
  }

  // Base64 data URL formatını kontrol et (data:image/...;base64,...)
  if (!avatarDataUrl.startsWith("data:image/")) {
    throw new Error("Invalid image format. Expected base64 data URL.");
  }

  // Kullanıcının profilini bul veya oluştur
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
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
          avatarUrl: true,
        },
      },
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Eğer profil yoksa oluştur
  if (!user.profile) {
    await prisma.profile.create({
      data: {
        userId: userId,
        firstName: "User",
        lastName: "",
        avatarUrl: avatarDataUrl,
      },
    });
  } else {
    // Mevcut profil resmini güncelle
    const oldAvatarUrl = user.profile.avatarUrl;
    
    await prisma.profile.update({
      where: { userId: userId },
      data: {
        avatarUrl: avatarDataUrl,
      },
    });

    // Eğer daha önce profil resmi yoksa (ilk yükleme), 5 puan ver
    if (!oldAvatarUrl || oldAvatarUrl.trim() === "") {
      try {
        // İlk SUPER_ADMIN kullanıcısını bul (sistem kullanıcısı olarak)
        const systemUser = await prisma.user.findFirst({
          where: { role: Role.SUPER_ADMIN },
          select: { id: true },
        });

        if (systemUser) {
          await createReview(systemUser.id, {
            revieweeId: userId,
            rating: 5,
            comment: "Profile picture uploaded - Welcome bonus",
            offerId: null,
          });
          console.log("✅ Profile picture bonus (5 points) given to user:", userId);
        }
      } catch (error) {
        // Review tablosu yoksa veya başka bir hata varsa sessizce geç
        console.warn("Could not give profile picture bonus", { userId, error: error instanceof Error ? error.message : String(error) });
      }
    }
  }

  console.log("🔵 User avatar updated for user:", userId);
  
  return {
    success: true,
    avatarUrl: avatarDataUrl,
  };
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

/**
 * CategoryGroup enum değerlerini okunabilir isimlere çevir
 */
const categoryGroupLabels: Record<string, string> = {
  TEMIZLIK: "Cleaning",
  TADILAT: "Renovation",
  NAKLIYAT: "Moving",
  TRANSFER: "Transfer",
  TAMIR: "Repair",
  OZEL_DERS: "Private Lessons",
  ORGANIZASYON: "Organization",
  DIGER: "Other",
};

/**
 * Kullanıcının üye olduğu hizmetleri getir
 */
export async function getUserServices(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      serviceAreas: true,
      serviceExpertise: true,
    },
  });

  if (!user) {
    return { services: [] };
  }

  // serviceExpertise'den hizmet listesi oluştur (gerçek hizmetler)
  const services: Array<{ id: string; name: string; category: string; categoryGroup?: string }> = [];

  // serviceAreas'ı atla - sadece serviceExpertise'den gerçek hizmetleri al

  // serviceExpertise (JSON object) - Format: { "TEMIZLIK": ["Service1", "Service2"], "TADILAT": [...] }
  if (user.serviceExpertise && typeof user.serviceExpertise === "object" && user.serviceExpertise !== null) {
    try {
      const expertise = user.serviceExpertise as Record<string, unknown>;
      let serviceIndex = 0;
      
      Object.keys(expertise).forEach((categoryGroup) => {
        const categoryServices = expertise[categoryGroup];
        
        // Eğer array ise, her bir hizmeti ekle
        if (Array.isArray(categoryServices)) {
          categoryServices.forEach((serviceName) => {
            if (typeof serviceName === "string" && serviceName.trim()) {
              const categoryLabel = categoryGroupLabels[categoryGroup] || categoryGroup;
              services.push({
                id: `service-${serviceIndex++}`,
                name: serviceName,
                category: categoryLabel,
                categoryGroup: categoryGroup,
              });
            }
          });
        } else if (typeof categoryServices === "string" && categoryServices.trim()) {
          // Eğer string ise, direkt ekle
          const categoryLabel = categoryGroupLabels[categoryGroup] || categoryGroup;
          services.push({
            id: `service-${serviceIndex++}`,
            name: categoryServices,
            category: categoryLabel,
            categoryGroup: categoryGroup,
          });
        }
      });
    } catch (error) {
      console.error("Error parsing serviceExpertise:", error);
    }
  }

  return { services };
}

/**
 * Public kullanıcı profil bilgilerini getir (yorum ve puanlar dahil)
 */
export async function getUserPublicProfile(userId: string) {
  console.log("🔵 getUserPublicProfile called with userId:", userId);
  try {
    const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      profile: {
        select: {
          firstName: true,
          lastName: true,
          city: true,
          province: true,
          district: true,
          neighborhood: true,
          addressLine: true,
          postalCode: true,
          avatarUrl: true,
        },
      },
      reviewsReceived: {
        select: {
          id: true,
          rating: true,
          comment: true,
          reviewer: {
            select: {
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          createdAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

    if (!user) {
      console.log("🔵 User not found in database");
      return null;
    }

    console.log("🔵 User found, calculating reviews and rating");
    // Yorum ve puan hesaplamaları
    const reviewsData = user.reviewsReceived ?? [];
    let averageRating: number | null = null;
    let totalRating: number = 0;
    try {
      averageRating = await calculateAverageRating(userId);
      totalRating = await calculateTotalRating(userId);
    } catch (error) {
      console.error("🔵 Error calculating rating:", error);
      // Review tablosu yoksa null döndür
      averageRating = null;
      totalRating = 0;
    }

    const reviews = reviewsData.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      commenterName: review.reviewer.profile
        ? `${review.reviewer.profile.firstName} ${review.reviewer.profile.lastName}`.trim()
        : null,
      createdAt: review.createdAt.toISOString(),
    }));

    console.log("🔵 Profile data prepared, returning");
    // avatarUrl'i normalize et - eğer relative path ise base URL ekle
    let avatarUrl = user.profile?.avatarUrl ?? null;
    if (avatarUrl && typeof avatarUrl === "string" && avatarUrl.trim() !== "") {
      // Base64 data URL ise (data:image/ ile başlıyorsa), olduğu gibi döndür
      if (avatarUrl.startsWith("data:image/")) {
        console.log("🔵 Avatar URL is base64 data URL, returning as is");
        // Base64 data URL'i direkt döndür, base URL ekleme
      } else if (!avatarUrl.startsWith("http://") && !avatarUrl.startsWith("https://")) {
        // Eğer tam URL değilse ve base64 değilse, base URL ekle
        const baseUrl = process.env.APP_URL || "http://localhost:5173";
        // Eğer / ile başlamıyorsa ekle
        const path = avatarUrl.startsWith("/") ? avatarUrl : `/${avatarUrl}`;
        avatarUrl = `${baseUrl}${path}`;
        console.log("🔵 Avatar URL normalized:", avatarUrl);
      }
    } else {
      avatarUrl = null;
    }
    
    return {
      id: user.id,
      firstName: user.profile?.firstName ?? null,
      lastName: user.profile?.lastName ?? null,
      city: user.profile?.city ?? null,
      province: user.profile?.province ?? null,
      district: user.profile?.district ?? null,
      neighborhood: user.profile?.neighborhood ?? null,
      addressLine: user.profile?.addressLine ?? null,
      postalCode: user.profile?.postalCode ?? null,
      avatarUrl,
      averageRating,
      totalRating,
      totalReviews: reviews.length,
      reviews,
    };
  } catch (error) {
    console.error("🔵 Error in getUserPublicProfile:", error);
    throw error;
  }
}





