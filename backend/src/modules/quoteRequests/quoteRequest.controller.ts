import { Prisma } from "@prisma/client";
import { z } from "zod";
import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../middleware/authGuard";
import { getAverageQuotePrice, getRecentQuotePrices, recordQuotePrice } from "./quotePrice.service";
import {
  createQuoteRequestRecord,
  listQuoteRequestsByCustomer,
  listQuoteRequestsForProvider,
  updateQuoteRequestActiveState,
  acceptQuoteRequestFixedPrice,
  getQuoteRequestForCustomer,
  getQuoteRequestPublic,
  updateQuoteRequestDetails,
  cancelQuoteRequest,
  type UpdateQuoteRequestDetailsInput,
  type QuoteRequestCustomerRecord,
} from "./quoteRequest.service";

function generateTrackingCode() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const random = Math.floor(Math.random() * 900000 + 100000);
  return `T-${year}${month}-${random}`;
}

function normalizeSlug(value?: string | null) {
  if (!value) return undefined;
  return value.trim().toLowerCase();
}

function parseOfferPrice(raw: unknown) {
  if (raw === null || raw === undefined || raw === "") {
    return null;
  }
  const parsed = typeof raw === "number" ? raw : Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

type QuoteRequestWithRelations = QuoteRequestCustomerRecord;

export function extractObject(value: Prisma.JsonValue | null | undefined): Record<string, unknown> | null {
  if (!value) {
    return null;
  }
  if (Array.isArray(value) || typeof value !== "object") {
    return null;
  }
  return value as Record<string, unknown>;
}

/**
 * Fields içindeki değerleri çevir (Türkçe → İngilizce)
 */
function translateFieldValue(value: unknown, language: string = "en"): unknown {
  if (language === "tr") {
    return value; // Türkçe ise çevirme
  }
  
  if (typeof value !== "string" || !value.trim()) {
    return value;
  }

  // translationService'den basit çeviri sözlüğünü kullan
  const { translationService } = require("../../services/translationService");
  try {
    const translated = translationService.getSimpleTranslation(value, language, "tr");
    return translated || value;
  } catch (error) {
    console.warn("Translation error for value:", value, error);
    return value;
  }
}

/**
 * Fields objesindeki tüm değerleri çevir
 */
function translateFields(fields: Record<string, unknown> | null, language: string = "en"): Record<string, unknown> | null {
  if (!fields || typeof fields !== "object" || Array.isArray(fields)) {
    return fields;
  }

  const translated: Record<string, unknown> = {};
  
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value === "string") {
      translated[key] = translateFieldValue(value, language);
    } else if (Array.isArray(value)) {
      translated[key] = value.map(item => 
        typeof item === "string" ? translateFieldValue(item, language) : item
      );
    } else if (value && typeof value === "object" && !Array.isArray(value)) {
      // Nested object - recursive translate
      translated[key] = translateFields(value as Record<string, unknown>, language);
    } else {
      translated[key] = value;
    }
  }
  
  return translated;
}

export function mapQuoteRequestRecord(record: QuoteRequestWithRelations, language: string = "en") {
  try {
    const fields = extractObject(record.fieldsData);
    const address = extractObject(record.address);
    const contact = extractObject(record.contact);

  // Fields içindeki değerleri çevir
  const translatedFields = translateFields(fields, language);

  const serviceLabelValue = fields && typeof fields.serviceLabel === "string" ? (fields.serviceLabel as string) : null;
  const serviceNameValue = fields && typeof fields.serviceName === "string" ? (fields.serviceName as string) : null;
  const categoryLabelValue =
    fields && typeof fields.categoryLabel === "string" ? (fields.categoryLabel as string) : null;

  const serviceLabel = record.service?.name ?? serviceLabelValue ?? serviceNameValue;
  const categoryLabel = record.group?.name ?? categoryLabelValue ?? null;

  const offers = record.serviceRequest?.offers?.map((offer) => {
    const providerName = offer.provider?.profile
      ? `${offer.provider.profile.firstName ?? ""} ${offer.provider.profile.lastName ?? ""}`.trim()
      : null;
    return {
      id: offer.id,
      amount: Number(offer.amount),
      currency: offer.currency,
      status: offer.status,
      message: offer.message ?? null,
      submittedAt: offer.submittedAt?.toISOString() ?? null,
      providerId: offer.providerId,
      providerName: providerName && providerName.length ? providerName : null,
    };
  }) ?? [];

  const customerName = record.customer?.profile
    ? `${record.customer.profile.firstName ?? ""} ${record.customer.profile.lastName ?? ""}`.trim()
    : record.customer?.email ?? null;

    return {
      id: record.id ? (typeof record.id === "bigint" ? record.id.toString() : String(record.id)) : "",
      trackingCode: record.trackingCode,
      status: record.status,
      createdAt: record.createdAt?.toISOString() ?? new Date().toISOString(),
      updatedAt: record.updatedAt?.toISOString() ?? new Date().toISOString(),
      serviceLabel,
      categoryLabel,
      scheduleStart: record.scheduleStart?.toISOString() ?? null,
      scheduleEnd: record.scheduleEnd?.toISOString() ?? null,
      offerType: record.offerType,
      offerPrice: record.offerPrice ? Number(record.offerPrice) : null,
      address,
      contact,
      fields: translatedFields ?? fields,
      note: record.note ?? null,
      serviceRequest: record.serviceRequest
        ? {
            id: String(record.serviceRequest.id),
            status: record.serviceRequest.status,
            title: record.serviceRequest.title,
            publishedAt: record.serviceRequest.publishedAt?.toISOString() ?? null,
          }
        : null,
      offers,
      customerName: customerName && customerName.length ? customerName : null,
      customerId: record.customerId ?? null,
    };
  } catch (error) {
    console.error("mapQuoteRequestRecord failed:", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      recordId: record?.id,
    });
    throw error;
  }
}

