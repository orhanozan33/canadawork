import { prisma } from "../../core/prisma";
import { Role } from "@prisma/client";

export interface StatsData {
  totalListings: number;
  serviceCategories: number;
  professionals: number;
  completedJobs: number;
}

export async function getStats(): Promise<StatsData> {
  // Toplam İlan: Toplam quote request sayısı
  const totalListings = await prisma.quoteRequest.count();

  // Hizmet Kategorisi: Toplam aktif ve yayınlanmış alt hizmet (JobService) sayısı
  const serviceCategories = await prisma.jobService.count({
    where: {
      isPublished: true,
      group: {
        isActive: true,
      },
    },
  });

  // Profesyonel: Aktif provider sayısı
  const professionals = await prisma.user.count({
    where: {
      role: Role.PROVIDER,
      isActive: true,
    },
  });

  // Tamamlanan İş: Onaylanmış tekliflerin sayısı (APPROVED offers)
  // Onaylanmış bir teklif = tamamlanmış bir iş anlamına gelir
  const completedJobs = await prisma.offer.count({
    where: {
      status: "APPROVED",
    },
  });

  return {
    totalListings,
    serviceCategories,
    professionals,
    completedJobs,
  };
}

