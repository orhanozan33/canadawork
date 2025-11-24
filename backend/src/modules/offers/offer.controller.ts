import type { Response } from "express";
import { OfferStatus } from "@prisma/client";
import { type AuthenticatedRequest } from "../../middleware/authGuard";
import {
  adminReviewOffer,
  customerDecision,
  deleteOffer,
  listAllOffers,
  listOffersForRequest,
  listOffersPendingReview,
  listProviderOffers,
  submitOffer,
} from "./offer.service";
import { customerDecisionSchema, reviewOfferSchema, submitOfferSchema } from "./offer.schema";

const extractContactRecord = (value: unknown): Record<string, unknown> | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
};

const extractPlainRecord = (value: unknown): Record<string, unknown> | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
};

const extractFieldsFromData = (value: unknown): Record<string, unknown> | null => {
  const record = extractPlainRecord(value);
  if (!record) {
    return null;
  }
  const fieldsValue = record.fields;
  if (!fieldsValue || typeof fieldsValue !== "object" || Array.isArray(fieldsValue)) {
    return null;
  }
  return fieldsValue as Record<string, unknown>;
};

const toIsoString = (value: unknown): string | null => {
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string") {
    return value;
  }
  return null;
};

const toNumberOrNull = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (value && typeof value === "object" && "toNumber" in value && typeof (value as { toNumber: () => number }).toNumber === "function") {
    try {
      const parsed = (value as { toNumber: () => number }).toNumber();
      return Number.isFinite(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
};

const normalizeContact = (contactRecord: Record<string, unknown> | null) => {
  if (!contactRecord) {
    return { preference: null, phone: null, email: null, preferredValue: null };
  }
  const preferenceValue =
    (typeof contactRecord.preference === "string" && contactRecord.preference) ||
    (typeof contactRecord.contactPreference === "string" && contactRecord.contactPreference) ||
    null;
  const phoneValue = typeof contactRecord.phone === "string" ? contactRecord.phone : null;
  const emailValue = typeof contactRecord.email === "string" ? contactRecord.email : null;
  const preferredValue =
    (typeof contactRecord.preferredValue === "string" && contactRecord.preferredValue) ||
    (typeof contactRecord.preferredContact === "string" && contactRecord.preferredContact) ||
    null;
  return {
    preference: preferenceValue ? preferenceValue.toLowerCase() : null,
    phone: phoneValue,
    email: emailValue,
    preferredValue,
  };
};

const resolveContactDisplayValue = (contact: {
  preference: string | null;
  phone: string | null;
  email: string | null;
  preferredValue: string | null;
}): string | null => {
  if (contact.preference === "phone") {
    return contact.preferredValue ?? contact.phone ?? null;
  }
  if (contact.preference === "email") {
    return contact.preferredValue ?? contact.email ?? null;
  }
  return contact.preferredValue ?? contact.phone ?? contact.email ?? null;
};

export const OfferController = {
  submit: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const payload = submitOfferSchema.parse(req.body);

    try {
      const offer = await submitOffer(req.user.id, payload);
      res.status(201).json({ offer });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Unable to submit offer" });
    }
  },

  providerList: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const offers = await listProviderOffers(req.user.id);
      return res.json({
        offers: offers.map((offer) => {
        const request = (offer as any).request;
        const primaryQuote = request?.quoteRequests?.[0] ?? null;
        const trackingCode = primaryQuote?.trackingCode ?? null;
        const customerProfile = request?.customer?.profile;
        const customerName = customerProfile
          ? `${customerProfile.firstName ?? ""} ${customerProfile.lastName ?? ""}`.trim() || null
          : null;
        const contactRecord = extractContactRecord(primaryQuote?.contact ?? null);
        const normalizedContact = normalizeContact(contactRecord);
        const contactValue = resolveContactDisplayValue(normalizedContact);
        const fieldsDataRecord = extractPlainRecord(primaryQuote?.fieldsData ?? null);
        const fieldsRecord = extractFieldsFromData(primaryQuote?.fieldsData ?? null);
        const offerCount = request?._count?.offers ?? 0;
        const awardedOffer = request?.offers?.find((item: { status: OfferStatus }) => item.status === OfferStatus.APPROVED) ?? null;
        const awardedAmount = awardedOffer ? Number(awardedOffer.amount) : null;
        const awardedOfferId = awardedOffer?.id ?? null;
        const awardedProviderId = awardedOffer?.providerId ?? null;
        const addressRecord = extractPlainRecord(primaryQuote?.address ?? null);
        return {
          id: offer.id,
          requestId: offer.requestId,
          amount: Number(offer.amount),
          currency: offer.currency,
          status: offer.status,
          submittedAt: offer.submittedAt?.toISOString() ?? null,
          message: offer.message ?? null,
          requestTitle: request?.title ?? request?.service?.title ?? null,
          requestStatus: request?.status ?? null,
          trackingCode,
          customer: request?.customer
            ? {
                id: request.customer.id,
                name: customerName,
              }
            : null,
          contactPreference: normalizedContact.preference,
          contactValue,
          contactPhone: normalizedContact.phone,
          contactEmail: normalizedContact.email,
          service: request?.service
            ? {
                id: request.service.id,
                title: request.service.title,
                category: request.service.category?.title ?? null,
              }
            : null,
          metrics: {
            offerCount,
            awardedAmount,
            awardedOfferId,
            awardedProviderId,
          },
          requestDetails: primaryQuote
            ? {
                title:
                  request?.title ??
                  (typeof fieldsDataRecord?.adTitle === "string" ? (fieldsDataRecord.adTitle as string) : null) ??
                  primaryQuote.serviceLabel ??
                  primaryQuote.categoryLabel ??
                  null,
                status: request?.status ?? primaryQuote.status ?? null,
                scheduleStart: toIsoString(primaryQuote.scheduleStart ?? null),
                scheduleEnd: toIsoString(primaryQuote.scheduleEnd ?? null),
                offerPrice: toNumberOrNull(primaryQuote.offerPrice ?? null),
                note: primaryQuote.note ?? null,
                contact: normalizedContact,
                address: addressRecord,
                fields: {
                  ...fieldsRecord,
                  offerCount,
                },
              }
            : null,
        };
      }),
    });
    } catch (error) {
      console.error("Provider offers fetch failed", error);
      return res.status(500).json({ 
        message: "Teklifler yüklenemedi. Lütfen tekrar deneyin.",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },

  requestOffers: async (req: AuthenticatedRequest, res: Response) => {
    const offers = await listOffersForRequest(req.params.requestId);
    res.json({ offers });
  },

  adminQueue: async (_req: AuthenticatedRequest, res: Response) => {
    const offers = await listOffersPendingReview();
    res.json({ offers });
  },

  adminList: async (_req: AuthenticatedRequest, res: Response) => {
    const offers = await listAllOffers();
    // Decimal amount'ları number'a çevir
    const normalizedOffers = offers.map((offer: any) => ({
      ...offer,
      amount: offer.amount 
        ? (typeof offer.amount === 'object' && offer.amount !== null && 'toNumber' in offer.amount 
            ? (offer.amount as any).toNumber() 
            : typeof offer.amount === 'number' 
            ? offer.amount 
            : typeof offer.amount === 'string' 
            ? parseFloat(offer.amount) 
            : null)
        : null,
    }));
    res.json({ offers: normalizedOffers });
  },

  delete: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ message: "Teklif kimliği gerekli" });
    }

    try {
      // Admin ise userId kontrolünü atla
      const isAdmin = req.user.role === "ADMIN" || req.user.role === "SUPER_ADMIN";
      await deleteOffer(id, isAdmin ? undefined : req.user.id);
      return res.status(204).send();
    } catch (error) {
      if (error instanceof Error && error.message === "Offer not found") {
        return res.status(404).json({ message: "Teklif bulunamadı" });
      }
      console.error("Offer delete failed", error);
      return res.status(500).json({ message: "Teklif silinemedi" });
    }
  },

  adminReview: async (req: AuthenticatedRequest, res: Response) => {
    const payload = reviewOfferSchema.parse(req.body);
    const statusMap: Record<string, OfferStatus> = {
      UNDER_REVIEW: OfferStatus.UNDER_REVIEW,
      APPROVED: OfferStatus.APPROVED,
      DECLINED: OfferStatus.DECLINED,
    };

    const offer = await adminReviewOffer(req.params.id, statusMap[payload.status], payload.adminNote);
    res.json({ offer });
  },

  customerDecision: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const payload = customerDecisionSchema.parse(req.body);
    const decisionMap: Record<string, OfferStatus> = {
      APPROVED: OfferStatus.APPROVED,
      DECLINED: OfferStatus.DECLINED,
    };

    try {
      const offer = await customerDecision(req.params.id, req.user.id, decisionMap[payload.decision]);
      res.json({ offer });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Unable to update offer" });
    }
  },
};

