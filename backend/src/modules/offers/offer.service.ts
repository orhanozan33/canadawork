import { OfferStatus, QuoteRequestStatus, ServiceRequestStatus } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { queueNotification } from "../notifications/notification.service";
import { createServiceRequestFromQuote, deriveQuoteInputFromRecord } from "../quoteRequests/quoteRequest.service";
import { SubmitOfferInput } from "./offer.schema";

export async function submitOffer(providerId: string, input: SubmitOfferInput) {
  // requestId serviceRequestId, quoteRequestId veya trackingCode olabilir
  // Önce serviceRequestId olarak dene
  let serviceRequestId: string | null = null;
  
  // Önce direkt serviceRequestId olarak dene
  const directServiceRequest = await prisma.serviceRequest.findUnique({
    where: { id: input.requestId },
    select: { id: true },
  });
  
  if (directServiceRequest) {
    serviceRequestId = directServiceRequest.id;
  } else {
    // Bulunamadıysa, quoteRequestId veya trackingCode olabilir
    // QuoteRequest'ten serviceRequest'i bul
    let quoteRequest = null;
    
    // Önce sayısal ID olarak dene (quoteRequestId)
    if (/^\d+$/.test(input.requestId)) {
      try {
        quoteRequest = await prisma.quoteRequest.findUnique({
          where: { id: BigInt(input.requestId) },
          include: {
            serviceRequest: {
              select: {
                id: true,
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
      } catch {
        // BigInt'e çevrilemezse devam et
      }
    }
    
    // Hala bulunamadıysa, trackingCode olarak dene
    if (!quoteRequest) {
      quoteRequest = await prisma.quoteRequest.findFirst({
        where: { trackingCode: input.requestId },
        include: {
          serviceRequest: {
            select: {
              id: true,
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
    }
    
    if (quoteRequest) {
      if (quoteRequest.serviceRequest?.id) {
        serviceRequestId = quoteRequest.serviceRequest.id;
      } else {
        // serviceRequest yoksa, otomatik olarak oluştur
        if (!quoteRequest.customerId) {
          throw new Error("Bu ilan için müşteri bilgisi bulunamadı.");
        }
        const derivedInput = deriveQuoteInputFromRecord(quoteRequest);
        const createdServiceRequest = await createServiceRequestFromQuote({
          customerId: quoteRequest.customerId,
          trackingCode: quoteRequest.trackingCode,
          input: derivedInput,
          group: quoteRequest.group,
          service: quoteRequest.service,
        });
        if (!createdServiceRequest) {
          throw new Error("Hizmet talebi oluşturulamadı.");
        }
        serviceRequestId = createdServiceRequest.id;
        
        // QuoteRequest'i güncelle - serviceRequestId'yi ekle
        await prisma.quoteRequest.update({
          where: { id: quoteRequest.id },
          data: {
            serviceRequestId: createdServiceRequest.id,
            status: QuoteRequestStatus.IN_PROGRESS,
          },
        });
      }
    }
  }

  if (!serviceRequestId) {
    throw new Error("Request not found");
  }

  const existingPendingOffer = await prisma.offer.findFirst({
    where: {
      providerId,
      requestId: serviceRequestId,
      status: {
        in: [OfferStatus.SUBMITTED, OfferStatus.UNDER_REVIEW],
      },
    },
  });

  if (existingPendingOffer) {
    throw new Error("Bu ilana ait bekleyen teklifiniz varken yeni teklif veremezsiniz.");
  }

  const request = await prisma.serviceRequest.findUnique({
    where: { id: serviceRequestId },
    include: {
      customer: {
        select: {
          id: true,
          email: true,
          profile: true,
        },
      },
      service: true,
      offers: {
        where: {
          status: OfferStatus.APPROVED,
        },
        select: {
          id: true,
          providerId: true,
        },
      },
    },
  });

  if (!request || request.status !== ServiceRequestStatus.PUBLISHED) {
    throw new Error("Request not available for offers");
  }

  // Eğer ilan zaten başka bir provider'a verilmişse, yeni teklif kabul edilmez
  if (request.offers && request.offers.length > 0) {
    const approvedOffer = request.offers.find((offer) => offer.status === OfferStatus.APPROVED);
    if (approvedOffer && approvedOffer.providerId !== providerId) {
      throw new Error("Request not available for offers");
    }
  }

  if (request.customerId === providerId) {
    throw new Error("Cannot submit offer to own request");
  }

  const offer = await prisma.offer.create({
    data: {
      providerId,
      requestId: serviceRequestId,
      amount: input.amount,
      currency: input.currency ?? "CAD",
      message: input.message,
      status: OfferStatus.SUBMITTED,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
    },
    include: {
      provider: {
        select: {
          id: true,
          email: true,
          profile: true,
        },
      },
      request: true,
    },
  });

  if (request.customerId) {
    const payload = {
      offerId: offer.id,
      requestId: request.id,
      requestTitle: request.title,
      amount: offer.amount,
      currency: offer.currency,
      providerName: offer.provider.profile
        ? `${offer.provider.profile.firstName ?? ""} ${offer.provider.profile.lastName ?? ""}`.trim() || undefined
        : undefined,
      submittedAt: offer.submittedAt?.toISOString() ?? new Date().toISOString(),
    };

    await Promise.all([
      queueNotification(request.customerId, "IN_APP", "offer.received", payload),
      queueNotification(request.customerId, "EMAIL", "offer.received", payload),
    ]);
  }

  return offer;
}

export function listProviderOffers(providerId: string) {
  try {
    return prisma.offer.findMany({
      where: { providerId },
      include: {
        request: {
          include: {
            service: {
              include: {
                category: true,
              },
            },
            customer: {
              include: {
                profile: true,
              },
            },
            offers: {
              select: {
                id: true,
                providerId: true,
                amount: true,
                status: true,
              },
            },
            quoteRequests: true,
            _count: {
              select: {
                offers: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("listProviderOffers failed:", error);
    throw error;
  }
}

export function listOffersForRequest(requestId: string) {
  return prisma.offer.findMany({
    where: { requestId },
    include: {
      provider: {
        include: {
          profile: true,
        },
      },
    },
    orderBy: { submittedAt: "asc" },
  });
}

export function listOffersPendingReview() {
  return prisma.offer.findMany({
    where: { status: OfferStatus.SUBMITTED },
    include: { request: true, provider: true },
    orderBy: { submittedAt: "asc" },
  });
}

export function listAllOffers() {
  return prisma.offer.findMany({
    include: {
      provider: {
        include: {
          profile: true,
        },
      },
      request: {
        include: {
          service: {
            include: {
              category: true,
            },
          },
          customer: {
            include: {
              profile: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function deleteOffer(id: string, userId?: string): Promise<void> {
  const offer = await prisma.offer.findUnique({
    where: { id },
    include: {
      provider: true,
      request: true,
    },
  });

  if (!offer) {
    throw new Error("Offer not found");
  }

  // Admin değilse, sadece kendi teklifini silebilir
  if (userId && offer.providerId !== userId) {
    throw new Error("Offer not found");
  }

  await prisma.offer.delete({
    where: { id },
  });
}

export function adminReviewOffer(id: string, status: OfferStatus, adminNote?: string) {
  return prisma.offer.update({
    where: { id },
    data: {
      status,
      adminNote,
      reviewedAt: new Date(),
    },
  });
}

export async function customerDecision(offerId: string, customerId: string, decision: OfferStatus.APPROVED | OfferStatus.DECLINED) {
  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    include: {
      request: true,
      provider: {
        select: {
          id: true,
          email: true,
          profile: true,
        },
      },
    },
  });

  if (!offer || offer.request.customerId !== customerId) {
    throw new Error("Offer not found for customer");
  }

  if (![OfferStatus.APPROVED, OfferStatus.UNDER_REVIEW, OfferStatus.SUBMITTED].includes(offer.status)) {
    throw new Error("Offer not reviewable");
  }

  const operations = [] as Parameters<typeof prisma.$transaction>[0];
  let pendingOffersToDecline: Array<{ id: string; providerId: string; submittedAt: Date | null; amount: number; currency: string }> = [];

  operations.push(
    prisma.offer.update({
      where: { id: offerId },
      data: {
        status: decision,
      },
    }),
  );

  if (decision === OfferStatus.APPROVED) {
    const pendingOffers = await prisma.offer.findMany({
      where: {
        requestId: offer.requestId,
        id: {
          not: offerId,
        },
        status: {
          in: [OfferStatus.SUBMITTED, OfferStatus.UNDER_REVIEW],
        },
      },
      select: {
        id: true,
        providerId: true,
        submittedAt: true,
        amount: true,
        currency: true,
      },
    });
    pendingOffersToDecline = pendingOffers.map((item) => ({
      id: item.id,
      providerId: item.providerId,
      submittedAt: item.submittedAt,
      amount: item.amount,
      currency: item.currency,
    }));
    operations.push(
      prisma.offer.updateMany({
        where: {
          requestId: offer.requestId,
          id: {
            not: offerId,
          },
          status: {
            in: [OfferStatus.SUBMITTED, OfferStatus.UNDER_REVIEW],
          },
        },
        data: {
          status: OfferStatus.DECLINED,
        },
      }),
      prisma.serviceRequest.update({
        where: { id: offer.requestId },
        data: {
          status: ServiceRequestStatus.CLOSED,
        },
      }),
      prisma.quoteRequest.updateMany({
        where: { serviceRequestId: offer.requestId },
         data: {
           status: QuoteRequestStatus.COMPLETED,
           updatedAt: new Date(),
         },
      }),
    );
  } else {
    operations.push(
      prisma.serviceRequest.update({
        where: { id: offer.requestId },
        data: {
          status: ServiceRequestStatus.PUBLISHED,
          publishedAt: new Date(),
        },
      }),
      prisma.quoteRequest.updateMany({
        where: { serviceRequestId: offer.requestId },
        data: {
          status: QuoteRequestStatus.IN_PROGRESS,
          updatedAt: new Date(),
        },
      }),
    );
  }

  const [updatedOffer] = await prisma.$transaction(operations);

  if (offer.providerId) {
    const basePayload = {
      offerId,
      requestId: offer.requestId,
      requestTitle: offer.request.title,
      trackingCode: offer.request.trackingCode,
      decision,
      amount: offer.amount,
      currency: offer.currency,
      submittedAt: updatedOffer.submittedAt?.toISOString() ?? new Date().toISOString(),
      customerId,
      providerId: offer.providerId,
    } satisfies Record<string, unknown>;

    if (decision === OfferStatus.APPROVED) {
      await Promise.all([
        queueNotification(offer.providerId, "IN_APP", "offer.awarded", {
          ...basePayload,
          message: "Tebrikler! İş sizindir. Müşteri ile iletişime geçin.",
        }),
        queueNotification(offer.providerId, "EMAIL", "offer.awarded", {
          ...basePayload,
          message: "Tebrikler! İş sizindir. Müşteri ile iletişime geçin.",
        }),
        queueNotification(customerId, "IN_APP", "offer.awarded.customer", {
          ...basePayload,
          message: "Teklifi başarıyla verdiniz. Sağlayıcı ile iletişime geçebilirsiniz.",
        }),
      ]);
    } else if (decision === OfferStatus.DECLINED) {
      await Promise.all([
        queueNotification(offer.providerId, "IN_APP", "offer.declined", {
          ...basePayload,
          message: "Üzgünüz, teklifiniz uygun görülmedi.",
        }),
      ]);
    }
  }

  if (decision === OfferStatus.APPROVED && pendingOffersToDecline.length) {
    await Promise.all(
      pendingOffersToDecline
        .filter((item) => item.providerId)
        .map((item) =>
          queueNotification(item.providerId, "IN_APP", "offer.declined", {
            offerId: item.id,
            requestId: offer.requestId,
            requestTitle: offer.request.title,
            trackingCode: offer.request.trackingCode,
            decision: OfferStatus.DECLINED,
            amount: item.amount,
            currency: item.currency,
            submittedAt: item.submittedAt?.toISOString() ?? new Date().toISOString(),
            customerId,
            providerId: item.providerId,
            message: "Üzgünüz, teklifiniz uygun görülmedi.",
          }),
        ),
    );
  }

  return updatedOffer;
}

