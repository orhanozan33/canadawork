/**
 * CA-15 nolu ilan için bildirim gönderme scripti
 */

import { prisma } from "../core/prisma";
import { Role, CategoryGroup } from "@prisma/client";
import { queueNotification } from "../modules/notifications/notification.service";
import { sendQuoteRequestEmailToProvider } from "../services/emailService";
import { env } from "../core/env";

async function sendNotificationForCA15() {
  try {
    console.log("🔍 CA-15 nolu ilan aranıyor...");

    // İlanı bul
    const quoteRequest = await prisma.quoteRequest.findUnique({
      where: { trackingCode: "CA-15" },
      include: {
        customer: {
          include: {
            profile: true,
          },
        },
        service: {
          include: {
            group: true,
          },
        },
        group: true,
      },
    });

    if (!quoteRequest) {
      console.error("❌ CA-15 nolu ilan bulunamadı!");
      return;
    }

    console.log("✅ İlan bulundu:", {
      id: quoteRequest.id.toString(),
      trackingCode: quoteRequest.trackingCode,
    });

    // Category group'u belirle
    const group = quoteRequest.group;
    const service = quoteRequest.service;
    
    let categoryGroup: CategoryGroup | null = null;
    if (group?.slug) {
      const slugToCategory: Record<string, CategoryGroup> = {
        temizlik: CategoryGroup.TEMIZLIK,
        tadilat: CategoryGroup.TADILAT,
        nakliyat: CategoryGroup.NAKLIYAT,
        tamirat: CategoryGroup.TAMIR,
        "ozel-ders": CategoryGroup.OZEL_DERS,
        organizasyon: CategoryGroup.ORGANIZASYON,
      };
      categoryGroup = slugToCategory[group.slug] || null;
    } else if (service?.group) {
      const serviceGroupSlug = service.group.slug;
      const slugToCategory: Record<string, CategoryGroup> = {
        temizlik: CategoryGroup.TEMIZLIK,
        tadilat: CategoryGroup.TADILAT,
        nakliyat: CategoryGroup.NAKLIYAT,
        tamirat: CategoryGroup.TAMIR,
        "ozel-ders": CategoryGroup.OZEL_DERS,
        organizasyon: CategoryGroup.ORGANIZASYON,
      };
      categoryGroup = slugToCategory[serviceGroupSlug] || null;
    }

    if (!categoryGroup) {
      console.error("❌ İlan için category group bulunamadı!");
      return;
    }

    // Provider'ları bul
    const providers = await prisma.user.findMany({
      where: {
        isActive: true,
        isEmployer: false,
        role: Role.PROVIDER,
        serviceAreas: {
          has: categoryGroup,
        },
        ...(quoteRequest.customerId
          ? {
              id: {
                not: quoteRequest.customerId,
              },
            }
          : {}),
      },
      select: { id: true, email: true, username: true },
    });

    if (!providers.length) {
      console.log("⚠️ Uygun provider bulunamadı!");
      return;
    }

    console.log(`📧 ${providers.length} provider'a bildirim gönderiliyor...`);

    // Payload oluştur (Prisma JsonValue formatında)
    const payload: Record<string, unknown> = {
      requestId: quoteRequest.id.toString(),
      quoteRequestId: quoteRequest.id.toString(),
      trackingCode: quoteRequest.trackingCode,
      serviceTitle: service?.name || group?.name || "Yeni İş Talebi",
      categoryLabel: group?.name || service?.group?.name || "Genel",
      note: quoteRequest.note || "",
      createdAt: quoteRequest.createdAt.toISOString(),
    };

    // Her provider'a bildirim ve e-posta gönder
    for (const provider of providers) {
      try {
        // In-app notification
        await queueNotification(provider.id, "IN_APP", "quote-request.new", payload);
        
        // E-posta gönder (e-posta adresi varsa)
        if (provider.email) {
          const serviceTitle = service?.name || group?.name || "Yeni İş Talebi";
          const categoryLabel = group?.name || service?.group?.name || "Genel";
          const description = quoteRequest.note || "";
          
          const locationParts: string[] = [];
          const address = quoteRequest.address as any;
          if (address?.city) locationParts.push(address.city);
          if (address?.district) locationParts.push(address.district);
          if (address?.neighborhood) locationParts.push(address.neighborhood);
          const location = locationParts.length > 0 ? locationParts.join(", ") : "";
          
          const budget = quoteRequest.offerPrice 
            ? `${quoteRequest.offerPrice} CAD`
            : undefined;
          
          const requestDate = quoteRequest.createdAt.toLocaleDateString("tr-TR", {
            year: "numeric",
            month: "long",
            day: "numeric",
          });
          
          const requestUrl = `${env.APP_URL}/ilan/${quoteRequest.trackingCode || quoteRequest.id}`;
          
          // Get provider's preferred language (default to "tr" since preferredLanguage column doesn't exist)
          // const providerUser = await prisma.user.findUnique({
          //   where: { id: provider.id },
          //   select: { preferredLanguage: true },
          // });
          const providerLanguage = "tr"; // Default to Turkish since preferredLanguage column doesn't exist in DB
          
          await sendQuoteRequestEmailToProvider(
            provider.email,
            provider.username,
            {
              providerName: provider.username || "Değerli Usta",
              serviceTitle,
              categoryLabel,
              description,
              location,
              budget,
              requestDate,
              trackingCode: quoteRequest.trackingCode || undefined,
              requestUrl,
            },
            providerLanguage
          );
        }
      } catch (error) {
        console.error(`❌ Provider ${provider.id} için hata:`, error);
      }
    }

    console.log("✅ Bildirimler başarıyla gönderildi!");
  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Script'i çalıştır
sendNotificationForCA15()
  .then(() => {
    console.log("✨ İşlem tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

