import { CategoryFeatureCardType, type CategoryGroup, type Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";
import type { CreateFeatureCardInput, UpdateFeatureCardInput } from "./featureCard.schema";

function normalizeImageUrl(value?: string | null) {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

export async function listPublicFeatureCards(categoryGroup: CategoryGroup) {
  const [popular, list] = await Promise.all([
    prisma.categoryFeatureCard.findMany({
      where: { categoryGroup, cardType: CategoryFeatureCardType.POPULAR },
      orderBy: { order: "asc" },
    }),
    prisma.categoryFeatureCard.findMany({
      where: { categoryGroup, cardType: CategoryFeatureCardType.LIST },
      orderBy: { order: "asc" },
    }),
  ]);

  return { popular, list };
}

export async function listAdminFeatureCards(params: { categoryGroup?: CategoryGroup; cardType?: CategoryFeatureCardType }) {
  const { categoryGroup, cardType } = params;
  const cards = await prisma.categoryFeatureCard.findMany({
    where: {
      ...(categoryGroup !== undefined ? { categoryGroup } : {}),
      ...(cardType !== undefined ? { cardType } : {}),
    },
    orderBy: [
      { categoryGroup: "asc" },
      { cardType: "asc" },
      { order: "asc" },
    ],
  });

  return cards;
}

export async function createFeatureCard(payload: CreateFeatureCardInput) {
  const cardType = payload.cardType ?? CategoryFeatureCardType.POPULAR;

  const data: Prisma.CategoryFeatureCardCreateInput = {
    categoryGroup: payload.categoryGroup,
    title: payload.title,
    description: payload.description?.trim() || null,
    imageUrl: normalizeImageUrl(payload.imageUrl),
    cardType: cardType,
    order: payload.order ?? 0,
  };

  if (payload.order === undefined) {
    const maxOrder = await prisma.categoryFeatureCard.aggregate({
      where: { categoryGroup: data.categoryGroup, cardType: data.cardType },
      _max: { order: true },
    });
    data.order = ((maxOrder._max.order ?? -1) as number) + 1;
  } else if (payload.order === 0) {
    // Eğer order=0 ile kart ekleniyorsa, aynı kategorideki diğer kartların order'ını artır
    // Prisma'da updateMany ile increment kullanılamaz, bu yüzden önce kartları bulup sonra güncelliyoruz
    const existingCards = await prisma.categoryFeatureCard.findMany({
      where: {
        categoryGroup: data.categoryGroup,
        cardType: data.cardType,
        order: { gte: 0 },
      },
    });
    
    // Her kartın order'ını 1 artır
    for (const card of existingCards) {
      await prisma.categoryFeatureCard.update({
        where: { id: card.id },
        data: { order: card.order + 1 },
      });
    }
  }

  return prisma.categoryFeatureCard.create({ data });
}

export async function updateFeatureCard(id: string, payload: UpdateFeatureCardInput) {
  const data: Prisma.CategoryFeatureCardUpdateInput = {};

  if (payload.title !== undefined) {
    data.title = payload.title;
  }
  if (payload.description !== undefined) {
    const trimmed = payload.description?.trim();
    data.description = trimmed && trimmed.length ? trimmed : null;
  }
  if (payload.imageUrl !== undefined) {
    data.imageUrl = normalizeImageUrl(payload.imageUrl);
  }
  if (payload.cardType !== undefined) {
    data.cardType = payload.cardType;
  }
  if (payload.categoryGroup !== undefined) {
    data.categoryGroup = payload.categoryGroup;
  }
  if (payload.order !== undefined) {
    data.order = payload.order;
  }

  return prisma.categoryFeatureCard.update({
    where: { id },
    data,
  });
}

export async function deleteFeatureCard(id: string) {
  await prisma.categoryFeatureCard.delete({ where: { id } });
}

export async function updateFeatureCardOrders(updates: Array<{ id: string; order: number }>) {
  await prisma.$transaction(
    updates.map(({ id, order }) =>
      prisma.categoryFeatureCard.update({
        where: { id },
        data: { order },
      }),
    ),
  );
}

