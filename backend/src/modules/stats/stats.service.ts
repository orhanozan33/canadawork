import { prisma } from "../../core/prisma";
import { Role, OfferStatus } from "@prisma/client";

export interface StatsData {
  totalListings: number;
  serviceCategories: number;
  professionals: number;
  completedJobs: number;
}

export interface DashboardStatsData {
  totalUsers: number;
  totalProviders: number;
  totalCustomers: number;
  totalCategories: number;
  totalServices: number;
  totalRequests: number;
  totalOffers: number;
  pendingOffers: number;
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

export async function getDashboardStats(): Promise<DashboardStatsData> {
  console.log("🔍 Fetching dashboard stats from database...");
  
  // Toplam kullanıcı sayısı
  const totalUsers = await prisma.user.count();
  console.log("👥 Total users:", totalUsers);

  // Toplam provider sayısı
  const totalProviders = await prisma.user.count({
    where: {
      role: Role.PROVIDER,
    },
  });
  console.log("🔧 Total providers:", totalProviders);

  // Toplam customer sayısı
  const totalCustomers = await prisma.user.count({
    where: {
      role: Role.CUSTOMER,
    },
  });
  console.log("👤 Total customers:", totalCustomers);

  // Toplam kategori sayısı (JobGroup)
  const totalCategories = await prisma.jobGroup.count({
    where: {
      isActive: true,
    },
  });
  console.log("📁 Total categories:", totalCategories);

  // Toplam hizmet sayısı (JobService) - Hem published hem unpublished say
  const totalServices = await prisma.jobService.count();
  console.log("🛠️ Total services (all):", totalServices);
  
  // Published hizmet sayısı (opsiyonel bilgi için)
  const publishedServices = await prisma.jobService.count({
    where: {
      isPublished: true,
    },
  });
  console.log("🛠️ Published services:", publishedServices);

  // Toplam ilan sayısı (QuoteRequest)
  const totalRequests = await prisma.quoteRequest.count();
  console.log("📋 Total requests:", totalRequests);

  // Toplam teklif sayısı
  const totalOffers = await prisma.offer.count();
  console.log("💼 Total offers:", totalOffers);

  // Bekleyen teklifler (SUBMITTED, UNDER_REVIEW) - PENDING enum'da yok
  const pendingOffers = await prisma.offer.count({
    where: {
      status: {
        in: [OfferStatus.SUBMITTED, OfferStatus.UNDER_REVIEW],
      },
    },
  });
  console.log("⏳ Pending offers:", pendingOffers);

  const result = {
    totalUsers,
    totalProviders,
    totalCustomers,
    totalCategories,
    totalServices,
    totalRequests,
    totalOffers,
    pendingOffers,
  };
  
  console.log("✅ Dashboard stats prepared:", result);
  return result;
}

