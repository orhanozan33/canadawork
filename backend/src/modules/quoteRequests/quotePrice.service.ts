import { Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";

export async function recordQuotePrice(serviceSlug: string, amount: number, currency = "CAD") {
  await prisma.quotePrice.create({
    data: {
      serviceSlug,
      amount: new Prisma.Decimal(amount),
      currency,
    },
  });
}

export async function getAverageQuotePrice(serviceSlug: string) {
  const result = await prisma.quotePrice.aggregate({
    where: { serviceSlug },
    _avg: { amount: true },
  });
  return result._avg.amount ? Number(result._avg.amount) : null;
}

export async function getRecentQuotePrices(serviceSlug: string, limit = 3) {
  const rows = await prisma.quotePrice.findMany({
    where: { serviceSlug },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.map((row) => Number(row.amount));
}