export class QuoteRequestController {
  static async create(req: AuthenticatedRequest, res: Response) {
    try {
      const payload = req.body ?? {};
      const trackingCode = generateTrackingCode();

      const serviceSlug = normalizeSlug(payload?.serviceSlug ?? payload?.serviceId ?? undefined);
      const groupSlug = normalizeSlug(
        payload?.categoryGroup ?? payload?.categorySlug ?? payload?.categoryId ?? undefined,
      );

      const offerType = payload?.offer?.type;
      const rawPrice = payload?.offer?.price;
      const currency = payload?.offer?.currency ?? "CAD";
      const numericPrice = parseOfferPrice(rawPrice);

      if (offerType === "give" && numericPrice && serviceSlug) {
        await recordQuotePrice(serviceSlug, numericPrice, currency);
      }

      const created = await createQuoteRequestRecord({
        trackingCode,
        customerId: req.user?.id ?? null,
        groupSlug,
        categoryLabel: payload?.categoryLabel ?? payload?.categoryName ?? null,
        serviceSlug,
        serviceLabel: payload?.serviceLabel ?? payload?.serviceName ?? null,
        adTitle: payload?.adTitle ?? null,
        adDescription: payload?.adDescription ?? null,
        schedule: payload?.schedule ?? null,
        address: payload?.address ?? null,
        contact: payload?.contact ?? null,
        offer: payload?.offer ?? null,
        fields: payload?.fields ?? null,
        source: payload?.source ?? "quote-panel",
      });

      const averagePrice = serviceSlug ? await getAverageQuotePrice(serviceSlug) : null;

      return res.status(201).json({
        id: created.id.toString(),
        trackingCode,
        averagePrice,
      });
    } catch (error) {
      console.error("Quote request create failed", error);
      return res.status(500).json({
        message: "Talep kaydedilemedi. Lütfen tekrar deneyin.",
      });
    }
  }

