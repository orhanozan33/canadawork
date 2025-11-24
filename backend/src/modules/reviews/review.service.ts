import { prisma } from "../../core/prisma";

export interface CreateReviewInput {
  revieweeId: string;
  rating: number;
  comment?: string | null;
  offerId?: string | null;
}

/**
 * Yeni bir yorum oluştur
 */
export async function createReview(reviewerId: string, input: CreateReviewInput) {
  // Rating 1-10 arası olmalı
  if (input.rating < 1 || input.rating > 10) {
    throw new Error("Rating must be between 1 and 10");
  }

  // Aynı kullanıcı kendine yorum yapamaz
  if (reviewerId === input.revieweeId) {
    throw new Error("You cannot review yourself");
  }

  // Reviewee'nin var olduğunu kontrol et
  const reviewee = await prisma.user.findUnique({
    where: { id: input.revieweeId },
    select: { id: true },
  });

  if (!reviewee) {
    throw new Error("User not found");
  }

  // Eğer offerId varsa, aynı offer için daha önce yorum yapılmış mı kontrol et
  if (input.offerId) {
    const existingReview = await prisma.review.findUnique({
      where: {
        reviewerId_revieweeId_offerId: {
          reviewerId,
          revieweeId: input.revieweeId,
          offerId: input.offerId,
        },
      },
    });

    if (existingReview) {
      throw new Error("You have already reviewed this user for this offer");
    }
  } else {
    // offerId yoksa, genel bir yorum kontrolü yap (isteğe bağlı - şimdilik kaldırıyoruz)
    // Çünkü aynı kullanıcıya birden fazla yorum yapılabilir (farklı işler için)
  }

  // Yorumu oluştur
  const review = await prisma.review.create({
    data: {
      reviewerId,
      revieweeId: input.revieweeId,
      rating: input.rating,
      comment: input.comment ?? null,
      offerId: input.offerId ?? null,
    },
    include: {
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
    },
  });

  // Kullanıcının ortalama puanını güncelle
  await updateUserAverageRating(input.revieweeId);

  return review;
}

/**
 * Kullanıcının ortalama puanını hesapla ve güncelle
 */
async function updateUserAverageRating(userId: string) {
  const reviews = await prisma.review.findMany({
    where: { revieweeId: userId },
    select: { rating: true },
  });

  if (reviews.length === 0) {
    return;
  }

  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = totalRating / reviews.length;

  // Profile'da averageRating ve reviewCount alanları yok, bu yüzden User model'ine eklemeliyiz
  // Şimdilik sadece hesaplıyoruz, güncelleme yapmıyoruz
  // TODO: User model'ine averageRating ve reviewCount ekle
}

/**
 * Kullanıcının ortalama puanını hesapla
 */
export async function calculateAverageRating(userId: string): Promise<number | null> {
  try {
    const reviews = await prisma.review.findMany({
      where: { revieweeId: userId },
      select: { rating: true },
    });

    if (reviews.length === 0) {
      return null;
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    return totalRating / reviews.length;
  } catch (error) {
    // Review tablosu yoksa veya başka bir hata varsa null döndür
    console.error("Error calculating average rating (table might not exist):", error);
    return null;
  }
}

/**
 * Kullanıcının toplam puanını hesapla
 */
export async function calculateTotalRating(userId: string): Promise<number> {
  try {
    const reviews = await prisma.review.findMany({
      where: { revieweeId: userId },
      select: { rating: true },
    });

    return reviews.reduce((sum, review) => sum + review.rating, 0);
  } catch (error) {
    console.error("Error calculating total rating (table might not exist):", error);
    return 0;
  }
}

/**
 * Kullanıcının yorumlarını getir
 */
export async function getReviewsForUser(userId: string) {
  const reviews = await prisma.review.findMany({
    where: { revieweeId: userId },
    include: {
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
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    commenterName: review.reviewer.profile
      ? `${review.reviewer.profile.firstName} ${review.reviewer.profile.lastName}`.trim()
      : null,
    createdAt: review.createdAt.toISOString(),
  }));
}