  static async mine(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      console.log("📋 mine called for user:", req.user.id);
      const trackingCode = typeof req.query.trackingCode === "string" ? req.query.trackingCode.trim() : null;
      
      console.log("🔍 Fetching quote requests for customer:", req.user.id);
      const records = await listQuoteRequestsByCustomer(req.user.id);
      console.log("✅ Found quote requests:", records.length);
      let filteredRecords = records;
      
      if (trackingCode) {
        filteredRecords = records.filter((record) => record.trackingCode === trackingCode);
        console.log("🔍 Filtered by trackingCode:", filteredRecords.length);
      }
      
      const language = (req.query.language as string) || (req.headers["accept-language"]?.split(",")[0]?.split("-")[0]) || "en";
      const requests = filteredRecords.map((record) => {
        try {
          return mapQuoteRequestRecord(record, language);
        } catch (error) {
          console.error("❌ Error mapping quote request record:", {
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
            recordId: record?.id,
          });
          // Hatalı kaydı atla, diğerlerini döndür
          return null;
        }
      }).filter((req): req is NonNullable<typeof req> => req !== null);

      console.log("✅ Mapped requests:", requests.length);
      return res.json({ requests });
    } catch (error) {
      console.error("❌ Quote requests mine failed", {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        userId: req.user?.id,
        query: req.query,
      });
      return res.status(500).json({ 
        message: "İlanlar yüklenemedi. Lütfen tekrar deneyin.",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }

  static async feed(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (req.user.role !== "PROVIDER" && req.user.role !== "ADMIN" && req.user.role !== "SUPER_ADMIN") {
      return res.status(403).json({ message: "Yetkisiz işlem" });
    }

    try {
      const trackingCode = typeof req.query.trackingCode === "string" ? req.query.trackingCode.trim() : null;
      
      const records = await listQuoteRequestsForProvider(req.user.id);
      let filteredRecords = records;
      
      if (trackingCode) {
        filteredRecords = records.filter((record) => record.trackingCode === trackingCode);
      }
      
      const requests = filteredRecords.map(mapQuoteRequestRecord);
      return res.json({ requests });
    } catch (error) {
      console.error("Quote requests feed failed", error);
      return res.status(500).json({ 
        message: "İlanlar yüklenemedi. Lütfen tekrar deneyin.",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }

  static async updateStatus(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const idParam = req.params.id;
    if (!idParam) {
      return res.status(400).json({ message: "İlan kimliği gerekli" });
    }

    let requestId: bigint;
    try {
      requestId = BigInt(idParam);
    } catch {
      return res.status(400).json({ message: "Geçersiz ilan kimliği" });
    }

    const schema = z.object({ active: z.boolean() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Geçersiz istek", errors: parsed.error.flatten().fieldErrors });
    }

    try {
      const updated = await updateQuoteRequestActiveState({
        id: requestId,
        userId: req.user.id,
        active: parsed.data.active,
      });
      const language = (req.query.language as string) || (req.headers["accept-language"]?.split(",")[0]?.split("-")[0]) || "en";
      return res.json({ request: mapQuoteRequestRecord(updated, language) });
    } catch (error) {
      if (error instanceof Error && error.message === "Quote request not found") {
        return res.status(404).json({ message: "İlan bulunamadı" });
      }
      console.error("Quote request status update failed", error);
      return res.status(500).json({ message: "İlan durumu güncellenemedi" });
    }
  }

  static async acceptFixedPrice(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (req.user.role !== "PROVIDER" && req.user.role !== "ADMIN" && req.user.role !== "SUPER_ADMIN") {
      return res.status(403).json({ message: "Yetkisiz işlem" });
    }

    const idParam = req.params.id;
    if (!idParam) {
      return res.status(400).json({ message: "İlan kimliği gerekli" });
    }

    let requestId: bigint;
    try {
      requestId = BigInt(idParam);
    } catch {
      return res.status(400).json({ message: "Geçersiz ilan kimliği" });
    }

    try {
      const updated = await acceptQuoteRequestFixedPrice({ id: requestId, providerId: req.user.id });
      const language = (req.query.language as string) || (req.headers["accept-language"]?.split(",")[0]?.split("-")[0]) || "en";
      return res.json({ request: mapQuoteRequestRecord(updated, language) });
    } catch (error) {
      console.error("Sabit fiyat kabul edilemedi", error);
      if (error instanceof Error) {
        const notFoundMessages = ["Quote request not found", "Service request could not be prepared"];
        if (notFoundMessages.includes(error.message)) {
          return res.status(404).json({ message: "İlan bulunamadı" });
        }
        return res.status(400).json({ message: error.message });
      }
      return res.status(500).json({ message: "Sabit fiyat kabul edilemedi" });
    }
  }

  static async show(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const idParam = req.params.id;
    if (!idParam) {
      return res.status(400).json({ message: "İlan kimliği gerekli" });
    }

    let requestId: bigint;
    try {
      requestId = BigInt(idParam);
    } catch {
      return res.status(400).json({ message: "Geçersiz ilan kimliği" });
    }

    try {
      const record = await getQuoteRequestForCustomer({ id: requestId, userId: req.user.id });
      const language = (req.query.language as string) || (req.headers["accept-language"]?.split(",")[0]?.split("-")[0]) || "en";
      return res.json({ request: mapQuoteRequestRecord(record, language) });
    } catch (error) {
      if (error instanceof Error && error.message === "Quote request not found") {
        return res.status(404).json({ message: "İlan bulunamadı" });
      }
      console.error("Quote request fetch failed", error);
      return res.status(500).json({ message: "İlan yüklenemedi" });
    }
  }

  static async update(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const idParam = req.params.id;
    if (!idParam) {
      return res.status(400).json({ message: "İlan kimliği gerekli" });
    }

    let requestId: bigint;
    try {
      requestId = BigInt(idParam);
    } catch {
      return res.status(400).json({ message: "Geçersiz ilan kimliği" });
    }

    const updateSchema = z
      .object({
        scheduleStart: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.null()]).optional(),
        scheduleEnd: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.null()]).optional(),
        offerPrice: z.union([z.number().positive(), z.null()]).optional(),
        note: z.union([z.string().trim().max(2000), z.null()]).optional(),
        contactPreference: z.union([z.enum(["phone", "email"]), z.null()]).optional(),
      })
      .refine(
        (data) => {
          if (data.scheduleStart && data.scheduleEnd) {
            const start = Date.parse(data.scheduleStart);
            const end = Date.parse(data.scheduleEnd);
            if (!Number.isNaN(start) && !Number.isNaN(end)) {
              return end >= start;
            }
            return false;
          }
          return true;
        },
        { message: "Bitiş tarihi başlangıç tarihinden önce olamaz.", path: ["scheduleEnd"] },
      );

    const parsed = updateSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({
        message: "Geçersiz istek",
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const payload: UpdateQuoteRequestDetailsInput = {};
    if (parsed.data.scheduleStart !== undefined) {
      payload.scheduleStart = parsed.data.scheduleStart;
    }
    if (parsed.data.scheduleEnd !== undefined) {
      payload.scheduleEnd = parsed.data.scheduleEnd;
    }
    if (parsed.data.offerPrice !== undefined) {
      payload.offerPrice = parsed.data.offerPrice;
    }
    if (parsed.data.note !== undefined) {
      const noteValue = parsed.data.note;
      payload.note = noteValue === null ? null : noteValue.length ? noteValue : null;
    }
    if (parsed.data.contactPreference !== undefined) {
      payload.contactPreference = parsed.data.contactPreference;
    }

    if (!Object.keys(payload).length) {
      return res.status(400).json({ message: "Güncellenecek bilgi bulunamadı." });
    }

    try {
      const updated = await updateQuoteRequestDetails({ id: requestId, userId: req.user.id, data: payload });
      const language = (req.query.language as string) || (req.headers["accept-language"]?.split(",")[0]?.split("-")[0]) || "en";
      return res.json({ request: mapQuoteRequestRecord(updated, language) });
    } catch (error) {
      if (error instanceof Error && error.message === "Quote request not found") {
        return res.status(404).json({ message: "İlan bulunamadı" });
      }
      if (error instanceof Error && error.message === "Invalid offer price") {
        return res.status(400).json({ message: "Geçersiz fiyat değeri" });
      }
      console.error("Quote request update failed", error);
      return res.status(500).json({ message: "İlan güncellenemedi" });
    }
  }

  static async remove(req: AuthenticatedRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const idParam = req.params.id;
    if (!idParam) {
      return res.status(400).json({ message: "İlan kimliği gerekli" });
    }

    let requestId: bigint;
    try {
      requestId = BigInt(idParam);
    } catch {
      return res.status(400).json({ message: "Geçersiz ilan kimliği" });
    }

    try {
      // Admin ise userId kontrolünü atla
      const isAdmin = req.user.role === "ADMIN" || req.user.role === "SUPER_ADMIN";
      const updated = await cancelQuoteRequest({ 
        id: requestId, 
        userId: isAdmin ? undefined : req.user.id 
      });
      const language = (req.query.language as string) || (req.headers["accept-language"]?.split(",")[0]?.split("-")[0]) || "en";
      return res.json({ request: mapQuoteRequestRecord(updated, language) });
    } catch (error) {
      if (error instanceof Error && error.message === "Quote request not found") {
        return res.status(404).json({ message: "İlan bulunamadı" });
      }
      console.error("Quote request delete failed", error);
      return res.status(500).json({ message: "İlan silinemedi" });
    }
  }

  static async average(req: Request, res: Response) {
    const serviceSlug = req.params.slug;
    if (!serviceSlug) {
      return res.status(400).json({ message: "service slug is required" });
    }

    const averagePrice = await getAverageQuotePrice(serviceSlug);
    return res.json({ serviceSlug, averagePrice });
  }

  static async createSimple(req: Request, res: Response) {
    try {
      const payload = req.body ?? {};
      const trackingCode = generateTrackingCode();

      const serviceSlug = normalizeSlug(payload?.serviceSlug ?? payload?.service ?? undefined);
      if (!serviceSlug) {
        return res.status(400).json({ message: "service slug is required" });
      }

      const groupSlug = normalizeSlug(payload?.categorySlug ?? payload?.category ?? payload?.categoryId ?? undefined);
      const offerType = payload?.offerType ?? payload?.offer?.type ?? "get";
      const numericPrice = parseOfferPrice(payload?.price ?? payload?.offer?.price ?? null);

      if (offerType === "give" && numericPrice) {
        await recordQuotePrice(serviceSlug, numericPrice, "CAD");
      }

      await createQuoteRequestRecord({
        trackingCode,
        groupSlug,
        serviceSlug,
        serviceLabel: payload?.serviceLabel ?? payload?.serviceName ?? null,
        adTitle: payload?.title ?? payload?.adTitle ?? null,
        adDescription: payload?.description ?? payload?.note ?? null,
        schedule: payload?.schedule ?? null,
        address: payload?.address ?? null,
        contact: payload?.contact ?? null,
        offer: { type: offerType, price: numericPrice, currency: "CAD" },
        fields: payload?.fields ?? null,
        source: payload?.source ?? "public-api",
      });

      const averagePrice = await getAverageQuotePrice(serviceSlug);

      return res.status(201).json({ ok: true, trackingCode, averagePrice });
    } catch (error) {
      console.error("Quote request createSimple failed", error);
      return res.status(500).json({ message: "Talep kaydedilemedi. Lütfen tekrar deneyin." });
    }
  }

  static async showPublic(req: Request, res: Response) {
    try {
      console.log("🌐 showPublic called:", { id: req.query.id, trackingCode: req.query.trackingCode });
      const id = typeof req.query.id === "string" ? req.query.id.trim() : undefined;
      const trackingCode = typeof req.query.trackingCode === "string" ? req.query.trackingCode.trim() : undefined;
      const requestId = typeof req.query.requestId === "string" ? req.query.requestId.trim() : id;
      const format = typeof req.query.format === "string" ? req.query.format : "json";

      if (!requestId && !trackingCode) {
        return res.status(400).json({ message: "İlan kimliği veya takip kodu gerekli" });
      }

      console.log("🔍 Fetching quote request:", { id: requestId, trackingCode });
      const record = await getQuoteRequestPublic({
        id: requestId,
        trackingCode: trackingCode || undefined,
      });

      if (!record) {
        console.log("❌ Quote request not found");
        return res.status(404).json({ message: "İlan bulunamadı" });
      }
      
      console.log("✅ Quote request found:", record.id);

      const language = (req.query.language as string) || (req.headers["accept-language"]?.split(",")[0]?.split("-")[0]) || "en";
      
      // Facebook crawler için HTML formatı
      if (format === "html") {
        const mapped = mapQuoteRequestRecord(record, language);
        const fields = extractObject(record.fieldsData);
        const address = extractObject(record.address);
        
        const city = address && typeof address.city === "string" ? address.city : "";
        const province = address && typeof address.province === "string" ? address.province : "";
        const location = [city, province].filter(Boolean).join(", ") || "Lokasyon belirtilmemiş";
        
        const serviceName = mapped.serviceLabel || "Hizmet";
        const categoryName = mapped.categoryLabel || "";
        
        const description = fields && typeof fields.adDescription === "string" 
          ? fields.adDescription 
          : `${serviceName} hizmeti için teklif talebi. ${location}`;
        
        const title = `${serviceName}${categoryName ? ` - ${categoryName}` : ""} | CanadaWork`;
        const baseUrl = req.protocol + "://" + req.get("host");
        const pageUrl = `${baseUrl}/ilan/${mapped.id}`;
        
        const html = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  
  <!-- Open Graph -->
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:site_name" content="CanadaWork" />
  <meta property="og:locale" content="tr_TR" />
  
  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  
  <script>
    window.location.href = "${pageUrl}";
  </script>
</head>
<body>
  <h1>${title}</h1>
  <p>${description}</p>
  <p><a href="${pageUrl}">İlanı görüntüle</a></p>
</body>
</html>`;
        
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        return res.send(html);
      }

      return res.json({ request: mapQuoteRequestRecord(record) });
    } catch (error) {
      console.error("Public quote request fetch failed", error);
      return res.status(500).json({ message: "İlan yüklenemedi" });
    }
  }

  static async examples(req: Request, res: Response) {
    const serviceSlugParam = (req.query.service as string | undefined) ?? req.params.slug;
    const serviceSlug = serviceSlugParam?.trim();

    if (!serviceSlug) {
      return res.status(400).json({ message: "service param missing" });
    }

    const prices = await getRecentQuotePrices(serviceSlug);
    if (!prices.length) {
      return res.json({ examples: [] });
    }

    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const avg = Math.round(prices.reduce((acc, current) => acc + current, 0) / prices.length);

    return res.json({ examples: prices, min, max, avg });
  }
}


