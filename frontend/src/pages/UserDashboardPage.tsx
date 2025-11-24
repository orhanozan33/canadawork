import "./UserDashboardPage.css";
import "./LandingPageClassic.css";
import {
  useEffect,
  useMemo,
  useState,
  useRef,
  useCallback,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useAuth } from "../context/AuthContext";
import { CATEGORY_GROUP_LABEL_MAP, type CategoryGroup, getServiceIcons, getCategoryLabel } from "./categoryGroups";
import { CATEGORY_SERVICE_LISTS } from "./categoryServiceData";
import { useLanguage } from "../context/LanguageContext";
import { useCommonTranslations } from "../hooks/useCommonTranslations";
import { SERVICE_TRANSLATIONS } from "./serviceTranslations";
import LanguageSelector from "../components/LanguageSelector";
import html2canvas from "html2canvas";

const SERVICE_ICON_KEYWORDS: Array<{ keywords: string[]; icon: string }> = [
  { keywords: ["temiz", "hijyen", "halı", "koltuk", "cam"], icon: "🧽" },
  { keywords: ["böcek", "ilaç", "pest"], icon: "🪳" },
  { keywords: ["inşaat", "onarım", "tadilat", "boya"], icon: "🛠️" },
  { keywords: ["nakliyat", "taşıma", "transfer", "kargo"], icon: "🚚" },
  { keywords: ["düğün", "organizasyon", "event"], icon: "🎉" },
  { keywords: ["ders", "öğretmen", "eğitim"], icon: "📚" },
  { keywords: ["iş", "kariyer", "cv"], icon: "💼" },
  { keywords: ["pet", "kedi", "köpek", "hayvan"], icon: "🐾" },
  { keywords: ["oto", "araç", "bakım"], icon: "🧰" },
];

const SERVICE_CATEGORY_ICON: Record<CategoryGroup, string> = {
  TEMIZLIK: "🧴",
  TADILAT: "🛠️",
  NAKLIYAT: "🚛",
  TRANSFER: "🚗",
  TAMIR: "🔧",
  OZEL_DERS: "🎓",
  ORGANIZASYON: "🎊",
  DIGER: "🧰",
};

const getSupportDepartments = (t: ReturnType<typeof useCommonTranslations>) => [
  { id: "REKLAM", label: t("dashboard.supportDepartmentAd") },
  { id: "YONETIM", label: t("dashboard.supportDepartmentManagement") },
  { id: "KATEGORI_TALEBI", label: t("dashboard.supportDepartmentCategoryRequest") },
  { id: "SIKAYET", label: t("dashboard.supportDepartmentComplaint") },
] as const;

// Helper functions to translate message channel and status labels
const getMessageChannelLabel = (channel: string, t: ReturnType<typeof useCommonTranslations>): string => {
  const translationMap: Record<string, string> = {
    IN_APP: t("dashboard.messageChannelPlatform"),
    EMAIL: t("dashboard.messageChannelEmail"),
    SMS: t("dashboard.messageChannelSms"),
  };
  return translationMap[channel] || channel;
};

const getMessageStatusLabel = (status: string, t: ReturnType<typeof useCommonTranslations>): string => {
  const translationMap: Record<string, string> = {
    NEW: t("dashboard.messageStatusNew"),
    QUEUED: t("dashboard.messageStatusQueued"),
    SENT: t("dashboard.messageStatusSent"),
    DELIVERED: t("dashboard.messageStatusDelivered"),
    FAILED: t("dashboard.messageStatusFailed"),
    READ: t("dashboard.messageStatusRead"),
  };
  return translationMap[status] || status;
};

const getUnknownText = (t: ReturnType<typeof useCommonTranslations>): string => {
  return t("dashboard.unknown");
};

const REQUEST_FIELD_OMIT_KEYS = new Set(["serviceLabel", "categoryLabel", "adTitle", "adDescription", "source", "trackingCode"]);

const MAX_SUPPORT_ATTACHMENT_SIZE = 15 * 1024 * 1024; // 15 MB
const MAX_SUPPORT_ATTACHMENT_MB = Math.round(MAX_SUPPORT_ATTACHMENT_SIZE / (1024 * 1024));

const SERVICE_DESCRIPTION_MAP: Record<string, string> = {
  // Cleaning services
  "ev temizliği": "Professional teams make your home spotless.",
  "house cleaning": "Professional teams make your home spotless.",
  "boş ev temizliği": "Detailed cleaning support before and after moving.",
  "koltuk yıkama": "Expert help for hygienic sofa cleaning at home.",
  "home sofa cleaning": "Expert help for hygienic sofa cleaning at home.",
  "halı temizliği": "Professional carpet cleaning for a hygienic environment.",
  "carpet cleaning": "Professional carpet cleaning for a hygienic environment.",
  "halı temizleme makinesi kiralama": "Carpet cleaning machine rental service.",
  "carpet cleaning machine rental": "Carpet cleaning machine rental service.",
  "inşaat sonrası temizlik": "Detailed cleaning for construction dust and residues.",
  "post-construction cleaning": "Detailed cleaning for construction dust and residues.",
  "cam silme": "Bright glass surfaces for comfortable living.",
  "window cleaning": "Bright glass surfaces for comfortable living.",
  "dış cam temizliği": "Bright glass surfaces for comfortable living.",
  "exterior window cleaning": "Bright glass surfaces for comfortable living.",
  "ev cam temizliği": "Bright glass surfaces for comfortable living.",
  "home window cleaning": "Bright glass surfaces for comfortable living.",
  "mağaza temizliği": "Professional shop cleaning service.",
  "shop cleaning": "Professional shop cleaning service.",
  "buharlı ev temizliği": "Deep hygiene with steam cleaning.",
  "steam house cleaning": "Deep hygiene with steam cleaning.",
  // Pest control
  "böcek ilaçlama": "Professional pest control for a hygienic environment.",
  "pest control": "Professional pest control for a hygienic environment.",
  "pest control / fumigation": "Professional pest control and fumigation service.",
  "ilaçlama": "Professional pest control for a hygienic environment.",
  // Organization
  "düğün organizasyonu": "Complete planning for unforgettable moments.",
  // Moving
  "nakliye": "Safe and planned transportation solutions.",
};

const normalizeServiceName = (value: string) =>
  value
    .toLocaleLowerCase("tr")
    .replace(/\s+/g, " ")
    .trim();

// resolveServiceDescription will be defined inside the component to access language and translations

const resolveServiceIcon = (service: string, group: CategoryGroup) => {
  const normalized = normalizeServiceName(service);
  for (const entry of SERVICE_ICON_KEYWORDS) {
    if (entry.keywords.some((keyword) => normalized.includes(keyword))) {
      return entry.icon;
    }
  }
  return SERVICE_CATEGORY_ICON[group] ?? "🛎️";
};

const uniqueSorted = (values: string[]) =>
  Array.from(new Set(values.filter((item): item is string => Boolean(item)))).sort((a, b) =>
    a.localeCompare(b, "tr"),
  );

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u");

const transferKeywords = ["transfer", "şoför", "sofor", "şöför", "şöförlü", "driver", "taksi", "ambulans", "kurye"];
const brosurKeywords = ["brosa", "brosur", "afis"];
const petKeywords = ["pet", "kedi", "kopek", "hayvan"];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const getSupportDepartmentLabel = (id: string, t: ReturnType<typeof useCommonTranslations>) => {
  const departments = getSupportDepartments(t);
  return departments.find((department) => department.id === id)?.label ?? id;
};

const baseTemizlikServices = uniqueSorted(CATEGORY_SERVICE_LISTS.TEMIZLIK?.items ?? []);
const baseTadilatServices = uniqueSorted(CATEGORY_SERVICE_LISTS.TADILAT?.items ?? []);
const baseNakliyatServicesRaw = CATEGORY_SERVICE_LISTS.NAKLIYAT?.items ?? [];
const baseTamiratServices = uniqueSorted(CATEGORY_SERVICE_LISTS.TAMIR?.items ?? []);
const baseOrganizationServices = uniqueSorted(CATEGORY_SERVICE_LISTS.ORGANIZASYON?.items ?? []);
const baseLessonServices = uniqueSorted(CATEGORY_SERVICE_LISTS.OZEL_DERS?.items ?? []);
const baseDigerServicesRaw = CATEGORY_SERVICE_LISTS.DIGER?.items ?? [];
const baseTransferServices = uniqueSorted(CATEGORY_SERVICE_LISTS.TRANSFER?.items ?? []);

const transferServiceSet = new Set(
  baseNakliyatServicesRaw.filter((item) =>
    transferKeywords.some((keyword) => normalizeText(item ?? "").includes(normalizeText(keyword))),
  ),
);

// Transfer hizmetlerini CATEGORY_SERVICE_LISTS.TRANSFER'den al ve NAKLIYAT'tan filtrelenenlerle birleştir
const transferServices = uniqueSorted([...baseTransferServices, ...transferServiceSet]);
const nakliyatServices = uniqueSorted(
  baseNakliyatServicesRaw.filter((item) => item && !transferServiceSet.has(item)),
);


const brosurServiceSet = new Set(
  baseDigerServicesRaw.filter((item) =>
    brosurKeywords.some((keyword) => normalizeText(item ?? "").includes(keyword)),
  ),
);

const petServiceSet = new Set(
  baseDigerServicesRaw.filter((item) => petKeywords.some((keyword) => normalizeText(item ?? "").includes(keyword))),
);

const brosurServices = uniqueSorted([...brosurServiceSet]);
const petServices = uniqueSorted([...petServiceSet]);
const jobBoardServices = uniqueSorted(
  baseDigerServicesRaw.filter((item) => item && !brosurServiceSet.has(item) && !petServiceSet.has(item)),
);

const getServicePickerGroups = (t: ReturnType<typeof useCommonTranslations>) => [
  { id: "temizlik", label: t("categories.cleaning"), categoryGroup: "TEMIZLIK" as CategoryGroup, services: baseTemizlikServices },
  { id: "tadilat", label: t("categories.renovation"), categoryGroup: "TADILAT" as CategoryGroup, services: baseTadilatServices },
  { id: "transfer", label: t("categories.transfer"), categoryGroup: "TRANSFER" as CategoryGroup, services: transferServices },
  { id: "nakliyat", label: t("categories.moving"), categoryGroup: "NAKLIYAT" as CategoryGroup, services: nakliyatServices },
  { id: "tamirat", label: t("categories.repair"), categoryGroup: "TAMIR" as CategoryGroup, services: baseTamiratServices },
  {
    id: "organizasyon",
    label: t("categories.organization"),
    categoryGroup: "ORGANIZASYON" as CategoryGroup,
    services: baseOrganizationServices,
  },
  { id: "is-ilanlari", label: t("categories.jobListings"), categoryGroup: "DIGER" as CategoryGroup, services: jobBoardServices },
  { id: "ozel-ders", label: t("categories.privateLessons"), categoryGroup: "OZEL_DERS" as CategoryGroup, services: baseLessonServices },
  {
    id: "brosur-afis",
    label: t("dashboard.brochureDistribution"),
    categoryGroup: "DIGER" as CategoryGroup,
    services: brosurServices,
  },
  { id: "evcil-hayvan", label: t("dashboard.petCare"), categoryGroup: "DIGER" as CategoryGroup, services: petServices },
] as const;

type ServicePickerGroupId = "temizlik" | "tadilat" | "transfer" | "nakliyat" | "tamirat" | "organizasyon" | "is-ilanlari" | "ozel-ders" | "brosur-afis" | "evcil-hayvan";

const CAD_CURRENCY_FORMATTER = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

type OpportunityDetail = {
  trackingCode: string | null;
  quoteRequestId: string | null;
  serviceRequestId: string | null;
  serviceRequestStatus: string | null;
  categoryLabel: string | null;
  categorySlug: string | null;
  serviceLabel: string | null;
  scheduleStart: string | null;
  scheduleEnd: string | null;
  note: string | null;
  offerType: string | null;
  offerPriceLabel: string | null;
  offerPriceValue: number | null;
  address: {
    city: string | null;
    district: string | null;
    neighborhood: string | null;
    street: string | null;
    postalCode: string | null;
  };
  contact: {
    name: string | null;
    phone: string | null;
    email: string | null;
    preference: string | null;
    preferredValue: string | null;
  };
  fields: Record<string, unknown> | null;
  rawPayload: Record<string, unknown>;
};

type Opportunity = {
  id: string;
  customer: string;
  title: string;
  location: string;
  date: string;
  notes: string;
  badges: string[];
  statusLabel: string;
  isNew?: boolean;
  detail: OpportunityDetail;
};

type OfferRequestDetails = {
  title: string | null;
  status: string | null;
  scheduleStart: string | null;
  scheduleEnd: string | null;
  offerPrice: number | null;
  note: string | null;
  contact: {
    preference: string | null;
    phone: string | null;
    email: string | null;
    preferredValue: string | null;
  } | null;
  address: Record<string, unknown> | null;
  fields: Record<string, unknown> | null;
};

type OfferSummary = {
  id: string;
  requestId: string;
  requestTitle: string | null;
  requestStatus: string | null;
  trackingCode: string | null;
  amount: number;
  currency: string;
  status: string;
  submittedAt: string | null;
  message: string | null;
  customerName: string | null;
  customerId: string | null;
  contactPreference: string | null;
  contactValue: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  metrics: {
    offerCount: number | null;
    awardedAmount: number | null;
    awardedOfferId: string | null;
    awardedProviderId: string | null;
  } | null;
  requestDetails: OfferRequestDetails | null;
};

type QuoteOfferSummary = {
  id: string;
  amount: number;
  currency: string;
  status: string;
  submittedAt: string | null;
  message: string | null;
  providerId: string;
  providerName: string | null;
};

type QuoteRequestSummary = {
  id: string;
  trackingCode: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  serviceLabel: string | null;
  categoryLabel: string | null;
  scheduleStart: string | null;
  scheduleEnd: string | null;
  offerType: string | null;
  offerPrice: number | null;
  address: Record<string, unknown> | null;
  contact: Record<string, unknown> | null;
  fields: Record<string, unknown> | null;
  note: string | null;
  serviceRequest: {
    id: string;
    status: string;
    title: string | null;
    publishedAt: string | null;
  } | null;
  offers: QuoteOfferSummary[];
  customerName: string | null;
  customerId: string | null;
};

type DashboardSection = "requests" | "opportunities" | "offers" | "wins" | "services" | "messages" | "settings";

// Helper function to translate nav links
const getNavLinks = (t: ReturnType<typeof useCommonTranslations>) => [
  { label: t("categories.cleaning"), href: "/temizlik" },
  { label: t("categories.renovation"), href: "/tadilat" },
  { label: t("categories.moving"), href: "/nakliyat" },
  { label: t("categories.transfer"), href: "/transfer" },
  { label: t("categories.repair"), href: "/tamirat" },
  { label: t("categories.privateLessons"), href: "/ozel-ders" },
  { label: t("categories.organization"), href: "/organizasyon" },
  { label: t("categories.jobListings"), href: "/is-ilanlari" },
];

// Helper function to translate dashboard menu
const getDashboardMenu = (t: ReturnType<typeof useCommonTranslations>): Array<{ label: string; icon: string; key: Exclude<DashboardSection, "settings">; hasNotification?: boolean }> => [
  { label: t("dashboard.myListings"), icon: "🗂️", key: "requests" },
  { label: t("dashboard.opportunities"), icon: "📬", key: "opportunities" },
  { label: t("dashboard.myOffers"), icon: "📨", key: "offers" },
  { label: t("dashboard.myWins"), icon: "🏆", key: "wins" },
  { label: t("dashboard.myServices"), icon: "🧰", key: "services" },
  { label: t("dashboard.myMessages"), icon: "💬", key: "messages" },
];

const SAMPLE_OPPORTUNITIES: Opportunity[] = [];

type SiteMessageTone = "success" | "info" | "error";

type NotificationEntry = {
  id: string;
  channel: string;
  template: string;
  payload?: Record<string, unknown> | null;
  status?: string | null;
  createdAt?: string | null;
  sentAt?: string | null;
};

type ServiceExtrasMap = Partial<Record<CategoryGroup, string[]>>;

const QUOTE_REQUEST_TEMPLATE = "quote-request.new";

// Helper functions to translate labels based on language
const getQuoteStatusLabel = (status: string, t: ReturnType<typeof useCommonTranslations>): string => {
  const translationMap: Record<string, string> = {
    PENDING: t("dashboard.quoteStatusPending"),
    REVIEW: t("dashboard.quoteStatusReview"),
    IN_PROGRESS: t("dashboard.quoteStatusInProgress"),
    COMPLETED: t("dashboard.quoteStatusCompleted"),
    CANCELLED: t("dashboard.quoteStatusCancelled"),
    PAUSED: t("dashboard.quoteStatusPaused"),
  };
  return translationMap[status] || status;
};

const getServiceRequestStatusLabel = (status: string, t: ReturnType<typeof useCommonTranslations>): string => {
  const translationMap: Record<string, string> = {
    DRAFT: t("dashboard.requestStatusDraft"),
    PENDING_REVIEW: t("dashboard.requestStatusPendingReview"),
    PUBLISHED: t("dashboard.requestStatusPublished"),
    CLOSED: t("dashboard.requestStatusClosed"),
    CANCELLED: t("dashboard.requestStatusCancelled"),
  };
  return translationMap[status] || status;
};

const getQuoteOfferTypeLabel = (type: string, t: ReturnType<typeof useCommonTranslations>): string => {
  const translationMap: Record<string, string> = {
    GET: t("dashboard.offerTypePricePending"),
    GIVE: t("dashboard.offerTypeFixedPrice"),
  };
  return translationMap[type] || type;
};

const getSystemSenderLabel = (t: ReturnType<typeof useCommonTranslations>): string => {
  return t("dashboard.systemSender");
};

const getOfferStatusLabel = (status: string, t: ReturnType<typeof useCommonTranslations>): string => {
  const translationMap: Record<string, string> = {
    SUBMITTED: t("dashboard.offerStatusSubmitted"),
    UNDER_REVIEW: t("dashboard.offerStatusUnderReview"),
    APPROVED: t("dashboard.offerStatusApproved"),
    DECLINED: t("dashboard.offerStatusDeclined"),
  };
  return translationMap[status] || status;
};

const HIDDEN_NOTIFICATION_TEMPLATES = new Set(["offer.received"]);

const getMessageTitleLabel = (template: string, t: ReturnType<typeof useCommonTranslations>): string => {
  const translationMap: Record<string, string> = {
    "offer.awarded": t("dashboard.offerAwardedTitle"),
    "offer.awarded.customer": t("dashboard.offerAwardedCustomerTitle"),
    "offer.declined": t("dashboard.offerDeclinedTitle"),
    "offer.fixed.accepted": t("dashboard.offerFixedAcceptedTitle"),
    "quote-request.new": t("dashboard.quoteRequestNewTitle"),
    "quote-request.reactivated": t("dashboard.quoteRequestReactivatedTitle"),
  };
  return translationMap[template] || template;
};

// Helper function to get translated fallback texts
const getTranslatedFallbackTexts = (t: ReturnType<typeof useCommonTranslations>) => ({
  newServiceRequest: t("dashboard.newServiceRequest"),
  newCustomer: t("dashboard.newCustomer"),
  locationNotSpecified: t("dashboard.locationNotSpecified"),
  viewRequestForDetails: t("dashboard.viewRequestForDetails"),
});

function mapNotificationToOpportunity(notification: NotificationEntry, t: ReturnType<typeof useCommonTranslations>): Opportunity | null {
  if (!notification.payload || typeof notification.payload !== "object") {
    return null;
  }
  const payload = notification.payload as Record<string, unknown>;
  const fallbackTexts = getTranslatedFallbackTexts(t);
  
  // DEBUG: Notification'un tamamını logla - MESSAGE ve TITLE kontrolü için
  const notificationAny = notification as any;
  // ÖNEMLİ: fields içindeki adTitle'ı ÖNCE kontrol et (cleanAllStringFields'den önce)
  // Yapı: payload.fields.adTitle veya payload.fields.fields.adTitle
  const fieldsObj = payload.fields && typeof payload.fields === "object" ? (payload.fields as any) : null;
  const fieldsAdTitle = fieldsObj?.adTitle && typeof fieldsObj.adTitle === "string" ? fieldsObj.adTitle.trim() : 
                       (fieldsObj?.fields?.adTitle && typeof fieldsObj.fields.adTitle === "string" ? fieldsObj.fields.adTitle.trim() : "");
  const fieldsCategoryLabel = fieldsObj?.categoryLabel && typeof fieldsObj.categoryLabel === "string" ? fieldsObj.categoryLabel.trim() : 
                              (fieldsObj?.fields?.categoryLabel && typeof fieldsObj.fields.categoryLabel === "string" ? fieldsObj.fields.categoryLabel.trim() : "");
  
  console.log("🔍 FIELDS YAPISI:", {
    hasFields: !!fieldsObj,
    fieldsKeys: fieldsObj ? Object.keys(fieldsObj) : null,
    adTitleDirect: fieldsObj?.adTitle,
    adTitleNested: fieldsObj?.fields?.adTitle,
    categoryLabelDirect: fieldsObj?.categoryLabel,
    categoryLabelNested: fieldsObj?.fields?.categoryLabel,
    fieldsAdTitle: fieldsAdTitle,
    fieldsCategoryLabel: fieldsCategoryLabel
  });
  
  console.log("🔔 NOTIFICATION (TAM):", {
    id: notification.id,
    template: notification.template,
    channel: notification.channel,
    message: notificationAny.message,
    title: notificationAny.title,
    status: notification.status,
    createdAt: notification.createdAt,
    sentAt: notification.sentAt,
    payloadKeys: Object.keys(payload),
    fieldsAdTitle: fieldsAdTitle,
    fieldsCategoryLabel: fieldsCategoryLabel,
    fieldsDataKeys: fieldsObj?.fields ? Object.keys(fieldsObj.fields) : null,
    fullNotification: JSON.parse(JSON.stringify(notification)) // Deep copy for logging
  });
  
  // DEBUG: Backend'den gelen payload'ı logla - HER ZAMAN
  console.log("📦 PAYLOAD:", JSON.stringify(payload, null, 2));
  const hasMetadata = JSON.stringify(payload).match(/Category:|Ad\s+Title:|Date:/i);
  if (hasMetadata) {
    console.error("🚨 BACKEND PAYLOAD METADATA İÇERİYOR:", payload);
  }
  
  // HELPER: Metadata temizleme fonksiyonu - ULTRA AGRESIF - KESIN COZUM
  const cleanMetadata = (text: string): string => {
    if (!text || typeof text !== "string") return text;
    
    // Normalize whitespace önce
    let cleaned = text.replace(/\n/g, " ").replace(/\r/g, " ").replace(/\s+/g, " ").trim();
    
    // Eğer metadata içeriyorsa, sadece gerçek başlığı al
    if (cleaned.match(/Category:|Ad\s+Title:|Date:/i)) {
      // "Category:" varsa, ondan önceki kısmı al
      const beforeCategory = cleaned.split(/Category:/i)[0].trim();
      if (beforeCategory && beforeCategory.length > 0 && !beforeCategory.match(/Category:|Ad\s+Title:|Date:/i)) {
        cleaned = beforeCategory;
      } else {
        // "Ad Title:" varsa, ondan sonraki kısmı al ama "Date:"'den önceki
        const adTitleMatch = cleaned.match(/Ad\s+Title:\s*([^D]+?)(?:\s+Date:|$)/i);
        if (adTitleMatch && adTitleMatch[1] && adTitleMatch[1].trim()) {
          cleaned = adTitleMatch[1].trim();
        } else {
          // Hiçbiri çalışmazsa, boş string döndür
          return "";
        }
      }
    }
    
    // Tüm metadata kalıntılarını agresif şekilde temizle
    cleaned = cleaned
      .replace(/Category:.*$/i, "")
      .replace(/Ad\s+Title:.*$/i, "")
      .replace(/Date:.*$/i, "")
      .replace(/New\s+Job\s+Opportunity.*$/i, "")
      .replace(/Check\s+Details.*$/i, "")
      .replace(/Submit\s+an\s+Offer.*$/i, "")
      .replace(/-\s*Check\s+Details\s+and\s+Submit\s+an\s+Offer\.\.\..*$/i, "")
      .replace(/Number\s+of\s+Offers\s+\d+.*$/i, "") // "Number of Offers 1" gibi metinleri kaldır
      .replace(/numberOfOffers\s*\d*.*$/i, "") // "numberOfOffers1" gibi metinleri kaldır
      .replace(/\s*New\s*$/i, "") // Sadece sonunda "New" varsa kaldır
      .replace(/\s+/g, " ")
      .trim();
    
    // Eğer hala metadata varsa, boş string döndür
    if (cleaned.match(/Category:|Ad\s+Title:|Date:/i) ||
        cleaned.toLowerCase().includes("new job opportunity") ||
        cleaned.toLowerCase().includes("check details") ||
        cleaned.toLowerCase().includes("submit an offer") ||
        (cleaned.toLowerCase().endsWith(" new") && cleaned.length < 20)) {
      return "";
    }
    
    return cleaned;
  };
  
  // Backend'den gelen TÜM string field'ları temizle
  const cleanAllStringFields = (obj: Record<string, unknown>): void => {
    for (const key in obj) {
      if (typeof obj[key] === "string") {
        const value = obj[key] as string;
        if (value.match(/Category:|Ad\s+Title:|Date:|New\s+Job\s+Opportunity|Check\s+Details|Submit\s+an\s+Offer/i)) {
          // Metadata içeriyorsa, temizle veya boş string yap
          const cleaned = cleanMetadata(value);
          obj[key] = cleaned || "";
        }
      } else if (obj[key] && typeof obj[key] === "object" && !Array.isArray(obj[key])) {
        cleanAllStringFields(obj[key] as Record<string, unknown>);
      }
    }
  };
  
  // ÖNEMLİ: serviceLabel ve categoryLabel'ı temizlemeden ÖNCE kaydet
  // Çünkü cleanAllStringFields bunları temizleyebilir
  // Ayrıca fields.fields içindeki adTitle'ı da kontrol et (yukarıda zaten tanımlandı)
  const payloadServiceLabel = typeof payload.serviceLabel === "string" ? payload.serviceLabel.trim() : "";
  const payloadCategoryLabel = typeof payload.categoryLabel === "string" ? payload.categoryLabel.trim() : "";
  const rawServiceTitle = typeof payload.serviceTitle === "string" ? payload.serviceTitle.trim() : "";
  
  console.log("🔍 SERVICE TITLE KAYNAKLARI (TEMİZLENMEDEN ÖNCE):", { 
    fieldsAdTitle, 
    fieldsCategoryLabel, 
    payloadServiceLabel, 
    payloadCategoryLabel, 
    rawServiceTitle,
    fieldsDataKeys: fieldsObj?.fields ? Object.keys(fieldsObj.fields) : null
  });
  
  // Backend'den gelen TÜM string field'ları temizle
  cleanAllStringFields(payload);
  
  console.log("🔍 SERVICE TITLE KAYNAKLARI (TEMİZLENDİKTEN SONRA):", { 
    payloadServiceLabel: typeof payload.serviceLabel === "string" ? payload.serviceLabel.trim() : "", 
    payloadCategoryLabel: typeof payload.categoryLabel === "string" ? payload.categoryLabel.trim() : "", 
    rawServiceTitle: typeof payload.serviceTitle === "string" ? payload.serviceTitle.trim() : "" 
  });
  
  // ESKI KARTLARDAKI MANTIK: serviceLabel veya categoryLabel kullan, serviceTitle metadata içerebilir
  // Önce temiz kaynakları kontrol et (eski kartlardaki gibi)
  let serviceTitle: string;
  
  // Öncelik sırası: fields.fields.adTitle > serviceLabel > categoryLabel > serviceTitle
  // Eğer fields.fields.adTitle varsa ve metadata içermiyorsa, onu kullan (en temiz kaynak)
  if (fieldsAdTitle && !fieldsAdTitle.match(/Category:|Ad\s+Title:|Date:/i)) {
    serviceTitle = fieldsAdTitle;
    console.log("✅ FIELDS.FIELDS.ADTITLE KULLANILDI:", fieldsAdTitle);
  }
  // Eğer serviceLabel varsa ve metadata içermiyorsa, onu kullan
  else if (payloadServiceLabel && !payloadServiceLabel.match(/Category:|Ad\s+Title:|Date:/i)) {
    serviceTitle = payloadServiceLabel;
    console.log("✅ PAYLOAD.SERVICELABEL KULLANILDI:", payloadServiceLabel);
  }
  // Eğer categoryLabel varsa ve metadata içermiyorsa, onu kullan
  else if (payloadCategoryLabel && !payloadCategoryLabel.match(/Category:|Ad\s+Title:|Date:/i)) {
    serviceTitle = payloadCategoryLabel;
    console.log("✅ PAYLOAD.CATEGORYLABEL KULLANILDI:", payloadCategoryLabel);
  }
  // Son çare: serviceTitle (metadata içerebilir, temizle)
  else if (rawServiceTitle) {
    // Eğer metadata içeriyorsa, direkt fallback kullan
    if (rawServiceTitle.match(/Category:|Ad\s+Title:|Date:/i) ||
        rawServiceTitle.toLowerCase().includes("new job opportunity") ||
        rawServiceTitle.toLowerCase().includes("check details") ||
        rawServiceTitle.toLowerCase().includes("submit an offer") ||
        rawServiceTitle.toLowerCase().includes("renovation") ||
        rawServiceTitle.toLowerCase().includes("bahçe") ||
        rawServiceTitle.toLowerCase().includes("peyzaj") ||
        rawServiceTitle.toLowerCase().includes("devzal") ||
        rawServiceTitle.match(/\d{2}\.\d{2}\.\d{4}/) ||
        rawServiceTitle.match(/\d{2}\s+\d{2}\s+\d{4}/)) {
      console.error("🚨 SERVICE TITLE METADATA İÇERİYOR, FALLBACK KULLANILIYOR:", rawServiceTitle);
      serviceTitle = fallbackTexts.newServiceRequest;
    } else {
      serviceTitle = rawServiceTitle;
    }
  } else {
    serviceTitle = fallbackTexts.newServiceRequest;
  }
  
  // Son kontrol: Eğer hala metadata varsa, fallback kullan
  if (serviceTitle && (
      serviceTitle.match(/Category:|Ad\s+Title:|Date:/i) ||
      serviceTitle.toLowerCase().includes("new job opportunity") ||
      serviceTitle.toLowerCase().includes("check details") ||
      serviceTitle.toLowerCase().includes("submit an offer") ||
      serviceTitle.match(/\d{2}\.\d{2}\.\d{4}/) ||
      serviceTitle.match(/\d{2}\s+\d{2}\s+\d{4}/)
  )) {
    console.error("🚨 SON KONTROL: SERVICE TITLE HALA METADATA İÇERİYOR, FALLBACK KULLANILIYOR:", serviceTitle);
    serviceTitle = fallbackTexts.newServiceRequest;
  }
  
  console.log("✅ FİNAL SERVICE TITLE:", serviceTitle);
  const customer =
    typeof payload.contactName === "string" && payload.contactName.trim()
      ? payload.contactName.trim()
      : fallbackTexts.newCustomer;
  const city = typeof payload.city === "string" && payload.city.trim() ? payload.city.trim() : "";
  const district =
    typeof payload.district === "string" && payload.district.trim() ? payload.district.trim() : "";
  const location = [city, district].filter(Boolean).join(" · ") || fallbackTexts.locationNotSpecified;
  const scheduleStart =
    typeof payload.scheduleStart === "string"
      ? payload.scheduleStart
      : notification.createdAt ?? null;
  const date = scheduleStart ? new Date(scheduleStart).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
  // Note ve adDescription'ı temizle
  // ÖNEMLİ: notification.body'yi de kontrol et - bu metadata içerebilir
  const notificationBody = (notification as any).body || "";
  const payloadNote = typeof payload.note === "string" && payload.note.trim() ? payload.note.trim() : "";
  
  // Önce notification.body'yi temizle
  const cleanedBody = cleanMetadata(notificationBody);
  // Sonra payload.note'u temizle
  const cleanedPayloadNote = cleanMetadata(payloadNote);
  
  // Eğer ikisi de metadata içeriyorsa veya boşsa, fallback kullan
  let note = cleanedPayloadNote || cleanedBody || fallbackTexts.viewRequestForDetails;
  
  // SON KONTROL: Eğer hala metadata içeriyorsa (Category, Ad Title, Date, New Job Opportunity, Check Details, Submit an Offer), fallback kullan
  if (note.match(/Category:|Ad\s+Title:|Date:|New\s+Job\s+Opportunity|Check\s+Details|Submit\s+an\s+Offer/i) ||
      !note || note.length < 2) {
    // "New Job Opportunity - Check Details and Submit an Offer..." metnini de kaldır
    note = "";
  }
  
  // adDescription varsa onu da temizle
  let adDescription =
    typeof payload.adDescription === "string" && payload.adDescription.trim()
      ? cleanMetadata(payload.adDescription.trim())
      : null;
  
  // Eğer adDescription metadata içeriyorsa, null yap
  if (adDescription && (adDescription.length < 2 || adDescription.match(/Category:|Ad\s+Title:|Date:/i))) {
    adDescription = null;
  }
  const contactPreference =
    typeof payload.contactPreference === "string" ? payload.contactPreference.toLowerCase() : null;
  const preferredValue =
    typeof payload.contactPreferredValue === "string" && payload.contactPreferredValue.trim()
      ? payload.contactPreferredValue.trim()
      : null;
  const trackingCode =
    typeof payload.trackingCode === "string" && payload.trackingCode.trim()
      ? payload.trackingCode.trim()
      : null;
  const quoteRequestId =
    typeof payload.quoteRequestId === "string" && payload.quoteRequestId.trim()
      ? payload.quoteRequestId.trim()
      : null;
  const serviceRequestId =
    typeof payload.serviceRequestId === "string" && payload.serviceRequestId.trim()
      ? payload.serviceRequestId.trim()
      : null;
  const serviceRequestStatus =
    typeof payload.serviceRequestStatus === "string" && payload.serviceRequestStatus.trim()
      ? payload.serviceRequestStatus.trim()
      : null;
  const categoryLabel =
    typeof payload.categoryLabel === "string" && payload.categoryLabel.trim()
      ? payload.categoryLabel.trim()
      : null;
  const categorySlug =
    typeof payload.categorySlug === "string" && payload.categorySlug.trim()
      ? payload.categorySlug.trim()
      : null;
  const serviceLabel =
    typeof payload.serviceLabel === "string" && payload.serviceLabel.trim()
      ? payload.serviceLabel.trim()
      : null;
  const scheduleEnd = typeof payload.scheduleEnd === "string" ? payload.scheduleEnd : null;
  let offerPriceValue: number | null = null;
  let offerPriceLabel: string | null = null;
  if (typeof payload.offerPrice === "number" && Number.isFinite(payload.offerPrice)) {
    offerPriceValue = payload.offerPrice;
  } else if (typeof payload.offerPrice === "string" && payload.offerPrice.trim()) {
    const sanitized = payload.offerPrice.replace(",", ".");
    const parsed = Number(sanitized);
    if (Number.isFinite(parsed)) {
      offerPriceValue = parsed;
    }
  }
  if (offerPriceValue !== null) {
    offerPriceLabel = CAD_CURRENCY_FORMATTER.format(offerPriceValue);
  }
  const address = {
    city,
    district,
    neighborhood:
      typeof payload.neighborhood === "string" && payload.neighborhood.trim()
        ? payload.neighborhood.trim()
        : null,
    street:
      typeof payload.street === "string" && payload.street.trim() ? payload.street.trim() : null,
    postalCode:
      typeof payload.postalCode === "string" && payload.postalCode.trim()
        ? payload.postalCode.trim()
        : null,
  };
  const contact = {
    name: customer,
    phone:
      typeof payload.contactPhone === "string" && payload.contactPhone.trim()
        ? payload.contactPhone.trim()
        : null,
    email:
      typeof payload.contactEmail === "string" && payload.contactEmail.trim()
        ? payload.contactEmail.trim()
        : null,
    preference: contactPreference,
    preferredValue,
  };
  const fieldsPayload = isRecord(payload.fields) ? payload.fields : null;
  const nestedFields =
    fieldsPayload && isRecord(fieldsPayload.fields) ? fieldsPayload.fields : null;
  const fields = nestedFields ?? fieldsPayload ?? null;
  const offerType = typeof payload.offerType === "string" ? payload.offerType.toUpperCase() : null;
  const opportunity: Opportunity = {
    id: notification.id,
    customer,
    title: serviceTitle,
    location,
    date,
    notes: note,
    badges: [],
    statusLabel: t("dashboard.newRequest"),
    isNew: !notification.sentAt,
    detail: {
      trackingCode,
      quoteRequestId,
      serviceRequestId,
      serviceRequestStatus,
      categoryLabel,
      categorySlug,
      serviceLabel,
      scheduleStart,
      scheduleEnd,
      note: adDescription || note,
      offerType,
      offerPriceLabel,
      offerPriceValue,
      address,
      contact,
      fields,
      rawPayload: payload,
    },
  };
  if (offerType) {
    const offerTypeLabel = offerType === "GIVE" 
      ? t("dashboard.fixedPrice")
      : t("dashboard.pricePending");
    opportunity.badges.push(offerTypeLabel);
  }
  if (offerPriceLabel) {
    const offerLabel = t("dashboard.offer");
    opportunity.badges.push(`${offerLabel}: ${offerPriceLabel}`);
  }
  
  // Teklif sayısını badge olarak ekle
  const offerCount = typeof payload.offerCount === "number" ? payload.offerCount : 
                     (typeof payload.totalOffers === "number" ? payload.totalOffers : null);
  if (offerCount !== null && offerCount > 0) {
    opportunity.badges.push(`${t("dashboard.numberOfOffers")} ${offerCount}`);
  }
  
  // İletişim bilgilerini badge olarak ekleme - PROVIDER ise ve teklif onaylanmamışsa gösterme
  // Bu kontrol opportunity oluşturulurken yapılamaz çünkü teklif durumu henüz bilinmiyor
  // Bu yüzden badge eklemeyi atlıyoruz - iletişim bilgileri sadece modal'da gösterilecek
  // if (contactPreference && preferredValue) {
  //   opportunity.badges.push(`${contactPreference === "phone" ? "Tel" : "E-posta"}: ${preferredValue}`);
  // }
  return opportunity;
}

export function UserDashboardPage() {
  const { user, logout, updateServiceExpertise, tokens } = useAuth();
  const { language: languageFromContext } = useLanguage();
  const language = languageFromContext || "en"; // Fallback to English if undefined
  const t = useCommonTranslations();
  const serviceIcons = getServiceIcons(t);
  
  // Helper function to translate service names
  const translateServiceName = useCallback((serviceName: string): string => {
    if (!serviceName) {
      return serviceName;
    }
    
    // ÖNCE METADATA'YI TEMİZLE - ULTRA AGRESIF
    let cleaned = serviceName.trim();
    
    // Eğer metadata içeriyorsa, direkt boş string döndür veya sadece gerçek başlığı al
    if (cleaned.match(/Category:|Ad\s+Title:|Date:|New\s+Job\s+Opportunity|Check\s+Details|Submit\s+an\s+Offer/i)) {
      // "Category:" varsa, ondan önceki kısmı al
      const beforeCategory = cleaned.split(/Category:/i)[0].trim();
      if (beforeCategory && beforeCategory.length > 0 && !beforeCategory.match(/Category:|Ad\s+Title:|Date:/i)) {
        cleaned = beforeCategory;
      } else {
        // "Ad Title:" varsa, ondan sonraki kısmı al ama "Date:"'den önceki
        const adTitleMatch = cleaned.match(/Ad\s+Title:\s*([^D]+?)(?:\s+Date:|$)/i);
        if (adTitleMatch && adTitleMatch[1] && adTitleMatch[1].trim()) {
          cleaned = adTitleMatch[1].trim();
        } else {
          // Hiçbiri çalışmazsa, boş string döndür
          return "";
        }
      }
    }
    
    // Tüm metadata kalıntılarını temizle
    cleaned = cleaned
      .replace(/Category:.*$/i, "")
      .replace(/Ad\s+Title:.*$/i, "")
      .replace(/Date:.*$/i, "")
      .replace(/New\s+Job\s+Opportunity.*$/i, "")
      .replace(/Check\s+Details.*$/i, "")
      .replace(/Submit\s+an\s+Offer.*$/i, "")
      .replace(/-\s*Check\s+Details\s+and\s+Submit\s+an\s+Offer\.\.\..*$/i, "")
      .replace(/\s*New\s*$/i, "") // Sadece sonunda "New" varsa kaldır
      .replace(/\s+/g, " ")
      .trim();
    
    // Eğer hala metadata varsa, boş string döndür
    if (cleaned.match(/Category:|Ad\s+Title:|Date:/i) ||
        cleaned.toLowerCase().includes("new job opportunity") ||
        cleaned.toLowerCase().includes("check details") ||
        cleaned.toLowerCase().includes("submit an offer") ||
        (cleaned.toLowerCase().endsWith(" new") && cleaned.length < 30)) {
      return "";
    }
    
    if (language === "tr") {
      return cleaned;
    }
    const normalizedName = cleaned;
    
    // Normalize Turkish characters for better matching
    const normalizeForMatch = (str: string): string => {
      return str
        .toLowerCase()
        .replace(/ı/g, "i")
        .replace(/ğ/g, "g")
        .replace(/ü/g, "u")
        .replace(/ş/g, "s")
        .replace(/ö/g, "o")
        .replace(/ç/g, "c")
        .trim();
    };
    
    // Try exact match first
    if (SERVICE_TRANSLATIONS[normalizedName]?.[language]) {
      return SERVICE_TRANSLATIONS[normalizedName][language];
    }
    
    // Try case-insensitive match
    const normalizedInput = normalizeForMatch(normalizedName);
    for (const [key, value] of Object.entries(SERVICE_TRANSLATIONS)) {
      const normalizedKey = normalizeForMatch(key);
      if (normalizedKey === normalizedInput && value[language]) {
        return value[language];
      }
    }
    
    // Try partial match (if service name contains the key)
    for (const [key, value] of Object.entries(SERVICE_TRANSLATIONS)) {
      const normalizedKey = normalizeForMatch(key);
      if (normalizedInput.includes(normalizedKey) || normalizedKey.includes(normalizedInput)) {
        if (value[language]) {
          return value[language];
        }
      }
    }
    
    // If no translation found, return original name
    return serviceName;
  }, [language]);

  // Helper function to resolve service description with translations
  const resolveServiceDescription = useCallback((service: string, group: CategoryGroup): string => {
    const normalized = normalizeServiceName(service);
    
    // First check SERVICE_DESCRIPTION_MAP (all descriptions are in English)
    if (SERVICE_DESCRIPTION_MAP[normalized]) {
      const description = SERVICE_DESCRIPTION_MAP[normalized];
      // Return English description for all languages
      // TODO: Add translations for other languages if needed
      return description;
    }
    
    // Get translated service name and category label
    const translatedServiceName = translateServiceName(service);
    const categoryLabel = getCategoryLabel(group, t);
    
    // Generate description based on language
    if (language === "en") {
      return `${translatedServiceName} service for ${categoryLabel.toLowerCase()}, our experts are with you.`;
    } else if (language === "fr") {
      return `Service ${translatedServiceName} pour ${categoryLabel.toLowerCase()}, nos experts sont à vos côtés.`;
    } else {
      // Turkish (default) - Translate to Turkish
      const categoryLabelLower = categoryLabel.toLowerCase();
      
      // Service-specific descriptions in Turkish
      const serviceLower = normalized;
      if (serviceLower.includes("temizlik") || serviceLower.includes("cleaning")) {
        return `${translatedServiceName} hizmeti için profesyonel temizlik ekibimiz yanınızda.`;
      } else if (serviceLower.includes("ilaçlama") || serviceLower.includes("pest")) {
        return `${translatedServiceName} hizmeti için profesyonel ilaçlama ekibimiz yanınızda.`;
      } else if (serviceLower.includes("nakliye") || serviceLower.includes("moving")) {
        return `${translatedServiceName} hizmeti için güvenilir taşıma ekibimiz yanınızda.`;
      } else {
        return `${translatedServiceName} hizmeti için ${categoryLabelLower} alanında uzmanlarımız yanınızda.`;
      }
    }
  }, [language, t, translateServiceName]);
  
  // Path to service icon key mapping
  const pathToServiceIconKey: Record<string, keyof ReturnType<typeof getServiceIcons>> = {
    "/temizlik": "temizlik",
    "/tadilat": "tadilat",
    "/nakliyat": "nakliyat",
    "/transfer": "transfer",
    "/tamirat": "tamirat",
    "/ozel-ders": "ozelDers",
    "/organizasyon": "organizasyon",
    "/is-ilanlari": "isIlanlari",
  };
  
  // Color mapping for service icons (Cleaning uses Renovation color #8B5CF6)
  const serviceIconColors: Record<string, string> = {
    "/temizlik": "#8B5CF6",
    "/tadilat": "#8B5CF6",
    "/nakliyat": "#6366F1",
    "/transfer": "#6366F1",
    "/tamirat": "#6366F1",
    "/ozel-ders": "#6366F1",
    "/organizasyon": "#6366F1",
    "/is-ilanlari": "#6366F1",
  };
  const [opportunities, setOpportunities] = useState<Opportunity[]>(SAMPLE_OPPORTUNITIES);
  const [providerOffers, setProviderOffers] = useState<OfferSummary[]>([]);
  const [providerOffersLoading, setProviderOffersLoading] = useState(false);
  const [providerOffersError, setProviderOffersError] = useState<string | null>(null);
  const [quoteRequests, setQuoteRequests] = useState<QuoteRequestSummary[]>([]);
  // Okunan opportunity'leri takip et - localStorage'dan yükle
  const [readMessages, setReadMessages] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem("dashboard:readMessages");
      if (stored) {
        const parsed = JSON.parse(stored) as string[];
        return new Set(parsed);
      }
    } catch (error) {
      console.error("Error loading read messages from localStorage:", error);
    }
    return new Set<string>();
  });

  const [readOpportunities, setReadOpportunities] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem("dashboard:readOpportunities");
      if (stored) {
        const parsed = JSON.parse(stored) as string[];
        return new Set(parsed);
      }
    } catch (error) {
      console.error("Error loading read opportunities from localStorage:", error);
    }
    return new Set();
  });
  const [quoteRequestsLoading, setQuoteRequestsLoading] = useState(false);
  const [quoteRequestsError, setQuoteRequestsError] = useState<string | null>(null);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);
  const [offerAmount, setOfferAmount] = useState<string>("");
  const [offerError, setOfferError] = useState<string | null>(null);
  const [isOfferSubmitting, setIsOfferSubmitting] = useState(false);
  const [isAcceptingFixedPrice, setIsAcceptingFixedPrice] = useState(false);
  const [togglingQuoteId, setTogglingQuoteId] = useState<string | null>(null);
  const [requestDialog, setRequestDialog] = useState<{
    request: QuoteRequestSummary;
    mode: "view" | "edit";
    messageOfferInfo?: {
      offerAmount: number | null;
      offerCurrency: string | null;
      isDeclined: boolean;
      isApproved: boolean;
      trackingCode: string | null;
      showOfferForm?: boolean;
    };
    isFromQuoteRequestNew?: boolean;
  } | null>(null);
  const [requestEditForm, setRequestEditForm] = useState({
    scheduleStart: "",
    scheduleEnd: "",
    offerPrice: "",
    note: "",
    contactPreference: "",
  });
  const [requestEditError, setRequestEditError] = useState<string | null>(null);
  const [isRequestUpdating, setIsRequestUpdating] = useState(false);
  const [messageOfferAmount, setMessageOfferAmount] = useState("");
  const [isMessageOfferSubmitting, setIsMessageOfferSubmitting] = useState(false);
  const [messageOfferError, setMessageOfferError] = useState<string | null>(null);
  const [providerOfferDialog, setProviderOfferDialog] = useState<OfferSummary | null>(null);
  const [providerOfferIlanNoCache, setProviderOfferIlanNoCache] = useState<Map<string, string>>(new Map());
  const [providerRequoteDialog, setProviderRequoteDialog] = useState<{ offer: OfferSummary; amount: string } | null>(
    null,
  );
  const [providerRequoteError, setProviderRequoteError] = useState<string | null>(null);
  const [requestOfferAction, setRequestOfferAction] = useState<{ requestId: string; offerId: string } | null>(null);
  const [isProviderRequoting, setIsProviderRequoting] = useState(false);
  // activeSection'ı localStorage'dan yükle (sayfa yenileme sırasında kaybolmasın)
  // Varsayılan olarak "opportunities" (Fırsatlarım) sekmesini aç
  const [activeSection, setActiveSection] = useState<DashboardSection>(() => {
    try {
      const stored = localStorage.getItem("dashboard:activeSection");
      if (stored && ["requests", "opportunities", "offers", "wins", "services", "messages", "settings"].includes(stored)) {
        return stored as DashboardSection;
      }
    } catch (error) {
      console.error("Error loading activeSection from localStorage:", error);
    }
    // Varsayılan olarak "opportunities" (Fırsatlarım) sekmesini aç
    return "opportunities";
  });
  
  // activeSection değiştiğinde localStorage'a kaydet
  useEffect(() => {
    try {
      localStorage.setItem("dashboard:activeSection", activeSection);
    } catch (error) {
      console.error("Error saving activeSection to localStorage:", error);
    }
  }, [activeSection]);
  const [profileForm, setProfileForm] = useState({
    firstName: user?.profile?.firstName ?? "",
    lastName: user?.profile?.lastName ?? "",
    phone: "",
    province: user?.profile?.province ?? "",
    city: user?.profile?.city ?? "",
    district: user?.profile?.district ?? "",
    neighborhood: user?.profile?.neighborhood ?? "",
    addressLine: user?.profile?.addressLine ?? "",
    postalCode: user?.profile?.postalCode ?? "",
  });
  const [emailForm, setEmailForm] = useState({
    email: user?.email ?? "",
    newEmail: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const requestDateFormatter = useMemo(
    () => new Intl.DateTimeFormat("tr-TR", { 
      day: "2-digit", 
      month: "2-digit", 
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }),
    [],
  );
  const playNotificationSound = useCallback(() => {
    try {
      let context = audioContextRef.current;
      if (!context) {
        context = new AudioContext();
        audioContextRef.current = context;
      }
      if (context.state === "suspended") {
        void context.resume();
      }
      const now = context.currentTime;
      const tones = [
        { frequency: 1318.51, start: 0, duration: 0.19, gain: 0.26 },
        { frequency: 1975.53, start: 0.18, duration: 0.2, gain: 0.24 },
        { frequency: 2637.02, start: 0.36, duration: 0.32, gain: 0.22 },
      ];

      tones.forEach(({ frequency, start, duration, gain: peakGain }) => {
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, now + start);

        gainNode.gain.setValueAtTime(0.0001, now + start);
        gainNode.gain.exponentialRampToValueAtTime(peakGain, now + start + 0.03);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

        oscillator.connect(gainNode).connect(context.destination);
        oscillator.start(now + start);
        oscillator.stop(now + start + duration + 0.05);
      });
    } catch (error) {
      console.error("Bildirim sesi çalınamadı", error);
    }
  }, []);

  const normalizeQuoteRequest = useCallback((item: QuoteRequestSummary): QuoteRequestSummary => {
    const offers = Array.isArray(item.offers)
      ? item.offers.map((offer) => ({
          id: offer.id,
          amount: Number(offer.amount ?? 0),
          currency: offer.currency ?? "CAD",
          status: offer.status ?? "SUBMITTED",
          submittedAt: offer.submittedAt ?? null,
          message: offer.message ?? null,
          providerId: offer.providerId,
          providerName: offer.providerName ?? null,
        }))
      : [];

    const address = isRecord(item.address) ? (item.address as Record<string, unknown>) : null;
    const contact = isRecord(item.contact) ? (item.contact as Record<string, unknown>) : null;
    const fields = isRecord(item.fields) ? (item.fields as Record<string, unknown>) : null;
    const note = typeof item.note === "string" ? item.note : null;

    return {
      ...item,
      address,
      contact,
      fields,
      note,
      offers,
      customerName: item.customerName ?? null,
      customerId: (item as any).customerId ?? null,
      serviceRequest: item.serviceRequest
        ? {
            id: item.serviceRequest.id,
            status: item.serviceRequest.status,
            title: item.serviceRequest.title,
            publishedAt: item.serviceRequest.publishedAt,
          }
        : null,
    };
  }, []);

  const loadProviderOffers = useCallback(async () => {
    if (!tokens?.accessToken) {
      setProviderOffers([]);
      setProviderOffersLoading(false);
      setProviderOffersError(null);
      return;
    }
    setProviderOffersLoading(true);
    setProviderOffersError(null);
      try {
        const response = await fetch("/api/v1/offers/mine", {
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        });
        if (!response.ok) {
          const errorText = await response.text().catch(() => "");
          let errorMessage = "Teklifler alınamadı.";
          try {
            const errorData = JSON.parse(errorText) as { message?: string };
            errorMessage = errorData.message || errorMessage;
          } catch {
            // JSON parse failed, use default message
          }
          throw new Error(errorMessage);
        }
        const responseText = await response.text();
        let data: {
          offers?: Array<{
          id: string;
          requestId: string;
          amount: number;
          currency: string;
          status: string;
          submittedAt: string | null;
          message: string | null;
          requestTitle: string | null;
          requestStatus: string | null;
          trackingCode: string | null;
          customer: { name: string | null } | null;
          contactPreference?: string | null;
          contactValue?: string | null;
          contactPhone?: string | null;
          contactEmail?: string | null;
          metrics?: {
            offerCount?: number | null;
            awardedAmount?: number | null;
            awardedOfferId?: string | null;
            awardedProviderId?: string | null;
          };
          requestDetails?: {
            title: string | null;
            status: string | null;
            scheduleStart: string | null;
            scheduleEnd: string | null;
            offerPrice: number | null;
            note: string | null;
            contact?: {
              preference: string | null;
              phone: string | null;
              email: string | null;
              preferredValue: string | null;
            } | null;
            address?: Record<string, unknown> | null;
            fields?: Record<string, unknown> | null;
          } | null;
        }>;
      };
      try {
        data = JSON.parse(responseText) as typeof data;
      } catch (parseError) {
        console.error("Failed to parse offers response:", parseError);
        throw new Error("Teklifler alınırken bir hata oluştu.");
      }
      const list = Array.isArray(data.offers) ? data.offers : [];
      const mapped = list.map((offer) => {
        const requestFields = isRecord(offer.requestDetails?.fields)
          ? (offer.requestDetails?.fields as Record<string, unknown>)
          : null;
        const offerCountRaw =
          typeof offer.metrics?.offerCount === "number"
            ? offer.metrics.offerCount
            : typeof requestFields?.offerCount === "number"
              ? requestFields.offerCount
              : null;
        const awardedAmountRaw =
          typeof offer.metrics?.awardedAmount === "number"
            ? offer.metrics.awardedAmount
            : typeof requestFields?.awardedAmount === "number"
              ? requestFields.awardedAmount
              : null;
        const awardedOfferIdRaw =
          typeof offer.metrics?.awardedOfferId === "string"
            ? offer.metrics.awardedOfferId
            : typeof requestFields?.awardedOfferId === "string"
              ? requestFields.awardedOfferId
              : null;
        const awardedProviderIdRaw =
          typeof offer.metrics?.awardedProviderId === "string"
            ? offer.metrics.awardedProviderId
            : typeof requestFields?.awardedProviderId === "string"
              ? requestFields.awardedProviderId
              : null;
        const isAwardedToAnother =
          typeof awardedOfferIdRaw === "string" && awardedOfferIdRaw.length > 0 && awardedOfferIdRaw !== offer.id;
        const derivedStatus =
          isAwardedToAnother && offer.status !== "APPROVED" ? "DECLINED" : offer.status;
        const derivedRequestStatus =
          isAwardedToAnother && offer.requestStatus !== "CLOSED" ? "CLOSED" : offer.requestStatus;
        return {
          id: offer.id,
          requestId: offer.requestId,
          requestTitle: offer.requestTitle,
          requestStatus: derivedRequestStatus,
          trackingCode: offer.trackingCode,
          amount: Number(offer.amount),
          currency: offer.currency ?? "CAD",
          status: derivedStatus,
          submittedAt: offer.submittedAt,
          message: offer.message ?? null,
          customerName: offer.customer?.name ?? null,
          customerId: (offer.customer as any)?.id ?? (offer as any).customerId ?? null,
          contactPreference: offer.contactPreference ?? null,
          contactValue: offer.contactValue ?? null,
          contactPhone: offer.contactPhone ?? null,
          contactEmail: offer.contactEmail ?? null,
          metrics: {
            offerCount: typeof offerCountRaw === "number" ? offerCountRaw : null,
            awardedAmount: typeof awardedAmountRaw === "number" ? awardedAmountRaw : null,
            awardedOfferId: awardedOfferIdRaw,
            awardedProviderId: awardedProviderIdRaw,
          },
          requestDetails: offer.requestDetails
            ? {
                title: offer.requestDetails.title ?? null,
                status:
                  isAwardedToAnother && offer.requestDetails.status !== "CLOSED"
                    ? "CLOSED"
                    : offer.requestDetails.status ?? null,
                scheduleStart: offer.requestDetails.scheduleStart ?? null,
                scheduleEnd: offer.requestDetails.scheduleEnd ?? null,
                offerPrice:
                  typeof offer.requestDetails.offerPrice === "number"
                    ? offer.requestDetails.offerPrice
                    : null,
                note: offer.requestDetails.note ?? null,
                contact: offer.requestDetails.contact
                  ? {
                      preference: offer.requestDetails.contact.preference ?? null,
                      phone: offer.requestDetails.contact.phone ?? null,
                      email: offer.requestDetails.contact.email ?? null,
                      preferredValue: offer.requestDetails.contact.preferredValue ?? null,
                    }
                  : null,
                address: isRecord(offer.requestDetails.address)
                  ? (offer.requestDetails.address as Record<string, unknown>)
                  : null,
                fields: requestFields,
              }
            : null,
        };
      });
      const statusPriority = (status: string | null | undefined) => {
        switch ((status ?? "").toUpperCase()) {
          case "APPROVED":
            return 4;
          case "DECLINED":
            return 3;
          case "UNDER_REVIEW":
            return 2;
          case "SUBMITTED":
            return 1;
          default:
            return 0;
        }
      };
      const deduped = mapped.reduce<OfferSummary[]>((accumulator, offer) => {
        if (!offer.requestId) {
          accumulator.push(offer);
          return accumulator;
        }
        const existingIndex = accumulator.findIndex((item) => item.requestId === offer.requestId);
        if (existingIndex === -1) {
          accumulator.push(offer);
          return accumulator;
        }
        const existing = accumulator[existingIndex];
        const existingPriority = statusPriority(existing.status);
        const nextPriority = statusPriority(offer.status);
        let replace = false;
        if (nextPriority > existingPriority) {
          replace = true;
        } else if (nextPriority === existingPriority) {
          const existingDate = existing.submittedAt ? Date.parse(existing.submittedAt) : 0;
          const nextDate = offer.submittedAt ? Date.parse(offer.submittedAt) : 0;
          if (nextDate >= existingDate) {
            replace = true;
          }
        }
        if (replace) {
          accumulator[existingIndex] = offer;
        }
        return accumulator;
      }, []);
      setProviderOffers(deduped);
      
      // Onaylanan teklifler için trackingCode ile ilan numaralarını çek ve cache'e ekle
      const approvedOffers = deduped.filter((offer) => offer.status === "APPROVED");
      if (approvedOffers.length > 0 && tokens?.accessToken) {
        // Her onaylanan teklif için trackingCode ile API'den çek
        void Promise.all(approvedOffers.map(async (offer) => {
          if (offer.trackingCode) {
            try {
              const params = new URLSearchParams();
              params.append("trackingCode", offer.trackingCode);
              const response = await fetch(`/api/v1/quote/show?${params.toString()}`, {
                headers: {
                  Authorization: `Bearer ${tokens.accessToken}`,
                },
              });
              if (response.ok) {
                const payload = (await response.json().catch(() => null)) as { request?: QuoteRequestSummary } | null;
                if (payload?.request?.id && /^\d+$/.test(payload.request.id)) {
                  const numericId = parseInt(payload.request.id, 10);
                  if (!isNaN(numericId) && numericId > 0) {
                    const ilanNo = `CA-${numericId}`;
                    // Cache'e ekle
                    setProviderOfferIlanNoCache((prev) => {
                      const newMap = new Map(prev);
                      if (offer.trackingCode) newMap.set(offer.trackingCode, ilanNo);
                      if (offer.requestId) newMap.set(offer.requestId, ilanNo);
                      return newMap;
                    });
                  }
                }
              }
            } catch (error) {
              console.error("İlan numarası çekilemedi:", error);
            }
          }
        }));
      }
      
      setProviderOfferDialog((prev) => {
        if (!prev) {
          return prev;
        }
        return deduped.find((item) => item.id === prev.id) ?? null;
      });
    } catch (error) {
      console.error(t("dashboard.offersLoadFailed"), error);
      setProviderOffers([]);
      setProviderOffersError(error instanceof Error ? error.message : "Teklifler alınamadı.");
      setSiteMessage({
        text: error instanceof Error ? error.message : t("dashboard.offersLoadFailed"),
        tone: "error",
      });
    } finally {
      setProviderOffersLoading(false);
    }
  }, [tokens?.accessToken, setProviderOfferIlanNoCache]);

  // Provider'ın teklif verdiği ilanları filtrelemek için Set'ler oluştur
  const providerOfferRequestIds = useMemo(() => {
    const requestIds = new Set<string>();
    const trackingCodes = new Set<string>();
    providerOffers.forEach((offer) => {
      if (offer.requestId) {
        requestIds.add(offer.requestId);
      }
      if (offer.trackingCode) {
        trackingCodes.add(offer.trackingCode);
      }
    });
    return { requestIds, trackingCodes };
  }, [providerOffers]);

  useEffect(() => {
    if (user?.role === "PROVIDER") {
      void loadProviderOffers();
    } else {
      setProviderOffers([]);
      setProviderOffersLoading(false);
      setProviderOffersError(null);
      setProviderOfferDialog(null);
    }
  }, [loadProviderOffers, user?.role]);

  useEffect(() => {
    if (user?.role !== "PROVIDER") {
      return;
    }
    const handleFocusOffers = () => {
      void loadProviderOffers();
    };
    window.addEventListener("focus", handleFocusOffers);
    return () => window.removeEventListener("focus", handleFocusOffers);
  }, [loadProviderOffers, user?.role]);

  const loadOpportunities = useCallback(
    async (options?: { silent?: boolean }) => {
      if (!tokens?.accessToken || user?.role !== "PROVIDER") {
          setOpportunities([]);
        opportunityIdsRef.current = new Set();
        return;
      }
      try {
        const response = await fetch("/api/v1/notifications/mine", {
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        });
        if (!response.ok) {
          const errorText = await response.text().catch(() => "");
          let errorMessage = t("dashboard.opportunitiesLoadFailed");
          try {
            const errorData = JSON.parse(errorText) as { message?: string };
            errorMessage = errorData.message || errorMessage;
          } catch {
            // JSON parse failed, use default message
          }
          throw new Error(errorMessage);
        }
        const responseText = await response.text();
        let data: { notifications?: NotificationEntry[] };
        try {
          data = JSON.parse(responseText) as { notifications?: NotificationEntry[] };
        } catch (parseError) {
          console.error("Failed to parse notifications response:", parseError);
          throw new Error("Bildirimler alınırken bir hata oluştu.");
        }
        const list = Array.isArray(data.notifications) ? data.notifications : [];
        
        // Önce notification'ları opportunity'lere çevir
        const opportunities = list
          .filter((item) => item.template === QUOTE_REQUEST_TEMPLATE && item.channel === "IN_APP")
          .map((notification) => mapNotificationToOpportunity(notification, t))
          .filter((item): item is Opportunity => item !== null)
          .filter((item) => {
            // Kullanıcının teklif verdiği ilanları filtrele
            if (item.detail.serviceRequestId && providerOfferRequestIds.requestIds.has(item.detail.serviceRequestId)) {
              return false;
            }
            if (item.detail.trackingCode && providerOfferRequestIds.trackingCodes.has(item.detail.trackingCode)) {
              return false;
            }
            if (item.detail.quoteRequestId && providerOfferRequestIds.requestIds.has(item.detail.quoteRequestId)) {
              return false;
            }
            return true;
          });
        
        // APPROVED olan ve başka bir provider'a verilmiş ilanları filtrele
        const currentUserId = user?.id?.toString();
        
        // APPROVED olan ilanlar için feed endpoint'inden awardedProviderId'leri çek
        const approvedOpportunities = opportunities.filter(opp => opp.detail.serviceRequestStatus === "APPROVED");
        const awardedRequestIds = new Set<string>();
        
        if (approvedOpportunities.length > 0) {
          try {
            const feedResponse = await fetch("/api/v1/quote-requests/feed", {
              headers: {
                Authorization: `Bearer ${tokens.accessToken}`,
              },
            });
            if (feedResponse.ok) {
              const feedData = (await feedResponse.json().catch(() => null)) as { requests?: QuoteRequestSummary[] } | null;
              const feedRequests = Array.isArray(feedData?.requests) ? feedData.requests : [];
              
              // Her feed request'ini kontrol et
              feedRequests.forEach((req) => {
                if (req.serviceRequest?.status === "APPROVED" && req.offers.length > 0) {
                  // APPROVED olan offer'ı bul
                  const approvedOffer = req.offers.find(offer => offer.status === "APPROVED");
                  if (approvedOffer && approvedOffer.providerId !== currentUserId && req.serviceRequest?.id) {
                    // Başka bir provider'a verilmiş, request ID'sini kaydet
                    awardedRequestIds.add(req.serviceRequest.id);
                  }
                }
              });
            }
          } catch (error) {
            console.error("Feed endpoint'inden awarded request'ler alınamadı:", error);
          }
        }
        
        // Opportunities'ları filtrele
        const filtered = opportunities.filter((opp) => {
          const status = opp.detail.serviceRequestStatus?.toUpperCase();
          
          // CLOSED, COMPLETED, CANCELLED veya mevcut değil durumları gösterilmesin
          if (status === "CLOSED" || status === "COMPLETED" || status === "CANCELLED" || 
              status === "UNAVAILABLE" || status === "NOT_AVAILABLE" || status === "EXPIRED") {
            return false;
          }
          
          // Kullanıcının teklif verdiği ilanları gösterilmesin (hem serviceRequestId hem quoteRequestId hem trackingCode ile kontrol et)
          if (opp.detail.serviceRequestId && providerOfferRequestIds.requestIds.has(opp.detail.serviceRequestId)) {
            return false;
          }
          if (opp.detail.quoteRequestId && providerOfferRequestIds.requestIds.has(opp.detail.quoteRequestId)) {
            return false;
          }
          if (opp.detail.trackingCode && providerOfferRequestIds.trackingCodes.has(opp.detail.trackingCode)) {
            return false;
          }
          
          // APPROVED ise, payload'da awardedProviderId var mı kontrol et
          if (status === "APPROVED") {
          const payload = opp.detail.rawPayload as Record<string, unknown>;
          const awardedProviderId = typeof payload.awardedProviderId === "string" 
            ? payload.awardedProviderId.trim() 
            : null;
          
          // Eğer awardedProviderId varsa, current user'ın ID'si mi kontrol et
          if (awardedProviderId) {
            // Başka bir provider'a verilmişse, filtrele
            return awardedProviderId === currentUserId;
          }
          
          // awardedProviderId yoksa, feed'den çekilen awardedRequestIds'i kontrol et
          if (opp.detail.serviceRequestId && awardedRequestIds.has(opp.detail.serviceRequestId)) {
            // Başka bir provider'a verilmiş, filtrele
            return false;
            }
          }
          
          // Diğer durumlarda göster
          return true;
        });
        
        // Aynı tracking code için duplicate'leri kaldır (en yeni olanı tut)
        // Ayrıca kullanıcının teklif verdiği ilanları tamamen kaldır
        const seenTrackingCodes = new Map<string, Opportunity>();
        const uniqueByTrackingCode: Opportunity[] = [];
        
        for (const opp of filtered) {
          const trackingCode = opp.detail.trackingCode;
          
          // Kullanıcının teklif verdiği ilanları tamamen atla
          if (trackingCode && providerOfferRequestIds.trackingCodes.has(trackingCode)) {
            continue; // Bu ilan için teklif var, tamamen atla
          }
          if (opp.detail.serviceRequestId && providerOfferRequestIds.requestIds.has(opp.detail.serviceRequestId)) {
            continue; // Bu ilan için teklif var, tamamen atla
          }
          if (opp.detail.quoteRequestId && providerOfferRequestIds.requestIds.has(opp.detail.quoteRequestId)) {
            continue; // Bu ilan için teklif var, tamamen atla
          }
          
          if (trackingCode) {
            const existing = seenTrackingCodes.get(trackingCode);
            if (existing) {
              // Eğer mevcut olan daha yeni ise, yenisini atla
              // Eğer yeni olan daha yeni ise, eskisini değiştir
              const existingDate = existing.date ? new Date(existing.date).getTime() : 0;
              const newDate = opp.date ? new Date(opp.date).getTime() : 0;
              if (newDate > existingDate) {
                // Yeni olan daha yeni, eskisini değiştir
                const index = uniqueByTrackingCode.indexOf(existing);
                if (index !== -1) {
                  uniqueByTrackingCode[index] = opp;
                }
                seenTrackingCodes.set(trackingCode, opp);
              }
              // Eğer mevcut olan daha yeni ise, yenisini atla (hiçbir şey yapma)
            } else {
              // İlk kez görülen tracking code
              seenTrackingCodes.set(trackingCode, opp);
              uniqueByTrackingCode.push(opp);
            }
          } else {
            // Tracking code yoksa direkt ekle
            uniqueByTrackingCode.push(opp);
          }
        }
        
        const mapped = uniqueByTrackingCode;

        const previousIds = opportunityIdsRef.current;
        const nextIds = new Set(mapped.map((item) => item.id));
        const hasNew =
          previousIds.size > 0 && mapped.some((item) => !previousIds.has(item.id));

        opportunityIdsRef.current = nextIds;
          setOpportunities(mapped);

        if (!options?.silent && hasNew) {
          playNotificationSound();
        }
      } catch (error) {
        console.error(t("dashboard.opportunitiesLoadFailed"), error);
        setOpportunities([]);
        // Hata durumunda da sayfanın render edilmesini sağla
        if (!options?.silent) {
          setSiteMessage({
            text: t("dashboard.opportunitiesLoadFailed"),
            tone: "error",
          });
        }
      }
    },
    [playNotificationSound, providerOfferRequestIds, tokens?.accessToken, user?.role, user?.id],
  );

  useEffect(() => {
    void loadOpportunities({ silent: true });
  }, [loadOpportunities]);

  useEffect(() => {
    if (!tokens?.accessToken || user?.role !== "PROVIDER") {
      return;
    }
    const intervalId = window.setInterval(() => {
    void loadOpportunities();
    }, 60 * 1000);
    return () => window.clearInterval(intervalId);
  }, [loadOpportunities, tokens?.accessToken, user?.role]);

  useEffect(() => {
    const handleFocus = () => {
      void loadOpportunities();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [loadOpportunities]);

  const loadQuoteRequests = useCallback(async () => {
    if (!tokens?.accessToken) {
      setQuoteRequests([]);
      return;
    }
    setQuoteRequestsLoading(true);
    setQuoteRequestsError(null);
      try {
        const response = await fetch("/api/v1/quote-requests/mine", {
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        });
        if (!response.ok) {
          const errorText = await response.text().catch(() => "");
          let errorMessage = "İlanlar yüklenemedi.";
          try {
            const errorData = JSON.parse(errorText) as { message?: string };
            errorMessage = errorData.message || errorMessage;
          } catch {
            // JSON parse failed, use default message
          }
          throw new Error(errorMessage);
        }
        const responseText = await response.text();
        let data: { requests?: QuoteRequestSummary[] };
        try {
          data = JSON.parse(responseText) as { requests?: QuoteRequestSummary[] };
        } catch (parseError) {
          console.error("Failed to parse quote requests response:", parseError);
          throw new Error("İlanlar alınırken bir hata oluştu.");
        }
        const list = Array.isArray(data.requests) ? data.requests : [];
        setQuoteRequests(list.map(normalizeQuoteRequest));
    } catch (error) {
      console.error(t("dashboard.listingsLoadFailed"), error);
      setQuoteRequestsError(error instanceof Error ? error.message : "İlanlar alınamadı.");
      setQuoteRequests([]);
      setSiteMessage({
        text: error instanceof Error ? error.message : t("dashboard.listingsLoadFailed"),
        tone: "error",
      });
    } finally {
      setQuoteRequestsLoading(false);
    }
  }, [normalizeQuoteRequest, tokens?.accessToken]);

  useEffect(() => {
    void loadQuoteRequests();
    if (user?.role === "PROVIDER") {
      void loadProviderOffers();
    }
  }, [loadQuoteRequests, loadProviderOffers, user?.role]);

  useEffect(() => {
    const handleFocusRequests = () => {
      void loadQuoteRequests();
      if (user?.role === "PROVIDER") {
        void loadProviderOffers();
      }
    };
    window.addEventListener("focus", handleFocusRequests);
    return () => window.removeEventListener("focus", handleFocusRequests);
  }, [loadQuoteRequests, loadProviderOffers, user?.role]);

  useEffect(() => {
    if (activeSection !== "offers" && activeSection !== "wins" && providerOfferDialog) {
      setProviderOfferDialog(null);
    }
  }, [activeSection, providerOfferDialog]);

  // Kullanıcı profil state'leri
  const [userProfileDialog, setUserProfileDialog] = useState<{ userId: string; userName: string | null } | null>(null);
  const [showEnlargedAvatar, setShowEnlargedAvatar] = useState<string | null>(null);
  const [userProfileData, setUserProfileData] = useState<{
    id: string;
    firstName: string | null;
    lastName: string | null;
    city: string | null;
    province: string | null;
    district: string | null;
    neighborhood: string | null;
    addressLine: string | null;
    postalCode: string | null;
    avatarUrl: string | null;
    averageRating: number | null;
    totalRating: number;
    totalReviews: number;
    reviews: Array<{
      id: string;
      rating: number;
      comment: string | null;
      commenterName: string | null;
      createdAt: string;
    }>;
  } | null>(null);
  const [userProfileLoading, setUserProfileLoading] = useState(false);
  const [userProfileError, setUserProfileError] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState<{
    rating: number;
    comment: string;
  }>({
    rating: 10,
    comment: "",
  });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [showServiceList, setShowServiceList] = useState(false);
  const [userServices, setUserServices] = useState<Array<{ id: string; name: string; category: string; categoryGroup?: string }>>([]);
  const [userServicesLoading, setUserServicesLoading] = useState(false);
  const [currentUserProfile, setCurrentUserProfile] = useState<{
    averageRating: number | null;
    totalRating: number;
    totalReviews: number;
    reviews?: Array<{
      id: string;
      rating: number;
      comment: string | null;
      commenterName: string | null;
      createdAt: string;
    }>;
  } | null>(null);
  const [showReviewsModal, setShowReviewsModal] = useState(false);

  // Mevcut kullanıcının profil verilerini yükle (puan ve yorumlar için)
  useEffect(() => {
    if (!user?.id || !tokens?.accessToken) {
      setCurrentUserProfile(null);
      return;
    }

    const loadCurrentUserProfile = async () => {
      try {
        const response = await fetch(`/api/v1/users/${user.id}/profile`, {
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setCurrentUserProfile({
            averageRating: data.averageRating,
            totalRating: data.totalRating || 0,
            totalReviews: data.totalReviews,
            reviews: data.reviews || [],
          });
        }
      } catch (error) {
        console.error("Error loading current user profile:", error);
      }
    };

    loadCurrentUserProfile();
  }, [user?.id, tokens?.accessToken]);

  // Kullanıcı profil yükleme
  useEffect(() => {
    console.log("🟢 userProfileDialog changed:", userProfileDialog);
    if (!userProfileDialog || !tokens?.accessToken) {
      setUserProfileData(null);
      return;
    }

    const loadUserProfile = async () => {
      console.log("🟢 Loading user profile for:", userProfileDialog.userId);
      setUserProfileLoading(true);
      setUserProfileError(null);
      try {
        const response = await fetch(`/api/v1/users/${userProfileDialog.userId}/profile`, {
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.error("🟢 Profile load error:", {
            status: response.status,
            statusText: response.statusText,
            errorText,
          });
          let errorMessage = "Kullanıcı profili yüklenemedi";
          try {
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.message || errorMessage;
          } catch {
            // JSON parse failed, use default message
          }
          throw new Error(errorMessage);
        }
        const data = await response.json();
        console.log("🟢 Profile data loaded:", data);
        console.log("🟢 Avatar URL (raw):", data.avatarUrl ? data.avatarUrl.substring(0, 50) + "..." : "null", "Type:", typeof data.avatarUrl);
        // avatarUrl'i normalize et - base64 data URL ise olduğu gibi bırak
        if (data.avatarUrl && typeof data.avatarUrl === "string" && data.avatarUrl.trim() !== "") {
          // Base64 data URL ise (data:image/ ile başlıyorsa), olduğu gibi bırak
          if (data.avatarUrl.startsWith("data:image/")) {
            console.log("🟢 Avatar URL is base64 data URL, keeping as is");
            // Base64 data URL'i direkt kullan, normalize etme
          } else if (!data.avatarUrl.startsWith("http://") && !data.avatarUrl.startsWith("https://")) {
            // Relative path ise base URL ekle
            if (!data.avatarUrl.startsWith("/")) {
              data.avatarUrl = `/api/${data.avatarUrl}`;
            } else if (!data.avatarUrl.startsWith("/api")) {
              data.avatarUrl = `/api${data.avatarUrl}`;
            }
            console.log("🟢 Normalized Avatar URL:", data.avatarUrl);
          }
        } else {
          // avatarUrl null, undefined, boş string veya geçersiz ise null yap
          console.log("🟢 Avatar URL is invalid, setting to null");
          data.avatarUrl = null;
        }
        setUserProfileData(data);
      } catch (error) {
        console.error("🟢 Kullanıcı profili yükleme hatası:", error);
        setUserProfileError(error instanceof Error ? error.message : "Bilinmeyen hata");
      } finally {
        setUserProfileLoading(false);
      }
    };

    void loadUserProfile();
  }, [userProfileDialog, tokens?.accessToken]);

  const [profileImageName, setProfileImageName] = useState<string>("");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [profileImageKey, setProfileImageKey] = useState<number>(0); // Cache busting için
  const [profileImageLoaded, setProfileImageLoaded] = useState<boolean>(false); // Resim yüklendi mi kontrolü
  const [extraServices, setExtraServices] = useState<ServiceExtrasMap>(() => ({}));
  // Backend'den yüklenen hizmetler (kategori bazında)
  const [backendServicesByGroup, setBackendServicesByGroup] = useState<Record<CategoryGroup, string[]>>({} as Record<CategoryGroup, string[]>);
  const [backendServicesLoading, setBackendServicesLoading] = useState<Record<CategoryGroup, boolean>>({} as Record<CategoryGroup, boolean>);
  // Backend'den yüklenen kategoriler (job-groups)
  const [backendGroups, setBackendGroups] = useState<Array<{ id: string; slug: string; name: string; categoryGroup: CategoryGroup }>>([]);
  const [messages, setMessages] = useState<NotificationEntry[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState<string | null>(null);
  const [isMessageModalOpen, setMessageModalOpen] = useState(false);
  const [messageForm, setMessageForm] = useState<{
    department: ReturnType<typeof getSupportDepartments>[number]["id"];
    body: string;
    attachmentDataUrl: string | null;
    attachmentName: string;
    attachmentType: string;
  }>({
    department: getSupportDepartments(t)[0]?.id ?? "REKLAM",
    body: "",
    attachmentDataUrl: null,
    attachmentName: "",
    attachmentType: "",
  });
  const [messageFormError, setMessageFormError] = useState<string | null>(null);
  const [messageSubmitting, setMessageSubmitting] = useState(false);
  const [isServiceModalOpen, setServiceModalOpen] = useState(false);
  const [serviceModalGroup, setServiceModalGroup] = useState<ServicePickerGroupId>(
    getServicePickerGroups(t)[0]?.id ?? "temizlik",
  );
  const [serviceModalSelections, setServiceModalSelections] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const profileImageInputRef = useRef<HTMLInputElement | null>(null);
  const opportunityIdsRef = useRef<Set<string>>(new Set());
  const audioContextRef = useRef<AudioContext | null>(null);
  const messageIdsRef = useRef<Set<string>>(new Set());
  const [siteMessage, setSiteMessage] = useState<{ text: string; tone: SiteMessageTone } | null>(null);
  const siteMessageTimerRef = useRef<number | null>(null);
  const [pageError, setPageError] = useState<Error | null>(null);
  const [activeSupportConversation, setActiveSupportConversation] = useState<{
    conversationId: string;
    messages: Array<{
      id: string;
      body: string;
      dateLabel?: string;
      actorName?: string;
      isSupport: boolean;
      isReply: boolean;
    }>;
  } | null>(null);

  const sanitizeServiceMap = useCallback((input: Record<string, string[]>) => {
    return Object.fromEntries(
      Object.entries(input).reduce((acc, [groupKey, services]) => {
        const group = groupKey as CategoryGroup;
        if (!CATEGORY_GROUP_LABEL_MAP[group] || !Array.isArray(services) || services.length === 0) {
          return acc;
        }
        const dedup = new Map<string, string>();
        services.forEach((item) => {
          if (typeof item !== "string") {
            return;
          }
          const trimmed = item.trim();
          const normalized = normalizeServiceName(trimmed);
          if (!normalized || dedup.has(normalized)) {
            return;
          }
          dedup.set(normalized, trimmed);
        });
        if (dedup.size > 0) {
          acc.push([group, Array.from(dedup.values())]);
        }
        return acc;
      }, [] as Array<[CategoryGroup, string[]]>),
    ) as ServiceExtrasMap;
  }, []);

  const buildServicePayload = useCallback(
    (
      baseOverride?: Record<CategoryGroup, string[]>,
      extraOverride?: ServiceExtrasMap,
    ): { serviceAreas: CategoryGroup[]; serviceExpertise: Record<CategoryGroup, string[]> } => {
      const draft = new Map<CategoryGroup, { values: string[]; lookup: Set<string> }>();

      const applyServices = (group: CategoryGroup, services: string[] | undefined) => {
        if (!Array.isArray(services) || !services.length) {
          return;
        }
        if (!draft.has(group)) {
          draft.set(group, { values: [], lookup: new Set() });
        }
        const bucket = draft.get(group)!;
        services.forEach((service) => {
          if (typeof service !== "string") {
            return;
          }
          const trimmed = service.trim();
          const normalized = normalizeServiceName(trimmed);
          if (!normalized || bucket.lookup.has(normalized)) {
            return;
          }
          bucket.lookup.add(normalized);
          bucket.values.push(trimmed);
        });
      };

      const baseSource = baseOverride ?? (user?.serviceExpertise ?? ({} as Record<CategoryGroup, string[]>));
      Object.entries(baseSource).forEach(([groupKey, services]) =>
        applyServices(groupKey as CategoryGroup, services),
      );

      const extraSource = extraOverride ?? extraServices;
      Object.entries(extraSource).forEach(([groupKey, services]) =>
        applyServices(groupKey as CategoryGroup, services),
      );

      const serviceExpertise: Partial<Record<CategoryGroup, string[]>> = {};
      draft.forEach((entry, group) => {
        if (entry.values.length > 0) {
          serviceExpertise[group] = entry.values.slice();
        }
      });

      const serviceAreas = Object.keys(serviceExpertise) as CategoryGroup[];
      return { serviceAreas, serviceExpertise: serviceExpertise as Record<CategoryGroup, string[]> };
    },
    [user?.serviceExpertise],
  );

  const displayName = useMemo(() => {
    const fullName = [user?.profile?.firstName, user?.profile?.lastName].filter(Boolean).join(" ");
    if (fullName.trim()) {
      return fullName.trim().toUpperCase();
    }
    return (user?.email ?? "Üye").toUpperCase();
  }, [user]);

  const profileImageStorageKey = useMemo(() => {
    return user?.id ? `dashboardProfileImage:${user.id}` : "dashboardProfileImage:guest";
  }, [user?.id]);
  const serviceStorageKey = useMemo(() => {
    return user?.id ? `dashboardServices:${user.id}` : "dashboardServices:guest";
  }, [user?.id]);

  // extraServices artık kullanılmıyor, tüm hizmetler backend'de (user.serviceExpertise) tutuluyor
  // Bu useEffect sadece extraServices'i temizlemek için
  useEffect(() => {
    if (!user?.id) {
      setExtraServices({});
      return;
    }
    // Backend'den gelen user.serviceExpertise zaten tüm hizmetleri içeriyor
    // extraServices artık kullanılmıyor, her zaman boş tutuluyor
    setExtraServices({});
  }, [user?.id, user?.serviceExpertise]);

  // Backend'den hizmetleri yükle (kategori bazında)
  useEffect(() => {
    const categorySlugMap: Record<CategoryGroup, string> = {
      TEMIZLIK: "temizlik",
      TADILAT: "tadilat",
      NAKLIYAT: "nakliyat",
      TRANSFER: "transfer",
      TAMIR: "tamirat",
      OZEL_DERS: "ozel-ders",
      ORGANIZASYON: "organizasyon",
      DIGER: "diger",
    };

    const loadServicesForGroup = async (categoryGroup: CategoryGroup) => {
      // Zaten yüklenmişse tekrar yükleme
      if (backendServicesLoading[categoryGroup] || backendServicesByGroup[categoryGroup]?.length) {
        return;
      }

      setBackendServicesLoading((prev) => ({ ...prev, [categoryGroup]: true }));

      try {
        const groupSlug = categorySlugMap[categoryGroup] ?? categoryGroup.toLowerCase();
        const response = await fetch(`/api/v1/job-services?group=${encodeURIComponent(groupSlug)}`);
        if (!response.ok) {
          throw new Error(`Hizmetler alınamadı: ${categoryGroup}`);
        }
        const data = (await response.json()) as { services?: Array<{ name: string; slug: string }> };
        const services = (data.services ?? []).map((s) => s.name);
        
        setBackendServicesByGroup((prev) => ({
          ...prev,
          [categoryGroup]: services,
        }));
      } catch (error) {
        console.error(`Hizmetler yüklenemedi (${categoryGroup}):`, error);
        // Hata durumunda statik verileri kullan
        // CategoryGroup'dan ServicePickerGroupId'ye çevir
        const groupIdMap: Record<CategoryGroup, ServicePickerGroupId> = {
          TEMIZLIK: "temizlik",
          TADILAT: "tadilat",
          NAKLIYAT: "nakliyat",
          TRANSFER: "transfer",
          TAMIR: "tamirat",
          OZEL_DERS: "ozel-ders",
          ORGANIZASYON: "organizasyon",
          DIGER: "is-ilanlari",
        };
        const groupId = groupIdMap[categoryGroup];
        const staticGroups = getServicePickerGroups(t);
        const staticGroupMap = new Map(staticGroups.map((group) => [group.id, group]));
        const config = groupId ? staticGroupMap.get(groupId) : undefined;
        if (config) {
          setBackendServicesByGroup((prev) => ({
            ...prev,
            [categoryGroup]: config.services ?? [],
          }));
        }
      } finally {
        setBackendServicesLoading((prev) => ({ ...prev, [categoryGroup]: false }));
      }
    };

    // Tüm kategoriler için hizmetleri yükle (sadece bir kez)
    const allGroups: CategoryGroup[] = ["TEMIZLIK", "TADILAT", "NAKLIYAT", "TRANSFER", "TAMIR", "OZEL_DERS", "ORGANIZASYON", "DIGER"];
    allGroups.forEach((group) => {
      void loadServicesForGroup(group);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Sadece component mount olduğunda çalışsın

  // Backend'den kategorileri (job-groups) yükle
  useEffect(() => {
    const loadJobGroups = async () => {
      try {
        const response = await fetch("/api/v1/job-groups");
        if (!response.ok) {
          throw new Error(t("dashboard.categoriesLoadFailedError"));
        }
        const data = (await response.json()) as { groups?: Array<{ id: number; slug: string; name: string }> };
        const groups = data.groups ?? [];
        
        // Slug'dan CategoryGroup'a çevir
        const slugToCategoryMap: Record<string, CategoryGroup> = {
          temizlik: "TEMIZLIK",
          tadilat: "TADILAT",
          nakliyat: "NAKLIYAT",
          transfer: "TRANSFER",
          tamirat: "TAMIR",
          "ozel-ders": "OZEL_DERS",
          organizasyon: "ORGANIZASYON",
          diger: "DIGER",
        };
        
        const mappedGroups = groups
          .map((group) => {
            const categoryGroup = slugToCategoryMap[group.slug] ?? "DIGER";
            return {
              id: group.slug,
              slug: group.slug,
              name: group.name,
              categoryGroup,
            };
          })
          .filter((g) => g.categoryGroup);
        
        setBackendGroups(mappedGroups);
      } catch (error) {
        console.error("Kategoriler yüklenemedi:", error);
        // Hata durumunda boş array kullan (statik SERVICE_PICKER_GROUPS kullanılacak)
        setBackendGroups([]);
      }
    };
    
    void loadJobGroups();
  }, []);

  // Dinamik kategori listesi: Backend'den yüklenen kategoriler varsa onları kullan, yoksa statik SERVICE_PICKER_GROUPS'u kullan
  // Ama backend'den hizmetler yüklenmişse, onları her zaman kullan
  const dynamicServicePickerGroups = useMemo(() => {
    const getCategoryLabel = (id: string) => {
      switch (id) {
        case "temizlik":
          return t("categories.cleaning");
        case "tadilat":
          return t("categories.renovation");
        case "transfer":
          return t("categories.transfer");
        case "nakliyat":
          return t("categories.moving");
        case "tamirat":
          return t("categories.repair");
        case "organizasyon":
          return t("categories.organization");
        case "is-ilanlari":
          return t("categories.jobListings");
        case "ozel-ders":
          return t("categories.privateLessons");
        case "brosur-afis":
          return t("categories.brochureDistribution");
        case "evcil-hayvan":
          return t("categories.petCare");
        default:
          return id;
      }
    };

    const staticGroups = getServicePickerGroups(t);
    
    // Backend'den yüklenen kategoriler varsa onları kullan
    if (backendGroups.length > 0) {
    return backendGroups.map((backendGroup) => {
      // Mevcut SERVICE_PICKER_GROUPS'tan ilgili grubu bul
        const staticGroup = staticGroups.find((g) => g.categoryGroup === backendGroup.categoryGroup);
      // Backend'den yüklenen hizmetleri al
      const backendServices = backendServicesByGroup[backendGroup.categoryGroup] ?? [];
      // Statik hizmetleri fallback olarak kullan
      const staticServices = staticGroup?.services ?? [];
      // Backend'den hizmetler yüklenmişse onları kullan, yoksa statik hizmetleri kullan
      const services = backendServices.length > 0 ? backendServices : staticServices;
      
      const getCategoryLabelForBackend = (id: string) => {
        switch (id) {
          case "temizlik":
            return t("categories.cleaning");
          case "tadilat":
            return t("categories.renovation");
          case "transfer":
            return t("categories.transfer");
          case "nakliyat":
            return t("categories.moving");
          case "tamirat":
            return t("categories.repair");
          case "organizasyon":
            return t("categories.organization");
          case "is-ilanlari":
            return t("categories.jobListings");
          case "ozel-ders":
            return t("categories.privateLessons");
          case "brosur-afis":
            return t("categories.brochureDistribution");
          case "evcil-hayvan":
            return t("categories.petCare");
          default:
            return backendGroup.name;
        }
      };
      
      return {
        id: backendGroup.id as ServicePickerGroupId,
        label: getCategoryLabelForBackend(backendGroup.id),
        categoryGroup: backendGroup.categoryGroup,
        services,
      };
    }).filter((group): group is ReturnType<typeof getServicePickerGroups>[number] => {
      // Geçerli bir ServicePickerGroupId olup olmadığını kontrol et
      return staticGroups.some((g) => g.id === group.id);
    });
    }
    
    // Backend kategoriler yüklenmemişse, statik grupları kullan
    // Ama backend'den hizmetler yüklenmişse, onları statik gruplara ekle
    return staticGroups.map((group) => {
      // Backend'den bu kategori için yüklenen hizmetleri kontrol et
      const categoryGroupMap: Record<ServicePickerGroupId, CategoryGroup> = {
        "temizlik": "TEMIZLIK",
        "tadilat": "TADILAT",
        "nakliyat": "NAKLIYAT",
        "transfer": "TRANSFER",
        "tamirat": "TAMIR",
        "organizasyon": "ORGANIZASYON",
        "ozel-ders": "OZEL_DERS",
        "is-ilanlari": "DIGER",
        "brosur-afis": "DIGER",
        "evcil-hayvan": "DIGER",
      };
      const categoryGroup = categoryGroupMap[group.id];
      const backendServices = categoryGroup ? (backendServicesByGroup[categoryGroup] ?? []) : [];
      // Backend'den hizmetler yüklenmişse onları kullan, yoksa statik hizmetleri kullan
      const services = backendServices.length > 0 ? backendServices : group.services;
      
      return {
        ...group,
        label: getCategoryLabel(group.id),
        services,
      };
    });
  }, [backendGroups, backendServicesByGroup, t]);

  // Dinamik kategori map'i
  const dynamicServicePickerGroupMap = useMemo(() => {
    return new Map(dynamicServicePickerGroups.map((group) => [group.id, group]));
  }, [dynamicServicePickerGroups]);

  // Kullanılmayan değişkenler - gelecekte kullanılabilir
  // const hasNewOpportunities = useMemo(() => opportunities.some((item) => item.isNew), [opportunities]);
  // Okunmamış opportunity sayısını hesapla
  // const unreadOpportunitiesCount = useMemo(() => {
  //   return opportunities.filter((item) => item.isNew && !readOpportunities.has(item.id)).length;
  // }, [opportunities, readOpportunities]);
  
  // İlanlarım için teklif sayısını hesapla
  // const requestsWithOffersCount = useMemo(() => {
  //   return quoteRequests.filter((request) => {
  //     const offersList = request.offers ?? [];
  //     return offersList.length > 0;
  //   }).length;
  // }, [quoteRequests]);
  const sidebarMenuItems = useMemo(() => {
    return getDashboardMenu(t).filter((item) => {
      if (item.key === "opportunities") {
        return user?.role === "PROVIDER";
      }
      if (item.key === "offers") {
        return user?.role === "PROVIDER";
      }
      return true;
    });
  }, [user?.role, t]);
  const formatRequestStatus = useCallback(
    (status: string) => getQuoteStatusLabel(status, t),
    [language],
  );
  const formatServiceRequestStatus = useCallback(
    (status: string) => getServiceRequestStatusLabel(status, t),
    [language],
  );
  const getNotSpecifiedText = useCallback(() => {
    return t("common.notSpecified");
  }, [t]);
  const formatOfferType = useCallback(
    (type: string | null) => (type ? getQuoteOfferTypeLabel(type, t) : getNotSpecifiedText()),
    [getNotSpecifiedText, language],
  );
  const formatOfferStatus = useCallback(
    (status: string) => getOfferStatusLabel(status, t),
    [language],
  );
  const formatDateLabel = useCallback(
    (value: string | null) => {
      if (!value) {
        return getNotSpecifiedText();
      }
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) {
        return value;
      }
      return requestDateFormatter.format(date);
    },
    [requestDateFormatter],
  );

  const currencyFormatter = useMemo(
    () =>
      new Intl.NumberFormat("en-CA", {
        style: "currency",
        currency: "CAD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [],
  );

  const formatCurrency = useCallback(
    (amount: number | null | undefined): string => {
      if (typeof amount === "number" && Number.isFinite(amount)) {
        return currencyFormatter.format(amount);
      }
      return getNotSpecifiedText();
    },
    [currencyFormatter, getNotSpecifiedText],
  );
  const parseNumericValue = useCallback((raw: unknown): number | null => {
    if (typeof raw === "number" && Number.isFinite(raw)) {
      return raw;
    }
    if (typeof raw === "string") {
      const sanitized = raw.replace(/[^\d.,-]/g, "").replace(",", ".");
      const parsed = Number(sanitized);
      return Number.isFinite(parsed) ? parsed : null;
    }
    if (
      raw &&
      typeof raw === "object" &&
      "toNumber" in raw &&
      typeof (raw as { toNumber: () => number }).toNumber === "function"
    ) {
      try {
        const parsed = (raw as { toNumber: () => number }).toNumber();
        return Number.isFinite(parsed) ? parsed : null;
      } catch {
        return null;
      }
    }
    return null;
  }, []);

  const showSiteMessage = useCallback((text: string, tone: SiteMessageTone = "success") => {
    setSiteMessage({ text, tone });
    if (siteMessageTimerRef.current) {
      window.clearTimeout(siteMessageTimerRef.current);
    }
    siteMessageTimerRef.current = window.setTimeout(() => setSiteMessage(null), 3200);
  }, []);

  const handleOpportunityOpen = useCallback((opportunity: Opportunity) => {
    setSelectedOpportunity(opportunity);
    setOfferAmount("");
    setOfferError(null);
    // Opportunity'yi okundu olarak işaretle ve localStorage'a kaydet
    setReadOpportunities((prev) => {
      const newSet = new Set(prev);
      newSet.add(opportunity.id);
      // localStorage'a kaydet
      try {
        localStorage.setItem("dashboard:readOpportunities", JSON.stringify(Array.from(newSet)));
      } catch (error) {
        console.error("Error saving read opportunities to localStorage:", error);
      }
      return newSet;
    });
  }, []);

  const handleOpportunityClose = useCallback(() => {
    setSelectedOpportunity(null);
    setOfferAmount("");
    setOfferError(null);
  }, []);

  // Paylaş fonksiyonu
  // WANTED poster stili şablonu oluştur
  const createListingShareCard = useCallback((data: {
    serviceTitle: string;
    categoryLabel: string;
    description: string;
    location: string;
    budget?: string;
    requestDate: string;
    trackingCode: string;
  }): string => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CanadaWork - Share Card</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rye&family=Special+Elite&family=Crimson+Text:wght@400;700;900&display=swap">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Crimson Text', serif; background: #1a1a1a; display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 20px; }
        .email-container { width: 820px; min-height: 312px; background: #e8dcc4; position: relative; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.4); }
        .email-container::before { content: ''; position: absolute; top: 0; left: 0; right: 0; bottom: 0; background-image: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(92, 64, 32, 0.03) 2px, rgba(92, 64, 32, 0.03) 4px); pointer-events: none; opacity: 0.6; }
        .frame { position: absolute; top: 0; left: 0; right: 0; bottom: 0; border: 12px solid #3e2723; box-shadow: inset 0 0 0 3px #8b6f47; pointer-events: none; z-index: 10; }
        .stain { position: absolute; border-radius: 50%; background: radial-gradient(circle, rgba(101, 67, 33, 0.12), transparent 70%); }
        .stain1 { width: 100px; height: 100px; top: 20px; right: 50px; }
        .stain2 { width: 80px; height: 80px; bottom: 30px; left: 60px; }
        .content { position: relative; z-index: 5; min-height: 100%; display: grid; grid-template-columns: 380px 1fr; gap: 0; padding: 20px 30px; }
        .left-section { display: flex; flex-direction: column; justify-content: space-between; border-right: 4px double #3e2723; padding-right: 25px; min-height: 100%; }
        .wanted-badge { text-align: center; margin-bottom: 8px; }
        .wanted-badge .stars { font-size: 20px; color: #3e2723; letter-spacing: 8px; }
        .wanted-title { font-family: 'Rye', cursive; font-size: 72px; text-align: center; color: #000; text-transform: uppercase; letter-spacing: 8px; line-height: 1; text-shadow: 3px 3px 0px rgba(0,0,0,0.1); margin-bottom: 8px; }
        .subtitle { font-family: 'Special Elite', cursive; font-size: 18px; text-align: center; color: #3e2723; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px; }
        .divider { height: 3px; background: repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 8px, transparent 8px, transparent 12px); margin: 8px 0; }
        .description { font-family: 'Crimson Text', serif; font-size: 15px; text-align: center; color: #2d1810; line-height: 1.4; }
        .description strong { font-weight: 900; font-size: 17px; color: #000; }
        .right-section { display: flex; flex-direction: column; justify-content: flex-start; padding-left: 25px; min-height: 100%; }
        .info-box { background: #3e2723; color: #e8dcc4; padding: 12px; text-align: center; border: 3px double #8b6f47; }
        .info-box .title { font-family: 'Special Elite', cursive; font-size: 16px; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 6px; }
        .info-box .text { font-family: 'Crimson Text', serif; font-size: 13px; line-height: 1.3; }
        .corner { position: absolute; width: 40px; height: 40px; border: 3px solid #3e2723; z-index: 11; }
        .corner.tl { top: 18px; left: 18px; border-right: none; border-bottom: none; }
        .corner.tr { top: 18px; right: 18px; border-left: none; border-bottom: none; }
        .corner.bl { bottom: 18px; left: 18px; border-right: none; border-top: none; }
        .corner.br { bottom: 18px; right: 18px; border-left: none; border-top: none; }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="frame"></div>
        <div class="corner tl"></div>
        <div class="corner tr"></div>
        <div class="corner bl"></div>
        <div class="corner br"></div>
        <div class="stain stain1"></div>
        <div class="stain stain2"></div>
        <div class="content">
            <div class="left-section">
                <div class="wanted-badge">
                    <div class="stars">★ ★ ★</div>
                </div>
                <h1 class="wanted-title">WANTED</h1>
                <div class="divider"></div>
                <h2 class="subtitle">${data.serviceTitle.toUpperCase()}<br>WANTED</h2>
                <div class="divider"></div>
                <div class="info-box" style="margin-top: 20px;">
                    <div class="title">★ Special Benefits ★</div>
                    <div class="text">AI Translation • Professional Tools • 24/7 Support</div>
                </div>
            </div>
            <div class="right-section">
                <div style="flex: 1;">
                    <p class="description" style="text-align: left; margin-bottom: 15px; line-height: 1.6;">
                        <strong>Ad No:</strong> ${data.trackingCode}<br>
                        ${data.location ? `<strong>Location:</strong> ${data.location}<br>` : ''}
                        <strong>Date:</strong> ${data.requestDate}
                    </p>
                    ${(() => {
                      // Description'ı temizle ve kontrol et
                      let desc = data.description || "";
                      if (typeof desc === "string") {
                        desc = desc.trim();
                        // Eğer description serviceTitle ile aynıysa veya çok kısaysa, boşalt
                        if (desc === data.serviceTitle || desc.length < 5) {
                          desc = "";
                        }
                      }
                      // Eğer description varsa göster, yoksa hiç gösterme
                      if (desc && desc.length > 5) {
                        return `<p class="description" style="text-align: left; margin-top: 15px; margin-bottom: 20px; line-height: 1.6; color: #2d1810; font-size: 14px;">
                            <strong>Details:</strong><br>
                            ${desc}
                        </p>`;
                      }
                      return "";
                    })()}
                </div>
            </div>
        </div>
    </div>
</body>
</html>
    `.trim();
  }, []);

  const handleShareListing = useCallback(async (
    trackingCode?: string | null, 
    requestId?: string | null, 
    title?: string,
    offerData?: OfferSummary,
    requestData?: QuoteRequestSummary,
    opportunityData?: Opportunity
  ) => {
    try {
      let shareUrl = window.location.origin;
      
      if (trackingCode) {
        shareUrl += `/quote/${trackingCode}`;
      } else if (requestId) {
        shareUrl += `/quote/${requestId}`;
      } else {
        showSiteMessage(t("dashboard.noRequestToShare") || "No request found to share.", "error");
        return;
      }

      // İlan detaylarını hazırla - öncelik sırası: offerData > requestData > opportunityData
      let shareCardData: {
        serviceTitle: string;
        categoryLabel: string;
        description: string;
        location: string;
        budget?: string;
        requestDate: string;
        trackingCode: string;
      };

      // Tam adres oluşturma fonksiyonu (bina numarası olmadan)
      const formatFullAddress = (address: any): string => {
        if (!address) return "";
        const parts: string[] = [];
        if (address.city) parts.push(address.city);
        if (address.province) parts.push(address.province);
        if (address.postalCode) parts.push(address.postalCode);
        return parts.join(", ");
      };

      // İlan detaylarını API'den çekme fonksiyonu
      const fetchListingDetails = async (trackingCodeOrId: string | null | undefined): Promise<{ description?: string } | null> => {
        if (!trackingCodeOrId || !tokens?.accessToken) return null;
        try {
          const response = await fetch(`/api/v1/quote-requests/${trackingCodeOrId}`, {
            headers: {
              Authorization: `Bearer ${tokens.accessToken}`,
            },
          });
          if (response.ok) {
            const responseText = await response.text();
            let data: any = null;
            try {
              data = JSON.parse(responseText);
            } catch (e) {
              console.error("Failed to parse API response:", e);
              return null;
            }
            
            if (data && typeof data === "object") {
              const request = data.request || data;
              const fields = request.fields || {};
              
              // Tüm olası description kaynaklarını kontrol et
              const description = request.note || 
                fields.adDescription || 
                fields.note || 
                fields.description ||
                fields.adTitle ||
                fields.ad_title ||
                fields.requestDescription ||
                fields.request_description ||
                (typeof fields === "object" && fields !== null 
                  ? Object.entries(fields).find(([k, v]: [string, any]) => 
                      typeof v === "string" && 
                      v.length > 10 && 
                      !k.toLowerCase().includes("price") &&
                      !k.toLowerCase().includes("amount") &&
                      !k.toLowerCase().includes("date") &&
                      !k.toLowerCase().includes("time") &&
                      !k.toLowerCase().includes("phone") &&
                      !k.toLowerCase().includes("email") &&
                      !k.toLowerCase().includes("address") &&
                      !v.match(/^(CAD|USD|EUR|\d+)$/)
                    )?.[1] as string
                  : null) ||
                null;
              
              if (description && description.trim().length > 0) {
                return { description: description.trim() };
              }
            }
          }
        } catch (error) {
          console.error("Error fetching listing details:", error);
        }
        return null;
      };

      if (offerData) {
        // Teklif kartından
        const offerFields = offerData.requestDetails?.fields as any;
        // Description'ı note, fields.adDescription veya message'dan al
        const description = (offerData.requestDetails?.note as string) || 
          offerFields?.adDescription || 
          offerFields?.note || 
          offerFields?.description || 
          offerData.message || 
          "";
        shareCardData = {
          serviceTitle: offerData.requestTitle || title || "Service Request",
          categoryLabel: (offerData.requestDetails?.fields?.categoryLabel as string) || "General",
          description: description,
          location: formatFullAddress(offerData.requestDetails?.address),
          budget: offerData.amount ? `${offerData.currency} ${offerData.amount.toFixed(2)}` : undefined,
          requestDate: offerData.submittedAt ? new Date(offerData.submittedAt).toLocaleDateString() : new Date().toLocaleDateString(),
          trackingCode: offerData.trackingCode || trackingCode || "",
        };
      } else if (requestData) {
        // İlan kartından
        const address = requestData.address as any;
        const fields = requestData.fields as any;
        
        // Description'ı tüm olası kaynaklardan al
        let description = "";
        
        // Önce doğrudan note alanını kontrol et
        if (requestData.note && typeof requestData.note === "string" && requestData.note.trim().length > 0) {
          description = requestData.note.trim();
        }
        
        // Sonra fields içindeki tüm olası alanları kontrol et
        if (!description && fields && typeof fields === "object") {
          // Öncelikli alanlar
          const priorityFields = ['adDescription', 'note', 'description', 'adTitle', 'ad_title', 'requestDescription', 'request_description', 'details', 'jobDescription', 'job_description'];
          for (const fieldName of priorityFields) {
            if (fields[fieldName] && typeof fields[fieldName] === "string" && fields[fieldName].trim().length > 0) {
              description = fields[fieldName].trim();
              break;
            }
          }
          
          // Eğer hala boşsa, fields içindeki tüm string değerleri kontrol et
          if (!description) {
            for (const [key, value] of Object.entries(fields)) {
              if (typeof value === "string" && 
                  value.trim().length > 10 && 
                  !key.toLowerCase().includes("price") &&
                  !key.toLowerCase().includes("amount") &&
                  !key.toLowerCase().includes("date") &&
                  !key.toLowerCase().includes("time") &&
                  !key.toLowerCase().includes("phone") &&
                  !key.toLowerCase().includes("email") &&
                  !key.toLowerCase().includes("address") &&
                  !key.toLowerCase().includes("city") &&
                  !key.toLowerCase().includes("province") &&
                  !key.toLowerCase().includes("postal") &&
                  !key.toLowerCase().includes("currency") &&
                  !value.match(/^(CAD|USD|EUR|\d+)$/) &&
                  value !== requestData.serviceRequest?.title &&
                  value !== requestData.serviceLabel) {
                description = value.trim();
                break;
              }
            }
          }
        }
        
        // Eğer hala boşsa, API'den çek
        if (!description && (requestData.trackingCode || requestData.id)) {
          try {
            const details = await fetchListingDetails(requestData.trackingCode || requestData.id);
            if (details?.description && details.description.trim().length > 0) {
              description = details.description.trim();
            }
          } catch (error) {
            console.error("Error fetching listing details for share:", error);
          }
        }
        
        // Debug: Description'ı console'a yazdır
        console.log("Share card description debug:", {
          note: requestData.note,
          fields: fields,
          description: description,
          serviceTitle: requestData.serviceRequest?.title || requestData.serviceLabel,
        });
        
        shareCardData = {
          serviceTitle: requestData.serviceRequest?.title || title || requestData.serviceLabel || "Service Request",
          categoryLabel: requestData.categoryLabel || "General",
          description: description,
          location: formatFullAddress(address),
          budget: requestData.offerPrice ? `CAD ${requestData.offerPrice.toFixed(2)}` : undefined,
          requestDate: requestData.createdAt ? new Date(requestData.createdAt).toLocaleDateString() : new Date().toLocaleDateString(),
          trackingCode: requestData.trackingCode || trackingCode || "",
        };
      } else if (opportunityData) {
        // Fırsatlarım kartından
        const address = opportunityData.detail.address;
        const detailFields = opportunityData.detail.fields as any;
        const detailPayload = opportunityData.detail.rawPayload as any;
        // Description'ı note, fields.adDescription, rawPayload veya notes'dan al
        const description = opportunityData.detail.note || 
          opportunityData.notes || 
          detailFields?.adDescription || 
          detailFields?.note || 
          detailFields?.description || 
          detailPayload?.adDescription || 
          detailPayload?.note || 
          detailPayload?.description || 
          "";
        shareCardData = {
          serviceTitle: opportunityData.title || opportunityData.detail.serviceLabel || "Service Request",
          categoryLabel: opportunityData.detail.categoryLabel || "General",
          description: description,
          location: address ? formatFullAddress(address) : opportunityData.location || "",
          budget: opportunityData.detail.offerPriceLabel || undefined,
          requestDate: opportunityData.date || new Date().toLocaleDateString(),
          trackingCode: opportunityData.detail.trackingCode || trackingCode || "",
        };
      } else {
        // Varsayılan
        shareCardData = {
          serviceTitle: title || "Service Request",
          categoryLabel: "General",
          description: "",
          location: "",
          requestDate: new Date().toLocaleDateString(),
          trackingCode: trackingCode || "",
        };
      }

      // WANTED poster stili resim oluştur
      try {
        // HTML şablonunu oluştur (link olmadan)
        const htmlContent = createListingShareCard(shareCardData);
        
        // Geçici bir iframe oluştur
        const iframe = document.createElement("iframe");
        iframe.style.position = "absolute";
        iframe.style.left = "-9999px";
        iframe.style.width = "820px";
        iframe.style.height = "600px";
        document.body.appendChild(iframe);
        
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (!iframeDoc) {
          throw new Error("Cannot access iframe document");
        }
        
        iframeDoc.open();
        iframeDoc.write(htmlContent);
        iframeDoc.close();
        
        // Canvas'a render et
        await new Promise(resolve => setTimeout(resolve, 500)); // Fontların yüklenmesi için bekle
        
        const canvas = await html2canvas(iframeDoc.body, {
          width: 820,
          height: iframeDoc.body.scrollHeight,
          backgroundColor: "#1a1a1a",
          scale: 2,
          useCORS: true,
        });
        
        // Canvas'ı blob'a dönüştür
        canvas.toBlob(async (blob) => {
          if (!blob) {
            showSiteMessage(t("dashboard.sharingFailed") || "Sharing failed. Please try again.", "error");
            document.body.removeChild(iframe);
            return;
          }
          
          const file = new File([blob], `canadawork-listing-${shareCardData.trackingCode}.png`, { type: "image/png" });
          const shareText = `${shareCardData.serviceTitle}\n\nView listing: ${shareUrl}`;
          
          // Web Share API ile paylaş (resim + link)
          // Önce files ile deneyelim
          if (navigator.share && navigator.canShare?.({ files: [file] })) {
            try {
              await navigator.share({
                title: shareCardData.serviceTitle,
                text: shareText,
                url: shareUrl,
                files: [file],
              });
              document.body.removeChild(iframe);
              showSiteMessage(t("dashboard.shareListingSuccess") || "Shared successfully!", "success");
              return;
            } catch (error) {
              if (error instanceof Error && error.name !== "AbortError") {
                console.error("Share error:", error);
                // Files ile paylaşım başarısız oldu, sadece text ve url ile dene
                try {
                  await navigator.share({
                    title: shareCardData.serviceTitle,
                    text: shareText,
                    url: shareUrl,
                  });
                  // Resmi ayrıca indir
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `canadawork-listing-${shareCardData.trackingCode}.png`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  document.body.removeChild(iframe);
                  showSiteMessage(t("dashboard.shareListingSuccess") || "Shared successfully!", "success");
                  return;
                } catch (err2) {
                  if (err2 instanceof Error && err2.name !== "AbortError") {
                    console.error("Share error (text only):", err2);
                  }
                }
              }
            }
          }
          
          // Web Share API yoksa veya files desteklenmiyorsa, sadece text ve url ile dene
          if (navigator.share) {
            try {
              await navigator.share({
                title: shareCardData.serviceTitle,
                text: shareText,
                url: shareUrl,
              });
              // Resmi ayrıca indir
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `canadawork-listing-${shareCardData.trackingCode}.png`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
              document.body.removeChild(iframe);
              showSiteMessage(t("dashboard.shareListingSuccess") || "Shared successfully!", "success");
              return;
            } catch (error) {
              if (error instanceof Error && error.name !== "AbortError") {
                console.error("Share error:", error);
              }
            }
          }
          
          // Fallback: Resmi indir ve linki panoya kopyala
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `canadawork-listing-${shareCardData.trackingCode}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          
          // URL'yi de panoya kopyala ve göster
          try {
            await navigator.clipboard.writeText(shareUrl);
            showSiteMessage(`${t("dashboard.shareListingSuccess") || "Image downloaded!"} Link copied: ${shareUrl}`, "success");
          } catch (err) {
            showSiteMessage(`${t("dashboard.shareListingSuccess") || "Image downloaded!"} Link: ${shareUrl}`, "success");
          }
          
          document.body.removeChild(iframe);
        }, "image/png");
        
        return;
      } catch (error) {
        console.error("Share card creation error:", error);
        // Hata durumunda normal paylaşıma dön
        const shareText = title 
          ? `${title} - ${shareUrl}`
          : `${t("dashboard.shareAdDescription") || "Check out this listing"} - ${shareUrl}`;

        if (navigator.share) {
          try {
            await navigator.share({
              title: title || t("dashboard.shareAdDescription") || "Listing",
              text: shareText,
              url: shareUrl,
            });
            return;
          } catch (error) {
            if (error instanceof Error && error.name !== "AbortError") {
              console.error("Share error:", error);
            }
          }
        }

        // Fallback: URL'yi panoya kopyala
        try {
          await navigator.clipboard.writeText(shareUrl);
          showSiteMessage(t("dashboard.shareTextCopied")?.replace("{platform}", "clipboard") || "Link copied to clipboard!", "success");
        } catch (error) {
          const textArea = document.createElement("textarea");
          textArea.value = shareUrl;
          textArea.style.position = "fixed";
          textArea.style.opacity = "0";
          document.body.appendChild(textArea);
          textArea.select();
          try {
            document.execCommand("copy");
            showSiteMessage(t("dashboard.shareTextCopied")?.replace("{platform}", "clipboard") || "Link copied to clipboard!", "success");
          } catch (err) {
            showSiteMessage(t("dashboard.sharingFailed") || "Sharing failed. Please try again.", "error");
          }
          document.body.removeChild(textArea);
        }
      }
    } catch (error) {
      console.error("Share error:", error);
      showSiteMessage(t("dashboard.sharingFailed") || "Sharing failed. Please try again.", "error");
    }
  }, [t, showSiteMessage, createListingShareCard]);

  const handleOfferAmountChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setOfferAmount(event.target.value);
    setOfferError(null);
  }, []);

  const handleOfferSubmit = useCallback(async () => {
    if (!selectedOpportunity) {
      return;
    }
    const detail = selectedOpportunity.detail;
    if (!tokens?.accessToken) {
      setOfferError("Teklif göndermek için giriş yapmalısınız.");
      return;
    }
    // serviceRequestId yoksa quoteRequestId veya trackingCode kullan
    const requestId = detail.serviceRequestId || detail.quoteRequestId || detail.trackingCode;
    if (!requestId) {
      setOfferError("Talep kimliği bulunamadı.");
      return;
    }

    const normalized = offerAmount.replace(",", ".").trim();
    if (!normalized.length) {
      setOfferError("Lütfen bir fiyat girin.");
      return;
    }
    const numericValue = Number(normalized);
    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      setOfferError("Geçerli bir fiyat girin.");
      return;
    }

    setIsOfferSubmitting(true);
    setOfferError(null);
    try {
      const response = await fetch("/api/v1/offers", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestId: requestId,
          amount: numericValue,
      currency: "CAD",
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        let errorMessage = payload?.message ?? "Teklif gönderilemedi.";
        // Backend'den gelen İngilizce hata mesajlarını Türkçe'ye çevir
        if (errorMessage.includes("Request not available for offers") || errorMessage.includes("not available for offers")) {
          errorMessage = "Talep ettiğiniz ilan verildi veya artık mevcut değil";
        }
        throw new Error(errorMessage);
      }

      showSiteMessage(t("dashboard.offerSentSuccessfully"), "success");
      setOfferAmount("");
      handleOpportunityClose();
      void loadProviderOffers();
      void loadOpportunities({ silent: true });
      void loadQuoteRequests();
    } catch (error) {
      console.error(t("dashboard.offerSendFailed"), error);
      setOfferError(error instanceof Error ? error.message : "Teklif gönderilemedi.");
    } finally {
      setIsOfferSubmitting(false);
    }
  }, [handleOpportunityClose, loadOpportunities, loadProviderOffers, loadQuoteRequests, offerAmount, selectedOpportunity, showSiteMessage, tokens?.accessToken]);



  // localStorage'daki invalidMessages kaydını temizle (artık mesajlar silinmeyecek)
  useEffect(() => {
    try {
      localStorage.removeItem("dashboard:invalidMessages");
    } catch (error) {
      console.error("Error clearing invalidMessages from localStorage:", error);
    }
  }, []);

  useEffect(() => {
    setProfileForm((prev) => ({
      ...prev,
      firstName: user?.profile?.firstName ?? "",
      lastName: user?.profile?.lastName ?? "",
      province: user?.profile?.province ?? "",
      city: user?.profile?.city ?? "",
      district: user?.profile?.district ?? "",
      neighborhood: user?.profile?.neighborhood ?? "",
      addressLine: user?.profile?.addressLine ?? "",
      postalCode: user?.profile?.postalCode ?? "",
    }));
    setEmailForm({
      email: user?.email ?? "",
      newEmail: "",
    });
  }, [user]);

  // Kullanıcı giriş yaptığında varsayılan olarak "Fırsatlarım" sekmesini aç
  useEffect(() => {
    if (!user) {
      return;
    }
    
    // Eğer localStorage'da kayıtlı bir section yoksa, varsayılan olarak "opportunities" aç
    const stored = localStorage.getItem("dashboard:activeSection");
    if (!stored) {
      setActiveSection("opportunities");
      localStorage.setItem("dashboard:activeSection", "opportunities");
      return;
    }
    
    // Rol bazlı kontrol
    setActiveSection((current) => {
      if (user.role === "PROVIDER" && current === "requests") {
        return "opportunities";
      }
      if (user.role !== "PROVIDER" && current === "opportunities") {
        return "requests";
      }
      return current;
    });
  }, [user?.role]);

  useEffect(() => {
    const unlockAudio = () => {
      const context = audioContextRef.current;
      if (context && context.state === "suspended") {
        void context.resume().catch(() => undefined);
      }
    };
    window.addEventListener("click", unlockAudio);
    window.addEventListener("keydown", unlockAudio);
    return () => {
      window.removeEventListener("click", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  useEffect(() => {
    // User yüklendiğinde database'den profil resmini yükle
    // Sadece user.id veya tokens değiştiğinde çalış
    // Eğer resim zaten yüklendiyse veya profileImageUrl varsa tekrar yükleme
    if (profileImageLoaded || profileImageUrl) {
      console.log("🟢 Profile image already loaded or exists, skipping reload");
      return; // Resim zaten yüklendi, tekrar yükleme
    }

    if (!user?.id || !tokens?.accessToken) {
      // Kullanıcı yoksa localStorage'dan yükle
    if (!profileImageStorageKey) {
      return;
    }
    try {
      const storedImage = localStorage.getItem(profileImageStorageKey);
      const storedName = localStorage.getItem(`${profileImageStorageKey}:name`);
        if (storedImage) {
          setProfileImageKey(prev => prev + 1);
      setProfileImageUrl(storedImage);
      setProfileImageName(storedName ?? "");
          setProfileImageLoaded(true);
        }
    } catch {
        // ignore
      }
      return;
    }

    let cancelled = false;

    const loadProfileImage = async () => {
      try {
        console.log("🟢 Loading profile image from database for user:", user.id);
        const response = await fetch(`/api/v1/users/${user.id}/profile`, {
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        });

        if (cancelled) return;

        if (response.ok) {
          const data = await response.json();
          console.log("🟢 Profile data received, avatarUrl:", data.avatarUrl ? "exists" : "null");
          if (data.avatarUrl && data.avatarUrl.trim() !== "") {
            // Database'den gelen resmi kullan
            if (!cancelled) {
              // Base64 data URL ise direkt kullan, normalize etme
              let finalAvatarUrl = data.avatarUrl;
              // Eğer base64 data URL değilse ve http/https ile başlamıyorsa normalize et
              if (!finalAvatarUrl.startsWith("data:") && !finalAvatarUrl.startsWith("http://") && !finalAvatarUrl.startsWith("https://")) {
                // Relative path ise base URL ekle
                const path = finalAvatarUrl.startsWith("/") ? finalAvatarUrl : `/${finalAvatarUrl}`;
                finalAvatarUrl = `${window.location.origin}${path}`;
              }
              console.log("🟢 Setting profile image from database:", finalAvatarUrl.substring(0, 50) + "...");
              setProfileImageKey(prev => prev + 1);
              setProfileImageUrl(finalAvatarUrl);
      setProfileImageName("");
              setProfileImageLoaded(true);
              // localStorage'a da kaydet (fallback için)
              try {
                localStorage.setItem(profileImageStorageKey, finalAvatarUrl);
              } catch {
                // ignore storage errors
              }
            }
          } else {
            // Database'de resim yoksa localStorage'dan yükle
            if (!cancelled) {
              console.log("🟢 No image in database, checking localStorage");
              try {
                const storedImage = localStorage.getItem(profileImageStorageKey);
                const storedName = localStorage.getItem(`${profileImageStorageKey}:name`);
                if (storedImage) {
                  setProfileImageKey(prev => prev + 1);
                  setProfileImageUrl(storedImage);
                  setProfileImageName(storedName ?? "");
                  setProfileImageLoaded(true);
                } else {
                  setProfileImageLoaded(true); // Resim yok ama yükleme tamamlandı
                }
              } catch {
                setProfileImageLoaded(true); // Hata olsa bile yükleme tamamlandı
              }
            }
          }
        } else {
          // API hatası durumunda localStorage'dan yükle
          if (!cancelled) {
            console.log("🟢 API error, checking localStorage");
            try {
              const storedImage = localStorage.getItem(profileImageStorageKey);
              const storedName = localStorage.getItem(`${profileImageStorageKey}:name`);
              if (storedImage) {
                setProfileImageKey(prev => prev + 1);
                setProfileImageUrl(storedImage);
                setProfileImageName(storedName ?? "");
                setProfileImageLoaded(true);
              } else {
                setProfileImageLoaded(true); // Resim yok ama yükleme tamamlandı
              }
            } catch {
              setProfileImageLoaded(true); // Hata olsa bile yükleme tamamlandı
            }
          }
        }
      } catch (error) {
        console.error("🟢 Error loading profile image:", error);
        // Hata durumunda localStorage'dan yükle
        if (!cancelled) {
          try {
            const storedImage = localStorage.getItem(profileImageStorageKey);
            const storedName = localStorage.getItem(`${profileImageStorageKey}:name`);
            if (storedImage) {
              setProfileImageKey(prev => prev + 1);
              setProfileImageUrl(storedImage);
              setProfileImageName(storedName ?? "");
              setProfileImageLoaded(true);
            } else {
              setProfileImageLoaded(true); // Resim yok ama yükleme tamamlandı
            }
          } catch {
            setProfileImageLoaded(true); // Hata olsa bile yükleme tamamlandı
          }
        }
      }
    };

    void loadProfileImage();

    return () => {
      cancelled = true;
    };
  }, [user?.id, tokens?.accessToken]); // profileImageLoaded ve profileImageUrl dependency'den çıkarıldı

  useEffect(() => {
    try {
      const storedServices = localStorage.getItem(serviceStorageKey);
      if (!storedServices) {
        setExtraServices({});
        return;
      }
      const parsed = JSON.parse(storedServices) as Record<string, string[]>;
      const sanitized = sanitizeServiceMap(parsed);
      setExtraServices(sanitized);
    } catch {
      setExtraServices({});
    }
  }, [sanitizeServiceMap, serviceStorageKey]);

  const loadMessages = useCallback(
    async (options?: { silent?: boolean }) => {
    if (!tokens?.accessToken) {
      setMessages([]);
        messageIdsRef.current = new Set();
      return;
    }
    setMessagesLoading(true);
    setMessagesError(null);
    try {
      const response = await fetch("/api/v1/notifications/mine", {
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
        },
      });
      if (!response.ok) {
        throw new Error("Mesajlar yüklenemedi.");
      }
      const data = (await response.json()) as { notifications?: NotificationEntry[] };
        const list = Array.isArray(data.notifications) ? data.notifications : [];
        const filtered = list.filter((item) => !HIDDEN_NOTIFICATION_TEMPLATES.has(item.template));
        const previousIds = messageIdsRef.current;
        const nextIds = new Set(filtered.map((item) => item.id));
        const hasNew = previousIds.size > 0 && filtered.some((item) => !previousIds.has(item.id));
        messageIdsRef.current = nextIds;
        setMessages(filtered);
        if (!options?.silent && hasNew) {
          playNotificationSound();
        }
    } catch (error) {
      console.error(error);
      setMessagesError(
        error instanceof Error ? error.message : "Mesajlar yüklenirken bir sorun oluştu.",
      );
    } finally {
      setMessagesLoading(false);
    }
    },
    [tokens?.accessToken],
  );

  useEffect(() => {
    void loadMessages({ silent: true });
  }, [loadMessages]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }
    const tick = () => {
      void loadMessages();
    };
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        tick();
      }
    };
    const handleFocus = () => {
      tick();
    };
    const intervalId = window.setInterval(tick, 60 * 1000);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadMessages]);

  const handleMessageModalOpen = () => {
    setMessageForm({
      department: getSupportDepartments(t)[0]?.id ?? "REKLAM",
      body: "",
      attachmentDataUrl: null,
      attachmentName: "",
      attachmentType: "",
    });
    setMessageFormError(null);
    setMessageModalOpen(true);
  };

  const handleMessageModalClose = () => {
    setMessageModalOpen(false);
    setMessageFormError(null);
  };

  const handleMessageFieldChange = (event: ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setMessageForm((prev) => ({
      ...prev,
      [name === "department" ? "department" : "body"]: value,
    }));
  };

  const handleMessageAttachmentChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    if (file.size > MAX_SUPPORT_ATTACHMENT_SIZE) {
      setMessageFormError(`Eklenen dosya en fazla ${MAX_SUPPORT_ATTACHMENT_MB} MB olabilir.`);
      input.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === "string") {
        setMessageForm((prev) => ({
          ...prev,
          attachmentDataUrl: result,
          attachmentName: file.name,
          attachmentType: file.type,
        }));
        setMessageFormError(null);
      }
      input.value = "";
    };
    reader.onerror = () => {
      setMessageFormError("Dosya okunamadı. Lütfen tekrar deneyin.");
      input.value = "";
    };
    reader.readAsDataURL(file);
  };

  const handleMessageAttachmentRemove = () => {
    setMessageForm((prev) => ({
      ...prev,
      attachmentDataUrl: null,
      attachmentName: "",
      attachmentType: "",
    }));
  };

  const handleMessageSubmit = async () => {
    if (!tokens?.accessToken) {
      showSiteMessage(t("dashboard.loginRequiredForMessage"), "error");
      return;
    }
    const trimmed = messageForm.body.trim();
    if (trimmed.length < 5) {
      setMessageFormError("Mesajınız en az 5 karakter olmalıdır.");
      return;
    }
    setMessageSubmitting(true);
    setMessageFormError(null);
    try {
      const response = await fetch("/api/v1/support-messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokens.accessToken}`,
        },
        body: JSON.stringify({
          department: messageForm.department,
          message: trimmed,
          attachment: messageForm.attachmentDataUrl,
          attachmentName: messageForm.attachmentName || undefined,
          attachmentType: messageForm.attachmentType || undefined,
        }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(payload?.message ?? "Mesaj gönderilirken bir sorun oluştu.");
      }
      handleMessageModalClose();
      showSiteMessage(t("dashboard.messageSent"));
      await loadMessages({ silent: true });
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Mesaj gönderilemedi.";
      setMessageFormError(messageText);
    } finally {
      setMessageSubmitting(false);
    }
  };

  // Support mesajları için yanıt gönderme
  const [supportReplyBodies, setSupportReplyBodies] = useState<Record<string, string>>({});
  const [supportReplySubmitting, setSupportReplySubmitting] = useState<Record<string, boolean>>({});
  const [supportReplyErrors, setSupportReplyErrors] = useState<Record<string, string | null>>({});

  const handleSupportReplySubmit = useCallback(async (conversationId: string) => {
    if (!tokens?.accessToken) {
      showSiteMessage(t("dashboard.loginRequiredForReply"), "error");
      return;
    }
    const trimmed = (supportReplyBodies[conversationId] || "").trim();
    if (trimmed.length < 5) {
      setSupportReplyErrors((prev) => ({ ...prev, [conversationId]: "Yanıtınız en az 5 karakter olmalıdır." }));
      return;
    }
    
    // İlk mesajın departmanını bul - conversationId'den çıkar
    // Support mesajları için conversationId genellikle ilk mesajın id'sidir
    // Veya replyTo.id kullanılır
    // En basit çözüm: conversationId'yi kullanarak API'ye gönder, backend departmanı bulacak
    // Ama eğer bulunamazsa, "SIKAYET" varsayılan olarak kullan
    let departmentId: string | undefined = "SIKAYET"; // Varsayılan departman
    
    setSupportReplySubmitting((prev) => ({ ...prev, [conversationId]: true }));
    setSupportReplyErrors((prev) => ({ ...prev, [conversationId]: null }));
    try {
      const requestBody: Record<string, unknown> = {
        replyTo: conversationId,
        message: trimmed,
      };
      
      // Eğer departman bulunduysa ekle
      if (departmentId) {
        requestBody.department = departmentId;
      }
      
      const response = await fetch("/api/v1/support-messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokens.accessToken}`,
        },
        body: JSON.stringify(requestBody),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(payload?.message ?? "Yanıt gönderilirken bir sorun oluştu.");
      }
      setSupportReplyBodies((prev) => ({ ...prev, [conversationId]: "" }));
      showSiteMessage(t("dashboard.replySent"), "success");
      
      // Modal açıksa, yeni mesajı modal'a ekle
      if (activeSupportConversation && activeSupportConversation.conversationId === conversationId) {
        // Yeni gönderilen mesajı modal'a ekle (optimistic update)
        const newMessage = {
          id: `temp-${Date.now()}`,
          body: trimmed,
          dateLabel: new Date().toLocaleString(),
          actorName: t("dashboard.you"),
          isSupport: true,
          isReply: true,
        };
        setActiveSupportConversation({
          conversationId: activeSupportConversation.conversationId,
          messages: [...activeSupportConversation.messages, newMessage],
        });
      }
      
      await loadMessages({ silent: true });
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Yanıt gönderilemedi.";
      setSupportReplyErrors((prev) => ({ ...prev, [conversationId]: messageText }));
    } finally {
      setSupportReplySubmitting((prev) => ({ ...prev, [conversationId]: false }));
    }
  }, [supportReplyBodies, tokens?.accessToken, loadMessages, showSiteMessage, activeSupportConversation]);

  const handleRefreshMessages = useCallback(() => {
    void loadMessages();
  }, [loadMessages]);

  const hasUnsyncedExtras = useMemo(() => {
    if (!user) {
      return false;
    }
    return Object.entries(extraServices).some(([groupKey, services]) => {
      const group = groupKey as CategoryGroup;
      if (!Array.isArray(services) || !services.length) {
        return false;
      }
      const baseList = user.serviceExpertise?.[group] ?? [];
      const baseSet = new Set(baseList.map((item) => normalizeServiceName(item)));
      return services.some((service) => !baseSet.has(normalizeServiceName(service)));
    });
  }, [extraServices, user]);

  useEffect(() => {
    if (!user || !hasUnsyncedExtras) {
      return;
    }

    let cancelled = false;
    const synchronizeServices = async () => {
      try {
        await updateServiceExpertise(buildServicePayload());
        if (!cancelled) {
          try {
            const sanitized = sanitizeServiceMap(extraServices);
            localStorage.setItem(serviceStorageKey, JSON.stringify(sanitized));
          } catch {
            // ignore storage errors
          }
        }
      } catch (error) {
        console.error("Hizmet senkronizasyonu başarısız:", error);
      }
    };

    void synchronizeServices();

    return () => {
      cancelled = true;
    };
  }, [
    buildServicePayload,
    extraServices,
    hasUnsyncedExtras,
    sanitizeServiceMap,
    serviceStorageKey,
    updateServiceExpertise,
    user,
  ]);


  useEffect(
    () => () => {
      if (siteMessageTimerRef.current) {
        window.clearTimeout(siteMessageTimerRef.current);
      }
    },
    [],
  );

  const combinedServiceMap = useMemo(() => {
    const map = new Map<CategoryGroup, Set<string>>();
    const addServices = (groupKey: string, services: unknown) => {
      if (!Array.isArray(services) || !services.length) {
        return;
      }
      const group = groupKey as CategoryGroup;
      if (!CATEGORY_GROUP_LABEL_MAP[group]) {
        return;
      }
      if (!map.has(group)) {
        map.set(group, new Set());
      }
      const bucket = map.get(group)!;
      services.forEach((service) => {
        if (typeof service === "string" && service.trim()) {
          bucket.add(service);
        }
      });
    };

    Object.entries(user?.serviceExpertise ?? {}).forEach(([group, services]) => addServices(group, services));
    Object.entries(extraServices).forEach(([group, services]) => addServices(group, services));

    return map;
  }, [extraServices, user?.serviceExpertise]);

  const combinedServices = useMemo(
    () =>
      Array.from(combinedServiceMap.entries())
        .map(([group, services]) => ({
          group,
          label: getCategoryLabel(group, t),
          services: Array.from(services)
            .sort((a, b) => a.localeCompare(b, "tr"))
            .map((name) => ({
              name,
              icon: resolveServiceIcon(name, group),
              description: resolveServiceDescription(name, group),
            })),
        }))
        .sort((a, b) => a.label.localeCompare(b.label, "tr")),
    [combinedServiceMap, resolveServiceDescription, t],
  );

  const flattenedServices = useMemo(
    () =>
      combinedServices.flatMap(({ group, label, services }) =>
        services.map((service) => ({
          group,
          groupLabel: label,
          ...service,
        })),
      ),
    [combinedServices],
  );

  // Filter services based on search query
  const filteredServices = useMemo(() => {
    if (!searchQuery.trim() || activeSection !== "services") {
      return flattenedServices;
    }
    const query = searchQuery.trim().toLowerCase();
    return flattenedServices.filter((service) => {
      const serviceName = translateServiceName(service.name).toLowerCase();
      const originalName = service.name.toLowerCase();
      const description = service.description.toLowerCase();
      return (
        serviceName.includes(query) ||
        originalName.includes(query) ||
        description.includes(query) ||
        service.groupLabel.toLowerCase().includes(query)
      );
    });
  }, [flattenedServices, searchQuery, activeSection, translateServiceName]);
  const handleServiceRemove = async (group: CategoryGroup, serviceName: string) => {
    const normalizedName = normalizeServiceName(serviceName);
    const fromExtra = extraServices[group] ?? [];
    const isExtraService = fromExtra.some((item) => normalizeServiceName(item) === normalizedName);

    const baseOverride = Object.fromEntries(
      Object.entries(user?.serviceExpertise ?? {}).map(([groupKey, services]) => [
        groupKey as CategoryGroup,
        Array.isArray(services) ? [...services] : [],
      ]),
    ) as Record<CategoryGroup, string[]>;

    const filteredBase = (baseOverride[group] ?? []).filter(
      (item) => normalizeServiceName(item) !== normalizedName,
    );
    if (filteredBase.length) {
      baseOverride[group] = filteredBase;
    } else {
      delete baseOverride[group];
    }

    let nextExtra = extraServices;
    if (isExtraService) {
      const updatedList = fromExtra.filter((item) => normalizeServiceName(item) !== normalizedName);
      nextExtra = sanitizeServiceMap({ ...extraServices, [group]: updatedList });
    }

    try {
      await updateServiceExpertise(buildServicePayload(baseOverride, nextExtra));
      if (isExtraService) {
        setExtraServices(nextExtra);
        try {
          localStorage.setItem(serviceStorageKey, JSON.stringify(nextExtra));
        } catch {
          // ignore storage errors
        }
      }
      showSiteMessage(`${serviceName} ${t("dashboard.serviceRemoved")}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Hizmet kaldırılırken bir sorun oluştu.";
      showSiteMessage(message, "error");
    }
  };

  const serviceModalOptions = useMemo(() => {
    // Önce dinamik map'i dene, yoksa statik map'i kullan
    const staticGroups = getServicePickerGroups(t);
    const staticGroupMap = new Map(staticGroups.map((group) => [group.id, group]));
    const config = dynamicServicePickerGroupMap.get(serviceModalGroup) ?? staticGroupMap.get(serviceModalGroup);
    if (!config) {
      return [];
    }
    
    // Backend'den yüklenen hizmetleri kullan (öncelikli)
    const backendServices = backendServicesByGroup[config.categoryGroup] ?? [];
    // Fallback olarak statik hizmetleri kullan
    const staticServices = config.services ?? [];
    // Kullanıcının mevcut hizmetlerini al (serviceModalOptions'da olmayanları da ekle)
    const userServices = user?.serviceExpertise?.[config.categoryGroup] ?? [];
    
    // Backend'den hizmetler yüklenmişse onları kullan, yoksa statik hizmetleri kullan
    const groupServices = backendServices.length > 0 ? backendServices : staticServices;
    
    // Tüm hizmetleri birleştir (duplicate'leri kaldır)
    const allServices = Array.from(new Set([...groupServices, ...userServices]));
    
    return allServices.sort((a, b) => a.localeCompare(b, "tr"));
  }, [serviceModalGroup, user?.serviceExpertise, backendServicesByGroup, dynamicServicePickerGroupMap]);

  const serviceModalExisting = useMemo(() => {
    const staticGroups = getServicePickerGroups(t);
    const staticGroupMap = new Map(staticGroups.map((group) => [group.id, group]));
    const config = dynamicServicePickerGroupMap.get(serviceModalGroup) ?? staticGroupMap.get(serviceModalGroup);
    if (!config) {
      return new Set<string>();
    }
    // user.serviceExpertise'den mevcut hizmetleri al
    const existing = user?.serviceExpertise?.[config.categoryGroup] ?? [];
    return new Set(existing);
  }, [serviceModalGroup, user?.serviceExpertise, dynamicServicePickerGroupMap]);

  // Modal açıldığında veya grup değiştiğinde mevcut hizmetleri seçili yap
  useEffect(() => {
    if (!isServiceModalOpen) {
      return;
    }
    const staticGroups = getServicePickerGroups(t);
    const staticGroupMap = new Map(staticGroups.map((group) => [group.id, group]));
    const config = dynamicServicePickerGroupMap.get(serviceModalGroup) ?? staticGroupMap.get(serviceModalGroup);
    if (!config) {
      return;
    }
    // user.serviceExpertise'den mevcut hizmetleri al
    const existing = user?.serviceExpertise?.[config.categoryGroup] ?? [];
    // serviceModalOptions içinde olan mevcut hizmetleri seç
    const existingInOptions = existing.filter((service) => serviceModalOptions.includes(service));
    // Eğer mevcut seçimler farklıysa güncelle
    const currentSet = new Set(serviceModalSelections.map((s) => normalizeServiceName(s)));
    const existingSet = new Set(existingInOptions.map((s) => normalizeServiceName(s)));
    const isDifferent = existingInOptions.length !== serviceModalSelections.length ||
      existingInOptions.some((s) => !currentSet.has(normalizeServiceName(s))) ||
      serviceModalSelections.some((s) => !existingSet.has(normalizeServiceName(s)));
    
    if (isDifferent && existingInOptions.length > 0) {
      // Modal açık, mevcut hizmetleri seçili yap
      setServiceModalSelections([...existingInOptions]);
    }
  }, [isServiceModalOpen, serviceModalGroup, serviceModalOptions, user?.serviceExpertise, dynamicServicePickerGroupMap]);
  const hasServices = flattenedServices.length > 0;
  const hasFilteredServices = filteredServices.length > 0;

  const messageDateFormatter = useMemo(
    () => new Intl.DateTimeFormat("tr-TR", { 
      day: "2-digit", 
      month: "2-digit", 
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    }),
    [],
  );

  const extractPayloadString = useCallback((payload: Record<string, unknown>, keys: string[]) => {
    for (const key of keys) {
      const value = payload[key];
      if (typeof value === "string") {
        const trimmed = value.trim();
        if (trimmed) {
          return trimmed;
        }
      }
    }
    return null;
  }, []);

  const messageItems = useMemo(
    () =>
      messages
        .filter((notification) => !HIDDEN_NOTIFICATION_TEMPLATES.has(notification.template))
        .filter((notification) => notification.channel === "IN_APP")
        .map((notification) => {
        const payload = isRecord(notification.payload) ? notification.payload : {};
        const template = notification.template ?? "";
        const isSupport = template.startsWith("support:user:");
        const isReply = template.includes(":REPLY");
        let departmentFromTemplate: string | null = null;
        if (isSupport && template.includes(":")) {
          const parts = template.split(":");
          if (parts.length >= 3) {
            const deptId = parts[2];
            const dept = getSupportDepartments(t).find((d) => d.id === deptId);
            if (dept) {
              departmentFromTemplate = dept.label;
            }
          }
        }
        let resolvedTitle: string | null =
          extractPayloadString(payload, ["title", "subject", "heading"]) ??
          getMessageTitleLabel(template, t) ??
          null;
        // Eğer resolvedTitle hala template formatında ise (support:user:SIKAYET gibi), departmentFromTemplate kullan
        if (resolvedTitle && resolvedTitle.startsWith("support:user:")) {
          resolvedTitle = null; // Template formatını temizle, departmentFromTemplate kullanılacak
        }
        if (!resolvedTitle && isSupport && departmentFromTemplate) {
          resolvedTitle = departmentFromTemplate;
        } else if (!resolvedTitle && !isSupport) {
          resolvedTitle = t("dashboard.notification");
        }
        const title = resolvedTitle ?? t("dashboard.message");
        let body =
          extractPayloadString(payload, ["message", "body", "description", "content", "text", "note"]) ??
          (Object.keys(payload).length
            ? JSON.stringify(payload, null, 2)
            : t("dashboard.messageContentNotFound"));
        // quote-request.new için özel içerik oluştur
        let serviceTitle: string | null = null;
        if (template === "quote-request.new") {
          // KESIN COZUM: body'ye metadata EKLEME - Bu metin opportunity.notes'a atanıyor ve kartta görünüyor
          // "New Job Opportunity - Check Details and Submit an Offer..." metnini de kaldır
          body = ""; // Boş string - notes alanı zaten gösterilmiyor
        }
        const requestId =
          typeof payload.requestId === "string" ? payload.requestId :
          typeof payload.quoteRequestId === "string" ? payload.quoteRequestId :
          typeof payload.serviceRequestId === "string" ? payload.serviceRequestId : null;
        const quoteRequestId =
          typeof payload.quoteRequestId === "string" ? payload.quoteRequestId : null;
        const serviceRequestId =
          typeof payload.serviceRequestId === "string" ? payload.serviceRequestId :
          (typeof payload.requestId === "string" ? payload.requestId : null);
        const trackingCode =
          typeof payload.trackingCode === "string" ? payload.trackingCode : null;
        const offerAmount =
          typeof payload.amount === "number" ? payload.amount : null;
        const offerCurrency =
          typeof payload.currency === "string" ? payload.currency : null;
        const createdAt = notification.createdAt ?? notification.sentAt ?? null;
        const dateObject = createdAt ? new Date(createdAt) : null;
        const dateLabel =
          dateObject && !Number.isNaN(dateObject.getTime()) ? messageDateFormatter.format(dateObject) : null;
        const dateValue = dateObject && !Number.isNaN(dateObject.getTime()) ? dateObject.toISOString() : undefined;
        const normalizedChannel = notification.channel?.toUpperCase() ?? "";
        const channelLabel =
          getMessageChannelLabel(normalizedChannel, t) ?? notification.channel ?? getUnknownText(t);
        const normalizedStatus = notification.status?.toUpperCase() ?? "";
        const statusLabel =
          getMessageStatusLabel(normalizedStatus, t) ?? notification.status ?? getMessageStatusLabel("SENT", t);
        const departmentFromPayload =
          typeof payload.department === "string" ? getSupportDepartmentLabel(payload.department, t) : null;
        const replyTo = isRecord(payload.replyTo) ? (payload.replyTo as Record<string, unknown>) : undefined;
        // Support mesajları için conversationId: Tüm support mesajları tek bir conversationId altında gruplanmalı
        // replyTo.id varsa onu kullan (yanıt mesajları için), yoksa payload'dan conversationId veya threadId al
        // Eğer hiçbiri yoksa, tüm support mesajları için sabit bir conversationId kullan
        let conversationId: string | undefined;
        if (isSupport) {
          // Önce replyTo.id'yi kontrol et (yanıt mesajları için)
          if (typeof replyTo?.id === "string") {
            conversationId = replyTo.id;
          } else {
            // Payload'dan conversationId veya threadId al
            const payloadConversationId = 
              typeof payload.conversationId === "string" ? payload.conversationId :
              typeof payload.threadId === "string" ? payload.threadId :
              typeof payload.replyTo === "string" ? payload.replyTo :
              null;
            
            if (payloadConversationId) {
              conversationId = payloadConversationId;
            } else {
              // Tüm support mesajları için sabit bir conversationId kullan
              // Böylece tüm support mesajları tek bir kartta gösterilecek
              conversationId = "support-conversation";
            }
          }
        } else {
          conversationId = typeof replyTo?.id === "string" ? replyTo.id : undefined;
        }
        const actorName = isSupport
          ? extractPayloadString(payload, ["fromName", "actor", "author"]) ??
            (isReply ? getSystemSenderLabel(t) : t("dashboard.you"))
          : extractPayloadString(payload, ["senderName", "fromName", "actor", "author"]) ?? getSystemSenderLabel(t);
        const departmentLabel = isSupport && !isReply
          ? null
          : departmentFromTemplate ?? departmentFromPayload ?? null;
        const isDeclinedOfferMessage =
          template === "offer.declined" ||
          title.includes("Reddedildi") ||
          title.includes("Reddedil") ||
          body.includes(t("dashboard.offerNotSuitable"));
        const isApprovedOfferMessage =
          template === "offer.awarded" ||
          template === "offer.awarded.customer" ||
          title.includes("Onaylandı") ||
          title.includes("Onaylan") ||
          body.includes(t("dashboard.congratulations"));
        const isQuoteRequestNew = template === "quote-request.new";
        let displayStatusLabel = statusLabel;
        const pendingLabel = getQuoteStatusLabel("PENDING", t);
        const approvedLabel = getOfferStatusLabel("APPROVED", t);
        const declinedLabel = getOfferStatusLabel("DECLINED", t);
        if (isApprovedOfferMessage && (statusLabel === pendingLabel || normalizedStatus === "QUEUED")) {
          displayStatusLabel = approvedLabel;
        } else if (isDeclinedOfferMessage && (statusLabel === pendingLabel || normalizedStatus === "QUEUED")) {
          displayStatusLabel = declinedLabel;
        }
        // serviceTitle'ı genel olarak da çıkar (quote-request.new dışında da olabilir)
        if (!serviceTitle) {
          serviceTitle = extractPayloadString(payload, ["serviceTitle", "service", "title"]);
        }
        
        return {
          id: notification.id,
          title,
          body,
          dateLabel,
          dateValue,
          channel: channelLabel,
          statusLabel: displayStatusLabel,
          rawStatus: notification.status ?? "",
          attachment: typeof payload.attachment === "string" ? payload.attachment : null,
          attachmentName: typeof payload.attachmentName === "string" ? payload.attachmentName : null,
          attachmentType: typeof payload.attachmentType === "string" ? payload.attachmentType : null,
          departmentLabel,
          isSupport,
          isReply,
          conversationId,
          actorName,
          requestId,
          trackingCode,
          quoteRequestId,
          serviceRequestId,
          offerAmount,
          offerCurrency,
          isDeclinedOfferMessage,
          isApprovedOfferMessage,
          isQuoteRequestNew,
          serviceTitle,
          categoryLabel: template === "quote-request.new" 
            ? extractPayloadString(payload, ["categoryLabel", "category"]) 
            : null,
          payload: payload, // Tüm payload'ı ekle ki minimal request'te kullanabilelim
        };
      }),
    [extractPayloadString, messageDateFormatter, messages],
  );

  // Kullanılmayan değişken - gelecekte kullanılabilir
  // const hasUnreadMessages = useMemo(
  //   () => messageItems.some((item) => item.rawStatus?.toUpperCase() === "NEW"),
  //   [messageItems],
  // );

  // Create a map of request ID to consistent number (CA-X where X is the ID)
  // SADECE quoteRequests'ten gelen ID'leri kullan (sayısal BigInt ID'ler)
  const requestNumberMap = useMemo(() => {
    const map = new Map<string, string>();
    
    // SADECE quoteRequests'ten gelen ID'leri kullan
    // opportunities ve providerOffers'dan gelen ID'ler serviceRequest.id olabilir (cuid formatı)
    quoteRequests.forEach((req) => {
      if (req.id && /^\d+$/.test(req.id)) {
        const numericId = parseInt(req.id, 10);
        if (!isNaN(numericId) && numericId > 0) {
          map.set(req.id, `CA-${numericId}`);
          // serviceRequest.id varsa onu da ekle
          if (req.serviceRequest?.id) {
            map.set(req.serviceRequest.id, `CA-${numericId}`);
          }
          // trackingCode varsa onu da ekle
          if (req.trackingCode) {
            map.set(req.trackingCode, `CA-${numericId}`);
          }
        }
      }
    });
    
    // Provider offers'dan da serviceRequestId -> quoteRequestId eşleşmesi yap
    providerOffers.forEach((offer) => {
      if (offer.requestId && offer.trackingCode) {
        // trackingCode'dan quoteRequest'i bul
        const relatedQuoteRequest = quoteRequests.find((req) => 
          req.trackingCode === offer.trackingCode ||
          (req.serviceRequest && req.serviceRequest.id === offer.requestId)
        );
        if (relatedQuoteRequest?.id && /^\d+$/.test(relatedQuoteRequest.id)) {
          const numericId = parseInt(relatedQuoteRequest.id, 10);
          if (!isNaN(numericId) && numericId > 0) {
            map.set(offer.requestId, `CA-${numericId}`);
          }
        }
      }
    });
    
    // Active dialog request'i de ekle
    if (requestDialog?.request?.id && /^\d+$/.test(requestDialog.request.id)) {
      const numericId = parseInt(requestDialog.request.id, 10);
      if (!isNaN(numericId) && numericId > 0) {
        map.set(requestDialog.request.id, `CA-${numericId}`);
        // serviceRequest.id varsa onu da ekle
        if (requestDialog.request.serviceRequest?.id) {
          map.set(requestDialog.request.serviceRequest.id, `CA-${numericId}`);
        }
        // trackingCode varsa onu da ekle
        if (requestDialog.request.trackingCode) {
          map.set(requestDialog.request.trackingCode, `CA-${numericId}`);
        }
      }
    }
    
    return map;
  }, [quoteRequests, requestDialog, providerOffers]);

  const sortedQuoteRequests = useMemo(() => {
    // Backend zaten kullanıcının kendi ilanlarını döndürüyor (/api/v1/quote-requests/mine)
    // Sadece customerId null olan ilanları filtrele (sistem tarafından otomatik oluşturulmuş olabilir)
    let filtered = quoteRequests.filter((request) => {
      if (!request.customerId) {
        return false;
      }
      
      // Tüm diğer filtrelemeleri geçici olarak kaldır - backend zaten doğru filtreleme yapıyor
      return true;
    });
    
    // Apply search filter if search query exists
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      filtered = filtered.filter((request) => {
        // Search by ad title
        const title =
          request.serviceLabel ??
          request.serviceRequest?.title ??
          request.categoryLabel ??
          "";
        const titleMatch = title.toLowerCase().includes(query);
        
        // Search by İlan No (CA-1, CA-2, etc.)
        const ilanNo = requestNumberMap.get(request.id) ?? "";
        const ilanNoMatch = ilanNo.toLowerCase().includes(query);
        
        return titleMatch || ilanNoMatch;
      });
    }
    
    // Sıralama yap - onaylanan teklifler en üstte (ama COMPLETED durumları zaten filtrelenmiş)
    const entries = filtered.map((request, index) => ({ request, index }));
    entries.sort((a, b) => {
      // Onaylanan teklifler en üstte olsun
      const aHasApproved = (a.request.offers ?? []).some((offer) => offer.status === "APPROVED");
      const bHasApproved = (b.request.offers ?? []).some((offer) => offer.status === "APPROVED");
      if (aHasApproved !== bHasApproved) {
        return aHasApproved ? -1 : 1; // Onaylanan teklifler üstte
      }
      return a.index - b.index;
    });
    return entries.map((entry) => entry.request);
  }, [quoteRequests, searchQuery, requestNumberMap, user?.id, user?.role]);

  // Filter provider offers based on search query and status
  const filteredProviderOffers = useMemo(() => {
    // Önce durum bazlı filtreleme yap
    const filteredByStatus = providerOffers.filter((offer) => {
      const status = offer.status?.toUpperCase();
      
      // Başka bir sağlayıcıya verilmiş teklifleri göster (kullanıcı bunları görmek istiyor)
      const normalizedRequestStatus = (offer.requestStatus ?? offer.requestDetails?.status ?? "")
        .toString()
        .toUpperCase();
      const isRequestClosed = ["COMPLETED", "CLOSED"].includes(normalizedRequestStatus);
      const hasAwardedOfferId = offer.metrics?.awardedOfferId && offer.metrics.awardedOfferId !== offer.id;
      const hasAwardedProviderId = offer.metrics?.awardedProviderId && 
        user?.id && 
        offer.metrics.awardedProviderId !== user.id;
      const isJobAwardedElsewhere = (isRequestClosed && status !== "APPROVED") || hasAwardedOfferId || hasAwardedProviderId;
      
      // Başka bir sağlayıcıya verilmiş teklifleri göster
      if (isJobAwardedElsewhere) {
        return true;
      }
      
      // DECLINED teklifleri gösterilmesin (sadece onaylanan ve bekleyen teklifler gösterilsin)
      if (status === "DECLINED") {
        return false;
      }
      
      // APPROVED teklifler her zaman gösterilsin (kullanıcı onaylanan tekliflerini görmek istiyor)
      if (status === "APPROVED") {
        return true;
      }
      
      return true;
    });
    
    // Arama sorgusu varsa filtrele
    if (!searchQuery.trim()) {
      return filteredByStatus;
    }
    const query = searchQuery.trim().toLowerCase();
    return filteredByStatus.filter((offer) => {
      // Search by ad title
      const title = offer.requestTitle ?? "";
      const titleMatch = title.toLowerCase().includes(query);
      
      // Search by İlan No (CA-1, CA-2, etc.)
      const ilanNo = offer.requestId ? requestNumberMap.get(offer.requestId) ?? "" : "";
      const ilanNoMatch = ilanNo.toLowerCase().includes(query);
      
      return titleMatch || ilanNoMatch;
    });
  }, [providerOffers, searchQuery, requestNumberMap, user?.id]);

  // Filter opportunities based on search query and awarded status
  const filteredOpportunities = useMemo(() => {
    // Önce verilmiş ilanları ve kullanıcının teklif verdiği ilanları filtrele
    const filteredByStatus = opportunities.filter((opportunity) => {
      const status = opportunity.detail.serviceRequestStatus?.toUpperCase();
      
      // CLOSED, COMPLETED, CANCELLED veya mevcut değil durumları gösterilmesin
      if (status === "CLOSED" || status === "COMPLETED" || status === "CANCELLED" || 
          status === "UNAVAILABLE" || status === "NOT_AVAILABLE" || status === "EXPIRED") {
        return false;
      }
      
      // Kullanıcının teklif verdiği ilanları gösterilmesin (hem serviceRequestId hem quoteRequestId hem trackingCode ile kontrol et)
      if (opportunity.detail.serviceRequestId && providerOfferRequestIds.requestIds.has(opportunity.detail.serviceRequestId)) {
        return false;
      }
      if (opportunity.detail.quoteRequestId && providerOfferRequestIds.requestIds.has(opportunity.detail.quoteRequestId)) {
        return false;
      }
      if (opportunity.detail.trackingCode && providerOfferRequestIds.trackingCodes.has(opportunity.detail.trackingCode)) {
        return false;
      }
      
      // APPROVED ise, başka birine verilmiş mi kontrol et
      if (status === "APPROVED") {
        const payload = opportunity.detail.rawPayload as Record<string, unknown>;
        const awardedProviderId = typeof payload.awardedProviderId === "string" 
          ? payload.awardedProviderId.trim() 
          : null;
        
        // Eğer başka birine verilmişse, gösterilmesin
        if (awardedProviderId && user?.id && awardedProviderId !== user.id) {
          return false;
        }
      }
      
      return true;
    });
    
    // Arama sorgusu varsa filtrele
    if (!searchQuery.trim()) {
      return filteredByStatus;
    }
    const query = searchQuery.trim().toLowerCase();
    return filteredByStatus.filter((opportunity) => {
      // Search by ad title
      const title = opportunity.title ?? "";
      const titleMatch = title.toLowerCase().includes(query);
      
      // Search by İlan No (CA-1, CA-2, etc.)
      const ilanNo = opportunity.detail.quoteRequestId ? requestNumberMap.get(opportunity.detail.quoteRequestId) ?? "" : "";
      const ilanNoMatch = ilanNo.toLowerCase().includes(query);
      
      return titleMatch || ilanNoMatch;
    });
  }, [opportunities, searchQuery, requestNumberMap, user?.id, providerOfferRequestIds]);

  const filteredGeneralNotifications = useMemo(() => {
    // Geçersiz mesajları localStorage'dan yükle
    // invalidMessages filtrelemesi kaldırıldı - artık mesajlar silinmeyecek
    const invalidMessages = new Set<string>();
    
    // Önce mesajları öncelik sırasına göre sırala (approved > declined > pending/new)
    // Böylece aynı requestId için en önemli mesaj önce işlenecek
    const prioritizedMessages = [...messageItems].sort((a, b) => {
      const getPriority = (item: typeof a) => {
        if (item.isApprovedOfferMessage) return 3;
        if (item.isDeclinedOfferMessage) return 2;
        if (item.isQuoteRequestNew) return 1;
        return 0;
      };
      return getPriority(b) - getPriority(a); // Yüksek öncelik önce
    });
    
    // Önce aynı ilan bildirimlerinden sadece birini göster (deduplication)
    // Ancak reddedilen ve bekleyen teklif mesajlarını ayrı ayrı göster
    const seenTrackingCodes = new Set<string>();
    const seenRequestIds = new Map<string, Set<string>>(); // requestId -> mesaj tipleri (declined, pending, approved)
    
    const dedupedMessages = prioritizedMessages.filter((item) => {
      // Geçersiz olarak işaretlenmiş mesajları kaldır
      if (invalidMessages.has(item.id)) {
        console.warn("Geçersiz mesaj kaldırıldı:", item.id, item.title);
        return false;
      }
      
      // İlan bilgisi olmayan mesajları kaldır
      // Eğer mesaj ilan ile ilgiliyse (isApprovedOfferMessage, isDeclinedOfferMessage, isQuoteRequestNew)
      // ama ilan bilgisi yoksa, bu mesajı kaldır
      const hasRequestInfo = item.requestId || item.quoteRequestId || item.serviceRequestId || item.trackingCode;
      const isRequestRelated = item.isApprovedOfferMessage || item.isDeclinedOfferMessage || item.isQuoteRequestNew;
      
      // İlan ile ilgili mesajlar için ilan bilgisi zorunlu
      if (isRequestRelated && !hasRequestInfo) {
        console.warn("İlan bilgisi bulunmayan mesaj kaldırıldı:", item.id, item.title);
        return false; // İlan bilgisi yok, mesajı kaldır
      }
      
      // Verilmiş/kapatılmış ilanlarla ilgili mesajları filtrele
      if (isRequestRelated && hasRequestInfo) {
      const requestId = item.requestId ?? item.quoteRequestId ?? item.serviceRequestId ?? null;
        const trackingCode = item.trackingCode;
        
        // quoteRequests içinde ilanı bul ve durumunu kontrol et
        if (requestId || trackingCode) {
          const relatedRequest = quoteRequests.find((req) => 
            req.id === requestId ||
            req.trackingCode === trackingCode ||
            (req.serviceRequest && (
              req.serviceRequest.id === requestId ||
              String(req.serviceRequest.id) === String(requestId)
            ))
          );
          
          if (relatedRequest) {
            // Sistemin otomatik oluşturduğu ilanlarla ilgili mesajları filtrele
            // customerId null olan ilanlar sistem tarafından otomatik oluşturulmuş olabilir
            if (!relatedRequest.customerId) {
              return false;
            }
            
            const status = relatedRequest.status?.toUpperCase();
            const serviceRequestStatus = relatedRequest.serviceRequest?.status?.toUpperCase();
            const statusLabel = getQuoteStatusLabel(relatedRequest.status ?? "", t);
            
            // COMPLETED, CLOSED, CANCELLED, PENDING durumları gösterilmesin
            // IN_PROGRESS durumu artık gösterilmeli çünkü backend zaten doğru ilanları döndürüyor
            if (status === "COMPLETED" || status === "CLOSED" || status === "CANCELLED" || status === "PENDING") {
              return false;
            }
            
            // Status label'ı "Beklemede" olan ilanları gösterilmesin
            const pendingLabel = getQuoteStatusLabel("PENDING", t);
            if (statusLabel === pendingLabel) {
              return false;
            }
            
            if (serviceRequestStatus === "CLOSED" || serviceRequestStatus === "CANCELLED" || serviceRequestStatus === "PENDING_REVIEW") {
              return false;
            }
            
            // APPROVED teklif varsa kontrol et
            // Artık başka bir sağlayıcıya verilen ilanlar da gösterilecek (bilgilendirme ile)
            // Bu yüzden bu filtreleme kaldırıldı
            const offers = relatedRequest.offers ?? [];
            // const approvedOffer = offers.find((offer) => offer.status === "APPROVED");
            // if (approvedOffer) {
            //   // Eğer kullanıcı provider ise ve onaylanan teklif başka bir provider'a aitse, gösterilmesin
            //   if (user?.role === "PROVIDER" && approvedOffer.providerId && user.id && approvedOffer.providerId !== user.id) {
            //     return false;
            //   }
            //   // Eğer kullanıcı customer ise ve ilan verilmişse (onaylanan teklif varsa), gösterilmesin
            //   if (user?.role === "CUSTOMER" && approvedOffer.providerId) {
            //     // İlan başka birine verilmiş, gösterilmesin
            //     return false;
            //   }
            // }
            
            // Eğer customer ise ve tüm teklifler reddedilmişse, gösterilmesin
            if (user?.role === "CUSTOMER" && offers.length > 0) {
              const hasApproved = offers.some((offer) => offer.status === "APPROVED");
              const hasPending = offers.some((offer) => 
                offer.status === "PENDING" || 
                offer.status === "SUBMITTED" || 
                offer.status === "QUEUED" ||
                offer.status === "UNDER_REVIEW"
              );
              // Eğer onaylanan veya bekleyen teklif yoksa ve tüm teklifler reddedilmişse, gösterilmesin
              if (!hasApproved && !hasPending) {
                const allDeclined = offers.every((offer) => offer.status === "DECLINED");
                if (allDeclined) {
                  return false;
                }
              }
            }
          }
        }
        
        // providerOffers içinde teklifi bul ve ilan durumunu kontrol et
        if (item.isApprovedOfferMessage || item.isDeclinedOfferMessage) {
          const relatedOffer = providerOffers.find((offer) => 
            offer.requestId === requestId ||
            offer.trackingCode === trackingCode
          );
          
          if (relatedOffer) {
            const requestStatus = relatedOffer.requestStatus?.toUpperCase();
            // COMPLETED, CLOSED, PENDING durumları gösterilmesin
            if (requestStatus === "COMPLETED" || requestStatus === "CLOSED" || requestStatus === "PENDING") {
              return false;
            }
          }
        }
        
        // Eğer mesaj "Yeni Teklifiniz Beklemede" durumundaysa (pending teklif varsa), filtrele
        if (isRequestRelated && hasRequestInfo) {
          const userOffers = providerOffers.filter((offer) => {
            const messageRequestIds = [
              requestId,
              item.quoteRequestId,
              item.serviceRequestId,
              trackingCode
            ].filter((id): id is string => id !== null && id !== undefined);
            
            return messageRequestIds.some((id) => 
              offer.requestId === id || 
              String(offer.requestId) === String(id) ||
              offer.trackingCode === trackingCode
            );
          });
          
          // Bekleyen teklif var mı kontrol et
          const hasPendingOffer = userOffers.some((offer) => 
            offer.status === "PENDING" || 
            offer.status === "SUBMITTED" || 
            offer.status === "QUEUED" ||
            offer.status === "UNDER_REVIEW"
          );
          
          // Eğer sadece bekleyen teklif varsa ve onaylanan teklif yoksa, gösterilmesin
          if (hasPendingOffer && !userOffers.some((offer) => offer.status === "APPROVED")) {
            // İlan durumunu da kontrol et
            const relatedRequest = quoteRequests.find((req) => 
              req.id === requestId ||
              req.trackingCode === trackingCode ||
              (req.serviceRequest && (
                req.serviceRequest.id === requestId ||
                String(req.serviceRequest.id) === String(requestId)
              ))
            );
            
            if (relatedRequest) {
              const reqStatus = relatedRequest.status?.toUpperCase();
              const reqStatusLabel = getQuoteStatusLabel(relatedRequest.status ?? "", t);
              // PENDING durumundaki ilanlarla ilgili bekleyen teklif mesajlarını gösterilmesin
              const pendingLabel = getQuoteStatusLabel("PENDING", t);
              if (reqStatus === "PENDING" || reqStatusLabel === pendingLabel) {
                return false;
              }
            }
          }
        }
      }
      
      // Tracking code veya requestId bazlı deduplication
      const dedupTrackingCode = item.trackingCode ?? "";
      const dedupRequestId = item.requestId ?? item.quoteRequestId ?? item.serviceRequestId ?? null;
      
      // Mesaj tipini belirle (declined, approved, pending/new)
      let messageType = "other";
      if (item.isDeclinedOfferMessage) {
        messageType = "declined";
      } else if (item.isApprovedOfferMessage) {
        messageType = "approved";
      } else if (item.isQuoteRequestNew || hasRequestInfo) {
        messageType = "pending";
      }
      
      // Eğer trackingCode varsa, kontrol et
      if (dedupTrackingCode) {
        const key = `${dedupTrackingCode}:${messageType}`;
        if (seenTrackingCodes.has(key)) {
          return false; // Aynı tip mesaj zaten gösterilmiş, tekrar gösterme
        }
        seenTrackingCodes.add(key);
        return true;
      }
      
      // Eğer requestId varsa, kontrol et
      if (dedupRequestId) {
        if (!seenRequestIds.has(dedupRequestId)) {
          seenRequestIds.set(dedupRequestId, new Set());
        }
        const messageTypes = seenRequestIds.get(dedupRequestId)!;
        
        // Aynı requestId için öncelik sırası: approved > declined > pending/new
        // Eğer onaylanan mesaj varsa, yeni ilan mesajını gösterme
        if (messageType === "pending" && messageTypes.has("approved")) {
          return false; // Onaylanan mesaj varsa, yeni ilan mesajını gösterme
        }
        // Eğer onaylanan mesaj varsa, başka onaylanan mesajı gösterme
        if (messageType === "approved" && messageTypes.has("approved")) {
          return false; // Onaylanan mesaj zaten gösterilmiş
        }
        // Reddedilen ve bekleyen mesajları ayrı ayrı göster
        messageTypes.add(messageType);
        return true;
      }
      
      // Tracking code ve requestId yoksa, göster (support mesajları vb.)
      return true;
    });
    
    // En yeni mesaj en başta olsun - dateValue'ya göre sırala (yeni -> eski)
    const sortedMessages = [...dedupedMessages].sort((a, b) => {
      const aDate = a.dateValue ? new Date(a.dateValue).getTime() : 0;
      const bDate = b.dateValue ? new Date(b.dateValue).getTime() : 0;
      return bDate - aDate; // Yeni -> Eski
    });
    
    // Arama sorgusu varsa filtrele
    if (!searchQuery.trim()) {
      return sortedMessages;
    }
    
    const query = searchQuery.trim().toLowerCase();
    return sortedMessages.filter((item) => {
      // Search by message title
      const title = item.title ?? "";
      const titleMatch = title.toLowerCase().includes(query);
      
      // Search by message body
      const body = item.body ?? "";
      const bodyMatch = typeof body === "string" && body.toLowerCase().includes(query);
      
      // Search by sender name
      const sender = item.actorName ?? getSystemSenderLabel(t);
      const senderMatch = sender.toLowerCase().includes(query);
      
      // Search by department label
      const department = item.departmentLabel ?? "";
      const departmentMatch = department.toLowerCase().includes(query);
      
      // Search by tracking code
      const trackingCode = item.trackingCode ?? "";
      const trackingCodeMatch = trackingCode.toLowerCase().includes(query);
      
      // Search by İlan No (CA-1, CA-2, etc.) - requestId varsa kontrol et
      let ilanNoMatch = false;
      const requestId = item.requestId ?? item.quoteRequestId ?? item.serviceRequestId ?? null;
      if (requestId) {
        const ilanNo = requestNumberMap.get(requestId) ?? "";
        if (ilanNo) {
          const ilanNoLower = ilanNo.toLowerCase();
          const queryLower = query.trim().toLowerCase();
          
          // "CA-1", "ca-1", "1" gibi formatları kontrol et
          // Query tam İlan No ise (örn: "CA-1") veya sadece sayı ise (örn: "1") eşleş
          if (ilanNoLower.includes(queryLower) || ilanNoLower.replace("ca-", "").includes(queryLower)) {
            ilanNoMatch = true;
          }
        }
      }
      
      return titleMatch || bodyMatch || senderMatch || departmentMatch || trackingCodeMatch || ilanNoMatch;
    });
  }, [messageItems, searchQuery, requestNumberMap, quoteRequests, providerOffers, user?.id, user?.role]);

  const generalNotifications = useMemo(
    () => filteredGeneralNotifications,
    [filteredGeneralNotifications],
  );




  const handleServiceModalOpen = () => {
    const staticGroups = getServicePickerGroups(t);
    const firstGroup = dynamicServicePickerGroups[0]?.id ?? staticGroups[0]?.id ?? "temizlik";
    setServiceModalGroup(firstGroup);
    // Modal açıldığında mevcut hizmetleri de seçili olarak göster (kaldırabilmek için)
    const staticGroupMap = new Map(staticGroups.map((group) => [group.id, group]));
    const config = dynamicServicePickerGroupMap.get(firstGroup) ?? staticGroupMap.get(firstGroup);
    if (config) {
      // user.serviceExpertise'den mevcut hizmetleri al
      const existing = user?.serviceExpertise?.[config.categoryGroup] ?? [];
      // Modal açıldı, mevcut hizmetleri seçili yap
      setServiceModalSelections([...existing]);
    } else {
    setServiceModalSelections([]);
    }
    setServiceModalOpen(true);
  };

  const handleServiceModalClose = () => {
    setServiceModalSelections([]);
    setServiceModalOpen(false);
  };

  const handleServiceModalGroupChange = (group: ServicePickerGroupId) => {
    setServiceModalGroup(group);
    // Grup değiştiğinde o grubun mevcut hizmetlerini seçili olarak göster
    const staticGroups = getServicePickerGroups(t);
    const staticGroupMap = new Map(staticGroups.map((group) => [group.id, group]));
    const config = dynamicServicePickerGroupMap.get(group) ?? staticGroupMap.get(group);
    if (config) {
      // user.serviceExpertise'den mevcut hizmetleri al
      const existing = user?.serviceExpertise?.[config.categoryGroup] ?? [];
      console.log("Grup değişti, mevcut hizmetler:", {
        categoryGroup: config.categoryGroup,
        count: existing.length,
        services: existing,
      });
      setServiceModalSelections([...existing]);
    } else {
    setServiceModalSelections([]);
    }
  };

  const handleServiceModalToggle = (service: string) => {
    setServiceModalSelections((prev) =>
      prev.includes(service) ? prev.filter((item) => item !== service) : [...prev, service],
    );
  };

  const handleServiceModalSelectAll = () => {
    // Tüm hizmetleri seç (hem mevcut hem yeni)
    setServiceModalSelections([...serviceModalOptions]);
  };

  const handleServiceModalDeselectAll = () => {
    setServiceModalSelections([]);
  };

  const isAllSelected = useMemo(() => {
    if (serviceModalOptions.length === 0) {
      return false;
    }
    return serviceModalOptions.every((service) => serviceModalSelections.includes(service));
  }, [serviceModalOptions, serviceModalSelections]);

  const handleServiceModalConfirm = async () => {
    const staticGroups = getServicePickerGroups(t);
    const staticGroupMap = new Map(staticGroups.map((group) => [group.id, group]));
    const config = dynamicServicePickerGroupMap.get(serviceModalGroup) ?? staticGroupMap.get(serviceModalGroup);
    if (!config) {
      return;
    }

    // Tüm mevcut hizmetleri user.serviceExpertise'den al (extraServices artık kullanılmıyor)
    const currentList = user?.serviceExpertise?.[config.categoryGroup] ?? [];
    const currentSet = new Set(currentList.map((item) => normalizeServiceName(item)));

    // Seçili hizmetleri normalize et
    const selectedNormalized = new Set(serviceModalSelections.map((s) => normalizeServiceName(s)));

    // Yeni eklenen hizmetler (seçili ama mevcut olmayan)
    const additions = serviceModalSelections.filter((service) => {
      const normalized = normalizeServiceName(service);
      return !currentSet.has(normalized);
    });

    // Kaldırılan hizmetler (mevcut ama seçili olmayan)
    const removals = currentList.filter((service) => {
      const normalized = normalizeServiceName(service);
      return !selectedNormalized.has(normalized);
    });

    // Eğer ne ekleme ne kaldırma yoksa
    if (additions.length === 0 && removals.length === 0) {
      showSiteMessage(t("dashboard.noChangesMade"), "info");
      return;
    }

    // Tüm hizmetleri baseOverride'a ekle
    const baseOverride = Object.fromEntries(
      Object.entries(user?.serviceExpertise ?? {}).map(([groupKey, services]) => [
        groupKey as CategoryGroup,
        Array.isArray(services) ? [...services] : [],
      ]),
    ) as Record<CategoryGroup, string[]>;

    // Kaldırılacak hizmetleri çıkar
    const updatedList = currentList.filter((item) => {
      const normalized = normalizeServiceName(item);
      return !removals.some((r) => normalizeServiceName(r) === normalized);
    });

    // Yeni eklenen hizmetleri ekle
    const mergedList = Array.from(new Set([...updatedList, ...additions]));
    baseOverride[config.categoryGroup] = mergedList;

    try {
      // Tüm hizmetleri backend'e kaydet
      const payload = buildServicePayload(baseOverride, {});
      console.log("Backend'e kaydediliyor:", {
        categoryGroup: config.categoryGroup,
        currentCount: currentList.length,
        additionsCount: additions.length,
        removalsCount: removals.length,
        finalCount: mergedList.length,
        payloadCount: payload.serviceExpertise[config.categoryGroup]?.length ?? 0,
        payloadServices: payload.serviceExpertise[config.categoryGroup],
        allPayloadGroups: Object.keys(payload.serviceExpertise),
      });
      const updatedUser = await updateServiceExpertise(payload);
      
      // Backend'den dönen veriler ile gönderilen payload'ı karşılaştır
      const payloadServices = payload.serviceExpertise[config.categoryGroup] ?? [];
      const returnedServices = updatedUser.serviceExpertise?.[config.categoryGroup] ?? [];
      
      console.log("Backend'den dönen user:", {
        categoryGroup: config.categoryGroup,
        oldCount: user?.serviceExpertise?.[config.categoryGroup]?.length ?? 0,
        newCount: returnedServices.length,
        payloadCount: payloadServices.length,
        returnedCount: returnedServices.length,
        oldServices: JSON.stringify(user?.serviceExpertise?.[config.categoryGroup] ?? []),
        newServices: JSON.stringify(returnedServices),
        payloadSent: JSON.stringify(payloadServices),
      });
      
      if (payloadServices.length !== returnedServices.length) {
        console.error("❌ Hizmet sayısı uyuşmuyor!", {
          sent: payloadServices.length,
          returned: returnedServices.length,
          sentServices: payloadServices,
          returnedServices: returnedServices,
        });
      } else {
        console.log("✅ Hizmet sayıları uyuşuyor:", payloadServices.length);
      }
      
      // user state'inin güncellenip güncellenmediğini kontrol et
      setTimeout(() => {
        const currentUserServices = user?.serviceExpertise?.[config.categoryGroup] ?? [];
        console.log("⏱️ 1 saniye sonra user state:", {
          categoryGroup: config.categoryGroup,
          count: currentUserServices.length,
          services: JSON.stringify(currentUserServices),
        });
      }, 1000);
      
      // Backend'e kaydedildikten sonra, extraServices'i temizle
      const clearedExtra = sanitizeServiceMap({});
      setExtraServices(clearedExtra);
      try {
        localStorage.setItem(serviceStorageKey, JSON.stringify(clearedExtra));
      } catch {
        // ignore storage errors
      }
      handleServiceModalClose();
      showSiteMessage(t("dashboard.servicesAdded"));
    } catch (error) {
      console.error("Hizmet kaydetme hatası:", error);
      const message = error instanceof Error ? error.message : "Hizmetler eklenirken bir sorun oluştu.";
      showSiteMessage(message, "error");
    }
  };

  const handleProfileChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setEmailForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!tokens?.accessToken) {
      showSiteMessage(t("dashboard.loginRequired") || "Please login to update your profile", "error");
      return;
    }

    try {
      const response = await fetch("/api/v1/users/me/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokens.accessToken}`,
        },
        body: JSON.stringify({
          firstName: profileForm.firstName,
          lastName: profileForm.lastName,
          phone: profileForm.phone,
          province: profileForm.province,
          city: profileForm.city,
          district: profileForm.district,
          neighborhood: profileForm.neighborhood,
          addressLine: profileForm.addressLine,
          postalCode: profileForm.postalCode,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Failed to update profile" }));
        throw new Error(errorData.message || "Failed to update profile");
      }

      const data = await response.json();
      
      // Kullanıcı bilgilerini güncelle
      if (data.user) {
        // Auth context'teki user bilgisini güncellemek için refresh yapabiliriz
        // Veya sadece başarı mesajı gösterip sayfayı yenileyebiliriz
        showSiteMessage(t("dashboard.profileUpdated"), "success");
        
        // Kullanıcı bilgilerini yeniden yükle
        if (user?.id) {
          // User bilgilerini yeniden fetch et
          window.location.reload(); // Basit çözüm: sayfayı yenile
        }
      } else {
        showSiteMessage(t("dashboard.profileUpdated"), "success");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      showSiteMessage(
        error instanceof Error ? error.message : (t("dashboard.profileUpdateFailed") || "Failed to update profile"),
        "error"
      );
    }
  };

  const handleEmailSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    showSiteMessage(t("dashboard.emailChangeRequestReceived"), "info");
  };

  const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    showSiteMessage(t("dashboard.passwordChangeRequestReceived"), "info");
  };

  const handleProfileImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setProfileImageName("");
      setProfileImageUrl(null);
      try {
        localStorage.removeItem(profileImageStorageKey);
        localStorage.removeItem(`${profileImageStorageKey}:name`);
      } catch {
        // ignore storage errors
      }
      return;
    }

    // Dosya boyutu kontrolü (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setSiteMessage({ text: t("dashboard.profileImageTooLarge") || "Profile image is too large. Maximum size is 5MB.", tone: "error" });
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (result) {
        // Önce UI'da göster
        setProfileImageKey(prev => prev + 1);
      setProfileImageName(file.name);
      setProfileImageUrl(result);
        // Flag'i false yapma, yeni resim yükleniyor ama eski resim hala görünür olmalı
        
        // Backend'e gönder
        if (user?.id && tokens?.accessToken) {
          try {
            const response = await fetch("/api/v1/users/me/avatar", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${tokens.accessToken}`,
              },
              body: JSON.stringify({ avatarDataUrl: result }),
            });

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({ message: "Failed to upload profile image" }));
              throw new Error(errorData.message || "Failed to upload profile image");
            }

            const data = await response.json();
            console.log("🟢 Profile image uploaded successfully:", data);
            
            // Başarılı olduğunda localStorage'a kaydet ve flag'i set et
            try {
          localStorage.setItem(profileImageStorageKey, result);
              localStorage.setItem(`${profileImageStorageKey}:name`, file.name);
            } catch {
              // ignore storage errors
            }

            setProfileImageLoaded(true); // Resim başarıyla yüklendi
            setSiteMessage({ text: t("dashboard.profileImageUpdated") || "Profile image updated successfully.", tone: "success" });
          } catch (error) {
            console.error("🟢 Error uploading profile image:", error);
            setSiteMessage({ 
              text: error instanceof Error ? error.message : (t("dashboard.profileImageUploadFailed") || "Failed to upload profile image."), 
              tone: "error" 
            });
            // Hata durumunda resmi sıfırlama, sadece mesaj göster
            // Kullanıcı tekrar deneyebilir, eski resim kalmalı
            console.warn("🟢 Profile image upload failed, keeping current image");
          }
        } else {
          // Kullanıcı giriş yapmamışsa sadece localStorage'a kaydet
          try {
            localStorage.setItem(profileImageStorageKey, result);
        localStorage.setItem(`${profileImageStorageKey}:name`, file.name);
      } catch {
        // ignore storage errors
          }
        }
      }
    };
    reader.onerror = () => {
      console.error("Profil resmi okunamadı");
      setProfileImageName("");
      setProfileImageUrl(null);
      setSiteMessage({ text: t("dashboard.profileImageReadFailed") || "Failed to read profile image.", tone: "error" });
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarClick = () => {
    if (profileImageInputRef.current) {
      profileImageInputRef.current.click();
    }
  };

  const handleAcceptFixedPrice = useCallback(async () => {
    if (!selectedOpportunity) {
      return;
    }
    const detail = selectedOpportunity.detail;
    if (!tokens?.accessToken) {
      setOfferError("İşlemi gerçekleştirmek için giriş yapmalısınız.");
      return;
    }
    if (!detail.quoteRequestId) {
      setOfferError("İlan bilgisine ulaşılamadı.");
      return;
    }

    setIsAcceptingFixedPrice(true);
    setOfferError(null);
    try {
      const response = await fetch(`/api/v1/quote-requests/${detail.quoteRequestId}/accept-fixed-price`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(payload?.message ?? "Sabit fiyat kabul edilemedi.");
      }

      showSiteMessage(t("dashboard.fixedPriceAccepted"), "success");
      handleOpportunityClose();
      void loadProviderOffers();
      void loadOpportunities({ silent: true });
      void loadQuoteRequests();
    } catch (error) {
      console.error("Sabit fiyat kabul edilemedi", error);
      setOfferError(error instanceof Error ? error.message : "Sabit fiyat kabul edilemedi.");
    } finally {
      setIsAcceptingFixedPrice(false);
    }
  }, [handleOpportunityClose, loadOpportunities, loadProviderOffers, loadQuoteRequests, selectedOpportunity, showSiteMessage, tokens?.accessToken]);

  const handleRequestDetailOpen = useCallback((request: QuoteRequestSummary, skipApiCall = false) => {
    setRequestEditError(null);
    
    // Önce mevcut request objesini kullan - modal hemen açılsın
    const normalized = normalizeQuoteRequest(request);
    setRequestDialog({ request: normalized, mode: "view" });
    
    // skipApiCall true ise veya minimal request ise (status UNKNOWN veya id unknown) API çağrısı yapma
    const isMinimalRequest = request.status === "UNKNOWN" || request.id === "unknown";
    
    if (skipApiCall || isMinimalRequest) {
      return; // API çağrısı yapma, direkt kullan
    }
    
    // Arka planda API'den güncel veriyi yükle (opsiyonel)
    if (tokens?.accessToken && request.id) {
      void (async () => {
        try {
          const response = await fetch(`/api/v1/quote-requests/${request.id}`, {
            headers: {
              Authorization: `Bearer ${tokens.accessToken}`,
            },
          });
          if (response.ok) {
            const payload = (await response.json().catch(() => null)) as { request?: QuoteRequestSummary } | null;
            if (payload?.request) {
              const normalized = normalizeQuoteRequest(payload.request);
              setRequestDialog({ request: normalized, mode: "view" });
            }
          }
        } catch (error) {
          // Hata olsa bile mevcut request objesini kullan (zaten açılmış)
          // Public endpoint'ten gelen ilanlar için 404 normal olabilir
        }
      })();
    }
  }, [normalizeQuoteRequest, tokens?.accessToken]);

  const handleRequestDetailOpenByTrackingCode = useCallback(
    async (trackingCode: string, isFromQuoteRequestNew = false) => {
      console.log("handleRequestDetailOpenByTrackingCode çağrıldı:", trackingCode);
      if (!tokens?.accessToken) {
        showSiteMessage(t("dashboard.loginRequiredForAction"), "info");
        return false; // Başarısız
      }
      try {
        // Önce feed endpoint'ini dene (provider için)
        console.log("Feed endpoint deneniyor...");
        let response = await fetch(`/api/v1/quote-requests/feed?trackingCode=${encodeURIComponent(trackingCode)}`, {
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        });
        console.log("Feed response status:", response.status);
        
        // Feed response'u kontrol et
        let feedPayload: { request?: QuoteRequestSummary; requests?: QuoteRequestSummary[] } | null = null;
        if (response.ok) {
          feedPayload = (await response.json().catch(() => null)) as { request?: QuoteRequestSummary; requests?: QuoteRequestSummary[] } | null;
          console.log("Feed payload:", feedPayload);
          
          // Feed'de trackingCode ile eşleşen ilan var mı kontrol et
          if (feedPayload?.request && feedPayload.request.trackingCode === trackingCode) {
            console.log("Feed'de request bulundu:", feedPayload.request.id);
            const normalized = normalizeQuoteRequest(feedPayload.request);
            setRequestEditError(null);
            setRequestDialog({ request: normalized, mode: "view", isFromQuoteRequestNew });
            return true; // Başarılı
          }
          
          if (feedPayload?.requests && Array.isArray(feedPayload.requests)) {
            const found = feedPayload.requests.find((r) => r.trackingCode === trackingCode);
            if (found) {
              console.log("Feed'de requests array'inde bulundu:", found.id);
              const normalized = normalizeQuoteRequest(found);
              setRequestEditError(null);
              setRequestDialog({ request: normalized, mode: "view", isFromQuoteRequestNew });
              return true; // Başarılı
            }
          }
        }
        
        // Feed'de bulunamadıysa, mine endpoint'ini dene
        console.log("Feed'de bulunamadı, mine deneniyor...");
        let mineResponse = await fetch(`/api/v1/quote-requests/mine?trackingCode=${encodeURIComponent(trackingCode)}`, {
            headers: {
              Authorization: `Bearer ${tokens.accessToken}`,
            },
          });
        console.log("Mine response status:", mineResponse.status);
        
        // Mine response'u kontrol et
        if (mineResponse.ok) {
          const minePayload = (await mineResponse.json().catch(() => null)) as { request?: QuoteRequestSummary; requests?: QuoteRequestSummary[] } | null;
          console.log("Mine payload:", minePayload);
          
          // Mine'de trackingCode ile eşleşen ilan var mı kontrol et
          if (minePayload?.request && minePayload.request.trackingCode === trackingCode) {
            console.log("Mine'de request bulundu:", minePayload.request.id);
            const normalized = normalizeQuoteRequest(minePayload.request);
            setRequestEditError(null);
            setRequestDialog({ request: normalized, mode: "view", isFromQuoteRequestNew });
            return true; // Başarılı
          }
          
          if (minePayload?.requests && Array.isArray(minePayload.requests)) {
            const found = minePayload.requests.find((r) => r.trackingCode === trackingCode);
            if (found) {
              console.log("Mine'de requests array'inde bulundu:", found.id);
              const normalized = normalizeQuoteRequest(found);
              setRequestEditError(null);
              setRequestDialog({ request: normalized, mode: "view", isFromQuoteRequestNew });
              return true; // Başarılı
            }
          }
        }
        
        // Eğer trackingCode query parametresi desteklenmiyorsa, tüm listelerden ara
        console.log("trackingCode query ile bulunamadı, tüm listelerden aranıyor...");
        
        // Mine'den tüm listeyi çek (zaten feed boştu)
        try {
          const allMineResponse = await fetch(`/api/v1/quote-requests/mine`, {
            headers: {
              Authorization: `Bearer ${tokens.accessToken}`,
            },
          });
          if (allMineResponse.ok) {
            const payload = (await allMineResponse.json().catch(() => null)) as { requests?: QuoteRequestSummary[] } | null;
            const requests = payload?.requests ?? [];
            console.log("Mine'den tüm listeden gelen ilan sayısı:", requests.length);
            const foundRequest = requests.find((r) => r.trackingCode === trackingCode);
            if (foundRequest) {
              console.log("Mine tüm listesinde bulundu:", foundRequest.id);
              const normalized = normalizeQuoteRequest(foundRequest);
        setRequestEditError(null);
        setRequestDialog({ request: normalized, mode: "view", isFromQuoteRequestNew });
              return true; // Başarılı
            }
          }
      } catch (error) {
          console.error("Mine endpoint hatası:", error);
        }
        
        // Son çare: Public endpoint ile trackingCode ile çek
        try {
          console.log("Public endpoint deneniyor (trackingCode):", trackingCode);
          const publicResponse = await fetch(`/api/v1/quote/show?trackingCode=${encodeURIComponent(trackingCode)}`, {
            headers: {
              Authorization: `Bearer ${tokens.accessToken}`,
            },
          });
          console.log("Public endpoint response status:", publicResponse.status);
          
          if (publicResponse.ok) {
            const publicPayload = (await publicResponse.json().catch(() => null)) as { request?: QuoteRequestSummary } | null;
            console.log("Public endpoint payload:", publicPayload);
            if (publicPayload?.request) {
              console.log("Public endpoint'ten ilan bulundu:", publicPayload.request.id);
              const normalized = normalizeQuoteRequest(publicPayload.request);
              setRequestEditError(null);
              setRequestDialog({ request: normalized, mode: "view", isFromQuoteRequestNew });
              return true; // Başarılı
            }
          }
        } catch (error) {
          console.error("Public endpoint hatası:", error);
        }
        
        console.error("İlan hiçbir listede bulunamadı");
        // Başarısız, false döndür
        return false; // Başarısız, handleMessageDetailOpen minimal request oluşturacak
      } catch (error) {
        console.error("handleRequestDetailOpenByTrackingCode hatası:", error);
        // Hata mesajını gösterme, false döndür
        return false; // Başarısız, handleMessageDetailOpen minimal request oluşturacak
      }
    },
    [normalizeQuoteRequest, showSiteMessage, tokens?.accessToken],
  );

  const handleMessageDetailOpen = useCallback(
    async (item: {
        id: string;
      trackingCode: string | null;
      requestId: string | null;
      quoteRequestId?: string | null;
      serviceRequestId?: string | null;
      offerAmount: number | null;
      offerCurrency: string | null;
      isDeclinedOfferMessage: boolean;
      isApprovedOfferMessage: boolean;
        rawStatus?: string;
        serviceTitle?: string | null;
        categoryLabel?: string | null;
        payload?: Record<string, unknown>;
    }) => {
      if (!tokens?.accessToken) {
        showSiteMessage(t("dashboard.loginRequiredForAction"), "info");
        return;
      }
      
      console.log("handleMessageDetailOpen çağrıldı:", {
        trackingCode: item.trackingCode,
        requestId: item.requestId,
        quoteRequestId: item.quoteRequestId,
        serviceRequestId: item.serviceRequestId,
      });
      
      // 1. Önce trackingCode ile açmayı dene (en güvenilir)
      if (item.trackingCode) {
        console.log("trackingCode ile açılıyor:", item.trackingCode);
        try {
          const result = await handleRequestDetailOpenByTrackingCode(item.trackingCode, true);
          // Eğer başarılı olduysa (modal açıldıysa) return et
          if (result === true) {
            console.log("trackingCode ile başarıyla açıldı");
            return;
          }
          // Başarısız olduysa (return false) devam et
          console.log("trackingCode ile açılamadı, minimal request oluşturulacak");
        } catch (error) {
          console.error("trackingCode ile açılamadı, hata:", error);
          // Hata mesajını gösterme, minimal request ile devam et
          // Devam et, minimal request oluşturulacak
        }
      }
      
      // 2. quoteRequests listesinden ara (cache'den)
      const searchIds = [
        item.quoteRequestId,
        item.requestId,
        item.serviceRequestId,
      ].filter(Boolean) as string[];
      
      console.log("Aranan ID'ler:", searchIds);
      console.log("quoteRequests sayısı:", quoteRequests.length);
      
      for (const searchId of searchIds) {
        const request = quoteRequests.find((r) => {
          // Direkt ID eşleşmesi
          if (r.id === searchId || String(r.id) === String(searchId)) {
            console.log("ID ile bulundu:", r.id, "===", searchId);
            return true;
          }
          // trackingCode eşleşmesi
          if (item.trackingCode && r.trackingCode === item.trackingCode) {
            console.log("trackingCode ile bulundu:", r.trackingCode);
            return true;
          }
          // serviceRequest ID eşleşmesi
          if (r.serviceRequest) {
            if (
              r.serviceRequest.id === searchId ||
              String(r.serviceRequest.id) === String(searchId) ||
              r.serviceRequest.id === item.serviceRequestId ||
              String(r.serviceRequest.id) === String(item.serviceRequestId) ||
              r.serviceRequest.id === item.requestId ||
              String(r.serviceRequest.id) === String(item.requestId) ||
              r.serviceRequest.id === item.quoteRequestId ||
              String(r.serviceRequest.id) === String(item.quoteRequestId)
            ) {
              console.log("serviceRequest ID ile bulundu:", r.serviceRequest.id);
              return true;
            }
          }
          return false;
        });
        
        if (request) {
          console.log("İlan bulundu, açılıyor:", request.id);
          handleRequestDetailOpen(request);
          return;
        }
      }
      
      // 3. API'den feed ve mine endpoint'lerinden ara
      for (const searchId of searchIds) {
        try {
          // Feed endpoint'ini dene
          let response = await fetch(`/api/v1/quote-requests/feed`, {
            headers: {
              Authorization: `Bearer ${tokens.accessToken}`,
            },
          });
          
          if (response.ok) {
            const payload = (await response.json().catch(() => null)) as { requests?: QuoteRequestSummary[] } | null;
            const requests = payload?.requests ?? [];
            const found = requests.find((r) => {
              if (r.id === searchId || String(r.id) === String(searchId)) {
                return true;
              }
              if (r.trackingCode === item.trackingCode) {
                return true;
              }
              if (r.serviceRequest) {
                if (
                  r.serviceRequest.id === searchId ||
                  String(r.serviceRequest.id) === String(searchId)
                ) {
                  return true;
                }
              }
              return false;
            });
            
            if (found) {
              handleRequestDetailOpen(found);
              return;
            }
          }
          
          // Mine endpoint'ini dene
          response = await fetch(`/api/v1/quote-requests/mine`, {
            headers: {
              Authorization: `Bearer ${tokens.accessToken}`,
            },
          });
          
          if (response.ok) {
            const payload = (await response.json().catch(() => null)) as { requests?: QuoteRequestSummary[] } | null;
            const requests = payload?.requests ?? [];
            const found = requests.find((r) => {
              if (r.id === searchId || String(r.id) === String(searchId)) {
                return true;
              }
              if (r.trackingCode === item.trackingCode) {
                return true;
              }
              if (r.serviceRequest) {
                if (
                  r.serviceRequest.id === searchId ||
                  String(r.serviceRequest.id) === String(searchId)
                ) {
                  return true;
                }
              }
              return false;
            });
            
            if (found) {
              handleRequestDetailOpen(found);
              return;
            }
          }
        } catch (error) {
          console.error(`İlan aranırken hata (ID: ${searchId}):`, error);
        }
      }
      
      // 4. Son çare: Public endpoint ile trackingCode veya quoteRequestId ile çek
      if (item.trackingCode || item.quoteRequestId) {
        try {
          const params = new URLSearchParams();
          if (item.trackingCode) {
            params.append("trackingCode", item.trackingCode);
          }
          if (item.quoteRequestId) {
            params.append("id", item.quoteRequestId);
          }
          
          console.log("Public endpoint deneniyor:", params.toString());
          const response = await fetch(`/api/v1/quote/show?${params.toString()}`, {
              headers: {
                Authorization: `Bearer ${tokens.accessToken}`,
              },
            });
          console.log("Public endpoint response status:", response.status);
          
          if (response.ok) {
            const payload = (await response.json().catch(() => null)) as { request?: QuoteRequestSummary } | null;
            console.log("Public endpoint payload:", payload);
            if (payload?.request) {
              console.log("Public endpoint'ten ilan bulundu:", payload.request.id);
              // Public endpoint'ten gelen ilan için API çağrısı yapma (skipApiCall = true)
              // Çünkü public endpoint zaten tam veriyi döndürüyor ve /api/v1/quote-requests/{id} 404 verebilir
              handleRequestDetailOpen(payload.request, true);
              return;
            }
          } else {
            // Hata response'unu oku
            const errorPayload = await response.json().catch(() => null);
            console.error("Public endpoint hata response:", errorPayload);
          }
        } catch (error) {
          console.error("Public endpoint hatası:", error);
        }
      }
      
      // 5. Son çare: Mesajdaki bilgilerle minimal bir QuoteRequestSummary oluştur
      // Bu ideal değil ama en azından modal açılır
      if (item.trackingCode || item.quoteRequestId) {
        console.log("Minimal QuoteRequestSummary oluşturuluyor...");
        console.log("Item payload:", item.payload);
        
        // Payload'dan bilgileri çıkar
        const payload = item.payload || {};
        console.log("Payload içeriği:", payload);
        
        // Service label
        const serviceLabel = item.serviceTitle || 
          (typeof payload.serviceTitle === "string" ? payload.serviceTitle : null) ||
          (payload.fields && typeof payload.fields === "object" && typeof (payload.fields as Record<string, unknown>).serviceLabel === "string" 
            ? (payload.fields as Record<string, unknown>).serviceLabel as string 
            : null) ||
          (typeof payload.serviceLabel === "string" ? payload.serviceLabel : null) ||
          (typeof payload.service === "string" ? payload.service : null) ||
          (typeof payload.serviceName === "string" ? payload.serviceName : null);
        
        // Category label
        const categoryLabel = item.categoryLabel || 
          (typeof payload.categoryLabel === "string" ? payload.categoryLabel : null) ||
          (typeof payload.category === "string" ? payload.category : null);
        
        // Address - payload'dan direkt veya fields'dan
        let address: Record<string, unknown> | null = null;
        if (payload.address && typeof payload.address === "object") {
          address = payload.address as Record<string, unknown>;
        } else if (payload.city || payload.street || payload.province) {
          address = {
            city: typeof payload.city === "string" ? payload.city : null,
            street: typeof payload.street === "string" ? payload.street : null,
            province: typeof payload.province === "string" ? payload.province : null,
            postalCode: typeof payload.postalCode === "string" ? payload.postalCode : null,
            neighborhood: typeof payload.neighborhood === "string" ? payload.neighborhood : null,
          };
        }
        
        // Contact - payload'dan direkt veya ayrı ayrı alanlardan
        let contact: Record<string, unknown> | null = null;
        if (payload.contact && typeof payload.contact === "object") {
          contact = payload.contact as Record<string, unknown>;
        } else if (payload.contactName || payload.contactEmail || payload.contactPhone) {
          contact = {
            fullName: typeof payload.contactName === "string" ? payload.contactName : null,
            email: typeof payload.contactEmail === "string" ? payload.contactEmail : null,
            phone: typeof payload.contactPhone === "string" ? payload.contactPhone : null,
            preference: typeof payload.contactPreference === "string" ? payload.contactPreference : null,
            preferredValue: typeof payload.contactPreferredValue === "string" ? payload.contactPreferredValue : null,
          };
        }
        
        // Fields - payload.fields'dan veya payload'dan direkt
        let fields: Record<string, unknown> | null = null;
        if (payload.fields && typeof payload.fields === "object") {
          fields = payload.fields as Record<string, unknown>;
        }
        
        // Ad başlığı ve açıklaması fields'dan çıkar
        let adTitle: string | null = null;
        let adDescription: string | null = null;
        if (fields) {
          adTitle = typeof fields.adTitle === "string" ? fields.adTitle : null;
          adDescription = typeof fields.adDescription === "string" ? fields.adDescription : null;
        }
        if (!adTitle && payload) {
          adTitle = typeof payload.adTitle === "string" ? payload.adTitle : null;
        }
        if (!adDescription && payload) {
          adDescription = typeof payload.adDescription === "string" ? payload.adDescription : null;
        }
        
        // Fields objesini güncelle
        const updatedFields = fields || {};
        if (adTitle && !updatedFields.adTitle) {
          updatedFields.adTitle = adTitle;
        }
        if (adDescription && !updatedFields.adDescription) {
          updatedFields.adDescription = adDescription;
        }
        if (serviceLabel && !updatedFields.serviceLabel) {
          updatedFields.serviceLabel = serviceLabel;
        }
        
        const note = typeof payload.note === "string" && payload.note.trim() ? payload.note : null;
        const scheduleStart = typeof payload.scheduleStart === "string" ? payload.scheduleStart : null;
        const scheduleEnd = typeof payload.scheduleEnd === "string" ? payload.scheduleEnd : null;
        const createdAt = typeof payload.createdAt === "string" 
          ? payload.createdAt 
          : new Date().toISOString();
        const offerType = typeof payload.offerType === "string" ? payload.offerType : null;
        const offerPrice = item.offerAmount || 
          (typeof payload.offerPrice === "number" ? payload.offerPrice : null) ||
          (typeof payload.price === "number" ? payload.price : null);
        
        // Status - payload'dan veya varsayılan olarak IN_PROGRESS
        const status = typeof payload.status === "string" && payload.status.trim()
          ? payload.status
          : typeof payload.quoteRequestStatus === "string" && payload.quoteRequestStatus.trim()
          ? payload.quoteRequestStatus
          : "IN_PROGRESS"; // Varsayılan olarak IN_PROGRESS kullan
        
        const minimalRequest: QuoteRequestSummary = {
          id: item.quoteRequestId || item.requestId || "unknown",
          trackingCode: item.trackingCode,
          status: status,
          createdAt: createdAt,
          updatedAt: createdAt,
          serviceLabel: serviceLabel,
          categoryLabel: categoryLabel,
          scheduleStart: scheduleStart,
          scheduleEnd: scheduleEnd,
          offerType: offerType,
          offerPrice: offerPrice,
          address: address,
          contact: contact,
          fields: Object.keys(updatedFields).length > 0 ? updatedFields : null,
          note: note,
          serviceRequest: null,
          offers: [],
          customerName: typeof payload.contactName === "string" ? payload.contactName : null,
          customerId: null,
        };
        console.log("Minimal request oluşturuldu, modal açılıyor:", minimalRequest.id, minimalRequest);
        handleRequestDetailOpen(minimalRequest);
        return;
      }
      
      // Hiçbir yöntemle bulunamadıysa sessizce devam et (minimal request zaten oluşturuldu)
      // showSiteMessage("İlan bilgisi bulunamadı. Lütfen sayfayı yenileyip tekrar deneyin.", "error");
    },
    [showSiteMessage, tokens?.accessToken, handleRequestDetailOpenByTrackingCode, quoteRequests, handleRequestDetailOpen],
  );

  const handleRequestEditOpen = useCallback((request: QuoteRequestSummary) => {
    setRequestEditForm({
      scheduleStart: request.scheduleStart ? request.scheduleStart.slice(0, 10) : "",
      scheduleEnd: request.scheduleEnd ? request.scheduleEnd.slice(0, 10) : "",
      offerPrice:
        typeof request.offerPrice === "number" && Number.isFinite(request.offerPrice) ? request.offerPrice.toString() : "",
      note: request.note ?? "",
      contactPreference: resolveContactPreference(request.contact),
    });
    setRequestEditError(null);
    setRequestDialog({ request, mode: "edit" });
  }, []);

  const handleRequestModalClose = useCallback(() => {
    if (isRequestUpdating) {
      return;
    }
    setRequestDialog(null);
    setRequestEditError(null);
    setRequestOfferAction(null);
  }, [isRequestUpdating]);

  // Support mesajları için sohbet modalını aç
  const handleSupportConversationOpen = useCallback((conversationId: string, allMessages: Array<{ id: string; dateValue?: string; body: unknown; dateLabel?: string | null; actorName?: string | null; isSupport?: boolean; isReply?: boolean }>) => {
    const sortedMessages = [...allMessages].sort((a, b) => {
      const dateA = a.dateValue ? new Date(a.dateValue).getTime() : 0;
      const dateB = b.dateValue ? new Date(b.dateValue).getTime() : 0;
      return dateA - dateB; // Eski -> Yeni
    });
    
    setActiveSupportConversation({
      conversationId,
      messages: sortedMessages.map((msg) => ({
        id: msg.id,
        body: typeof msg.body === "string" ? msg.body : JSON.stringify(msg.body),
        dateLabel: msg.dateLabel ?? undefined,
        actorName: msg.actorName ?? undefined,
        isSupport: msg.isSupport || false,
        isReply: msg.isReply || false,
      })),
    });
  }, []);

  const handleSupportConversationClose = useCallback(() => {
    setActiveSupportConversation(null);
  }, []);

  const handleRequestEditChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setRequestEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    },
    [],
  );

  const handleRequestEditSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!requestDialog || requestDialog.mode !== "edit") {
        return;
      }
      if (!tokens?.accessToken) {
        setRequestEditError("Düzenleme için giriş yapmalısınız.");
        return;
      }

      const { request } = requestDialog;
      const scheduleStartRaw = requestEditForm.scheduleStart.trim();
      const scheduleEndRaw = requestEditForm.scheduleEnd.trim();
      const offerPriceRaw = requestEditForm.offerPrice.trim();
      const noteRaw = requestEditForm.note.trim();
      const contactPreferenceRaw = requestEditForm.contactPreference.trim();

      if (scheduleStartRaw && scheduleEndRaw) {
        const startDate = Date.parse(scheduleStartRaw);
        const endDate = Date.parse(scheduleEndRaw);
        if (!Number.isNaN(startDate) && !Number.isNaN(endDate) && endDate < startDate) {
          setRequestEditError("Bitiş tarihi başlangıç tarihinden önce olamaz.");
          return;
        }
      }

      let parsedPrice: number | null = null;
      if (offerPriceRaw.length) {
        const normalizedPrice = Number(offerPriceRaw.replace(/\s+/g, "").replace(",", "."));
        if (!Number.isFinite(normalizedPrice) || normalizedPrice <= 0) {
          setRequestEditError("Lütfen geçerli bir fiyat girin.");
          return;
        }
        parsedPrice = Math.round(normalizedPrice * 100) / 100;
      }

      const updatePayload: Record<string, unknown> = {};
      updatePayload.scheduleStart = scheduleStartRaw.length ? scheduleStartRaw : null;
      updatePayload.scheduleEnd = scheduleEndRaw.length ? scheduleEndRaw : null;
      updatePayload.offerPrice = parsedPrice;
      updatePayload.note = noteRaw.length ? noteRaw : null;

      const currentContactPreference = resolveContactPreference(request.contact);
      if (contactPreferenceRaw !== currentContactPreference) {
        updatePayload.contactPreference = contactPreferenceRaw.length
          ? (contactPreferenceRaw as "phone" | "email")
          : null;
      }

      setIsRequestUpdating(true);
      setRequestEditError(null);
      try {
        const response = await fetch(`/api/v1/quote-requests/${request.id}`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatePayload),
        });
        const payload = (await response.json().catch(() => null)) as { request?: QuoteRequestSummary; message?: string } | null;
        if (!response.ok || !payload?.request) {
          throw new Error(payload?.message ?? "İlan güncellenemedi.");
        }
        const normalized = normalizeQuoteRequest(payload.request);
        setQuoteRequests((prev) => prev.map((item) => (item.id === normalized.id ? normalized : item)));
        setQuoteRequestsError(null);
        setRequestDialog({ request: normalized, mode: "view" });
        showSiteMessage(t("dashboard.listingUpdated"), "success");
      } catch (error) {
        const message = error instanceof Error ? error.message : "İlan güncellenemedi.";
        setRequestEditError(message);
      } finally {
        setIsRequestUpdating(false);
      }
    },
    [normalizeQuoteRequest, requestDialog, requestEditForm, showSiteMessage, tokens?.accessToken],
  );

  const handleRequestOfferDecision = useCallback(
    async (request: QuoteRequestSummary, offer: QuoteOfferSummary, decision: "APPROVED" | "DECLINED") => {
      if (!tokens?.accessToken) {
        showSiteMessage(t("dashboard.loginRequiredForAction"), "info");
        return;
      }
      setRequestOfferAction({ requestId: request.id, offerId: offer.id });
      try {
        const response = await fetch(`/api/v1/offers/${offer.id}/decision`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ decision }),
        });
        const payload = (await response.json().catch(() => null)) as { offer?: { id: string }; message?: string } | null;
        if (!response.ok || !payload?.offer) {
          throw new Error(payload?.message ?? "Teklif güncellenemedi.");
        }
        await loadQuoteRequests();
        if (user?.role === "PROVIDER") {
          await loadProviderOffers();
        }

        if (decision === "APPROVED") {
          showSiteMessage(t("dashboard.listingAwardedToOfferCongratulations"), "success");
        } else {
          showSiteMessage(t("dashboard.offerDeclined"), "info");
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "İşlem gerçekleştirilemedi.";
        showSiteMessage(message, "error");
      } finally {
        setRequestOfferAction(null);
      }
    },
    [loadProviderOffers, loadQuoteRequests, normalizeQuoteRequest, showSiteMessage, tokens?.accessToken, user?.role],
  );

  const formatKeyLabel = useCallback((key: string) => {
    return key
      .replace(/[_-]+/g, " ")
      .replace(/([a-z])([A-Z])/g, (_, lower: string, upper: string) => `${lower} ${upper}`)
      .split(" ")
      .map((segment) => segment.charAt(0).toLocaleUpperCase("tr") + segment.slice(1))
      .join(" ")
      .trim();
  }, []);

  const formatDetailValue = useCallback(
    (value: unknown): ReactNode => {
      if (value === null || value === undefined) {
        return getNotSpecifiedText();
      }
      if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed.length) {
          return getNotSpecifiedText();
        }
        const lower = trimmed.toLowerCase();
        if (lower === "email") {
          return t("auth.email");
        }
        if (lower === "phone") {
          return t("auth.phone");
        }
        return trimmed;
      }
      if (typeof value === "number") {
        return Number.isFinite(value) ? value.toLocaleString("en-CA") : getNotSpecifiedText();
      }
      if (typeof value === "boolean") {
        return value ? t("common.yes") : t("common.no");
      }
      if (value instanceof Date) {
        return formatDateLabel(value.toISOString());
      }
      if (typeof value === "object") {
        if (Array.isArray(value)) {
          if (!value.length) {
            return getNotSpecifiedText();
          }
          return (
            <ul className="dashboard-request-modal__list-bullets">
              {value.map((item, index) => (
                <li key={index}>{formatDetailValue(item)}</li>
              ))}
            </ul>
          );
        }
        const entries = Object.entries(value as Record<string, unknown>);
        if (!entries.length) {
          return getNotSpecifiedText();
        }
        return (
          <dl className="dashboard-request-modal__nested">
            {entries.map(([nestedKey, nestedValue]) => (
              <div key={nestedKey}>
                <dt>{formatKeyLabel(nestedKey)}</dt>
                <dd>{formatDetailValue(nestedValue)}</dd>
              </div>
            ))}
          </dl>
        );
      }
      return String(value);
    },
    [formatDateLabel, formatKeyLabel, getNotSpecifiedText, t],
  );

  const hasRenderableValue = useCallback((value: unknown) => {
    if (value === null || value === undefined) {
      return false;
    }
    if (typeof value === "string") {
      return value.trim().length > 0;
    }
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    if (typeof value === "object") {
      return Object.keys(value as Record<string, unknown>).length > 0;
    }
    return true;
  }, []);

  // Kullanılmayan fonksiyon - gelecekte kullanılabilir
  // const formatMessageBody = useCallback(
  //   (body: string): ReactNode => {
  //     if (!body || typeof body !== "string") {
  //       return body;
  //     }
  //     const trimmed = body.trim();
  //     if (!trimmed.length) {
  //       return "Mesaj içeriği bulunamadı.";
  //     }
  //     // JSON string olup olmadığını kontrol et
  //     if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
  //       try {
  //         const parsed = JSON.parse(trimmed);
  //         if (typeof parsed === "object" && parsed !== null) {
  //           return formatDetailValue(parsed);
  //         }
  //       } catch {
  //         // JSON parse edilemezse normal string olarak göster
  //       }
  //     }
  //     return trimmed;
  //   },
  //   [formatDetailValue],
  // );

const resolveContactPreference = (contact: Record<string, unknown> | null | undefined): string => {
  if (!contact) {
    return "";
  }
  const preference = (contact as Record<string, unknown>)["preference"];
  if (typeof preference === "string") {
    return preference.toLowerCase();
  }
  const legacy = (contact as Record<string, unknown>)["contactPreference"];
  if (typeof legacy === "string") {
    return legacy.toLowerCase();
  }
  return "";
};

const getOfferContactInfo = (offer: {
  contactPreference: string | null;
  contactValue: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
}) => {
  const preference = offer.contactPreference?.toLowerCase() ?? null;
  const fallbackValue =
    preference === "phone"
      ? offer.contactPhone ?? offer.contactValue ?? null
      : preference === "email"
        ? offer.contactEmail ?? offer.contactValue ?? null
        : offer.contactValue ?? offer.contactPhone ?? offer.contactEmail ?? null;

  if (!fallbackValue) {
    return null;
  }

  let label = t("dashboard.contact");
  if (preference === "phone") {
    label = t("dashboard.phone");
  } else if (preference === "email") {
    label = t("auth.email");
  }

  return { label, value: fallbackValue };
};

const handleProviderOfferOpen = useCallback(
  async (offer: OfferSummary) => {
    setProviderOfferDialog(offer);
    // Eğer trackingCode varsa ve quoteRequests'te yoksa, API'den çek
    if (offer.trackingCode && !quoteRequests.find((req) => req.trackingCode === offer.trackingCode)) {
      // quoteRequests listesini yeniden yükle
      void loadQuoteRequests();
      
      // trackingCode ile API'den direkt çek
      if (tokens?.accessToken && offer.trackingCode) {
        try {
          const params = new URLSearchParams();
          params.append("trackingCode", offer.trackingCode);
          const response = await fetch(`/api/v1/quote/show?${params.toString()}`, {
            headers: {
              Authorization: `Bearer ${tokens.accessToken}`,
            },
          });
          if (response.ok) {
            const payload = (await response.json().catch(() => null)) as { request?: QuoteRequestSummary } | null;
            if (payload?.request?.id && /^\d+$/.test(payload.request.id)) {
              const numericId = parseInt(payload.request.id, 10);
              if (!isNaN(numericId) && numericId > 0) {
                const ilanNo = `CA-${numericId}`;
                // Cache'e ekle
                setProviderOfferIlanNoCache((prev) => {
                  const newMap = new Map(prev);
                  if (offer.trackingCode) newMap.set(offer.trackingCode, ilanNo);
                  if (offer.requestId) newMap.set(offer.requestId, ilanNo);
                  return newMap;
                });
              }
            }
          }
        } catch (error) {
          console.error("İlan numarası çekilemedi:", error);
        }
      }
    }
    if (offer.status === "APPROVED") {
      try {
        const contactInfo = getOfferContactInfo(offer);
        if (contactInfo) {
          showSiteMessage(
            `${t("dashboard.fixedPriceAcceptedContactOwner")} ${contactInfo.label}: ${contactInfo.value}`,
            "success",
          );
        } else {
          showSiteMessage(t("dashboard.fixedPriceAcceptedContactOwner"), "success");
        }
      } catch (error) {
        console.error("Error getting contact info:", error);
        showSiteMessage(t("dashboard.fixedPriceAcceptedContactOwner"), "success");
      }
    }
  },
  [showSiteMessage, quoteRequests, loadQuoteRequests, tokens?.accessToken, setProviderOfferIlanNoCache],
);

  const handleProviderOfferClose = useCallback(() => {
    setProviderOfferDialog(null);
    setIsProviderRequoting(false);
  }, []);

  const handleProviderRequoteAmountChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    setProviderRequoteDialog((prev) => (prev ? { ...prev, amount: value } : prev));
    setProviderRequoteError(null);
  }, []);

  const handleProviderRequoteClose = useCallback(() => {
    if (isProviderRequoting) {
      return;
    }
    setProviderRequoteDialog(null);
    setProviderRequoteError(null);
  }, [isProviderRequoting]);

  const submitProviderOfferRequote = useCallback(
    async (offer: OfferSummary, amountValue: number) => {
      if (!tokens?.accessToken) {
        showSiteMessage(t("dashboard.loginRequiredForNewOffer"), "info");
        return;
      }

      setIsProviderRequoting(true);
      try {
        const response = await fetch("/api/v1/offers", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            requestId: offer.requestId,
            amount: amountValue,
            currency: offer.currency ?? "CAD",
          }),
        });
        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { message?: string } | null;
                            const errorMessage = payload?.message ?? t("dashboard.offerSendFailed");
                            // Backend'den gelen Türkçe hata mesajlarını çeviri anahtarlarına map et
                            if (errorMessage === "Bu ilana ait bekleyen teklifiniz varken yeni teklif veremezsiniz.") {
                              throw new Error(t("dashboard.offerCannotBeSubmittedPending"));
                            }
                            throw new Error(errorMessage);
                          }

        showSiteMessage(t("dashboard.offerUpdated"), "success");
        setProviderRequoteDialog(null);
        setProviderRequoteError(null);
        setProviderOfferDialog(null);
        await loadProviderOffers();
        await loadOpportunities({ silent: true });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Teklif gönderilemedi.";
        setProviderRequoteError(message);
      } finally {
        setIsProviderRequoting(false);
      }
    },
    [loadOpportunities, loadProviderOffers, showSiteMessage, tokens?.accessToken],
  );

  const handleProviderOfferRequoteFromCard = useCallback(
    (offer: OfferSummary, event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      if (offer.status === "APPROVED") {
        return;
      }
      setProviderRequoteDialog({
        offer,
        amount: offer.amount ? offer.amount.toString() : "",
      });
      setProviderRequoteError(null);
    },
    [],
  );

  const handleProviderOfferRequoteFromModal = useCallback(() => {
    if (!providerOfferDialog || providerOfferDialog.status === "APPROVED") {
      return;
    }
    setProviderRequoteDialog({
      offer: providerOfferDialog,
      amount: providerOfferDialog.amount ? providerOfferDialog.amount.toString() : "",
    });
    setProviderRequoteError(null);
    setProviderOfferDialog(null);
  }, [providerOfferDialog]);

  const handleProviderRequoteSubmit = useCallback(async () => {
    if (!providerRequoteDialog) {
      return;
    }
    const normalized = providerRequoteDialog.amount.replace(",", ".").trim();
    if (!normalized.length) {
      setProviderRequoteError("Lütfen geçerli bir tutar girin.");
      return;
    }
    const numericValue = Number(normalized);
    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      setProviderRequoteError("Lütfen geçerli bir tutar girin.");
      return;
    }

    await submitProviderOfferRequote(providerRequoteDialog.offer, numericValue);
  }, [providerRequoteDialog, submitProviderOfferRequote]);

  const handleQuoteToggle = useCallback(
    async (quote: QuoteRequestSummary, nextActive: boolean) => {
      if (!tokens?.accessToken) {
        showSiteMessage(t("dashboard.loginRequiredForAction"), "info");
        return;
      }
      setTogglingQuoteId(quote.id);
      try {
        const response = await fetch(`/api/v1/quote-requests/${quote.id}/status`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ active: nextActive }),
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { message?: string } | null;
          throw new Error(payload?.message ?? "İlan durumu güncellenemedi.");
        }

        const data = (await response.json()) as { request?: QuoteRequestSummary };
        if (data.request) {
          const normalized = normalizeQuoteRequest(data.request);
          setQuoteRequests((prev) => prev.map((item) => (item.id === quote.id ? normalized : item)));
          setQuoteRequestsError(null);
          showSiteMessage(nextActive ? t("dashboard.listingActivated") : t("dashboard.listingDeactivated"), "success");
        } else {
          throw new Error("Yanıt işlenemedi.");
        }
      } catch (error) {
        console.error("İlan durumu güncellenemedi", error);
        setQuoteRequestsError(error instanceof Error ? error.message : "İşlem gerçekleştirilemedi.");
      } finally {
        setTogglingQuoteId(null);
      }
    },
    [normalizeQuoteRequest, showSiteMessage, tokens?.accessToken],
  );

  const activeRequestDialog = requestDialog?.request ?? null;
  
  // Provider ise sadece kendi tekliflerini göster
  const filteredRequestOffers = useMemo(() => {
    if (!activeRequestDialog?.offers) return [];
    return activeRequestDialog.offers.filter((offer) => {
      if (user?.role === "PROVIDER" && offer.providerId) {
        return offer.providerId === user.id;
      }
      return true; // Customer veya providerId yoksa tüm teklifleri göster
    });
  }, [activeRequestDialog?.offers, user?.role, user?.id]);
  
  // Check if request has an approved offer
  const hasApprovedOffer = useMemo(() => {
    if (!activeRequestDialog?.offers) return false;
    return activeRequestDialog.offers.some((offer) => offer.status === "APPROVED");
  }, [activeRequestDialog?.offers]);
  const isRequestEditMode = requestDialog?.mode === "edit";
  const messageOfferInfo = requestDialog?.messageOfferInfo;
  // İletişim bilgilerini filtrele - PROVIDER ise ve teklif onaylanmamışsa gösterme
  const requestContactEntries = useMemo(() => {
    if (!activeRequestDialog?.contact) {
      return [];
    }
    
    // CUSTOMER ise her zaman göster
    if (user?.role === "CUSTOMER") {
      return Object.entries(activeRequestDialog.contact).filter(([, value]) => hasRenderableValue(value));
    }
    
    // PROVIDER ise, teklif onaylanmışsa göster
    if (user?.role === "PROVIDER") {
      // Kullanıcının bu ilana teklif verip vermediğini ve onaylanıp onaylanmadığını kontrol et
      const userOfferForRequest = activeRequestDialog.id
        ? providerOffers.find((offer) => offer.requestId === activeRequestDialog.id)
        : null;
      const isOfferApproved = userOfferForRequest?.status === "APPROVED";
      
      // Eğer teklif onaylanmamışsa, iletişim bilgilerini gösterme
      if (!isOfferApproved) {
        return [];
      }
    }
    
    return Object.entries(activeRequestDialog.contact).filter(([, value]) => hasRenderableValue(value));
  }, [activeRequestDialog?.contact, activeRequestDialog?.id, user?.role, providerOffers]);
  
  // İletişim bilgilerinin gizli olup olmadığını kontrol et
  const isRequestContactHidden = useMemo(() => {
    if (!activeRequestDialog) {
      return false;
    }
    // rawPayload veya contact objesinde contactVisibility kontrolü
    const contactObj = activeRequestDialog.contact;
    if (contactObj && typeof contactObj === "object" && "contactVisibility" in contactObj) {
      return contactObj.contactVisibility === "hide";
    }
    // Eğer contact.preference varsa ama phone ve email yoksa, gizli olabilir
    if (contactObj && typeof contactObj === "object") {
      const hasPreference = "preference" in contactObj && contactObj.preference;
      const hasPhone = "phone" in contactObj && contactObj.phone;
      const hasEmail = "email" in contactObj && contactObj.email;
      // Eğer tercih var ama telefon ve email yoksa, gizli olabilir
      if (hasPreference && !hasPhone && !hasEmail) {
        return true;
      }
    }
    return false;
  }, [activeRequestDialog]);
  const requestAddressEntries = activeRequestDialog?.address
    ? Object.entries(activeRequestDialog.address).filter(([, value]) => hasRenderableValue(value))
    : [];
  const requestFieldEntries = activeRequestDialog?.fields
    ? Object.entries(activeRequestDialog.fields).filter(
        ([key, value]) => !REQUEST_FIELD_OMIT_KEYS.has(key) && hasRenderableValue(value),
      )
    : [];
  const requestScheduleLabel = activeRequestDialog
    ? (() => {
        const parts = [activeRequestDialog.scheduleStart, activeRequestDialog.scheduleEnd]
          .filter((value): value is string => Boolean(value))
          .map((value) => formatDateLabel(value));
        if (!parts.length) {
          return getNotSpecifiedText();
        }
        return parts.filter((value, index, array) => !index || value !== array[index - 1]).join(" – ");
      })()
    : getNotSpecifiedText();
  const requestOfferPriceLabel = formatCurrency(activeRequestDialog?.offerPrice ?? null);
  const requestListingTitle = activeRequestDialog
    ? translateServiceName(
        activeRequestDialog.serviceLabel ??
        activeRequestDialog.serviceRequest?.title ??
        activeRequestDialog.categoryLabel ??
        t("dashboard.serviceRequestFallback")
      )
    : "";
  const requestStatusLabel = activeRequestDialog ? formatRequestStatus(activeRequestDialog.status) : "";
  const isDeclinedOfferPopup = messageOfferInfo?.isDeclined ?? false;
  const requestModalContentClass = isRequestEditMode
    ? "dashboard-message-modal__content"
    : `dashboard-message-modal__content dashboard-message-modal__content--request${isDeclinedOfferPopup ? " dashboard-message-modal__content--request-declined" : ""}`;
  const providerOfferAmountLabel = providerOfferDialog ? formatCurrency(providerOfferDialog.amount) : "";
  const providerOfferStatusLabel = providerOfferDialog ? formatOfferStatus(providerOfferDialog.status) : "";
  const providerOfferSubmittedLabel = providerOfferDialog?.submittedAt
    ? formatDateLabel(providerOfferDialog.submittedAt)
    : getNotSpecifiedText();
  const providerOfferRequestStatusLabel = providerOfferDialog?.requestStatus
    ? formatServiceRequestStatus(providerOfferDialog.requestStatus)
    : getNotSpecifiedText();
  
  // Provider offer için ilan numarasını hesaplayan helper fonksiyon
  const getOfferIlanNo = useCallback((offer: OfferSummary | null): string | null => {
    if (!offer) return null;
    
    // Önce trackingCode'u kontrol et - trackingCode varsa her zaman orijinal formatını göster
    // requestNumberMap'te trackingCode key'i ile bir değer olsa bile, trackingCode'u öncelikli göster
    if (offer.trackingCode && offer.trackingCode.trim()) {
      const trimmedTrackingCode = offer.trackingCode.trim();
      // trackingCode'u direkt göster (orijinal formatı koru)
      // CA- ile başlıyorsa direkt göster, değilse CA- ekle
      if (trimmedTrackingCode.startsWith("CA-")) {
        return trimmedTrackingCode;
      } else {
        return `CA-${trimmedTrackingCode}`;
      }
    }
    
    // trackingCode yoksa requestId ile dene
    if (offer.requestId) {
      const ilanNo = requestNumberMap.get(offer.requestId);
      if (ilanNo) return ilanNo;
    }
    
    // Son olarak quoteRequests'te ara
    if (offer.requestId) {
      const relatedRequest = quoteRequests.find((req) => 
          req.id === offer.requestId ||
          req.serviceRequest?.id === offer.requestId ||
          String(req.serviceRequest?.id) === String(offer.requestId)
      );
      if (relatedRequest?.id && /^\d+$/.test(relatedRequest.id)) {
        const numericId = parseInt(relatedRequest.id, 10);
        if (!isNaN(numericId) && numericId > 0) {
          return `CA-${numericId}`;
        }
      }
    }
    
    // Eğer hala bulunamadıysa, cache'den kontrol et
    if (offer.requestId && providerOfferIlanNoCache.has(offer.requestId)) {
      return providerOfferIlanNoCache.get(offer.requestId) ?? null;
    }
    
    return null;
  }, [requestNumberMap, quoteRequests, providerOfferIlanNoCache]);
  
  // Provider offer dialog için ilan numarasını hesapla
  const providerOfferIlanNo = useMemo(() => {
    return getOfferIlanNo(providerOfferDialog);
  }, [providerOfferDialog, getOfferIlanNo]);
  const providerOfferNormalizedRequestStatus = (providerOfferDialog?.requestStatus ??
    providerOfferDialog?.requestDetails?.status ??
    ""
  )
    .toString()
    .toUpperCase();
  // awardedOfferId var ve bu offer'ın kendi ID'si değilse, başka bir sağlayıcıya verilmiş demektir
  const hasAwardedOfferId = providerOfferDialog?.metrics?.awardedOfferId && 
    providerOfferDialog.metrics.awardedOfferId !== providerOfferDialog?.id;
  // awardedProviderId var ve bu kullanıcının ID'si değilse, başka bir sağlayıcıya verilmiş demektir
  const hasAwardedProviderId = providerOfferDialog?.metrics?.awardedProviderId && 
    user?.id && 
    providerOfferDialog.metrics.awardedProviderId !== user.id;
  const isRequestClosed = ["COMPLETED", "CLOSED"].includes(providerOfferNormalizedRequestStatus);
  const providerOfferIsJobAwardedElsewhere =
    providerOfferDialog !== null &&
    providerOfferDialog.status !== "APPROVED" &&
    (isRequestClosed || hasAwardedOfferId || hasAwardedProviderId);
  const providerOfferJobAwardedMessage = providerOfferIsJobAwardedElsewhere
    ? t("dashboard.anotherProviderSelected")
    : null;
  const providerOfferDeclinedNote = providerOfferDialog
    ? (() => {
        const base =
          providerOfferDialog.message && providerOfferDialog.message.trim().length
            ? providerOfferDialog.message.trim()
            : t("dashboard.offerNotAccepted");
        const offerLabel = t("dashboard.yourOffer");
        const amountSnippet = providerOfferAmountLabel ? ` ${offerLabel}: ${providerOfferAmountLabel}` : "";
        return `${base}${amountSnippet}`;
      })()
    : null;
  const providerOfferNote =
    providerOfferDialog?.status === "DECLINED"
      ? providerOfferDeclinedNote ?? t("dashboard.offerNotAccepted")
      : providerOfferDialog?.message ?? t("dashboard.noNoteFound");
  const providerOfferContactInfo =
    providerOfferDialog && providerOfferDialog.status === "APPROVED"
      ? getOfferContactInfo(providerOfferDialog)
      : null;
  const providerOfferRequestDetails = providerOfferDialog?.requestDetails ?? null;
  const providerOfferRequestScheduleLabel = providerOfferRequestDetails
    ? [providerOfferRequestDetails.scheduleStart, providerOfferRequestDetails.scheduleEnd]
        .filter((value): value is string => Boolean(value))
        .map((value) => formatDateLabel(value))
        .filter((value, index, array) => !index || value !== array[index - 1])
        .join(" – ")
    : t("dashboard.notSpecified");
  const providerOfferRequestAddressEntries = providerOfferRequestDetails?.address
    ? Object.entries(providerOfferRequestDetails.address).filter(([, value]) => hasRenderableValue(value))
    : [];
  const providerOfferRequestFieldEntries =
    providerOfferRequestDetails?.fields && typeof providerOfferRequestDetails.fields === "object"
      ? Object.entries(providerOfferRequestDetails.fields)
      : [];
  const renderedAwardedRequestIds = new Set<string>();

  // Sayfa render hatası durumunda fallback UI göster
  if (pageError) {
    return (
      <div style={{ 
        padding: "40px 20px", 
        fontFamily: "sans-serif",
        maxWidth: "800px",
        margin: "0 auto",
        textAlign: "center"
      }}>
        <h1 style={{ color: "#ef4444", marginBottom: "20px" }}>
          Sayfa Yüklenirken Hata Oluştu
        </h1>
        <p style={{ marginBottom: "20px", color: "#6b7280" }}>
          {pageError.message || "Sayfa yüklenirken bir hata oluştu. Lütfen sayfayı yenileyin."}
        </p>
        <button
          onClick={() => {
            setPageError(null);
            window.location.reload();
          }}
          style={{
            padding: "10px 20px",
            fontSize: "16px",
            fontWeight: "600",
            background: "#3b82f6",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            marginRight: "10px",
          }}
        >
          Sayfayı Yenile
        </button>
        <button
          onClick={() => setPageError(null)}
          style={{
            padding: "10px 20px",
            fontSize: "16px",
            fontWeight: "600",
            background: "#6b7280",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Tekrar Dene
        </button>
      </div>
    );
  }

  // Sayfa render - hata yakalama ErrorBoundary ile yapılıyor (main.tsx)
  return (
      <div className="user-dashboard">
      <header className="dashboard-header" style={{ position: "relative", marginTop: 0, paddingTop: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 20px", backgroundColor: "#fff", borderBottom: "1px solid #e2e8f0", marginTop: 0 }}>
          <div className="language-selector--mobile-compact">
            <LanguageSelector reverse={true} />
          </div>
          <a href="/" className="logo" aria-label="CanadaWork" style={{ position: "absolute", left: "50%", transform: "translateX(-44%)", display: "flex", alignItems: "center", gap: "12px" }}>
            <img 
              src="/images/canada-flag.png" 
              alt={t("dashboard.canadaFlag")} 
              className="logo-flag"
              style={{ marginRight: "0" }}
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = 'none';
                const emoji = document.createElement('span');
                emoji.textContent = '🇨🇦';
                emoji.className = 'logo-flag';
                target.parentNode?.insertBefore(emoji, target);
              }}
            />
            <span style={{ margin: "0 8px" }}>CanadaWork</span>
            <img 
              src="/images/canada-flag.png" 
              alt={t("dashboard.canadaFlag")} 
              className="logo-flag logo-flag-right"
              style={{ marginLeft: "0" }}
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = 'none';
                const emoji = document.createElement('span');
                emoji.textContent = '🇨🇦';
                emoji.className = 'logo-flag logo-flag-right';
                target.parentNode?.insertBefore(emoji, target);
              }}
            />
          </a>
          <LanguageSelector />
        </div>
        <nav>
          <ul className="nav-categories" aria-label={t("dashboard.serviceCategories")}>
            {getNavLinks(t).map((link) => {
              const iconKey = pathToServiceIconKey[link.href];
              const icon = iconKey ? serviceIcons[iconKey] : null;
              const color = serviceIconColors[link.href] || "#6366F1";
              const isActive = typeof window !== "undefined" && window.location.pathname === link.href;
              
              return (
              <li key={link.href}>
                  <a 
                    href={link.href} 
                    className={`service-item ${isActive ? "active" : ""}`}
                  >
                    {icon && (
                      <div 
                        className="icon-circle"
                        style={{
                          background: isActive ? "#EF4444" : color
                        }}
                      >
                        {icon.emoji}
                      </div>
                    )}
                    <div className="service-name">{link.label}</div>
                  </a>
              </li>
              );
            })}
          </ul>
          <div className="nav-links nav-links--compact">
            <a className="btn-offer" href="/fiyat-teklifi">
              {t("dashboard.getQuote")}
            </a>
            <button type="button" className="btn-login" onClick={logout}>
              {t("dashboard.logOut")}
            </button>
            <a className="btn-account" href="/uye-paneli">
              {t("dashboard.myAccount")}
            </a>
          </div>
        </nav>
      </header>

      {siteMessage ? (
        <div className={`site-message-popup site-message-popup--${siteMessage.tone}`} role="status">
          <p>{siteMessage.text}</p>
          <button type="button" onClick={() => setSiteMessage(null)} aria-label={t("dashboard.closeMessage")}>
            ×
          </button>
        </div>
      ) : null}

      <div className="user-dashboard__body">
        <aside className="dashboard-sidebar">
          <div className="dashboard-sidebar__menu">
            <ul>
              {sidebarMenuItems.map((item) => (
                <li key={item.key} className={item.key === activeSection ? "is-active" : undefined}>
                  <button type="button" onClick={() => setActiveSection(item.key)}>
                    <span className="dashboard-sidebar__icon" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.key === "requests" ? t("dashboard.myListings") :
                      item.key === "opportunities" ? t("dashboard.opportunities") :
                      item.key === "offers" ? t("dashboard.myOffers") :
                      item.key === "wins" ? t("dashboard.myWins") :
                      item.key === "services" ? t("dashboard.myServices") :
                      item.key === "messages" ? t("dashboard.myMessages") :
                      item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            className={`dashboard-sidebar__settings${activeSection === "settings" ? " is-active" : ""}`}
            onClick={() => setActiveSection("settings")}
          >
            <span className="dashboard-sidebar__icon" aria-hidden="true">
              ⚙️
            </span>
            <span>{t("dashboard.settings")}</span>
          </button>
        </aside>

        <main className="dashboard-main">
          <div className="dashboard-main__welcome">
            <button
              type="button"
              className={`dashboard-main__avatar${profileImageUrl ? " has-image" : ""}`}
              onClick={handleAvatarClick}
              aria-label={t("dashboard.updateProfilePicture")}
            >
              {profileImageUrl ? (
                <img 
                  src={profileImageUrl.startsWith("data:") ? profileImageUrl : `${profileImageUrl}?t=${Date.now()}`}
                  alt={t("dashboard.userProfileImage")}
                  key={profileImageKey}
                  onError={(e) => {
                    // Resim yüklenemezse tekrar dene veya fallback göster
                    console.warn("🟢 Profile image failed to load:", profileImageUrl?.substring(0, 50));
                    const img = e.currentTarget;
                    const currentSrc = img.src;
                    // Base64 data URL ise cache busting ekleme
                    if (currentSrc.startsWith("data:")) {
                      // Base64 data URL yüklenemezse, görüntüyü gizle
                      img.style.display = "none";
                    } else if (!currentSrc.includes("?t=")) {
                      // Cache busting ekle ve tekrar dene
                      img.src = `${currentSrc}?t=${Date.now()}`;
                    } else {
                      // Zaten cache busting var, sadece görüntüyü gizle
                      img.style.display = "none";
                    }
                  }}
                  onLoad={() => {
                    // Resim başarıyla yüklendiğinde cache'i güncelle
                    setProfileImageKey(prev => prev);
                  }}
                />
              ) : (
                <span aria-hidden="true">
                  {user?.profile?.firstName?.[0] ?? user?.email?.[0]?.toUpperCase() ?? "U"}
                </span>
              )}
              <span className="dashboard-main__avatar-overlay">{t("dashboard.uploadProfilePicture")}</span>
            </button>
            <input
              type="file"
              accept="image/*"
              onChange={handleProfileImage}
              ref={profileImageInputRef}
              className="dashboard-main__avatar-input"
            />
            <span className="dashboard-main__greeting">{t("dashboard.welcome")}</span>, <span className="dashboard-main__user-name">{displayName}</span>
            {currentUserProfile && currentUserProfile.totalRating > 0 && (
              <button
                type="button"
                onClick={() => setShowReviewsModal(true)}
                style={{
                  marginLeft: "8px",
                  padding: "6px 14.4px",
                  fontSize: "19.2px",
                  fontWeight: "700",
                  color: "#f59e0b",
                  background: "#dcfce7",
                  border: "1px solid #86efac",
                  borderRadius: "8px",
                  cursor: "pointer",
                  display: "inline-flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "2px",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#bbf7d0";
                  e.currentTarget.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#dcfce7";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <span style={{ fontSize: "11px", fontWeight: "600", color: "#059669", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  {t("dashboard.reviews")}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  ⭐ {currentUserProfile.totalRating}
                </span>
              </button>
            )}
            <div className="dashboard-main__search">
              <label htmlFor="dashboard-search-input" className="sr-only">
                {t("dashboard.searchListings")}
              </label>
              <input
                id="dashboard-search-input"
                type="text"
                className="dashboard-main__search-input"
                placeholder={t("dashboard.searchListings")}
                value={searchQuery}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchQuery(value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setSearchQuery("");
                    e.currentTarget.blur();
                  }
                }}
              />
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="dashboard-main__search-clear"
                  aria-label={t("dashboard.clearSearch")}
                  style={{
                    position: "absolute",
                    right: activeSection === "services" ? "180px" : "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "18px",
                    color: "#94a3b8",
                    padding: "4px 8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ×
                </button>
              )}
              {activeSection === "services" && (
                <button
                  type="button"
                  className="dashboard-services__add dashboard-services__add--inline"
                  onClick={handleServiceModalOpen}
                >
                  {t("services.addNewService")}
                </button>
              )}
            </div>
          </div>
          {activeSection === "requests" ? (
            <section className="dashboard-requests">
              {quoteRequestsError ? (
                <div className="dashboard-requests__state dashboard-requests__state--error" role="alert">
                  {quoteRequestsError}
                </div>
              ) : quoteRequestsLoading ? (
                <div className="dashboard-requests__state" aria-live="polite">
                  {t("dashboard.loadingListings")}
                </div>
              ) : quoteRequests.length ? (
                <div className="dashboard-requests__list">
                  {sortedQuoteRequests.map((request) => {
                    const scheduleLabel =
                      request.scheduleStart || request.scheduleEnd
                        ? [formatDateLabel(request.scheduleStart), formatDateLabel(request.scheduleEnd)]
                            .filter((value, index, array) => !index || value !== array[index - 1])
                            .join(" – ")
                        : getNotSpecifiedText();
                    const offerPriceLabel = formatCurrency(
                      typeof request.offerPrice === "number" ? request.offerPrice : null,
                    );
                    const offersList = request.offers ?? [];
                    const hasOffers = offersList.length > 0;
                    const hasApprovedOffer = offersList.some((offer) => offer.status === "APPROVED");
                    const hasPendingOffer = offersList.some((offer) =>
                      ["SUBMITTED", "UNDER_REVIEW"].includes(offer.status),
                    );
                    const isActiveRequest =
                      request.status !== "PAUSED" &&
                      request.status !== "COMPLETED" &&
                      request.status !== "CANCELLED";
                    // İlan verenin adı soyadı (backend'den geliyor)
                    const customerName = request.customerName || t("dashboard.user");
                    let cardToneClass: string;
                    if (request.status === "CANCELLED") {
                      cardToneClass = "is-cancelled";
                    } else if (hasApprovedOffer || request.status === "COMPLETED") {
                      cardToneClass = "is-completed";
                    } else if (request.status === "PAUSED") {
                      cardToneClass = "is-paused";
                    } else if (hasPendingOffer) {
                      cardToneClass = "has-offers";
                    } else {
                      cardToneClass = "is-idle";
                    }
                    const listingTitle = translateServiceName(
                      request.serviceLabel ??
                      request.serviceRequest?.title ??
                      request.categoryLabel ??
                      t("dashboard.serviceRequest")
                    );
                    const jobFields = request.fields ?? null;
                    const jobPayType =
                      jobFields && typeof jobFields["ucret_tipi"] === "string"
                        ? (jobFields["ucret_tipi"] as string).toString().toLowerCase()
                        : null;
                    const jobHourlyLabel =
                      jobPayType === "saatlik"
                        ? (() => {
                            const min = jobFields ? parseNumericValue(jobFields["ucret_min"]) : null;
                            const max = jobFields ? parseNumericValue(jobFields["ucret_max"]) : null;
                            if (min === null && max === null) {
                              return null;
                            }
                            if (min !== null && max !== null && min !== max) {
                              return `${formatCurrency(min)} - ${formatCurrency(max)}`;
                            }
                            const single = min ?? max;
                            return single !== null ? formatCurrency(single) : null;
                          })()
                        : null;
                    const statusBadgeLabel =
                      request.status === "CANCELLED"
                        ? t("dashboard.cancelled")
                        : request.status === "PAUSED"
                          ? t("dashboard.paused")
                          : request.status === "COMPLETED" || hasApprovedOffer
                            ? t("dashboard.approved")
                            : hasPendingOffer
                              ? t("dashboard.hasOffers")
                              : t("dashboard.pending");
                    const toggleLabel = togglingQuoteId === request.id
                      ? t("dashboard.updating")
                      : isActiveRequest
                        ? t("dashboard.makeInactive")
                        : t("dashboard.makeActive");
                    return (
                      <article key={request.id} className={`dashboard-request-card ${cardToneClass}`}>
                        <div className="dashboard-request-card__status-badge">
                          <span>{statusBadgeLabel}</span>
                          <small>{t("dashboard.numberOfOffers")} {offersList.length}</small>
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              const trackingCode = request.trackingCode || requestNumberMap.get(request.id);
                              await handleShareListing(trackingCode, request.id, listingTitle, undefined, request);
                            }}
                            title="Share"
                            style={{
                              background: "none",
                              border: "1px solid #3b82f6",
                              color: "#3b82f6",
                              cursor: "pointer",
                              padding: "4px 8px",
                              fontSize: "12px",
                              fontWeight: "600",
                              borderRadius: "8px",
                              transition: "all 0.2s",
                              marginLeft: "8px",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "#eff6ff";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "transparent";
                            }}
                          >
                            Share
                          </button>
                          </div>
                        <dl className="dashboard-request-card__details">
                          <div>
                            <dt>{t("dashboard.title")}</dt>
                            <dd>{listingTitle}</dd>
                          </div>
                          <div>
                            <dt>{t("dashboard.customerPreference")}</dt>
                            <dd>{formatOfferType(request.offerType)}</dd>
                          </div>
                          <div>
                            <dt>{t("dashboard.budget")}</dt>
                            <dd>{offerPriceLabel}</dd>
                          </div>
                          {jobHourlyLabel ? (
                            <div>
                              <dt>{t("dashboard.hourlyRate")}</dt>
                              <dd>{jobHourlyLabel}</dd>
                            </div>
                          ) : null}
                        </dl>
                        <div className="dashboard-request-card__meta">
                          <span>{t("dashboard.created")}: {formatDateLabel(request.createdAt)}</span>
                          <span>{t("dashboard.plannedDate")}: {scheduleLabel}</span>
                          <span>{t("dashboard.adNo")} {(() => {
                            // Önce trackingCode'u kontrol et - trackingCode varsa her zaman orijinal formatını göster
                            if (request.trackingCode && request.trackingCode.trim()) {
                              const trimmedTrackingCode = request.trackingCode.trim();
                              // CA- ile başlıyorsa direkt göster, değilse CA- ekle
                              if (trimmedTrackingCode.startsWith("CA-")) {
                                return trimmedTrackingCode;
                              } else {
                                return `CA-${trimmedTrackingCode}`;
                              }
                            }
                            // trackingCode yoksa requestNumberMap'e bak
                            const number = requestNumberMap.get(request.id);
                            if (number) return number;
                            return getNotSpecifiedText();
                          })()}</span>
                          <span>{t("dashboard.userLabel")}: {customerName}</span>
                        </div>
                        <div className="dashboard-request-card__offers" aria-label={t("dashboard.receivedOffers")}>
                          {hasOffers ? (
                            offersList.map((offer) => {
                              const canDecide = ["SUBMITTED", "UNDER_REVIEW"].includes(offer.status);
                              const isProcessing =
                                requestOfferAction?.offerId === offer.id && requestOfferAction.requestId === request.id;
                              const providerLabel = offer.providerName ?? getUnknownText(t);
                              return (
                                <div key={offer.id} className="dashboard-request-card__offer-row">
                                  <span className="dashboard-request-card__offer-provider">
                                    {offer.providerName && offer.providerId ? (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          e.preventDefault();
                                          console.log("Provider clicked:", {
                                            providerId: offer.providerId,
                                            providerName: offer.providerName,
                                          });
                                          setUserProfileDialog({
                                            userId: offer.providerId,
                                            userName: offer.providerName,
                                          });
                                        }}
                                        style={{
                                          background: "none",
                                          border: "none",
                                          color: "#3b82f6",
                                          cursor: "pointer",
                                          textDecoration: "underline",
                                          padding: 0,
                                          fontSize: "inherit",
                                          fontFamily: "inherit",
                                        }}
                                      >
                                        {offer.providerName}
                                      </button>
                                    ) : (
                                      providerLabel
                                    )}
                                  </span>
                                  <span className="dashboard-request-card__offer-amount">
                                    {formatCurrency(offer.amount)}
                                  </span>
                                  <span
                                    className={`dashboard-request-card__offer-status status-${offer.status.toLowerCase()}`}
                                  >
                                    {formatOfferStatus(offer.status)}
                                  </span>
                                  {canDecide ? (
                                    <div className="dashboard-request-card__offer-actions">
                                      <button
                                        type="button"
                                        onClick={() => handleRequestOfferDecision(request, offer, "DECLINED")}
                                        disabled={isProcessing}
                                        className="dashboard-request-card__offer-decline"
                                      >
                                        {isProcessing ? t("dashboard.processing") : t("dashboard.decline")}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleRequestOfferDecision(request, offer, "APPROVED")}
                                        disabled={isProcessing}
                                        className="dashboard-request-card__offer-approve"
                                      >
                                        {isProcessing ? t("dashboard.processing") : t("dashboard.accept")}
                                      </button>
                                    </div>
                                  ) : null}
                            </div>
                              );
                            })
                          ) : (
                            <div className="dashboard-request-card__offer-empty">{t("dashboard.noOffersYet")}</div>
                          )}
                        </div>
                        <div className="dashboard-request-card__actions">
                          <button
                            type="button"
                            className="dashboard-request-card__action"
                            onClick={() => handleRequestDetailOpen(request)}
                          >
                            {t("dashboard.offerDetails")}
                          </button>
                          <button
                            type="button"
                            className="dashboard-request-card__action"
                            onClick={() => handleRequestEditOpen(request)}
                          >
                            {t("dashboard.edit")}
                          </button>
                          <button
                            type="button"
                            className="dashboard-request-card__toggle"
                            onClick={() => handleQuoteToggle(request, !isActiveRequest)}
                            disabled={togglingQuoteId === request.id}
                          >
                            {toggleLabel}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="dashboard-empty dashboard-empty--inline">
                  <div className="dashboard-empty__icon" aria-hidden="true">
                    🗂️
                  </div>
                  <h3>{t("dashboard.noListings")}</h3>
                  <p>{t("dashboard.noListingsDescription")}</p>
                  <a className="dashboard-empty__action" href="/fiyat-teklifi">
                    {t("dashboard.createFirstListing")}
                  </a>
                </div>
              )}
            </section>
          ) : activeSection === "offers" ? (
            <section className="provider-offers">
              {providerOffersError ? (
                <div className="provider-offers__state provider-offers__state--error" role="alert">
                  {providerOffersError}
                </div>
              ) : providerOffersLoading ? (
                <div className="provider-offers__state" aria-live="polite">
                  {t("dashboard.loadingOffers")}
                </div>
              ) : providerOffers.length ? (
                filteredProviderOffers.length > 0 ? (
                <div className="provider-offers__grid">
                    {filteredProviderOffers.map((offer) => {
                    const statusClass = `provider-offer-card__status status-${offer.status.toLowerCase()}`;
                    const cardToneClass =
                      offer.status === "APPROVED"
                        ? "is-approved"
                        : offer.status === "DECLINED"
                          ? "is-declined"
                          : "is-pending";
                    const amountLabel = formatCurrency(offer.amount);
                    const contactInfo = getOfferContactInfo(offer);
                    const isOfferApproved = offer.status === "APPROVED";
                    const normalizedRequestStatus = (offer.requestStatus ?? offer.requestDetails?.status ?? "")
                      .toString()
                      .toUpperCase();
                    const isRequestClosed = ["COMPLETED", "CLOSED"].includes(normalizedRequestStatus);
                    // awardedOfferId var ve bu offer'ın kendi ID'si değilse, başka bir sağlayıcıya verilmiş demektir
                    const hasAwardedOfferId = offer.metrics?.awardedOfferId && offer.metrics.awardedOfferId !== offer.id;
                    // awardedProviderId var ve bu kullanıcının ID'si değilse, başka bir sağlayıcıya verilmiş demektir
                    const hasAwardedProviderId = offer.metrics?.awardedProviderId && 
                      user?.id && 
                      offer.metrics.awardedProviderId !== user.id;
                    const isJobAwardedElsewhere = (isRequestClosed && !isOfferApproved) || hasAwardedOfferId || hasAwardedProviderId;
                    const jobAwardedMessage = isJobAwardedElsewhere
                      ? t("dashboard.jobAwardedToAnotherProvider")
                      : null;
                    const awardedAmountLabel =
                      typeof offer.metrics?.awardedAmount === "number"
                        ? formatCurrency(offer.metrics.awardedAmount)
                        : offer.requestDetails?.offerPrice
                          ? formatCurrency(offer.requestDetails.offerPrice)
                          : null;
                    const requestId = offer.requestId;
                    const jobHourlyLabel = (() => {
                      if (!isRecord(offer.requestDetails?.fields)) {
                        return null;
                      }
                      const fieldsRecord = offer.requestDetails.fields as Record<string, unknown>;
                      const payType =
                        typeof fieldsRecord.ucret_tipi === "string"
                          ? fieldsRecord.ucret_tipi.toString().toLowerCase()
                          : null;
                      if (payType !== "saatlik") {
                        return null;
                      }
                      const min = parseNumericValue(fieldsRecord.ucret_min);
                      const max = parseNumericValue(fieldsRecord.ucret_max);
                      if (min === null && max === null) {
                        return null;
                      }
                      if (min !== null && max !== null && min !== max) {
                        return `${formatCurrency(min)} - ${formatCurrency(max)}`;
                      }
                      const single = min ?? max;
                      return single !== null ? formatCurrency(single) : null;
                    })();
                    const declinedNoteText = (() => {
                      const base =
                        offer.message && offer.message.trim().length
                          ? offer.message.trim()
                          : t("dashboard.offerNotSuitable");
                      return `${base} ${t("dashboard.yourOffer")}: ${amountLabel}`;
                    })();
                    const offerNote =
                      offer.status === "DECLINED"
                        ? declinedNoteText
                        : offer.message ?? t("dashboard.noNoteFound");

                    if (isJobAwardedElsewhere) {
                      if (requestId && renderedAwardedRequestIds.has(requestId)) {
                        return null;
                      }
                      if (requestId) {
                        renderedAwardedRequestIds.add(requestId);
                      }
                    return (
                        <article 
                          key={offer.id} 
                          className="provider-offer-card provider-offer-card--result" 
                          aria-live="polite"
                          style={{
                            transform: "scale(0.95)",
                            transformOrigin: "top left",
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                            <div className="provider-offer-card__result-title" style={{ margin: 0, flex: 1 }}>
                              {translateServiceName(offer.requestTitle ?? t("dashboard.serviceRequest"))}
                            </div>
                            <span style={{ fontSize: "12px", fontWeight: "600", color: "#3b82f6", marginLeft: "12px" }}>
                              {t("dashboard.numberOfOffers")} {offer.metrics?.offerCount ?? 0}
                            </span>
                          </div>
                          <div className="provider-offer-card__alert provider-offer-card__alert--awarded">
                            <strong>{t("dashboard.information")}: {t("dashboard.serviceAwardedToAnotherUser")}</strong>
                          </div>
                          <dl className="provider-offer-card__result-list">
                            <div>
                              <dt>{t("dashboard.adNo")}</dt>
                              <dd>{getOfferIlanNo(offer) ?? getNotSpecifiedText()}</dd>
                            </div>
                            <div>
                              <dt>{t("dashboard.yourOffer")}</dt>
                              <dd>{amountLabel}</dd>
                            </div>
                            {awardedAmountLabel ? (
                              <div>
                                <dt>{t("dashboard.acceptedPrice")}</dt>
                                <dd>{awardedAmountLabel}</dd>
                              </div>
                            ) : null}
                            {jobHourlyLabel ? (
                              <div>
                                <dt>{t("dashboard.hourlyRate")}</dt>
                                <dd>{jobHourlyLabel}</dd>
                              </div>
                            ) : null}
                          </dl>
                        </article>
                      );
                    }

                    return (
                      <article
                        key={offer.id}
                        className={`provider-offer-card ${cardToneClass}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${translateServiceName(offer.requestTitle ?? t("dashboard.serviceRequest"))} ${t("dashboard.openOfferDetails")}`}
                        onClick={() => handleProviderOfferOpen(offer)}
                        onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
                          const key = event.key;
                          if (key === "Enter" || key === " ") {
                            event.preventDefault();
                            handleProviderOfferOpen(offer);
                          }
                        }}
                        style={{
                          ...(isOfferApproved ? {
                            background: "#f0fdf4",
                            border: "2px solid #10b981",
                            borderRadius: "12px",
                          } : {}),
                          transform: "scale(0.95)",
                          transformOrigin: "top left",
                        }}
                      >
                        <div className="provider-offer-card__top">
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#1f2937", margin: 0 }}>
                                {translateServiceName(offer.requestTitle ?? t("dashboard.serviceRequest"))}
                              </h3>
                              {(offer.metrics?.offerCount !== null && offer.metrics?.offerCount !== undefined && offer.metrics.offerCount > 0) && (
                                <span style={{ fontSize: "12px", fontWeight: "600", color: "#3b82f6", marginLeft: "12px" }}>
                                  {t("dashboard.numberOfOffers")} {offer.metrics.offerCount}
                                </span>
                              )}
                            </div>
                            {isOfferApproved && (
                              <div style={{ fontSize: "24px", fontWeight: "700", color: "#10b981", marginBottom: "8px" }}>
                                {amountLabel}
                              </div>
                            )}
                          </div>
                          <span className={statusClass}>{formatOfferStatus(offer.status)}</span>
                        </div>
                        {jobAwardedMessage ? (
                          <div className="provider-offer-card__alert provider-offer-card__alert--awarded">
                            <strong>{t("dashboard.information")}</strong>
                            <span>{jobAwardedMessage}</span>
                          </div>
                        ) : null}
                        {!isOfferApproved && (
                        <div className="provider-offer-card__meta">
                          <div>
                            <span className="provider-offer-card__meta-label">{t("dashboard.listingStatus")}</span>
                            <span>{formatServiceRequestStatus(offer.requestStatus ?? getNotSpecifiedText())}</span>
                          </div>
                          <div>
                            <span className="provider-offer-card__meta-label">{t("dashboard.submitted")}</span>
                            <span>{offer.submittedAt ? formatDateLabel(offer.submittedAt) : getNotSpecifiedText()}</span>
                          </div>
                        </div>
                        )}
                        <dl className="provider-offer-card__details" style={isOfferApproved ? { display: "grid", gap: "8px" } : undefined}>
                          {!isOfferApproved && (
                          <div>
                            <dt>{t("dashboard.amount")}</dt>
                            <dd>{amountLabel}</dd>
                          </div>
                          )}
                          <div>
                            <dt>{t("dashboard.adNo")}</dt>
                            <dd>{getOfferIlanNo(offer) ?? getNotSpecifiedText()}</dd>
                          </div>
                          {isOfferApproved && offer.submittedAt && (
                            <div>
                              <dt>{t("dashboard.submitted")}</dt>
                              <dd>{formatDateLabel(offer.submittedAt)}</dd>
                            </div>
                          )}
                          {!isOfferApproved && (
                          <div>
                            <dt>{t("dashboard.customer")}</dt>
                            <dd>
                              {offer.customerName && offer.customerId ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    console.log("Customer clicked:", {
                                      customerId: offer.customerId,
                                      customerName: offer.customerName,
                                    });
                                    if (offer.customerId) {
                                      setUserProfileDialog({
                                        userId: offer.customerId as string,
                                        userName: offer.customerName,
                                      });
                                    }
                                  }}
                                  style={{
                                    background: "none",
                                    border: "none",
                                    color: "#3b82f6",
                                    cursor: "pointer",
                                    textDecoration: "underline",
                                    padding: 0,
                                    fontSize: "inherit",
                                    fontFamily: "inherit",
                                  }}
                                >
                                  {offer.customerName}
                                </button>
                              ) : (
                                offer.customerName ?? getUnknownText(t)
                              )}
                            </dd>
                          </div>
                          )}
                          {jobHourlyLabel ? (
                          <div>
                              <dt>{t("dashboard.hourlyRate")}</dt>
                              <dd>{jobHourlyLabel}</dd>
                          </div>
                          ) : null}
                          {/* İletişim bilgileri: Eğer teklif onaylandıysa (APPROVED) göster, 
                              eğer iletişim tercihi "hide" ise sadece onaylanan kullanıcılar görebilir */}
                          {offer.status === "APPROVED" && contactInfo ? (
                            <div>
                              <dt>{t("dashboard.contact")}</dt>
                              <dd>{`${contactInfo.label}: ${contactInfo.value}`}</dd>
                            </div>
                          ) : !isOfferApproved && (offer.status === "PENDING" || offer.status === "SUBMITTED" || offer.status === "QUEUED" || offer.status === "UNDER_REVIEW") ? (
                            <div>
                              <dt>{t("dashboard.contact")}</dt>
                              <dd style={{ fontSize: "0.8rem", color: "#64748b", fontStyle: "italic" }}>
                                {t("dashboard.contactInfoAfterApproval")}
                              </dd>
                            </div>
                          ) : null}
                        </dl>
                        {!isOfferApproved && offerNote && (
                        <div className="provider-offer-card__note">
                          <span>{t("dashboard.note")}</span>
                          <p>{offerNote}</p>
                        </div>
                        )}
                        <footer className="provider-offer-card__actions" style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            onClick={(event) => {
                              if (isOfferApproved) {
                                event.preventDefault();
                                event.stopPropagation();
                                return;
                              }
                              handleProviderOfferRequoteFromCard(offer, event);
                            }}
                            disabled={isProviderRequoting || isOfferApproved}
                            style={isOfferApproved ? {
                              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                              color: "white",
                              border: "none",
                              borderRadius: "8px",
                              padding: "8px 16px",
                              fontSize: "14px",
                              fontWeight: "600",
                              cursor: "pointer",
                            } : undefined}
                          >
                            {isOfferApproved
                              ? t("dashboard.approved")
                              : isProviderRequoting
                                ? t("dashboard.sending")
                                : t("dashboard.resubmitOffer")}
                          </button>
                          <button
                            type="button"
                            onClick={async (event) => {
                              event.preventDefault();
                              event.stopPropagation();
                              const trackingCode = getOfferIlanNo(offer);
                              await handleShareListing(trackingCode, offer.requestId, offer.requestTitle || undefined, offer);
                            }}
                            style={{
                              background: "none",
                              border: "1px solid #3b82f6",
                              color: "#3b82f6",
                              borderRadius: "8px",
                              padding: "8px 12px",
                              fontSize: "14px",
                              fontWeight: "600",
                              cursor: "pointer",
                            }}
                            title="Share Listing"
                          >
                            Share
                          </button>
                          {!isOfferApproved && <span style={{ flex: "1", textAlign: "right" }}>{t("dashboard.clickCardForDetails")}</span>}
                        </footer>
                      </article>
                    );
                  })}
                </div>
                ) : (
                  <div className="provider-offers__state provider-offers__state--empty">
                    <div className="provider-offers__icon" aria-hidden="true">
                      🔍
                    </div>
                    <h3>{t("dashboard.noSearchResults")}</h3>
                    <p>{t("dashboard.noOfferFoundMatchingCriteria")}</p>
                  </div>
                )
              ) : (
                <div className="provider-offers__state provider-offers__state--empty">
                  <div className="provider-offers__icon" aria-hidden="true">
                    💼
                  </div>
                  <h3>{t("dashboard.noOffersSubmittedYet")}</h3>
                  <p>{t("dashboard.createOffersFromOpportunities")}</p>
                </div>
              )}
            </section>
          ) : activeSection === "wins" ? (
            <section className="dashboard-wins">
              {providerOffersError ? (
                <div className="dashboard-wins__state dashboard-wins__state--error" role="alert">
                  {providerOffersError}
                </div>
              ) : providerOffersLoading ? (
                <div className="dashboard-wins__state" aria-live="polite">
                  {t("dashboard.loadingOffers")}
                </div>
              ) : (() => {
                const approvedOffers = providerOffers.filter((offer) => offer.status === "APPROVED");
                const totalEarnings = approvedOffers.reduce((sum, offer) => sum + (offer.amount || 0), 0);
                const filteredApprovedOffers = searchQuery.trim()
                  ? approvedOffers.filter((offer) => {
                      const title = offer.requestTitle ?? "";
                      const requestNumber = getOfferIlanNo(offer) ?? "";
                      const searchLower = searchQuery.trim().toLowerCase();
                      return title.toLowerCase().includes(searchLower) || requestNumber.toLowerCase().includes(searchLower);
                    })
                  : approvedOffers;

                return approvedOffers.length > 0 ? (
                  <div className="dashboard-wins__container">
                    <div className="dashboard-wins__content">
                      {filteredApprovedOffers.length > 0 ? (
                        <div className="dashboard-wins__grid">
                          {filteredApprovedOffers.map((offer) => {
                            const amountLabel = formatCurrency(offer.amount);
                            return (
                              <article key={offer.id} className="dashboard-win-card">
                                <div className="dashboard-win-card__content">
                                  <h3 className="dashboard-win-card__title">{translateServiceName(offer.requestTitle ?? t("dashboard.serviceRequest"))}</h3>
                                  <div className="dashboard-win-card__amount">{amountLabel}</div>
                                  <div className="dashboard-win-card__meta">
                                    <span>{t("dashboard.adNo")} {getOfferIlanNo(offer) ?? getNotSpecifiedText()}</span>
                                    <span>{t("dashboard.submitted")}: {offer.submittedAt ? formatDateLabel(offer.submittedAt) : getNotSpecifiedText()}</span>
                                  </div>
                                </div>
                              <button
                                type="button"
                                className="dashboard-win-card__detail-button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleProviderOfferOpen(offer);
                                }}
                              >
                                {t("dashboard.detail")}
                              </button>
                              </article>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="dashboard-wins__state dashboard-wins__state--empty">
                          <div className="dashboard-wins__icon" aria-hidden="true">
                            🔍
                          </div>
                          <h3>{t("dashboard.noSearchResultsForWins")}</h3>
                          <p>{t("dashboard.noWinsMatchingCriteria")}</p>
                        </div>
                      )}
                    </div>
                    <div className="dashboard-wins__summary">
                      <div className="dashboard-wins__summary-card">
                        <h2>{t("dashboard.myEarnings")}</h2>
                        <div className="dashboard-wins__summary-amount">{formatCurrency(totalEarnings)}</div>
                        <div className="dashboard-wins__summary-count">{approvedOffers.length} {t("dashboard.earnedJobs")}</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="dashboard-wins__state dashboard-wins__state--empty">
                    <div className="dashboard-wins__icon" aria-hidden="true">
                      🏆
                    </div>
                    <h3>{t("dashboard.noJobsWonYet")}</h3>
                    <p>{t("dashboard.approvedOffersWillAppearHere")}</p>
                  </div>
                );
              })()}
            </section>
          ) : activeSection === "settings" ? (
            <section className="dashboard-settings">
              <form className="settings-card" onSubmit={handleProfileSubmit}>
                <h3>{t("dashboard.userInformation")}</h3>
                <div className="settings-grid">
                  <label>
                    <span>{t("dashboard.firstName")}</span>
                    <input name="firstName" value={profileForm.firstName} onChange={handleProfileChange} />
                  </label>
                  <label>
                    <span>{t("dashboard.lastName")}</span>
                    <input name="lastName" value={profileForm.lastName} onChange={handleProfileChange} />
                  </label>
                  <label>
                    <span>{t("dashboard.phone")}</span>
                    <input
                      name="phone"
                      value={profileForm.phone}
                      onChange={handleProfileChange}
                      placeholder="+1 (___) ___ __ __"
                    />
                  </label>
                  <label>
                    <span>{t("dashboard.province")}</span>
                    <input name="province" value={profileForm.province} onChange={handleProfileChange} />
                  </label>
                  <label>
                    <span>{t("dashboard.city")}</span>
                    <input name="city" value={profileForm.city} onChange={handleProfileChange} />
                  </label>
                  <label>
                    <span>{t("dashboard.neighborhood")}</span>
                    <input name="neighborhood" value={profileForm.neighborhood} onChange={handleProfileChange} />
                  </label>
                  <label className="settings-span-2">
                    <span>{t("dashboard.address")}</span>
                    <textarea name="addressLine" value={profileForm.addressLine} onChange={handleProfileChange} rows={2} />
                  </label>
                  <label>
                    <span>{t("dashboard.postalCode")}</span>
                    <input name="postalCode" value={profileForm.postalCode} onChange={handleProfileChange} />
                  </label>
                  <label>
                    <span>{t("dashboard.district")}</span>
                    <input name="district" value={profileForm.district} onChange={handleProfileChange} />
                  </label>
                </div>
                <div className="settings-actions">
                  <button type="submit">{t("dashboard.saveInformation")}</button>
                </div>
              </form>

              <div className="settings-split">
                <form className="settings-card" onSubmit={handleEmailSubmit}>
                  <h3>{t("dashboard.updateEmail")}</h3>
                  <div className="settings-grid settings-grid--single">
                    <label>
                      <span>{t("dashboard.currentEmail")}</span>
                      <input name="email" value={emailForm.email} onChange={handleEmailChange} readOnly />
                    </label>
                    <label>
                      <span>{t("dashboard.newEmail")}</span>
                      <input
                        name="newEmail"
                        type="email"
                        value={emailForm.newEmail}
                        onChange={handleEmailChange}
                        placeholder="yeni@mail.com"
                        required
                      />
                    </label>
                  </div>
                  <div className="settings-actions">
                    <button type="submit">{t("dashboard.updateEmail")}</button>
                  </div>
                </form>

                <form className="settings-card" onSubmit={handlePasswordSubmit}>
                  <h3>{t("dashboard.changePassword")}</h3>
                  <div className="settings-grid settings-grid--single">
                    <label>
                      <span>{t("dashboard.currentPassword")}</span>
                      <input
                        name="currentPassword"
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </label>
                    <label>
                      <span>{t("dashboard.newPassword")}</span>
                      <input
                        name="newPassword"
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </label>
                    <label>
                      <span>{t("dashboard.newPasswordConfirm")}</span>
                      <input
                        name="confirmPassword"
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </label>
                  </div>
                  <div className="settings-actions">
                    <button type="submit">{t("dashboard.updatePassword")}</button>
                  </div>
                </form>
              </div>

              <div className="settings-card">
                <h3>{t("dashboard.profilePhoto")}</h3>
                <p className="settings-description">
                  {t("dashboard.profilePhotoDescription")}
                </p>
                <div className="settings-upload">
                  <label className="upload-dropzone">
                    <input type="file" accept="image/*" onChange={handleProfileImage} />
                    <span>{t("dashboard.selectFileOrDragDrop")}</span>
                  </label>
                  {profileImageName ? <span className="upload-file">{profileImageName}</span> : null}
                </div>
              </div>
            </section>
          ) : activeSection === "opportunities" ? (
            <section className="dashboard-opportunities">
              {opportunities.length ? (
                filteredOpportunities.length > 0 ? (
                  filteredOpportunities.map((opportunity) => {
                    // Reddedilen ilanlar için açık kırmızı arka plan
                    const isDeclined = opportunity.statusLabel === "Reddedildi";
                    return (
                      <article 
                        key={opportunity.id} 
                        className="dashboard-opportunity"
                        style={isDeclined ? { background: "#fef2f2" } : undefined}
                      >
                    <div className="dashboard-opportunity__title">
                      {(() => {
                        // DEBUG: opportunity.title'ın tam değerini logla
                        console.log("🎯 OPPORTUNITY TITLE (RAW):", opportunity.title);
                        console.log("🎯 OPPORTUNITY OBJECT:", opportunity);
                        
                        // ESKI KARTLARDAKI MANTIK: Sadece translateServiceName kullan, başka bir şey yok
                        // Eski kartlarda: translateServiceName(request.serviceLabel ?? request.serviceRequest?.title ?? request.categoryLabel ?? t("dashboard.serviceRequest"))
                        // Yeni kartlarda da aynı mantık: opportunity.title zaten mapNotificationToOpportunity'de oluşturuldu
                        // Eğer hala metadata içeriyorsa, fallback kullan
                        let title = opportunity.title ? translateServiceName(opportunity.title) : t("dashboard.newServiceRequest");
                        
                        console.log("🎯 OPPORTUNITY TITLE (TRANSLATED):", title);
                        
                        // SON KONTROL: Eğer hala metadata içeriyorsa, fallback kullan
                        const hasMetadata = title && (
                            title.match(/Category:|Ad\s+Title:|Date:/i) ||
                            title.toLowerCase().includes("new job opportunity") ||
                            title.toLowerCase().includes("check details") ||
                            title.toLowerCase().includes("submit an offer") ||
                            title.toLowerCase().includes("renovation") ||
                            title.toLowerCase().includes("bahçe") ||
                            title.toLowerCase().includes("peyzaj") ||
                            title.toLowerCase().includes("devzal") ||
                            title.match(/\d{2}\.\d{2}\.\d{4}/) ||
                            title.match(/\d{2}\s+\d{2}\s+\d{4}/) ||
                            title.match(/Number\s+of\s+Offers/i) ||
                            title.match(/numberOfOffers/i) ||
                            (title.toLowerCase().includes("new") && title.length > 50)
                        );
                        
                        if (hasMetadata) {
                          console.error("🚨 METADATA BULUNDU (FINAL):", title);
                          title = t("dashboard.newServiceRequest");
                        }
                        
                        // "Number of Offers" metnini title'dan temizle
                        title = title.replace(/Number\s+of\s+Offers\s+\d+/gi, "").replace(/numberOfOffers\s*\d*/gi, "").trim();
                        
                        const finalText = title + " · " + opportunity.location;
                        
                        // KESIN COZUM: Eğer herhangi bir metadata içeriyorsa, rengini beyaz yap (görünmez)
                        if (finalText.match(/Category:|Ad\s+Title:|Date:|Renovation|Bahçe|Peyzaj|Devzal|\d{2}\.\d{2}\.\d{4}|\d{2}\s+\d{2}\s+\d{4}|Number\s+of\s+Offers/i) ||
                            finalText.toLowerCase().includes("new job opportunity") ||
                            finalText.toLowerCase().includes("check details") ||
                            finalText.toLowerCase().includes("submit an offer")) {
                          return <span style={{ color: "#ffffff" }}>{finalText}</span>;
                        }
                        
                        return finalText;
                      })()}
                    </div>
                    {/* KESIN COZUM: Notes alanını TAMAMEN KALDIR - Metadata içeriyorsa hiç gösterilmesin */}
                    <div className="dashboard-opportunity__badges">
                      {opportunity.badges.map((badge) => (
                        <span key={`${opportunity.id}-${badge}`}>{badge}</span>
                      ))}
                    </div>
                    <footer>
                      <div className="dashboard-opportunity__status">
                        <span
                          className={`status-dot${opportunity.isNew && !readOpportunities.has(opportunity.id) ? " is-new" : readOpportunities.has(opportunity.id) ? " is-read" : ""}`}
                          aria-hidden="true"
                        />
                      <span>{opportunity.statusLabel}</span>
                      </div>
                      <div className="dashboard-opportunity__actions">
                        <button 
                          type="button" 
                          className="dashboard-opportunity__share-button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            const trackingCode = opportunity.detail.trackingCode || opportunity.detail.quoteRequestId;
                            await handleShareListing(trackingCode, opportunity.detail.quoteRequestId, opportunity.title, undefined, undefined, opportunity);
                          }}
                          title="Share"
                          style={{
                            background: "none",
                            border: "1px solid #3b82f6",
                            color: "#3b82f6",
                            cursor: "pointer",
                            padding: "4px 8px",
                            fontSize: "12px",
                            fontWeight: "600",
                            borderRadius: "8px",
                            transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#eff6ff";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "transparent";
                          }}
                        >
                          Share
                        </button>
                        <button 
                          type="button" 
                          className={`dashboard-opportunity__read-button ${readOpportunities.has(opportunity.id) ? "is-read" : "is-unread"}`}
                          onClick={() => handleOpportunityOpen(opportunity)}
                        >
                          {readOpportunities.has(opportunity.id) ? t("dashboard.read") : t("dashboard.unread")}
                        </button>
                      </div>
                    </footer>
                  </article>
                    );
                  })
                ) : (
                  <div className="dashboard-empty dashboard-empty--inline">
                    <div className="dashboard-empty__icon" aria-hidden="true">
                      🔍
                    </div>
                    <h3>{t("dashboard.noSearchResults")}</h3>
                    <p>{t("dashboard.noSearchResultsDescription")}</p>
                  </div>
                )
              ) : (
                <div className="dashboard-empty dashboard-empty--inline">
                  <div className="dashboard-empty__icon" aria-hidden="true">
                    📮
                  </div>
                  <h3>{t("dashboard.noOpportunities")}</h3>
                  <p>{t("dashboard.noOpportunitiesDescription")}</p>
                </div>
              )}
            </section>
          ) : activeSection === "services" ? (
            <section className="dashboard-services">
              {hasServices ? (
                hasFilteredServices ? (
                  <div className="dashboard-services__grid">
                    {filteredServices.map((service) => {
                      const translatedName = translateServiceName(service.name);
                      return (
                        <article
                          key={`${service.group}-${service.name}`}
                          className="dashboard-service-card"
                          aria-label={`${translatedName} ${t("dashboard.service")}`}
                        >
                          <div className="dashboard-service-card__thumb">
                            <span aria-hidden="true">{service.icon}</span>
                            <span className="dashboard-service-card__badge">{service.groupLabel}</span>
                          </div>
                          <h3>{translatedName}</h3>
                          <p>{service.description}</p>
                          <button
                            type="button"
                            className="dashboard-service-card__remove"
                            onClick={() => handleServiceRemove(service.group, service.name)}
                          >
                            {t("services.removeService")}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="dashboard-empty dashboard-empty--inline">
                    <div className="dashboard-empty__icon" aria-hidden="true">
                      🔍
                    </div>
                    <h3>{t("dashboard.noSearchResults")}</h3>
                    <p>{t("dashboard.noSearchResultsDescription")}</p>
                  </div>
                )
              ) : (
                <div className="dashboard-empty dashboard-empty--inline">
                  <div className="dashboard-empty__icon" aria-hidden="true">
                    🧰
                  </div>
                  <h3>{t("services.noServicesYet")}</h3>
                  <p>{t("services.noServicesDescription")}</p>
                  <button type="button" className="dashboard-empty__action" onClick={handleServiceModalOpen}>
                    {t("services.addService")}
                  </button>
                </div>
              )}
            </section>
          ) : activeSection === "messages" ? (
            <section className="dashboard-messages">
              <header className="dashboard-messages__header">
                <div>
                  <h2>{t("dashboard.myMessages")}</h2>
                </div>
                <div className="dashboard-messages__actions">
                  <button type="button" className="dashboard-messages__primary" onClick={handleMessageModalOpen}>
                    {t("dashboard.sendMessage")}
                  </button>
                  <button
                    type="button"
                    className="dashboard-messages__secondary"
                    onClick={handleRefreshMessages}
                    disabled={messagesLoading}
                    aria-busy={messagesLoading}
                  >
                    {messagesLoading ? t("common.loading") : t("dashboard.refresh")}
                  </button>
                </div>
              </header>
              {messagesError ? (
                <div className="dashboard-message-state dashboard-message-state--error" role="alert">
                  {messagesError}
                </div>
              ) : messagesLoading ? (
                <div className="dashboard-message-state" aria-live="polite">
                  {t("dashboard.loadingMessages")}
                </div>
              ) : generalNotifications.length ? (
                <div 
                  className="dashboard-messages__content" 
                  style={{ 
                    overflowY: filteredGeneralNotifications.length > 8 ? "auto" : "visible",
                    overflowX: "hidden",
                    maxHeight: filteredGeneralNotifications.length > 8 ? "calc(280px * 2 + 20px * 1 + 40px)" : "none",
                    width: "100%",
                    boxSizing: "border-box",
                    scrollbarWidth: "thin",
                  }}
                >
                  {filteredGeneralNotifications.length > 0 ? (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(4, 1fr)",
                        gridAutoRows: "280px",
                        gap: "20px",
                        padding: "20px",
                        width: "100%",
                        boxSizing: "border-box",
                      }}
                    >
                      {(() => {
                        // Support mesajlarını tek bir conversationId altında grupla
                        // Tüm support mesajları aynı conversation'a ait olduğu için tek kartta göster
                        const supportMessages = filteredGeneralNotifications.filter((msg) => msg.isSupport);
                        const otherMessages = filteredGeneralNotifications.filter((msg) => !msg.isSupport);
                        
                        // Tüm support mesajlarını tek bir conversationId altında grupla
                        // Tüm support mesajları tek bir conversation olarak gösterilecek
                        const conversationGroups = new Map<string, typeof supportMessages>();
                        
                        if (supportMessages.length > 0) {
                          // Tüm support mesajları için her zaman sabit bir conversationId kullan
                          // Böylece tüm support mesajları tek bir kartta gösterilecek
                          const commonConversationId = "support-conversation";
                          
                          // Tüm support mesajlarını bu conversationId altında grupla
                          conversationGroups.set(commonConversationId, supportMessages);
                        }
                        
                        
                        // Her support conversation için en yeni mesajı al
                        const supportConversationCards = Array.from(conversationGroups.entries()).map(([conversationId, messages]) => {
                          const sortedMessages = [...messages].sort((a, b) => {
                            const dateA = a.dateValue ? new Date(a.dateValue).getTime() : 0;
                            const dateB = b.dateValue ? new Date(b.dateValue).getTime() : 0;
                            return dateB - dateA;
                          });
                          return {
                            conversationId,
                            latestMessage: sortedMessages[0],
                            allMessages: sortedMessages,
                            unreadCount: sortedMessages.filter((msg) => 
                              msg.rawStatus?.toUpperCase() === "NEW" && !readMessages.has(msg.id)
                            ).length,
                            isSupport: true,
                          };
                        });
                        
                        // Diğer mesajları da ekle
                        const allCards = [
                          ...supportConversationCards,
                          ...otherMessages.map((item) => ({
                            conversationId: item.id,
                            latestMessage: item,
                            allMessages: [item],
                            unreadCount: (item.rawStatus?.toUpperCase() === "NEW" && !readMessages.has(item.id)) ? 1 : 0,
                            isSupport: false,
                          })),
                        ];
                        
                        // Tüm kartları tarihe göre sırala (en yeni en üstte)
                        allCards.sort((a, b) => {
                          const dateA = a.latestMessage.dateValue ? new Date(a.latestMessage.dateValue).getTime() : 0;
                          const dateB = b.latestMessage.dateValue ? new Date(b.latestMessage.dateValue).getTime() : 0;
                          return dateB - dateA;
                        });
                        
                        return allCards.map((conversation) => {
                          const item = conversation.latestMessage;
                          const unreadCountInConversation = conversation.unreadCount;
                          const isSupportConversation = conversation.isSupport;
                        // const bodyText = typeof item.body === "string" ? item.body : JSON.stringify(item.body);
                        // const messagePreview = bodyText.length > 100 
                        //   ? bodyText.substring(0, 100) + "..." 
                        //   : bodyText;
                        const isUnread = item.rawStatus?.toUpperCase() === "NEW" && !readMessages.has(item.id);
                        // Kullanıcının bu ilana teklif verip vermediğini kontrol et
                        const hasUserOffered = (item.requestId && providerOfferRequestIds.requestIds.has(item.requestId)) ||
                          (item.serviceRequestId && providerOfferRequestIds.requestIds.has(item.serviceRequestId)) ||
                          (item.quoteRequestId && providerOfferRequestIds.requestIds.has(item.quoteRequestId)) ||
                          (item.trackingCode && providerOfferRequestIds.trackingCodes.has(item.trackingCode));
                        // const channelLabel = hasUserOffered ? "Teklif Verildi" : item.channel;
                        // Kullanıcının verdiği teklifleri bul (aynı requestId için birden fazla teklif olabilir)
                        // Mesajdaki tüm ID'leri kontrol et (requestId, serviceRequestId, quoteRequestId)
                        const messageRequestIds = [
                          item.requestId,
                          item.serviceRequestId,
                          item.quoteRequestId,
                          item.trackingCode
                        ].filter((id): id is string => id !== null && id !== undefined);
                        
                        const userOffers = providerOffers.filter((offer) => {
                          // offer.requestId ile mesajdaki tüm ID'leri karşılaştır
                          return messageRequestIds.some((id) => 
                            offer.requestId === id || 
                            String(offer.requestId) === String(id) ||
                            (offer.trackingCode && offer.trackingCode === item.trackingCode)
                          );
                        });
                        
                        // Eğer userOffers içinde APPROVED status'ü olan bir teklif varsa, bu mesaj onaylanan mesajdır
                        const hasApprovedOffer = userOffers.some((offer) => offer.status === "APPROVED");
                        const isApprovedOfferMessage = item.isApprovedOfferMessage || hasApprovedOffer;
                        const isDeclinedOfferMessage = item.isDeclinedOfferMessage;
                        
                        // Reddedilen mesaj için reddedilen teklif miktarını bul
                        // Bekleyen mesaj için bekleyen teklif miktarını bul
                        let displayOfferAmount: number | null = null;
                        let pendingOfferAmount: number | null = null; // Yeni bekleyen teklif miktarı
                        
                        if (isDeclinedOfferMessage) {
                          // Reddedilen mesaj için reddedilen teklif miktarını göster
                          const declinedOffer = userOffers.find((offer) => offer.status === "DECLINED");
                          // Önce userOffers'tan, sonra item.offerAmount'tan, en son null
                          displayOfferAmount = declinedOffer?.amount ?? item.offerAmount ?? null;
                          
                          // Aynı requestId için bekleyen teklif var mı kontrol et
                          const pendingOffer = userOffers.find((offer) => 
                            (offer.status === "PENDING" || 
                             offer.status === "SUBMITTED" || 
                             offer.status === "QUEUED" ||
                             (offer.status !== "DECLINED" && offer.status !== "APPROVED")) &&
                            offer.id !== declinedOffer?.id
                          );
                          pendingOfferAmount = pendingOffer?.amount ?? null;
                        } else if (item.isApprovedOfferMessage) {
                          // Onaylanan mesaj için onaylanan teklif miktarını göster
                          const approvedOffer = userOffers.find((offer) => offer.status === "APPROVED");
                          // Önce userOffers'tan, sonra item.offerAmount'tan, en son null
                          displayOfferAmount = approvedOffer?.amount ?? item.offerAmount ?? null;
                        } else {
                          // Bekleyen mesaj için bekleyen teklif miktarını göster
                          const pendingOffer = userOffers.find((offer) => 
                            offer.status === "PENDING" || 
                            offer.status === "SUBMITTED" || 
                            offer.status === "QUEUED" ||
                            (offer.status !== "DECLINED" && offer.status !== "APPROVED")
                          );
                          // Önce userOffers'tan, sonra item.offerAmount'tan, en son null
                          displayOfferAmount = pendingOffer?.amount ?? item.offerAmount ?? null;
                        }
                        
                        // Eğer hala displayOfferAmount null ise ve item.offerAmount varsa, onu kullan
                        if (displayOfferAmount === null && item.offerAmount !== null) {
                          displayOfferAmount = item.offerAmount;
                        }
                        
                        const userOfferAmount = displayOfferAmount;
                        
                        // İlanın başka bir sağlayıcıya verilip verilmediğini kontrol et
                        const requestId = item.requestId ?? item.serviceRequestId ?? item.quoteRequestId ?? null;
                        const trackingCode = item.trackingCode;
                        const relatedRequest = quoteRequests.find((req) => 
                          req.id === requestId ||
                          req.trackingCode === trackingCode ||
                          (req.serviceRequest && (
                            req.serviceRequest.id === requestId ||
                            String(req.serviceRequest.id) === String(requestId)
                          ))
                        );
                        
                        // Mesaj payload'ından awardedProviderId kontrolü
                        const payload = item.payload as Record<string, unknown> | undefined;
                        const payloadAwardedProviderId = payload?.awardedProviderId 
                          ? (typeof payload.awardedProviderId === "string" ? payload.awardedProviderId : String(payload.awardedProviderId))
                          : null;
                        
                        // ProviderOffers'dan awardedProviderId kontrolü
                        const userOfferForThisMessage = userOffers.find((offer) => {
                          return messageRequestIds.some((id) => 
                            offer.requestId === id || 
                            String(offer.requestId) === String(id) ||
                            (offer.trackingCode && offer.trackingCode === trackingCode)
                          );
                        });
                        const offerAwardedProviderId = userOfferForThisMessage?.metrics?.awardedProviderId
                          ? (typeof userOfferForThisMessage.metrics.awardedProviderId === "string" 
                              ? userOfferForThisMessage.metrics.awardedProviderId 
                              : String(userOfferForThisMessage.metrics.awardedProviderId))
                          : null;
                        
                        const isAwardedToAnother = (() => {
                          // Önce payload'dan kontrol et
                          if (payloadAwardedProviderId && user?.id && payloadAwardedProviderId !== user.id) {
                            return true;
                          }
                          // Sonra offer metrics'ten kontrol et
                          if (offerAwardedProviderId && user?.id && offerAwardedProviderId !== user.id) {
                            return true;
                          }
                          // Son olarak relatedRequest'ten kontrol et
                          if (relatedRequest) {
                            const offers = relatedRequest.offers ?? [];
                            const approvedOffer = offers.find((offer) => offer.status === "APPROVED");
                            if (approvedOffer) {
                              // Eğer kullanıcı provider ise ve onaylanan teklif başka bir provider'a aitse
                              if (user?.role === "PROVIDER" && approvedOffer.providerId && user.id && approvedOffer.providerId !== user.id) {
                                return true;
                              }
                              // Eğer kullanıcı customer ise ve onaylanan teklif varsa (ilan verilmiş)
                              if (user?.role === "CUSTOMER" && approvedOffer.providerId) {
                                return true;
                              }
                            }
                          }
                          return false;
                        })();
                        
                        // Onaylanan mesajlarda her zaman "Tebrikler" yaz
                        // Reddedilen mesajlarda her zaman "Teklifiniz Reddedildi" yaz
                        let titleText = item.title || t("dashboard.message");
                        if (isApprovedOfferMessage) {
                          titleText = t("dashboard.congratulations");
                        } else if (isDeclinedOfferMessage) {
                          titleText = t("dashboard.offerDeclinedTitle");
                        } else if (isAwardedToAnother && (titleText === t("dashboard.newJobOpportunityShort") || titleText.includes(t("dashboard.newJobOpportunityShort")))) {
                          // Önce bekleyen teklif miktarını kontrol et
                          if (userOffers.length > 0) {
                            const pendingOffer = userOffers.find((offer) => 
                              offer.status === "PENDING" || 
                              offer.status === "SUBMITTED" || 
                              offer.status === "QUEUED" ||
                              (offer.status !== "DECLINED" && offer.status !== "APPROVED")
                            );
                            const offerAmount = pendingOffer?.amount ?? item.offerAmount ?? null;
                            if (offerAmount !== null) {
                              titleText = formatCurrency(offerAmount);
                            } else {
                              // Fiyat yoksa boş string yap
                              titleText = "";
                            }
                          } else {
                            // Teklif yoksa boş string yap
                            titleText = "";
                          }
                        }
                        const titlePreview = titleText.length > 50 
                          ? titleText.substring(0, 50) + "..." 
                          : titleText;
                        
                        return (
                          <div
                            key={conversation.conversationId}
                            style={{
                              minHeight: "280px",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-start",
                              justifyContent: "flex-start",
                              padding: "20px",
                              border: "none",
                              borderRadius: "12px",
                              background: "white",
                              cursor: "pointer",
                              transition: "all 0.2s",
                              position: "relative",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                              boxSizing: "border-box",
                            }}
                            onClick={() => {
                              // Mesaj tıklandığında okundu olarak işaretle
                              if (isUnread) {
                                setReadMessages((prev) => {
                                  const newSet = new Set(prev);
                                  newSet.add(item.id);
                                  try {
                                    localStorage.setItem("dashboard:readMessages", JSON.stringify(Array.from(newSet)));
                                  } catch (error) {
                                    console.error("Error saving read messages to localStorage:", error);
                                  }
                                  return newSet;
                                });
                              }
                              // Sohbet ekranını aç
                              // Support mesajları için conversationId kullan, diğerleri için handleMessageDetailOpen
                              if (isSupportConversation && conversation && conversation.conversationId && conversation.allMessages) {
                                // Support mesajları için sohbet modalını aç
                                handleSupportConversationOpen(conversation.conversationId, conversation.allMessages);
                              } else {
                                // Diğer mesajlar için mevcut handler'ı kullan
                                handleMessageDetailOpen(item);
                              }
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.15)";
                              e.currentTarget.style.transform = "translateY(-2px)";
                              if (item.isDeclinedOfferMessage) {
                                e.currentTarget.style.background = "#fee2e2";
                              } else if (item.isApprovedOfferMessage) {
                                e.currentTarget.style.background = "#dcfce7";
                              }
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
                              e.currentTarget.style.transform = "translateY(0)";
                              if (item.isDeclinedOfferMessage) {
                                e.currentTarget.style.background = "#fef2f2";
                              } else if (item.isApprovedOfferMessage) {
                                e.currentTarget.style.background = "#f0fdf4";
                              } else {
                                e.currentTarget.style.background = "white";
                              }
                            }}
                          >
                            {/* Bildirim İşareti - Yeni mesaj varsa */}
                            {unreadCountInConversation > 0 && (
                              <div
                                style={{
                                  position: "absolute",
                                  top: "12px",
                                  right: "12px",
                                  background: "#ef4444",
                                  color: "white",
                                  borderRadius: "50%",
                                  width: "24px",
                                  height: "24px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: "12px",
                                  fontWeight: "700",
                                  zIndex: 10,
                                  boxShadow: "0 2px 4px rgba(239, 68, 68, 0.4)",
                                }}
                              >
                                {unreadCountInConversation > 9 ? "9+" : unreadCountInConversation}
                              </div>
                            )}
                            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "12px", flex: 1, height: "100%" }}>
                              {/* Başka bir sağlayıcıya verildi bilgilendirmesi */}
                              {isAwardedToAnother && !isApprovedOfferMessage ? (
                                <div style={{
                                  padding: "8px 12px",
                                  background: "#fef3c7",
                                  border: "1px solid #fbbf24",
                                  borderRadius: "8px",
                                  marginBottom: "8px",
                                  width: "100%",
                                  boxSizing: "border-box",
                                }}>
                                  <div style={{ fontSize: "12px", fontWeight: "600", color: "#92400e", lineHeight: "1.4" }}>
                                    ⚠️ {t("dashboard.adAwardedToAnotherProvider")}
                                </div>
                              </div>
                              ) : null}
                              
                              {/* Üzgün emoji - Başka bir sağlayıcıya verildiğinde */}
                              {isAwardedToAnother && !isApprovedOfferMessage ? (
                                <div style={{ fontSize: "32px", textAlign: "center", marginBottom: "8px" }}>
                                  😢
                              </div>
                              ) : null}
                              
                              {/* Başlık - Bold siyah */}
                              {titlePreview && (
                                <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#1f2937", margin: "0", lineHeight: "1.3" }}>
                                  {titlePreview}
                                </h3>
                              )}
                              
                              {/* İlan Başlığı - Eğer varsa - Başka bir sağlayıcıya verildiyse gösterme, onaylanan mesajlarda göster */}
                              {!isSupportConversation && item.serviceTitle && (!isAwardedToAnother || isApprovedOfferMessage) && (
                                <div style={{ fontSize: isApprovedOfferMessage ? "11.9px" : "14px", fontWeight: "500", color: "#3b82f6", lineHeight: "1.3" }}>
                                  {translateServiceName(item.serviceTitle)}
                                </div>
                              )}
                              
                              {/* Mesaj İçeriği - Body - Sadece support olmayan mesajlar için */}
                              {!isSupportConversation && item.body && (
                                <div style={{ 
                                  fontSize: "13px", 
                                  color: "#64748b", 
                                  lineHeight: "1.5", 
                                  marginTop: "8px",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  display: "-webkit-box",
                                  WebkitLineClamp: 3,
                                  WebkitBoxOrient: "vertical",
                                  flex: 1,
                                  minHeight: 0
                                }}>
                                  {(() => {
                                    const bodyText = typeof item.body === "string" ? item.body : JSON.stringify(item.body);
                                    // Eğer declined offer mesajı ise, her zaman Türkçe mesajı göster
                                    if (item.isDeclinedOfferMessage) {
                                      return t("dashboard.offerNotSuitable");
                                    }
                                    return bodyText;
                                  })()}
                                </div>
                              )}
                              
                              {/* Support conversation için son 2 mesaj önizlemesi */}
                              {isSupportConversation && conversation.allMessages && conversation.allMessages.length > 0 && (
                                <div style={{ 
                                  display: "flex", 
                                  flexDirection: "column", 
                                  gap: "8px", 
                                  marginTop: "12px",
                                  flex: 1,
                                  minHeight: 0
                                }}>
                                  {conversation.allMessages.slice(0, 2).map((msg, index) => {
                                    const messageBody = typeof msg.body === "string" ? msg.body : JSON.stringify(msg.body);
                                    const previewText = messageBody.length > 80 
                                      ? messageBody.substring(0, 80) + "..." 
                                      : messageBody;
                                    
                                    // Sistem mesajı mı kullanıcı mesajı mı kontrol et
                                    // isReply true ise sistem mesajı, false ise kullanıcı mesajı
                                    // actorName kontrolü de yapılabilir (sistem gönderen ise sistem mesajı)
                                    const isSystemMessage = msg.isReply === true || 
                                      (msg.actorName && msg.actorName === t("dashboard.systemSender"));
                                    
                                    // Arka plan rengi: sistem mesajları açık kırmızı, kullanıcı mesajları açık yeşil
                                    const backgroundColor = isSystemMessage ? "#fee2e2" : "#dcfce7"; // Açık kırmızı / Açık yeşil
                                    const borderColor = isSystemMessage ? "#fca5a5" : "#86efac"; // Biraz daha koyu border
                                    
                                    return (
                                      <div
                                        key={msg.id || index}
                                        style={{
                                          fontSize: "12px",
                                          color: "#64748b",
                                          lineHeight: "1.4",
                                          padding: "8px",
                                          background: backgroundColor,
                                          borderRadius: "6px",
                                          border: `1px solid ${borderColor}`,
                                          overflow: "hidden",
                                          textOverflow: "ellipsis",
                                          display: "-webkit-box",
                                          WebkitLineClamp: 2,
                                          WebkitBoxOrient: "vertical",
                                        }}
                                      >
                                        {previewText}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                              
                              {/* Onaylanan mesajlarda iletişim bilgisi mesajı */}
                              {!isSupportConversation && isApprovedOfferMessage && (
                                <div style={{ fontSize: "12px", fontWeight: "600", color: "#64748b", lineHeight: "1.4", marginTop: "4px" }}>
                                  {t("dashboard.checkMyOffersForContactInfo")}
                                </div>
                              )}
                              
                              {/* Reddedilen mesaj için hem reddedilen hem yeni bekleyen tutarı göster */}
                              {item.isDeclinedOfferMessage && pendingOfferAmount ? (
                                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                                    <div style={{ fontSize: "12px", fontWeight: "500", color: "#ef4444" }}>
                                      {t("dashboard.yourOffer")}
                              </div>
                                    <div style={{ fontSize: "20px", fontWeight: "700", color: "#ef4444", lineHeight: "1.2" }}>
                                      {formatCurrency(userOfferAmount ?? item.offerAmount ?? 0)}
                              </div>
                                    <div style={{ fontSize: "12px", fontWeight: "600", color: "#ef4444" }}>
                                      {t("dashboard.declined")}
                              </div>
                                  </div>
                                  {!isAwardedToAnother && (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "8px" }}>
                                      <div style={{ fontSize: "12px", fontWeight: "500", color: "#3b82f6" }}>
                                        {t("dashboard.yourOffer")}
                                      </div>
                                      <div style={{ fontSize: "20px", fontWeight: "700", color: "#10b981", lineHeight: "1.2" }}>
                                        {formatCurrency(pendingOfferAmount)}
                                      </div>
                                      <div style={{ fontSize: "12px", fontWeight: "600", color: "#3b82f6" }}>
                                        {t("dashboard.newOfferPending")}
                                      </div>
                                </div>
                              )}
                                </div>
                              ) : (userOfferAmount || item.offerAmount) ? (
                                <div style={{ fontSize: "24px", fontWeight: "700", color: "#10b981", lineHeight: "1.2" }}>
                                  {formatCurrency(userOfferAmount ?? item.offerAmount ?? 0)}
                                </div>
                              ) : null}
                              
                              {/* Durum Mesajı */}
                              {isApprovedOfferMessage ? (
                                <div style={{ fontSize: "14px", fontWeight: "600", color: "#10b981", lineHeight: "1.3" }}>
                                  😊
                                </div>
                              ) : item.isDeclinedOfferMessage && !pendingOfferAmount ? (
                                <div style={{ fontSize: "14px", fontWeight: "600", color: "#ef4444", lineHeight: "1.3" }}>
                                  {t("dashboard.declined")}
                                </div>
                              ) : hasUserOffered && !isAwardedToAnother && !isApprovedOfferMessage ? (
                                <div style={{ fontSize: "14px", fontWeight: "600", color: "#3b82f6", lineHeight: "1.3" }}>
                                  {t("dashboard.newOfferPending")}
                                </div>
                              ) : !isAwardedToAnother && (item.requestId || item.serviceRequestId || item.quoteRequestId) ? (
                                <div style={{ fontSize: "14px", fontWeight: "500", color: "#64748b", lineHeight: "1.3" }}>
                                  {t("dashboard.noOfferYet")}
                                </div>
                              ) : null}
                              
                              {/* Teklif Sayısı - Eğer varsa */}
                              {(() => {
                                const payload = item.payload as Record<string, unknown> | undefined;
                                const offerCount = typeof payload?.offerCount === "number" ? payload.offerCount : 
                                                  (typeof payload?.totalOffers === "number" ? payload.totalOffers : null);
                                if (offerCount !== null && offerCount > 0 && !isSupportConversation) {
                                  return (
                                    <div style={{ 
                                      fontSize: "12px", 
                                      fontWeight: "600", 
                                      color: "#3b82f6",
                                      marginTop: "8px",
                                      padding: "4px 8px",
                                      background: "#eff6ff",
                                      borderRadius: "6px",
                                      display: "inline-block"
                                    }}>
                                      {t("dashboard.numberOfOffers")} {offerCount}
                                    </div>
                                  );
                                }
                                return null;
                              })()}
                              
                              {/* İlan No ve Gönderim Tarihi */}
                              <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "auto" }}>
                                {(item.requestId || item.serviceRequestId || item.quoteRequestId || item.trackingCode) && (
                                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                                    {t("dashboard.adNo")} {(() => {
                                      // Önce trackingCode'u kontrol et - trackingCode varsa her zaman orijinal formatını göster
                                      if (item.trackingCode) {
                                        // trackingCode'u direkt göster (orijinal formatı koru)
                                        // CA- ile başlıyorsa direkt göster, değilse CA- ekle
                                        if (item.trackingCode.startsWith("CA-")) {
                                          return item.trackingCode;
                                        } else {
                                          return `CA-${item.trackingCode}`;
                                        }
                                      }
                                      // trackingCode yoksa, requestId, serviceRequestId veya quoteRequestId ile kontrol et
                                      const requestId = item.requestId || item.serviceRequestId || item.quoteRequestId;
                                      if (requestId) {
                                      const ilanNo = requestNumberMap.get(requestId);
                                        if (ilanNo) return ilanNo;
                                        // Eğer requestNumberMap'te yoksa ve sayısal bir ID ise CA-{id} formatında göster
                                        if (/^\d+$/.test(String(requestId))) {
                                          return `CA-${requestId}`;
                                        }
                                      }
                                      // Hiçbiri yoksa "Not Specified" göster
                                      return getNotSpecifiedText();
                                    })()}
                                </div>
                              )}
                                {item.dateLabel && (
                                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                                    {t("dashboard.submitted")}: {item.dateLabel}
                                  </div>
                                )}
                              </div>
                              
                              {/* Detay ve Paylaş Butonları */}
                              <div style={{ marginTop: "8px", width: "100%", display: "flex", gap: "8px" }}>
                                {(item.isDeclinedOfferMessage || item.isApprovedOfferMessage || item.requestId || item.quoteRequestId || item.serviceRequestId) ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleMessageDetailOpen(item);
                                      }}
                                      style={{
                                        flex: 1,
                                        padding: "8px 16px",
                                        fontSize: "14px",
                                        background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "8px",
                                        cursor: "pointer",
                                        fontWeight: "600",
                                        position: "relative",
                                        zIndex: 5,
                                        boxShadow: "0 2px 4px rgba(16, 185, 129, 0.3)",
                                      }}
                                      onMouseEnter={(e) => {
                                        e.currentTarget.style.background = "linear-gradient(135deg, #059669 0%, #047857 100%)";
                                        e.currentTarget.style.boxShadow = "0 4px 8px rgba(16, 185, 129, 0.4)";
                                      }}
                                      onMouseLeave={(e) => {
                                        e.currentTarget.style.background = "linear-gradient(135deg, #10b981 0%, #059669 100%)";
                                        e.currentTarget.style.boxShadow = "0 2px 4px rgba(16, 185, 129, 0.3)";
                                      }}
                                    >
                                      {t("dashboard.offerDetails")}
                                    </button>
                                    {(item.trackingCode || item.requestId || item.quoteRequestId || item.serviceRequestId) && (
                                      <button
                                        type="button"
                                        onClick={async (e) => {
                                          e.stopPropagation();
                                          const trackingCode = item.trackingCode;
                                          const requestId = item.requestId || item.quoteRequestId || item.serviceRequestId;
                                          const relatedRequest = quoteRequests.find((req) => 
                                            req.id === requestId ||
                                            req.trackingCode === trackingCode ||
                                            (req.serviceRequest && (
                                              req.serviceRequest.id === requestId ||
                                              String(req.serviceRequest.id) === String(requestId)
                                            ))
                                          );
                                          await handleShareListing(trackingCode, requestId, item.serviceTitle || item.title, undefined, relatedRequest);
                                        }}
                                        style={{
                                          background: "none",
                                          border: "1px solid #3b82f6",
                                          color: "#3b82f6",
                                          padding: "8px 12px",
                                          fontSize: "14px",
                                          fontWeight: "600",
                                          borderRadius: "8px",
                                          cursor: "pointer",
                                          whiteSpace: "nowrap",
                                        }}
                                        onMouseEnter={(e) => {
                                          e.currentTarget.style.backgroundColor = "#eff6ff";
                                        }}
                                        onMouseLeave={(e) => {
                                          e.currentTarget.style.backgroundColor = "transparent";
                                        }}
                                      >
                                        Share
                                      </button>
                                    )}
                                  </>
                                ) : item.trackingCode && item.isQuoteRequestNew ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleRequestDetailOpenByTrackingCode(item.trackingCode!, true);
                                    }}
                                    style={{
                                      width: "100%",
                                      padding: "8px 16px",
                                      fontSize: "14px",
                                      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                                      color: "white",
                                      border: "none",
                                      borderRadius: "8px",
                                      cursor: "pointer",
                                      fontWeight: "600",
                                      boxShadow: "0 2px 4px rgba(16, 185, 129, 0.3)",
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.background = "linear-gradient(135deg, #059669 0%, #047857 100%)";
                                      e.currentTarget.style.boxShadow = "0 4px 8px rgba(16, 185, 129, 0.4)";
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.background = "linear-gradient(135deg, #10b981 0%, #059669 100%)";
                                      e.currentTarget.style.boxShadow = "0 2px 4px rgba(16, 185, 129, 0.3)";
                                    }}
                                  >
                                    Detay
                                  </button>
                                ) : item.trackingCode ? (
                                  <button
                                    type="button"
                                    onClick={() => handleRequestDetailOpenByTrackingCode(item.trackingCode!)}
                                    style={{
                                      width: "100%",
                                      padding: "8px 16px",
                                      fontSize: "14px",
                                      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                                      color: "white",
                                      border: "none",
                                      borderRadius: "8px",
                                      cursor: "pointer",
                                      fontWeight: "600",
                                      boxShadow: "0 2px 4px rgba(16, 185, 129, 0.3)",
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.background = "linear-gradient(135deg, #059669 0%, #047857 100%)";
                                      e.currentTarget.style.boxShadow = "0 4px 8px rgba(16, 185, 129, 0.4)";
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.background = "linear-gradient(135deg, #10b981 0%, #059669 100%)";
                                      e.currentTarget.style.boxShadow = "0 2px 4px rgba(16, 185, 129, 0.3)";
                                    }}
                                  >
                                    Detay
                                  </button>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        );
                      });
                      })()}
                    </div>
                  ) : (
                    <div className="dashboard-messages__state dashboard-messages__state--empty">
                      <div className="dashboard-messages__icon" aria-hidden="true">
                        🔍
                      </div>
                      <h3>{t("dashboard.noSearchResults")}</h3>
                      <p>{t("dashboard.noSearchResultsDescription")}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="dashboard-messages__state dashboard-messages__state--empty">
                  <div className="dashboard-messages__icon" aria-hidden="true">
                    💬
                  </div>
                  <h3>{t("dashboard.noMessages")}</h3>
                  <p>{t("dashboard.noMessagesDescription")}</p>
                </div>
              )}
            </section>
          ) : (
            <section className="dashboard-empty">
              <div className="dashboard-empty__icon" aria-hidden="true">
                📂
              </div>
              <h3>{t("dashboard.noContent")}</h3>
              <p>{t("dashboard.noContentDescription")}</p>
            </section>
          )}
        </main>
      </div>
      {selectedOpportunity
        ? (() => {
            const detail = selectedOpportunity.detail;
            const formatDateTime = (value: string | null) => {
              if (!value) {
                return getNotSpecifiedText();
              }
              const date = new Date(value);
              if (Number.isNaN(date.getTime())) {
                return value;
              }
              return new Intl.DateTimeFormat("tr-TR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              }).format(date);
            };
            const scheduleLabel =
              detail.scheduleStart || detail.scheduleEnd
                ? [formatDateTime(detail.scheduleStart), formatDateTime(detail.scheduleEnd)]
                    .filter((item, index, array) => !index || item !== array[index - 1])
                    .join(" – ")
                : getNotSpecifiedText();
            const addressLines = [
              detail.address.street,
              [detail.address.neighborhood, detail.address.district].filter(Boolean).join(" / ") || null,
              [detail.address.city, detail.address.postalCode].filter(Boolean).join(" "),
            ]
              .filter((line): line is string => Boolean(line && line.trim()))
              .map((line) => line.trim());
            const fieldEntries =
              detail.fields && isRecord(detail.fields)
                ? Object.entries(detail.fields).filter(([_, value]) => {
                    if (value === null || value === undefined) {
                      return false;
                    }
                    if (Array.isArray(value)) {
                      return value.length > 0;
                    }
                    return ["string", "number", "boolean"].includes(typeof value);
                  })
                : [];
            const renderFieldValue = (value: unknown) => {
              if (Array.isArray(value)) {
                return value.join(", ");
              }
              if (typeof value === "boolean") {
                return value ? t("common.yes") : t("common.no");
              }
              return String(value);
            };
            const canAcceptFixedPrice =
              detail.offerType === "GIVE" && detail.offerPriceValue !== null && Boolean(detail.quoteRequestId);
            const fixedPriceLabel =
              detail.offerPriceValue !== null ? formatCurrency(detail.offerPriceValue) : "";
            
            // Kullanıcının bu ilana teklif verip vermediğini ve onaylanıp onaylanmadığını kontrol et
            const hasUserOfferedOnOpportunity = (detail.serviceRequestId && providerOfferRequestIds.requestIds.has(detail.serviceRequestId)) ||
              (detail.quoteRequestId && providerOfferRequestIds.requestIds.has(detail.quoteRequestId)) ||
              (detail.trackingCode && providerOfferRequestIds.trackingCodes.has(detail.trackingCode));
            const userOfferForOpportunity = hasUserOfferedOnOpportunity 
              ? providerOffers.find((offer) => 
                  (detail.serviceRequestId && offer.requestId === detail.serviceRequestId) ||
                  (detail.quoteRequestId && offer.requestId === detail.quoteRequestId)
                )
              : null;
            const isOfferApprovedForOpportunity = userOfferForOpportunity?.status === "APPROVED";
            
            // İletişim bilgilerinin gizli olup olmadığını kontrol et
            // Eğer contact.preference varsa ama contact.phone ve contact.email yoksa veya boşsa, gizli olabilir
            // Ya da rawPayload'da contactVisibility === "hide" kontrolü yapılabilir
            const isContactHidden = detail.rawPayload && 
              typeof detail.rawPayload === "object" &&
              "contactVisibility" in detail.rawPayload &&
              detail.rawPayload.contactVisibility === "hide";
            
            // PROVIDER ise ve teklif onaylanmamışsa, iletişim bilgilerini gösterme
            const shouldShowContactInfo = user?.role === "PROVIDER" 
              ? isOfferApprovedForOpportunity 
              : true; // CUSTOMER ise her zaman göster
            
            return (
              <div
                className="opportunity-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="opportunityModalTitle"
                onClick={handleOpportunityClose}
              >
                <div
                  className="opportunity-modal__content"
                  onClick={(event) => event.stopPropagation()}
                  role="document"
                >
                  <div className="opportunity-modal__intro">
                    <button type="button" onClick={handleOpportunityClose} className="opportunity-modal__close">
                      ×
                    </button>
                    <h3 id="opportunityModalTitle">{translateServiceName(selectedOpportunity.title)}</h3>
                    <p>{`${t("dashboard.adNo")} ${detail.quoteRequestId ? requestNumberMap.get(detail.quoteRequestId) ?? getNotSpecifiedText() : getNotSpecifiedText()}`}</p>
                  </div>
                  <div className="opportunity-modal__body">
                    <section className="opportunity-modal__section">
                      <h4>{t("dashboard.listingSummary")}</h4>
                      <dl>
                        <div>
                          <dt>{t("dashboard.title")}</dt>
                          <dd>{translateServiceName(selectedOpportunity.title)}</dd>
                        </div>
                        <div>
                          <dt>{t("dashboard.status")}</dt>
                          <dd>{detail.serviceRequestStatus ? formatServiceRequestStatus(detail.serviceRequestStatus) : getNotSpecifiedText()}</dd>
                        </div>
                        <div>
                          <dt>{t("dashboard.plannedDate")}</dt>
                          <dd>{scheduleLabel}</dd>
                        </div>
                        <div>
                          <dt>{t("dashboard.budget")}</dt>
                          <dd>{detail.offerPriceValue !== null ? formatCurrency(detail.offerPriceValue) : getNotSpecifiedText()}</dd>
                        </div>
                        <div>
                          <dt>{t("dashboard.createdAt")}</dt>
                          <dd>{detail.scheduleStart ? formatDateTime(detail.scheduleStart) : getNotSpecifiedText()}</dd>
                        </div>
                      </dl>
                    </section>
                    <section className="opportunity-modal__section">
                      <h4>{t("dashboard.contactLabel")} ve {t("dashboard.address")}</h4>
                      <dl>
                        {shouldShowContactInfo && !isContactHidden ? (
                          <>
                        <div>
                          <dt>{t("forms.contactPreference")}</dt>
                          <dd>
                            {detail.contact.preference
                              ? detail.contact.preference === "phone"
                                ? t("dashboard.phoneLabel")
                                : t("dashboard.emailLabel")
                              : getNotSpecifiedText()}
                          </dd>
                        </div>
                        <div>
                          <dt>{t("dashboard.phoneLabel")}</dt>
                          <dd>{detail.contact.phone ?? getNotSpecifiedText()}</dd>
                        </div>
                        <div>
                          <dt>{t("dashboard.emailLabel")}</dt>
                          <dd>{detail.contact.email ?? getNotSpecifiedText()}</dd>
                        </div>
                        <div>
                          <dt>{t("dashboard.preferred")} {t("dashboard.contactLabel")}</dt>
                          <dd>{detail.contact.preferredValue ?? getNotSpecifiedText()}</dd>
                        </div>
                          </>
                        ) : user?.role === "PROVIDER" && isContactHidden ? (
                          <div>
                            <dt>{t("dashboard.contactLabel")}</dt>
                            <dd style={{ fontSize: "0.9rem", color: "#64748b", fontStyle: "italic", lineHeight: "1.5" }}>
                              {t("dashboard.contactHiddenMessage")}
                            </dd>
                          </div>
                        ) : null}
                        <div>
                          <dt>{t("dashboard.address")}</dt>
                          <dd>{addressLines.length ? addressLines.join(" · ") : getNotSpecifiedText()}</dd>
                        </div>
                      </dl>
                    </section>
                    {fieldEntries.length ? (
                      <section className="opportunity-modal__section">
                        <h4>{t("dashboard.additionalInfo")}</h4>
                        <dl>
                          {fieldEntries.map(([key, value]) => (
                            <div key={key}>
                              <dt>{key}</dt>
                              <dd>{renderFieldValue(value)}</dd>
                            </div>
                          ))}
                        </dl>
                      </section>
                    ) : null}
                  </div>
                  {offerError ? <div className="opportunity-modal__error">{offerError}</div> : null}
                  <footer className="opportunity-modal__footer">
                    {canAcceptFixedPrice ? (
                      <button
                        type="button"
                        className="opportunity-modal__fixed"
                        onClick={handleAcceptFixedPrice}
                        disabled={isAcceptingFixedPrice}
                      >
                        {isAcceptingFixedPrice ? t("dashboard.accepting") : `${fixedPriceLabel} ${t("dashboard.accept")}`}
                      </button>
                    ) : null}
                    <div className="opportunity-modal__offer">
                      <label htmlFor="opportunityOfferAmount">{t("dashboard.offerAmountLabel")}</label>
                      <input
                        id="opportunityOfferAmount"
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={offerAmount}
                        onChange={handleOfferAmountChange}
                      />
                    </div>
                    <button
                      type="button"
                      className="opportunity-modal__submit"
                      onClick={handleOfferSubmit}
                      disabled={isOfferSubmitting}
                    >
                      {isOfferSubmitting ? t("dashboard.sending") : t("dashboard.submitOffer")}
                    </button>
                  </footer>
                </div>
              </div>
            );
          })()
        : null}
      {requestDialog && activeRequestDialog ? (
        <div
          className="dashboard-message-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboardRequestModalTitle"
          onClick={handleRequestModalClose}
        >
          <div className={requestModalContentClass} onClick={(event) => event.stopPropagation()}>
            {isRequestEditMode ? (
              <header className="dashboard-message-modal__header">
                <div>
                  <h2 id="dashboardRequestModalTitle">{t("dashboard.editListing")}</h2>
                  <p>{t("dashboard.adNo")} {(() => {
                    // Önce trackingCode'u kontrol et - trackingCode varsa her zaman orijinal formatını göster
                    const request = activeRequestDialog || requestDialog?.request;
                    if (request?.trackingCode && request.trackingCode.trim()) {
                      const trimmedTrackingCode = request.trackingCode.trim();
                      // CA- ile başlıyorsa direkt göster, değilse CA- ekle
                      if (trimmedTrackingCode.startsWith("CA-")) {
                        return trimmedTrackingCode;
                      } else {
                        return `CA-${trimmedTrackingCode}`;
                      }
                    }
                    // trackingCode yoksa requestNumberMap'e bak
                    if (request?.id) {
                      const number = requestNumberMap.get(request.id);
                    if (number) return number;
                    // Fallback: If not in map, calculate based on total count
                    const totalCount = quoteRequests.length + (requestDialog?.request && !quoteRequests.some((r) => r.id === requestDialog.request.id) ? 1 : 0);
                    return `CA-${totalCount}`;
                    }
                    return getNotSpecifiedText();
                  })()}</p>
                </div>
                <button
                  type="button"
                  className="dashboard-message-modal__close"
                  onClick={handleRequestModalClose}
                  aria-label={t("common.close")}
                >
                  ×
                </button>
              </header>
            ) : (
              <div className="dashboard-request-modal__intro">
                <button
                  type="button"
                  className="dashboard-message-modal__close"
                  onClick={handleRequestModalClose}
                  aria-label={t("common.close")}
                >
                  ×
                </button>
                <h2 id="dashboardRequestModalTitle">{requestListingTitle}</h2>
                <p>{`${requestStatusLabel} • ${t("dashboard.adNo")} ${(() => {
                    // Önce trackingCode'u kontrol et - trackingCode varsa her zaman orijinal formatını göster
                    const request = activeRequestDialog || requestDialog?.request;
                    if (request?.trackingCode && request.trackingCode.trim()) {
                      const trimmedTrackingCode = request.trackingCode.trim();
                      // CA- ile başlıyorsa direkt göster, değilse CA- ekle
                      if (trimmedTrackingCode.startsWith("CA-")) {
                        return trimmedTrackingCode;
                      } else {
                        return `CA-${trimmedTrackingCode}`;
                      }
                    }
                    // trackingCode yoksa requestNumberMap'e bak
                    if (request?.id) {
                      const number = requestNumberMap.get(request.id);
                    if (number) return number;
                    // Fallback: If not in map, calculate based on total count
                    const totalCount = quoteRequests.length + (requestDialog?.request && !quoteRequests.some((r) => r.id === requestDialog.request.id) ? 1 : 0);
                    return `CA-${totalCount}`;
                    }
                    return getNotSpecifiedText();
                  })()}`}</p>
              </div>
            )}
            {isRequestEditMode ? (
              <form className="dashboard-message-modal__body" onSubmit={handleRequestEditSubmit}>
                <label className="dashboard-message-modal__field">
                  <span>{t("dashboard.startDate")}</span>
                  <input
                    type="date"
                    name="scheduleStart"
                    value={requestEditForm.scheduleStart}
                    onChange={handleRequestEditChange}
                    max={requestEditForm.scheduleEnd || undefined}
                  />
                </label>
                <label className="dashboard-message-modal__field">
                  <span>{t("dashboard.endDate")}</span>
                  <input
                    type="date"
                    name="scheduleEnd"
                    value={requestEditForm.scheduleEnd}
                    onChange={handleRequestEditChange}
                    min={requestEditForm.scheduleStart || undefined}
                  />
                </label>
                <label className="dashboard-message-modal__field">
                  <span>{t("dashboard.budgetCad")}</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    name="offerPrice"
                    value={requestEditForm.offerPrice}
                    onChange={handleRequestEditChange}
                    placeholder="0.00"
                  />
                </label>
                <label className="dashboard-message-modal__field">
                  <span>{t("dashboard.note")}</span>
                  <textarea
                    name="note"
                    value={requestEditForm.note}
                    onChange={handleRequestEditChange}
                    rows={4}
                    placeholder={t("dashboard.addBriefNoteAboutRequest")}
                  />
                </label>
                <label className="dashboard-message-modal__field">
                  <span>{t("forms.contactPreference")}</span>
                  <select
                    name="contactPreference"
                    value={requestEditForm.contactPreference}
                    onChange={handleRequestEditChange}
                  >
                    <option value="">{t("common.select")}</option>
                    <option value="email">{t("dashboard.emailLabel")}</option>
                    <option value="phone">{t("dashboard.phoneLabel")}</option>
                  </select>
                </label>
                {requestEditError ? (
                  <div className="dashboard-request-modal__error" role="alert">
                    {requestEditError}
                  </div>
                ) : null}
                <footer className="dashboard-message-modal__actions">
                  <button
                    type="button"
                    className="dashboard-message-modal__cancel"
                    onClick={() => handleRequestDetailOpen(activeRequestDialog)}
                    disabled={isRequestUpdating}
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    className="dashboard-message-modal__submit"
                    disabled={isRequestUpdating}
                  >
                    {isRequestUpdating ? t("common.saving") : t("common.save")}
                  </button>
                </footer>
              </form>
            ) : (
              <>
                <div className="dashboard-message-modal__body dashboard-request-modal__body">
                  <section className="dashboard-request-modal__section">
                    <h3>{t("dashboard.listingSummary")}</h3>
                    <dl className="dashboard-request-modal__list">
                      <div>
                        <dt>{t("dashboard.title")}</dt>
                        <dd>{requestListingTitle}</dd>
                      </div>
                      <div>
                        <dt>{t("dashboard.status")}</dt>
                        <dd>{formatRequestStatus(activeRequestDialog.status)}</dd>
                      </div>
                      <div>
                        <dt>{t("dashboard.plannedDate")}</dt>
                        <dd>{requestScheduleLabel}</dd>
                      </div>
                      <div>
                        <dt>{t("dashboard.budget")}</dt>
                        <dd>{requestOfferPriceLabel}</dd>
                      </div>
                      <div>
                        <dt>{t("dashboard.createdAt")}</dt>
                        <dd>{formatDateLabel(activeRequestDialog.createdAt)}</dd>
                      </div>
                      <div>
                        <dt>{t("dashboard.userLabel")}</dt>
                        <dd>
                          {activeRequestDialog.customerName && activeRequestDialog.customerId ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                console.log("Customer clicked in request detail:", {
                                  customerId: activeRequestDialog.customerId,
                                  customerName: activeRequestDialog.customerName,
                                });
                                if (activeRequestDialog.customerId) {
                                  setUserProfileDialog({
                                    userId: activeRequestDialog.customerId,
                                    userName: activeRequestDialog.customerName,
                                  });
                                }
                              }}
                              style={{
                                background: "none",
                                border: "none",
                                color: "#3b82f6",
                                cursor: "pointer",
                                textDecoration: "underline",
                                padding: 0,
                                fontSize: "inherit",
                                fontFamily: "inherit",
                              }}
                            >
                              {activeRequestDialog.customerName}
                            </button>
                          ) : (
                            activeRequestDialog.customerName || t("dashboard.user")
                          )}
                        </dd>
                      </div>
                      {activeRequestDialog.serviceRequest ? (
                        <div>
                          <dt>{t("dashboard.listingStatus")}</dt>
                          <dd>{formatServiceRequestStatus(activeRequestDialog.serviceRequest.status)}</dd>
                        </div>
                      ) : null}
                    </dl>
                  </section>
                  {activeRequestDialog.note ? (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.workToBeDone")}</h3>
                      <p className="dashboard-request-modal__note">{activeRequestDialog.note}</p>
                    </section>
                  ) : null}
                  {requestContactEntries.length ? (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.contact")}</h3>
                      <dl className="dashboard-request-modal__list">
                        {requestContactEntries.map(([key, value]) => (
                          <div key={`contact-${key}`}>
                            <dt>{formatKeyLabel(key)}</dt>
                            <dd>{formatDetailValue(value)}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  ) : user?.role === "PROVIDER" && isRequestContactHidden ? (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.contact")}</h3>
                      <dl className="dashboard-request-modal__list">
                        <div>
                          <dt>{t("dashboard.contact")}</dt>
                          <dd style={{ fontSize: "0.9rem", color: "#64748b", fontStyle: "italic", lineHeight: "1.5" }}>
                            {t("dashboard.contactHiddenMessage")}
                          </dd>
                        </div>
                      </dl>
                    </section>
                  ) : null}
                  {requestAddressEntries.length ? (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.address")}</h3>
                      <dl className="dashboard-request-modal__list">
                        {requestAddressEntries.map(([key, value]) => (
                          <div key={`address-${key}`}>
                            <dt>{formatKeyLabel(key)}</dt>
                            <dd>{formatDetailValue(value)}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  ) : null}
                  {requestFieldEntries.length ? (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.offerDetails")}</h3>
                      <dl className="dashboard-request-modal__list">
                        {requestFieldEntries.map(([key, value]) => (
                          <div key={`field-${key}`}>
                            <dt>{formatKeyLabel(key)}</dt>
                            <dd>{formatDetailValue(value)}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  ) : null}
                  {filteredRequestOffers.length > 0 && !requestDialog?.isFromQuoteRequestNew ? (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.offers")}</h3>
                      <div className="dashboard-request-modal__offers">
                        {filteredRequestOffers.map((offer) => {
                          const canDecide = ["SUBMITTED", "UNDER_REVIEW"].includes(offer.status);
                          const isProcessing =
                            requestOfferAction?.offerId === offer.id && requestOfferAction.requestId === activeRequestDialog.id;
                          
                          return (
                            <article key={offer.id} className="dashboard-request-offer">
                              <dl>
                                <div>
                                  <dt>{t("dashboard.submitted")}</dt>
                                  <dd>{offer.submittedAt ? formatDateLabel(offer.submittedAt) : getNotSpecifiedText()}</dd>
                                </div>
                                {offer.message ? (
                                  <div>
                                    <dt>{t("dashboard.note")}</dt>
                                    <dd>{offer.message}</dd>
                                  </div>
                                ) : null}
                              </dl>
                              {canDecide ? (
                                <div className="dashboard-request-offer__actions">
                                  <button
                                    type="button"
                                    onClick={() => handleRequestOfferDecision(activeRequestDialog, offer, "DECLINED")}
                                    disabled={isProcessing}
                                    className="dashboard-request-offer__decline"
                                  >
                                    {isProcessing ? t("dashboard.updating") : t("dashboard.decline")}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRequestOfferDecision(activeRequestDialog, offer, "APPROVED")}
                                    disabled={isProcessing}
                                    className="dashboard-request-offer__approve"
                                  >
                                    {isProcessing ? t("dashboard.updating") : t("dashboard.awardListing")}
                                  </button>
                                </div>
                              ) : null}
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  ) : null}
                  {messageOfferInfo && messageOfferInfo.isDeclined ? (
                    <section className="dashboard-request-modal__section dashboard-request-modal__section--message-offer">
                      <h3>{t("dashboard.yourOffer")}</h3>
                      <dl className="dashboard-request-modal__list">
                        <div>
                          <dt>{t("dashboard.priceYouGave")}</dt>
                          <dd>
                            {messageOfferInfo.offerAmount
                              ? formatCurrency(messageOfferInfo.offerAmount)
                              : getNotSpecifiedText()}
                          </dd>
                        </div>
                      </dl>
                      {messageOfferInfo.showOfferForm ? (
                        <div className="dashboard-request-modal__offer-form">
                          <label htmlFor="messageOfferAmount" className="dashboard-request-modal__offer-label">
                            {t("dashboard.newOfferAmount")}
                          </label>
                          <input
                            id="messageOfferAmount"
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            value={messageOfferAmount}
                            onChange={(e) => {
                              setMessageOfferAmount(e.target.value);
                              setMessageOfferError(null);
                            }}
                            className="dashboard-request-modal__offer-input"
                          />
                          {messageOfferError ? (
                            <div className="dashboard-request-modal__offer-error">{messageOfferError}</div>
                          ) : null}
                          <div className="dashboard-request-modal__offer-form-actions">
                            <button
                              type="button"
                              className="dashboard-request-modal__offer-submit"
                              onClick={async () => {
                                if (!activeRequestDialog?.serviceRequest?.id) {
                                  setMessageOfferError("Talep kimliği bulunamadı.");
                                  return;
                                }
                                if (!tokens?.accessToken) {
                                  setMessageOfferError("Teklif göndermek için giriş yapmalısınız.");
                                  return;
                                }
                                const normalized = messageOfferAmount.replace(",", ".").trim();
                                if (!normalized.length) {
                                  setMessageOfferError("Lütfen bir fiyat girin.");
                                  return;
                                }
                                const numericValue = Number(normalized);
                                if (!Number.isFinite(numericValue) || numericValue <= 0) {
                                  setMessageOfferError("Geçerli bir fiyat girin.");
                                  return;
                                }
                                setIsMessageOfferSubmitting(true);
                                setMessageOfferError(null);
                                try {
                                  const response = await fetch("/api/v1/offers", {
                                    method: "POST",
                                    headers: {
                                      Authorization: `Bearer ${tokens.accessToken}`,
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({
                                      requestId: activeRequestDialog.serviceRequest.id,
                                      amount: numericValue,
                                      currency: "CAD",
                                    }),
                                  });
                                  if (!response.ok) {
                                    const payload = (await response.json().catch(() => null)) as { message?: string } | null;
                                    throw new Error(payload?.message ?? "Teklif gönderilemedi.");
                                  }
                                  showSiteMessage(t("dashboard.offerSentSuccessfully"), "success");
                                  setMessageOfferAmount("");
                                  handleRequestModalClose();
                                  void loadProviderOffers();
                                  void loadOpportunities({ silent: true });
                                  void loadQuoteRequests();
                                } catch (error) {
                                  console.error(t("dashboard.offerSendFailed"), error);
                                  setMessageOfferError(error instanceof Error ? error.message : "Teklif gönderilemedi.");
                                } finally {
                                  setIsMessageOfferSubmitting(false);
                                }
                              }}
                              disabled={isMessageOfferSubmitting}
                            >
                              {isMessageOfferSubmitting ? t("dashboard.sending") : t("dashboard.sendOffer")}
                            </button>
                            <button
                              type="button"
                              className="dashboard-request-modal__offer-cancel"
                              onClick={() => {
                                setRequestDialog({
                                  ...requestDialog,
                                  mode: "view",
                                  messageOfferInfo: {
                                    ...messageOfferInfo,
                                    showOfferForm: false,
                                  },
                                });
                                setMessageOfferAmount("");
                                setMessageOfferError(null);
                              }}
                              disabled={isMessageOfferSubmitting}
                            >
                              {t("dashboard.cancel")}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="dashboard-request-modal__message">
                          <p>İlan Henüz Verilmedi. Yeni Tekliflerle Şansınızı Tekrar Deneyin.</p>
                          <button
                            type="button"
                            className="dashboard-request-modal__offer-button"
                            onClick={() => {
                              if (activeRequestDialog?.serviceRequest?.id) {
                                setRequestDialog({
                                  ...requestDialog,
                                  mode: "view",
                                  messageOfferInfo: {
                                    ...messageOfferInfo,
                                    showOfferForm: true,
                                  },
                                });
                              }
                            }}
                          >
                            {t("dashboard.submitOffer")}
                          </button>
                        </div>
                      )}
                    </section>
                  ) : messageOfferInfo && messageOfferInfo.isApproved ? (
                    <section className="dashboard-request-modal__section dashboard-request-modal__section--message-offer-approved">
                      <h3>Teklifiniz</h3>
                      <dl className="dashboard-request-modal__list">
                        <div>
                          <dt>Verdiğiniz Fiyat</dt>
                          <dd>
                            {messageOfferInfo.offerAmount
                              ? formatCurrency(messageOfferInfo.offerAmount)
                              : getNotSpecifiedText()}
                          </dd>
                        </div>
                      </dl>
                      <div className="dashboard-request-modal__message dashboard-request-modal__message--approved">
                        <p>{t("dashboard.congratulationsJobYoursContactCustomer")}</p>
                      </div>
                    </section>
                  ) : null}
                  {requestDialog?.isFromQuoteRequestNew && activeRequestDialog?.serviceRequest?.id ? (
                    <section className="dashboard-request-modal__section dashboard-request-modal__section--message-offer">
                      <div className="dashboard-request-modal__offer-form">
                        <label htmlFor="newOpportunityOfferAmount" className="dashboard-request-modal__offer-label">
                          {t("dashboard.offerAmountLabel")}
                        </label>
                        <input
                          id="newOpportunityOfferAmount"
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          value={messageOfferAmount}
                          onChange={(e) => {
                            setMessageOfferAmount(e.target.value);
                            setMessageOfferError(null);
                          }}
                          className="dashboard-request-modal__offer-input"
                        />
                        {messageOfferError ? (
                          <div className="dashboard-request-modal__offer-error">{messageOfferError}</div>
                        ) : null}
                        <div className="dashboard-request-modal__offer-form-actions">
                          <button
                            type="button"
                            className="dashboard-request-modal__offer-submit"
                            onClick={async () => {
                              if (!activeRequestDialog?.serviceRequest?.id) {
                                setMessageOfferError(t("dashboard.requestIdNotFoundError"));
                                return;
                              }
                              if (!tokens?.accessToken) {
                                setMessageOfferError(t("dashboard.loginRequiredForOffer"));
                                return;
                              }
                              const normalized = messageOfferAmount.replace(",", ".").trim();
                              if (!normalized.length) {
                                setMessageOfferError(t("dashboard.pleaseEnterPrice"));
                                return;
                              }
                              const numericValue = Number(normalized);
                              if (!Number.isFinite(numericValue) || numericValue <= 0) {
                                setMessageOfferError(t("dashboard.enterValidPriceOffer"));
                                return;
                              }
                              setIsMessageOfferSubmitting(true);
                              setMessageOfferError(null);
                              try {
                                const response = await fetch("/api/v1/offers", {
                                  method: "POST",
                                  headers: {
                                    Authorization: `Bearer ${tokens.accessToken}`,
                                    "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({
                                    requestId: activeRequestDialog.serviceRequest.id,
                                    amount: numericValue,
                                    currency: "CAD",
                                  }),
                                });
                                if (!response.ok) {
                                  const payload = (await response.json().catch(() => null)) as { message?: string } | null;
                                  const errorMessage = payload?.message ?? t("dashboard.offerSendFailed");
                                  // Backend'den gelen Türkçe hata mesajlarını çeviri anahtarlarına map et
                                  if (errorMessage === "Bu ilana ait bekleyen teklifiniz varken yeni teklif veremezsiniz.") {
                                    throw new Error(t("dashboard.offerCannotBeSubmittedPending"));
                                }
                                  throw new Error(errorMessage);
                                }
                                showSiteMessage(t("dashboard.offerSentSuccessfully"), "success");
                                setMessageOfferAmount("");
                                handleRequestModalClose();
                                void loadProviderOffers();
                                void loadOpportunities({ silent: true });
                                void loadQuoteRequests();
                              } catch (error) {
                                console.error(t("dashboard.offerSendFailed"), error);
                                setMessageOfferError(error instanceof Error ? error.message : t("dashboard.offerSendFailed"));
                              } finally {
                                setIsMessageOfferSubmitting(false);
                              }
                            }}
                            disabled={isMessageOfferSubmitting}
                          >
                            {isMessageOfferSubmitting ? t("dashboard.sending") : t("dashboard.submitOffer")}
                          </button>
                        </div>
                      </div>
                    </section>
                  ) : null}
                </div>
                <footer className="dashboard-message-modal__actions">
                  <button type="button" className="dashboard-message-modal__cancel" onClick={handleRequestModalClose}>
                    {t("common.close")}
                  </button>
                  {user?.role === "PROVIDER" && !requestDialog?.isFromQuoteRequestNew && (!messageOfferInfo || (!messageOfferInfo.isDeclined && !messageOfferInfo.isApproved)) && activeRequestDialog?.serviceRequest?.id && activeRequestDialog?.status && activeRequestDialog.status !== "UNKNOWN" && activeRequestDialog.status !== "COMPLETED" && !hasApprovedOffer ? (
                    <button
                      type="button"
                      className="dashboard-message-modal__submit"
                      onClick={async () => {
                        // Provider için teklif verme butonu
                        // serviceRequestId yoksa quoteRequestId veya trackingCode kullan
                        const requestId = activeRequestDialog?.serviceRequest?.id || activeRequestDialog?.id || activeRequestDialog?.trackingCode;
                        if (!requestId) {
                          showSiteMessage(t("dashboard.requestIdNotFoundError"), "error");
                          return;
                        }
                        if (!tokens?.accessToken) {
                          showSiteMessage(t("dashboard.loginRequiredForOffer"), "info");
                          return;
                        }
                        // Teklif verme modal'ını aç veya direkt teklif formunu göster
                        const offerAmount = prompt(t("dashboard.enterOfferAmountPrompt"));
                        if (!offerAmount) return;
                        const normalized = offerAmount.replace(",", ".").trim();
                        if (!normalized.length) {
                          showSiteMessage(t("dashboard.pleaseEnterPrice"), "error");
                          return;
                        }
                        const numericValue = Number(normalized);
                        if (!Number.isFinite(numericValue) || numericValue <= 0) {
                          showSiteMessage(t("dashboard.enterValidPriceOffer"), "error");
                          return;
                        }
                        try {
                          const response = await fetch("/api/v1/offers", {
                            method: "POST",
                            headers: {
                              Authorization: `Bearer ${tokens.accessToken}`,
                              "Content-Type": "application/json",
                            },
                            body: JSON.stringify({
                              requestId: requestId,
                              amount: numericValue,
                              currency: "CAD",
                            }),
                          });
                          if (!response.ok) {
                            const payload = (await response.json().catch(() => null)) as { message?: string } | null;
                            throw new Error(payload?.message ?? "Teklif gönderilemedi.");
                          }
                          showSiteMessage(t("dashboard.offerSentSuccessfully"), "success");
                          handleRequestModalClose();
                          void loadProviderOffers();
                          void loadOpportunities({ silent: true });
                          void loadQuoteRequests();
                        } catch (error) {
                          console.error(t("dashboard.offerSendFailed"), error);
                          showSiteMessage(error instanceof Error ? error.message : t("dashboard.offerSendFailed"), "error");
                        }
                      }}
                    >
                      {t("dashboard.submitOffer")}
                    </button>
                  ) : !requestDialog?.isFromQuoteRequestNew && (!messageOfferInfo || (!messageOfferInfo.isDeclined && !messageOfferInfo.isApproved)) && user?.role === "CUSTOMER" ? (
                    <button
                      type="button"
                      className="dashboard-message-modal__submit"
                      onClick={() => handleRequestEditOpen(activeRequestDialog)}
                    >
                      Düzenle
                    </button>
                  ) : null}
                </footer>
              </>
            )}
          </div>
        </div>
      ) : null}
      {providerOfferDialog ? (
        <div
          className="dashboard-message-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboardOfferModalTitle"
          onClick={handleProviderOfferClose}
        >
          <div className="dashboard-message-modal__content" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="dashboard-message-modal__close"
              onClick={handleProviderOfferClose}
              aria-label={t("common.close")}
            >
              ×
            </button>
            <div className="dashboard-message-modal__body dashboard-request-modal__body">
              {providerOfferJobAwardedMessage ? (
                <div className="dashboard-request-modal__alert dashboard-request-modal__alert--awarded">
                  <strong>{t("dashboard.information")}: {t("dashboard.serviceAwardedToAnotherUser")}</strong>
                </div>
              ) : null}
              <section className="dashboard-request-modal__section">
                <h3>{t("dashboard.summary")}</h3>
                <dl className="dashboard-request-modal__list">
                  <div>
                    <dt>{t("dashboard.status")}</dt>
                    <dd>{providerOfferStatusLabel}</dd>
                  </div>
                  <div>
                    <dt>{t("dashboard.amount")}</dt>
                    <dd>{providerOfferAmountLabel}</dd>
                  </div>
                  <div>
                    <dt>{t("dashboard.submitted")}</dt>
                    <dd>{providerOfferSubmittedLabel}</dd>
                  </div>
                  <div>
                    <dt>{t("dashboard.listingNumber")}</dt>
                    <dd>{providerOfferIlanNo ?? getNotSpecifiedText()}</dd>
                  </div>
                  <div>
                    <dt>{t("dashboard.listingStatus")}</dt>
                    <dd>{providerOfferRequestStatusLabel}</dd>
                  </div>
                  <div>
                    <dt>{t("dashboard.customer")}</dt>
                    <dd>
                      {providerOfferDialog.customerName && providerOfferDialog.customerId ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            console.log("🔵 Customer clicked:", {
                              customerId: providerOfferDialog.customerId,
                              customerName: providerOfferDialog.customerName,
                              fullOffer: providerOfferDialog,
                            });
                            const dialogData = {
                              userId: providerOfferDialog.customerId!,
                              userName: providerOfferDialog.customerName,
                            };
                            console.log("🔵 Setting userProfileDialog:", dialogData);
                            setUserProfileDialog(dialogData);
                            console.log("🔵 userProfileDialog set, modal should open");
                          }}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#3b82f6",
                            cursor: "pointer",
                            textDecoration: "underline",
                            padding: 0,
                            fontSize: "inherit",
                            fontFamily: "inherit",
                          }}
                        >
                          {providerOfferDialog.customerName}
                        </button>
                      ) : (
                        <span>
                          {providerOfferDialog.customerName ?? getUnknownText(t)}
                          {!providerOfferDialog.customerId && providerOfferDialog.customerName && (
                            <span style={{ fontSize: "10px", color: "#ef4444", marginLeft: "8px" }}>
                              (ID yok)
                            </span>
                          )}
                        </span>
                      )}
                    </dd>
                  </div>
                  {providerOfferDialog.status === "APPROVED" && providerOfferContactInfo ? (
                    <div>
                      <dt>İletişim</dt>
                      <dd>{`${providerOfferContactInfo.label}: ${providerOfferContactInfo.value}`}</dd>
                    </div>
                  ) : null}
                </dl>
              </section>
              <section className="dashboard-request-modal__section">
                <h3>Mesaj</h3>
                <p className="dashboard-request-modal__note">{providerOfferNote}</p>
              </section>
              {providerOfferRequestDetails ? (
                <>
                  <section className="dashboard-request-modal__section">
                    <h3>{t("dashboard.jobSummary")}</h3>
                    <dl className="dashboard-request-modal__list">
                      <div>
                        <dt>{t("dashboard.title")}</dt>
                        <dd>
                          {providerOfferRequestDetails.title ??
                            providerOfferDialog.requestTitle ??
                            t("dashboard.serviceRequestFallback")}
                        </dd>
                      </div>
                      <div>
                        <dt>{t("dashboard.status")}</dt>
                        <dd>
                          {providerOfferRequestDetails.status
                            ? formatServiceRequestStatus(providerOfferRequestDetails.status)
                            : getNotSpecifiedText()}
                        </dd>
                      </div>
                      <div>
                        <dt>{t("dashboard.plannedDate")}</dt>
                        <dd>{providerOfferRequestScheduleLabel}</dd>
                      </div>
                      <div>
                        <dt>{t("dashboard.budget")}</dt>
                        <dd>{formatCurrency(providerOfferRequestDetails.offerPrice)}</dd>
                      </div>
                    </dl>
                  </section>
                  {providerOfferRequestDetails.note ? (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.workToBeDone")}</h3>
                      <p className="dashboard-request-modal__note">
                        {providerOfferRequestDetails.note}
                      </p>
                    </section>
                  ) : null}
                  {providerOfferRequestDetails.contact &&
                  providerOfferDialog.status === "APPROVED" ? (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.contactLabel")}</h3>
                      <dl className="dashboard-request-modal__list">
                        <div>
                          <dt>{t("dashboard.preference")}</dt>
                          <dd>
                            {providerOfferRequestDetails.contact.preference === "phone"
                              ? t("dashboard.phoneLabel")
                              : providerOfferRequestDetails.contact.preference === "email"
                                ? t("dashboard.emailLabel")
                                : getNotSpecifiedText()}
                          </dd>
                        </div>
                        {providerOfferRequestDetails.contact.preference === "phone" ? (
                          <div>
                            <dt>{t("dashboard.phoneLabel")}</dt>
                            <dd>{providerOfferRequestDetails.contact.phone ?? getNotSpecifiedText()}</dd>
                          </div>
                        ) : providerOfferRequestDetails.contact.preference === "email" ? (
                          <div>
                            <dt>{t("dashboard.emailLabel")}</dt>
                            <dd>{providerOfferRequestDetails.contact.email ?? getNotSpecifiedText()}</dd>
                          </div>
                        ) : null}
                        <div>
                          <dt>{t("dashboard.preferred")}</dt>
                          <dd>
                            {providerOfferRequestDetails.contact.preferredValue ??
                              (providerOfferRequestDetails.contact.preference === "phone"
                                ? providerOfferRequestDetails.contact.phone
                                : providerOfferRequestDetails.contact.preference === "email"
                                  ? providerOfferRequestDetails.contact.email
                                  : getNotSpecifiedText())}
                          </dd>
                        </div>
                      </dl>
                    </section>
                  ) : null}
                  {providerOfferRequestAddressEntries.length ? (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.address")}</h3>
                      <dl className="dashboard-request-modal__list">
                        {providerOfferRequestAddressEntries.map(([key, value]) => (
                          <div key={`provider-address-${key}`}>
                            <dt>{formatKeyLabel(key)}</dt>
                            <dd>{formatDetailValue(value)}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  ) : null}
                  {providerOfferRequestFieldEntries.length ? (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.offerDetails")}</h3>
                      <dl className="dashboard-request-modal__list">
                        {providerOfferRequestFieldEntries.map(([key, value]) => (
                          <div key={`provider-field-${key}`}>
                            <dt>{formatKeyLabel(key)}</dt>
                            <dd>{formatDetailValue(value)}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  ) : null}
                </>
              ) : null}
            </div>
            <footer className="dashboard-message-modal__actions">
              <button
                type="button"
                className="dashboard-message-modal__submit"
                onClick={handleProviderOfferRequoteFromModal}
                disabled={isProviderRequoting || providerOfferDialog?.status === "APPROVED"}
              >
                {providerOfferDialog?.status === "APPROVED"
                  ? t("dashboard.offerApproved")
                  : isProviderRequoting
                    ? t("dashboard.submitting")
                    : t("dashboard.resubmitOffer")}
              </button>
              <button type="button" className="dashboard-message-modal__cancel" onClick={handleProviderOfferClose}>
                {t("common.close")}
              </button>
            </footer>
          </div>
        </div>
      ) : null}
      {providerRequoteDialog ? (
        <div
          className="dashboard-requote-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboardRequoteModalTitle"
          onClick={handleProviderRequoteClose}
        >
          <div className="dashboard-requote-modal__card" onClick={(event) => event.stopPropagation()}>
            <div className="dashboard-requote-modal__body">
              <label className="dashboard-requote-modal__field">
                <span>Tutar (CAD)</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={providerRequoteDialog.amount}
                  onChange={handleProviderRequoteAmountChange}
                  placeholder={t("dashboard.examplePrice")}
                  autoFocus
                  disabled={isProviderRequoting}
                />
              </label>
              {providerRequoteError ? (
                <p className="dashboard-requote-modal__error" role="alert">
                  {providerRequoteError}
                </p>
              ) : null}
            </div>
            <footer className="dashboard-requote-modal__actions">
              <button
                type="button"
                className="dashboard-requote-modal__submit"
                onClick={handleProviderRequoteSubmit}
                disabled={isProviderRequoting}
              >
                {isProviderRequoting ? t("dashboard.sending") : t("dashboard.submitOfferButton")}
              </button>
              <button
                type="button"
                className="dashboard-requote-modal__cancel"
                onClick={handleProviderRequoteClose}
                disabled={isProviderRequoting}
              >
                {t("dashboard.cancel")}
              </button>
            </footer>
          </div>
        </div>
      ) : null}
      {isServiceModalOpen ? (
        <div
          className="dashboard-service-modal"
          role="dialog"
          aria-modal="true"
          onClick={handleServiceModalClose}
        >
          <div className="dashboard-service-modal__content" onClick={(event) => event.stopPropagation()} style={{ position: "relative" }}>
            <button type="button" className="dashboard-service-modal__close" onClick={handleServiceModalClose} aria-label={t("common.close")} style={{ position: "absolute", top: "16px", right: "16px", zIndex: 10 }}>
                ×
              </button>
            <div className="dashboard-service-modal__body">
              <div className="dashboard-service-modal__groups-wrapper">
                <div className="dashboard-service-modal__groups" aria-label={t("dashboard.serviceCategories")}>
                  {dynamicServicePickerGroups.map(({ id, label }) => {
                    const staticGroups = getServicePickerGroups(t);
                    const staticGroupMap = new Map(staticGroups.map((group) => [group.id, group]));
                    const config = dynamicServicePickerGroupMap.get(id) ?? staticGroupMap.get(id);
                    if (!config) {
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleServiceModalGroupChange(id)}
                          className={`dashboard-service-modal__group ${id === serviceModalGroup ? "is-active" : ""}`}
                        >
                          {label}
                        </button>
                      );
                    }
                    // Backend'den yüklenen hizmetleri kullan (öncelikli)
                    const backendServices = backendServicesByGroup[config.categoryGroup] ?? [];
                    // Fallback olarak statik hizmetleri kullan
                    const staticServices = config.services ?? [];
                    const groupOptions = backendServices.length > 0 ? backendServices : staticServices;
                    const hasSelectedInGroup = groupOptions.some(service => serviceModalSelections.includes(service));
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleServiceModalGroupChange(id)}
                        className={`dashboard-service-modal__group ${id === serviceModalGroup ? "is-active" : ""} ${hasSelectedInGroup ? "selected" : ""}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="dashboard-service-modal__content-area">
                {serviceModalOptions.length ? (
                  <>
                    <div className="dashboard-service-modal__header-actions">
                      <span className="dashboard-service-modal__count">
                        {t("services.serviceCount").replace("{count}", String(serviceModalOptions.length))}
                      </span>
                      <div className="dashboard-service-modal__action-buttons">
                        {isAllSelected ? (
                          <button
                            type="button"
                            onClick={handleServiceModalDeselectAll}
                            className="dashboard-service-modal__action-btn dashboard-service-modal__action-btn--remove"
                          >
                            {t("services.removeAll")}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleServiceModalSelectAll}
                            className="dashboard-service-modal__action-btn dashboard-service-modal__action-btn--select"
                          >
                            {t("services.selectAll")}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="dashboard-service-modal__grid">
                      {serviceModalOptions.map((service) => {
                        const isExisting = serviceModalExisting.has(service);
                        const isChecked = serviceModalSelections.includes(service);
                        return (
                          <label
                            key={service}
                            className={`dashboard-service-modal__tile ${isExisting && isChecked ? "is-existing" : ""}`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleServiceModalToggle(service)}
                            />
                            <span>{translateServiceName(service)}</span>
                            {isExisting && isChecked ? <span className="dashboard-service-modal__tag">{t("services.added")}</span> : null}
                          </label>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <p className="dashboard-service-modal__empty">{t("services.noActiveServicesInCategory")}</p>
                )}
              </div>
            </div>
            <footer className="dashboard-service-modal__actions">
              <button type="button" className="dashboard-service-modal__cancel" onClick={handleServiceModalClose}>
                {t("services.cancel")}
              </button>
              <button type="button" className="dashboard-service-modal__confirm" onClick={handleServiceModalConfirm}>
                {t("services.saveChanges")}
              </button>
            </footer>
          </div>
        </div>
      ) : null}
      {isMessageModalOpen ? (
        <div
          className="dashboard-message-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dashboardMessageModalTitle"
          onClick={handleMessageModalClose}
        >
          <div className="dashboard-message-modal__content" onClick={(event) => event.stopPropagation()}>
            <header className="dashboard-message-modal__header">
              <div>
                <h2 id="dashboardMessageModalTitle">{t("dashboard.sendMessage")}</h2>
                <p>{t("dashboard.sendMessageDescription")}</p>
              </div>
              <button
                type="button"
                className="dashboard-message-modal__close"
                onClick={handleMessageModalClose}
                aria-label={t("common.close")}
              >
                ×
              </button>
            </header>
            <div className="dashboard-message-modal__body">
              <label className="dashboard-message-modal__field">
                <span>{t("dashboard.department")}</span>
                <select name="department" value={messageForm.department} onChange={handleMessageFieldChange}>
                  {getSupportDepartments(t).map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="dashboard-message-modal__field">
                <span>{t("dashboard.yourMessage")}</span>
                <textarea
                  name="body"
                  rows={5}
                  value={messageForm.body}
                  onChange={handleMessageFieldChange}
                  placeholder={t("dashboard.messagePlaceholder")}
                />
              </label>
              <div className="dashboard-message-modal__attachments">
                <label className="dashboard-message-modal__upload">
                  <input type="file" accept="image/*" onChange={handleMessageAttachmentChange} />
                  <span>{messageForm.attachmentName ? t("dashboard.selectDifferentImage") : t("dashboard.addImage")}</span>
                </label>
                {messageForm.attachmentDataUrl ? (
                  <div className="dashboard-message-modal__preview">
                    <span>{messageForm.attachmentName || t("dashboard.imageAdded")}</span>
                    <button type="button" onClick={handleMessageAttachmentRemove}>
                      {t("dashboard.remove")}
                    </button>
                  </div>
                ) : null}
              </div>
              {messageFormError ? (
                <p className="dashboard-message-modal__error" role="alert">
                  {messageFormError}
                </p>
              ) : null}
            </div>
            <footer className="dashboard-message-modal__actions">
              <button type="button" onClick={handleMessageModalClose} className="dashboard-message-modal__cancel">
                {t("common.cancel")}
              </button>
              <button
                type="button"
                className="dashboard-message-modal__submit"
                onClick={handleMessageSubmit}
                disabled={messageSubmitting}
                aria-busy={messageSubmitting}
              >
                {messageSubmitting ? t("dashboard.sending") : t("dashboard.sendMessageButton")}
              </button>
            </footer>
          </div>
        </div>
      ) : null}
      {activeSupportConversation ? (
        <div
          className="dashboard-message-modal"
          role="dialog"
          aria-modal="true"
          onClick={handleSupportConversationClose}
        >
          <div className="dashboard-message-modal__content" onClick={(event) => event.stopPropagation()} style={{ maxWidth: "759px", width: "90%", display: "flex", flexDirection: "column", maxHeight: "90vh" }}>
            <button
              type="button"
              className="dashboard-message-modal__close"
              onClick={handleSupportConversationClose}
              aria-label={t("common.close")}
              style={{ position: "absolute", top: "10px", right: "10px", zIndex: 10 }}
            >
              ×
            </button>
            
            {/* Header Section - Kullanıcı Bilgileri */}
            <div style={{ 
              padding: "8px 20px", 
              borderBottom: "1px solid #e2e8f0", 
              display: "flex", 
              alignItems: "center", 
              gap: "8px",
              flexShrink: 0
            }}>
              {/* Avatar */}
              <div style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "#3b82f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: "600",
                fontSize: "12px",
                flexShrink: 0
              }}>
                {(() => {
                  const systemMessage = activeSupportConversation.messages.find(m => !m.isReply);
                  const systemName = systemMessage?.actorName || getSystemSenderLabel(t);
                  const initials = systemName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
                  return initials || "CW";
                })()}
              </div>
              
              {/* İsim ve Email */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: "600", fontSize: "13px", color: "#1f2937", marginBottom: "1px", lineHeight: "1.2" }}>
                  {(() => {
                    const systemMessage = activeSupportConversation.messages.find(m => !m.isReply);
                    return systemMessage?.actorName || getSystemSenderLabel(t);
                  })()}
                </div>
                <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "1px", lineHeight: "1.2" }}>
                  {language === "en" ? "Service Provider" : language === "fr" ? "Fournisseur de Services" : "Hizmet Sağlayıcı"}
                </div>
                <div style={{ fontSize: "10px", color: "#94a3b8", lineHeight: "1.2" }}>
                  {(() => {
                    // Email'i mesajlardan veya sistemden al
                    return "support@canadawork.com";
                  })()}
                </div>
              </div>
            </div>

            {/* Mesaj Geçmişi - Scrollable - İlk 4 mesaj görünmeli, sonrası scroll */}
            <div style={{ 
              overflowY: "auto", 
              padding: "20px", 
              display: "flex", 
              flexDirection: "column", 
              gap: "12px",
              background: "#ffffff", // Sayfa beyaz
              // 4 mesaj görünecek yükseklik: her mesaj ~60px (padding 20px + content ~30px + gap 12px)
              // 4 mesaj = 4 * 60px = 240px + padding top/bottom 40px = 280px
              // %40 büyütülmüş: 280px * 1.4 = 392px
              height: "392px",
              maxHeight: "392px",
            }}>
              {activeSupportConversation.messages.map((message) => {
                // Kullanıcı mesajı: isReply true ise kullanıcı mesajıdır
                const isUserMessage = message.isReply === true;
                
                // Kullanıcı ismini bul
                let senderName = "";
                if (isUserMessage) {
                  // Kullanıcı mesajı - kullanıcının ismini göster
                  if (user?.profile?.firstName && user?.profile?.lastName) {
                    senderName = `${user.profile.firstName} ${user.profile.lastName}`.trim();
                  } else if (user?.profile?.firstName) {
                    senderName = user.profile.firstName;
                  } else if (user?.profile?.lastName) {
                    senderName = user.profile.lastName;
                  } else if (user?.email) {
                    senderName = user.email.split("@")[0];
                  } else {
                    senderName = t("dashboard.you");
                  }
                } else {
                  // Sistem mesajı - "Canadawork" göster
                  senderName = "Canadawork";
                }
                
                return (
                  <div
                    key={message.id}
                    style={{
                      padding: "10px 14px",
                      borderRadius: "12px",
                      background: isUserMessage ? "#dcfce7" : "#fee2e2", // Kullanıcı açık yeşil, sistem açık kırmızı
                      border: "none",
                      alignSelf: isUserMessage ? "flex-end" : "flex-start", // Kullanıcı sağda, sistem solda
                      maxWidth: "75%",
                      width: "fit-content", // İçeriğe göre genişlik
                      wordWrap: "break-word",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                      display: "inline-flex",
                      flexDirection: "column",
                    }}
                  >
                    {/* Gönderen İsmi */}
                    <div style={{ fontSize: "12px", fontWeight: "600", color: "#1f2937", marginBottom: "4px", whiteSpace: "nowrap" }}>
                      {senderName}
                    </div>
                    {/* Mesaj İçeriği */}
                    <div style={{ fontSize: "13px", color: "#1f2937", lineHeight: "1.5", wordBreak: "break-word", width: "100%" }}>
                      {message.body}
                    </div>
                    {message.dateLabel && (
                      <div style={{ fontSize: "10px", color: "#64748b", marginTop: "6px", width: "100%" }}>
                        {message.dateLabel}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Yanıt Formu */}
            <div style={{ 
              padding: "12px 20px", 
              borderTop: "1px solid #e2e8f0", 
              background: "#ffffff",
              flexShrink: 0
            }}>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", fontSize: "13px", color: "#1f2937" }}>
                {language === "en" ? "Your Reply" : language === "fr" ? "Votre Réponse" : "Yanıtınız"}
              </label>
              <textarea
                value={supportReplyBodies[activeSupportConversation.conversationId] || ""}
                onChange={(e) => {
                  setSupportReplyBodies((prev) => ({ ...prev, [activeSupportConversation.conversationId]: e.target.value }));
                  setSupportReplyErrors((prev) => ({ ...prev, [activeSupportConversation.conversationId]: null }));
                }}
                placeholder={language === "en" ? "Write your reply to this request..." : language === "fr" ? "Écrivez votre réponse à cette demande..." : "Bu talebe yanıtınızı yazın..."}
                style={{
                  width: "100%",
                  minHeight: "60px", // %40 küçültülmüş (100px * 0.6 = 60px)
                  padding: "10px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontFamily: "inherit",
                  resize: "vertical",
                  boxSizing: "border-box",
                }}
              />
              {supportReplyErrors[activeSupportConversation.conversationId] && (
                <div style={{ marginTop: "6px", color: "#ef4444", fontSize: "13px" }}>
                  {supportReplyErrors[activeSupportConversation.conversationId]}
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                <button
                  type="button"
                  onClick={() => handleSupportReplySubmit(activeSupportConversation.conversationId)}
                  disabled={supportReplySubmitting[activeSupportConversation.conversationId]}
                  style={{
                    padding: "8px 16px",
                    fontSize: "13px",
                    fontWeight: "600",
                    background: "#3b82f6",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: supportReplySubmitting[activeSupportConversation.conversationId] ? "not-allowed" : "pointer",
                    opacity: supportReplySubmitting[activeSupportConversation.conversationId] ? 0.7 : 1,
                  }}
                >
                  {supportReplySubmitting[activeSupportConversation.conversationId] 
                    ? (language === "en" ? "Sending..." : language === "fr" ? "Envoi..." : "Gönderiliyor...")
                    : (language === "en" ? "Send Reply" : language === "fr" ? "Envoyer la Réponse" : "Yanıtı Gönder")}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {/* Kullanıcı Profil Modal */}
      {userProfileDialog ? (
        <div
          className="dashboard-message-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="userProfileModalTitle"
          onClick={() => {
            console.log("🟡 Modal backdrop clicked, closing");
            setUserProfileDialog(null);
          }}
          style={{ zIndex: 10000 }}
        >
          <div className="dashboard-message-modal__content" onClick={(event) => event.stopPropagation()} style={{ maxWidth: "631.08px", maxHeight: "90vh", overflowY: "auto" }}>
            <button
              type="button"
              className="dashboard-message-modal__close"
              onClick={() => setUserProfileDialog(null)}
              aria-label={t("common.close")}
            >
              ×
            </button>
            <div className="dashboard-message-modal__body">
                  {userProfileLoading ? (
                <div style={{ padding: "40px", textAlign: "center" }}>
                  <div>{t("common.loading")}</div>
    </div>
              ) : userProfileError ? (
                <div style={{ padding: "40px", textAlign: "center", color: "#ef4444" }}>
                  <div>{userProfileError}</div>
                </div>
              ) : userProfileData ? (
                <>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "53.57px", marginBottom: "20px" }}>
                    <div style={{ flexShrink: 0 }}>
                      {userProfileData.avatarUrl && userProfileData.avatarUrl.trim() !== "" ? (
                        <>
                          <img
                            src={userProfileData.avatarUrl.startsWith("data:") ? userProfileData.avatarUrl : `${userProfileData.avatarUrl}?t=${Date.now()}`}
                            alt={t("dashboard.userProfileImage") || "User Profile"}
                            onClick={() => setShowEnlargedAvatar(userProfileData.avatarUrl)}
                            onError={(e) => {
                              console.error("🟢 Profile image failed to load:", userProfileData.avatarUrl);
                              e.currentTarget.style.display = "none";
                              // Fallback div'i göster
                              const fallbackDiv = e.currentTarget.nextElementSibling as HTMLElement;
                              if (fallbackDiv) {
                                fallbackDiv.style.display = "flex";
                              }
                            }}
                            onLoad={() => {
                              console.log("🟢 Profile image loaded successfully:", userProfileData.avatarUrl);
                            }}
                            style={{
                              width: "120px",
                              height: "120px",
                              borderRadius: "0",
                              objectFit: "cover",
                              border: "none",
                              display: "block",
                              cursor: "pointer",
                              transition: "transform 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = "scale(1.05)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = "scale(1)";
                            }}
                          />
                          <div
                            style={{
                              width: "120px",
                              height: "120px",
                              borderRadius: "0",
                              backgroundColor: "#3b82f6",
                              color: "white",
                              display: "none",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "48px",
                              fontWeight: "700",
                              border: "none",
                            }}
                          >
                            {(userProfileData.firstName?.[0] ?? userProfileData.lastName?.[0] ?? "U").toUpperCase()}
                          </div>
                        </>
                      ) : (
                        <div
                          style={{
                            width: "120px",
                            height: "120px",
                            borderRadius: "0",
                            backgroundColor: "#3b82f6",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "48px",
                            fontWeight: "700",
                            border: "none",
                          }}
                        >
                          {(userProfileData.firstName?.[0] ?? userProfileData.lastName?.[0] ?? "U").toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div style={{ flex: 1, textAlign: "left" }}>
                      <h2 style={{ margin: "0 0 8px 0", fontSize: "21.6px", fontWeight: "700", color: "#1f2937" }}>
                        {[userProfileData.firstName, userProfileData.lastName].filter(Boolean).join(" ") || userProfileDialog.userName || t("dashboard.user")}
                      </h2>
                      {userProfileData.totalRating !== undefined && userProfileData.totalRating > 0 && (
                        <div style={{ fontSize: "25.2px", fontWeight: "700", color: "#f59e0b", marginTop: "4px", display: "flex", alignItems: "center", gap: "4px", marginBottom: "8px" }}>
                          <span>{t("dashboard.totalRating")}:</span>
                          <span style={{ fontSize: "28.8px", fontWeight: "800", color: "#f59e0b" }}>{userProfileData.totalRating}</span>
                          <span>⭐</span>
                        </div>
                      )}
                      {userProfileData.averageRating !== null && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "4px", marginBottom: "8px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontSize: "18px", fontWeight: "600", color: "#f59e0b" }}>
                              ⭐ {userProfileData.averageRating.toFixed(1)}
                            </span>
                            <span style={{ fontSize: "12.6px", color: "#6b7280" }}>
                              ({userProfileData.totalReviews} {t("dashboard.reviews")})
                            </span>
                          </div>
                          <div style={{ fontSize: "14.4px", fontWeight: "600", color: "#1f2937" }}>
                            {t("dashboard.averageRating")} {userProfileData.averageRating.toFixed(1)}/10.0
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <section className="dashboard-request-modal__section">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                      <h3 style={{ margin: 0 }}>{t("dashboard.contactInformation")}</h3>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!userProfileDialog || !tokens?.accessToken) {
                            return;
                          }
                          setShowServiceList(true);
                          setUserServicesLoading(true);
                          try {
                            const response = await fetch(`/api/v1/users/${userProfileDialog.userId}/services`, {
                              headers: {
                                Authorization: `Bearer ${tokens.accessToken}`,
                              },
                            });
                            if (response.ok) {
                              const data = await response.json();
                              setUserServices(data.services || []);
                            } else {
                              setUserServices([]);
                            }
                          } catch (error) {
                            console.error("Error fetching user services:", error);
                            setUserServices([]);
                          } finally {
                            setUserServicesLoading(false);
                          }
                        }}
                        style={{
                          padding: "6px 12px",
                          fontSize: "13px",
                          fontWeight: "600",
                          background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                          color: "white",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = "translateY(-1px)";
                          e.currentTarget.style.boxShadow = "0 2px 4px rgba(59, 130, 246, 0.3)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = "translateY(0)";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        {t("dashboard.serviceList")}
                      </button>
                    </div>
                    <dl className="dashboard-request-modal__list">
                      {userProfileData.province && (
                        <div>
                          <dt>{t("dashboard.province")}</dt>
                          <dd>{userProfileData.province}</dd>
                        </div>
                      )}
                      {userProfileData.city && (
                        <div>
                          <dt>{t("dashboard.city")}</dt>
                          <dd>{userProfileData.city}</dd>
                        </div>
                      )}
                    </dl>
                  </section>

                  {/* Yorum Ekleme Formu - Sadece kendi profiline değilse */}
                  {userProfileDialog && userProfileDialog.userId !== user?.id && (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.addReview")}</h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div>
                          <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#1f2937" }}>
                            {t("dashboard.reviewRating")}
                          </label>
                          <div style={{ display: "flex", gap: "4px", alignItems: "center", flexWrap: "nowrap", overflowX: "auto", paddingBottom: "4px" }}>
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                              const isSelected = num <= reviewForm.rating;
                              return (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() => setReviewForm(prev => ({ ...prev, rating: num }))}
                                  style={{
                                    width: "37.08px",
                                    height: "37.08px",
                                    borderRadius: "50%",
                                    border: "2px solid",
                                    borderColor: isSelected ? "#10b981" : "#d1d5db",
                                    backgroundColor: isSelected ? "#10b981" : "#ffffff",
                                    color: isSelected ? "#ffffff" : "#6b7280",
                                    cursor: "pointer",
                                    fontSize: "14.42px",
                                    fontWeight: "600",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    transition: "all 0.2s",
                                    padding: 0,
                                    flexShrink: 0,
                                  }}
                                  onMouseEnter={(e) => {
                                    if (!isSelected) {
                                      e.currentTarget.style.borderColor = "#10b981";
                                      e.currentTarget.style.backgroundColor = "#d1fae5";
                                      e.currentTarget.style.color = "#10b981";
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (!isSelected) {
                                      e.currentTarget.style.borderColor = "#d1d5db";
                                      e.currentTarget.style.backgroundColor = "#ffffff";
                                      e.currentTarget.style.color = "#6b7280";
                                    }
                                  }}
                                >
                                  {num}
                                </button>
                              );
                            })}
                            <span style={{ fontSize: "14px", color: "#6b7280", marginLeft: "8px" }}>
                              {reviewForm.rating}/10
                            </span>
                          </div>
                        </div>
                        <div>
                          <label style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#1f2937" }}>
                            {t("dashboard.reviewComment")} ({t("common.optional") || "Optional"})
                          </label>
                          <textarea
                            value={reviewForm.comment}
                            onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                            placeholder={t("dashboard.writeReview")}
                            rows={4}
                            style={{
                              width: "100%",
                              padding: "12px",
                              border: "1px solid #d1d5db",
                              borderRadius: "8px",
                              fontSize: "14px",
                              fontFamily: "inherit",
                              resize: "vertical",
                              boxSizing: "border-box",
                            }}
                          />
                        </div>
                        {reviewError && (
                          <div style={{ padding: "8px 12px", background: "#fee2e2", border: "1px solid #fca5a5", borderRadius: "6px", color: "#dc2626", fontSize: "13px" }}>
                            {reviewError}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            if (!userProfileDialog || !tokens?.accessToken) {
                              return;
                            }
                            setReviewSubmitting(true);
                            setReviewError(null);
                            try {
                              const response = await fetch("/api/v1/reviews", {
                                method: "POST",
                                headers: {
                                  "Content-Type": "application/json",
                                  Authorization: `Bearer ${tokens.accessToken}`,
                                },
                                body: JSON.stringify({
                                  revieweeId: userProfileDialog.userId,
                                  rating: reviewForm.rating,
                                  comment: reviewForm.comment.trim() || null,
                                }),
                              });
                              if (!response.ok) {
                                const errorData = await response.json().catch(() => ({ message: "Yorum eklenemedi" }));
                                throw new Error(errorData.message || "Yorum eklenemedi");
                              }
                              // Profili yeniden yükle
                              const profileResponse = await fetch(`/api/v1/users/${userProfileDialog.userId}/profile`, {
                                headers: {
                                  Authorization: `Bearer ${tokens.accessToken}`,
                                },
                              });
                              if (profileResponse.ok) {
                                const data = await profileResponse.json();
                                setUserProfileData(data);
                              }
                              // Formu sıfırla
                              setReviewForm({ rating: 5, comment: "" });
                            } catch (error) {
                              console.error("Review submission error:", error);
                              setReviewError(error instanceof Error ? error.message : "Bilinmeyen hata");
                            } finally {
                              setReviewSubmitting(false);
                            }
                          }}
                          disabled={reviewSubmitting}
                          style={{
                            padding: "12px 24px",
                            fontSize: "14px",
                            fontWeight: "600",
                            background: reviewSubmitting ? "#9ca3af" : "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                            color: "white",
                            border: "none",
                            borderRadius: "8px",
                            cursor: reviewSubmitting ? "not-allowed" : "pointer",
                            transition: "all 0.2s",
                          }}
                        >
                          {reviewSubmitting ? t("common.submitting") : t("dashboard.submitReview")}
                        </button>
                      </div>
                    </section>
                  )}

                  {userProfileData.reviews.length > 0 && (
                    <section className="dashboard-request-modal__section">
                      <h3>{t("dashboard.reviews")} ({userProfileData.totalReviews})</h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                        {userProfileData.reviews.map((review) => (
                          <div
                            key={review.id}
                            style={{
                              padding: "16px",
                              backgroundColor: "#f9fafb",
                              borderRadius: "8px",
                              border: "1px solid #e5e7eb",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <span style={{ fontSize: "16px", fontWeight: "600", color: "#1f2937" }}>
                                  {review.commenterName || t("common.notSpecified")}
                                </span>
                                <span style={{ fontSize: "14px", color: "#f59e0b" }}>
                                  {"⭐".repeat(review.rating)}
                                </span>
                              </div>
                              <span style={{ fontSize: "12px", color: "#6b7280" }}>
                                {new Date(review.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            {review.comment && (
                              <p style={{ margin: 0, fontSize: "14px", color: "#374151", lineHeight: "1.6" }}>
                                {review.comment}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              ) : null}
            </div>
            <footer className="dashboard-message-modal__actions">
              <button type="button" className="dashboard-message-modal__cancel" onClick={() => setUserProfileDialog(null)}>
                {t("common.close")}
              </button>
            </footer>
          </div>
        </div>
      ) : null}

      {/* Enlarged Avatar Modal */}
      {showEnlargedAvatar && (
        <div
          className="dashboard-message-modal"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowEnlargedAvatar(null)}
          style={{ zIndex: 10001 }}
        >
          <div className="dashboard-message-modal__content" onClick={(event) => event.stopPropagation()} style={{ maxWidth: "90vw", maxHeight: "90vh", padding: "20px" }}>
            <button
              type="button"
              className="dashboard-message-modal__close"
              onClick={() => setShowEnlargedAvatar(null)}
              aria-label={t("common.close")}
            >
              ×
            </button>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
              <img
                src={showEnlargedAvatar.startsWith("data:") ? showEnlargedAvatar : `${showEnlargedAvatar}?t=${Date.now()}`}
                alt={t("dashboard.userProfileImage") || "User Profile"}
                style={{
                  maxWidth: "100%",
                  maxHeight: "80vh",
                  objectFit: "contain",
                  borderRadius: "0",
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Service List Modal */}
      {showServiceList && (
        <div
          className="dashboard-message-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="serviceListModalTitle"
          onClick={() => setShowServiceList(false)}
          style={{ zIndex: 10001 }}
        >
          <div className="dashboard-message-modal__content" onClick={(event) => event.stopPropagation()} style={{ maxWidth: "550px", maxHeight: "85vh", overflowY: "auto" }}>
            <button
              type="button"
              className="dashboard-message-modal__close"
              onClick={() => setShowServiceList(false)}
              aria-label={t("common.close")}
            >
              ×
            </button>
            <div className="dashboard-message-modal__body">
              <h2 style={{ margin: "0 0 20px 0", fontSize: "20px", fontWeight: "700", color: "#1f2937" }}>
                {t("dashboard.serviceList")}
              </h2>
              {userServicesLoading ? (
                <div style={{ padding: "40px", textAlign: "center" }}>
                  <div>{t("common.loading")}</div>
                </div>
              ) : userServices.length === 0 ? (
                <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
                  <div>{t("common.noData") || "No services found"}</div>
                </div>
              ) : (
                <div style={{ 
                  display: "grid", 
                  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", 
                  gap: "16px",
                  padding: "8px"
                }}>
                  {userServices.map((service) => {
                    // Kategori etiketini belirle - serviceExpertise'den gelen veriler için
                    let categoryGroup: CategoryGroup = "TEMIZLIK";
                    let categoryLabel = service.category || "Cleaning";
                    
                    // categoryGroup varsa direkt kullan
                    if (service.categoryGroup) {
                      categoryGroup = service.categoryGroup as CategoryGroup;
                      // CategoryGroup'dan label'ı belirle
                      const categoryGroupMap: Record<string, string> = {
                        TEMIZLIK: "Cleaning",
                        TADILAT: "Renovation",
                        NAKLIYAT: "Moving",
                        TRANSFER: "Transfer",
                        TAMIR: "Repair",
                        OZEL_DERS: "Private Lessons",
                        ORGANIZASYON: "Organization",
                        DIGER: "Other",
                      };
                      categoryLabel = categoryGroupMap[service.categoryGroup] || service.category || "Cleaning";
                    } else {
                      // categoryGroup yoksa category'den tahmin et
                      const categoryLower = service.category.toLowerCase();
                      if (categoryLower.includes("cleaning") || categoryLower.includes("temizlik")) {
                        categoryGroup = "TEMIZLIK";
                      } else if (categoryLower.includes("renovation") || categoryLower.includes("tadilat")) {
                        categoryGroup = "TADILAT";
                      } else if (categoryLower.includes("moving") || categoryLower.includes("nakliyat")) {
                        categoryGroup = "NAKLIYAT";
                      } else if (categoryLower.includes("transfer")) {
                        categoryGroup = "TRANSFER";
                      } else if (categoryLower.includes("repair") || categoryLower.includes("tamir")) {
                        categoryGroup = "TAMIR";
                      } else if (categoryLower.includes("private") || categoryLower.includes("lessons") || categoryLower.includes("ozel_ders")) {
                        categoryGroup = "OZEL_DERS";
                      } else if (categoryLower.includes("organization") || categoryLower.includes("organizasyon")) {
                        categoryGroup = "ORGANIZASYON";
                      } else {
                        categoryGroup = "DIGER";
                      }
                    }
                    
                    // İkon belirle
                    const serviceIcon = resolveServiceIcon(service.name, categoryGroup);
                    
                    // Hizmet ismini İngilizce'ye çevir (her zaman İngilizce göster)
                    const normalizedName = normalizeServiceName(service.name);
                    let translatedServiceName = service.name;
                    
                    // SERVICE_TRANSLATIONS'dan İngilizce çeviriyi al
                    if (SERVICE_TRANSLATIONS[normalizedName]?.["en"]) {
                      translatedServiceName = SERVICE_TRANSLATIONS[normalizedName]["en"];
                    } else {
                      // Partial match dene
                      const normalizeForMatch = (str: string): string => {
                        return str
                          .toLowerCase()
                          .replace(/ı/g, "i")
                          .replace(/ğ/g, "g")
                          .replace(/ü/g, "u")
                          .replace(/ş/g, "s")
                          .replace(/ö/g, "o")
                          .replace(/ç/g, "c")
                          .trim();
                      };
                      const normalizedInput = normalizeForMatch(normalizedName);
                      for (const [key, value] of Object.entries(SERVICE_TRANSLATIONS)) {
                        const normalizedKey = normalizeForMatch(key);
                        if ((normalizedKey === normalizedInput || normalizedInput.includes(normalizedKey) || normalizedKey.includes(normalizedInput)) && value["en"]) {
                          translatedServiceName = value["en"];
                          break;
                        }
                      }
                    }
                    
                    // Açıklama belirle (her zaman İngilizce)
                    let serviceDescription = SERVICE_DESCRIPTION_MAP[normalizedName];
                    
                    // Eğer açıklama yoksa, İngilizce fallback oluştur
                    if (!serviceDescription) {
                      serviceDescription = `${translatedServiceName} service for ${categoryLabel.toLowerCase()}, our experts are with you.`;
                    }
                    
                    return (
                      <div
                        key={service.id}
                        style={{
                          padding: "16px",
                          backgroundColor: "#ffffff",
                          borderRadius: "12px",
                          border: "1px solid #e5e7eb",
                          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                          position: "relative",
                          minHeight: "140px",
                        }}
                      >
                        {/* Kategori Etiketi ve İkon */}
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                          <span style={{
                            padding: "4px 12px",
                            backgroundColor: "#4b5563",
                            color: "#ffffff",
                            borderRadius: "12px",
                            fontSize: "11px",
                            fontWeight: "600",
                            textTransform: "uppercase",
                          }}>
                            {categoryLabel}
                          </span>
                          <span style={{ fontSize: "20px" }}>
                            {serviceIcon}
                          </span>
                        </div>
                        
                        {/* Başlık */}
                        <div style={{ fontSize: "15px", fontWeight: "700", color: "#1f2937", lineHeight: "1.3" }}>
                          {translatedServiceName}
                        </div>
                        
                        {/* Açıklama */}
                        <div style={{ 
                          fontSize: "13px", 
                          color: "#6b7280", 
                          lineHeight: "1.5",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          flex: 1,
                        }}>
                          {serviceDescription}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <footer className="dashboard-message-modal__actions">
              <button type="button" className="dashboard-message-modal__cancel" onClick={() => setShowServiceList(false)}>
                {t("common.close")}
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Reviews Modal */}
      {showReviewsModal && currentUserProfile && (
        <div
          className="dashboard-message-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reviewsModalTitle"
          onClick={() => setShowReviewsModal(false)}
          style={{ zIndex: 10002 }}
        >
          <div className="dashboard-message-modal__content" onClick={(event) => event.stopPropagation()} style={{ maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
            <button
              type="button"
              className="dashboard-message-modal__close"
              onClick={() => setShowReviewsModal(false)}
              aria-label={t("common.close")}
            >
              ×
            </button>
            <div className="dashboard-message-modal__body">
              <h2 style={{ margin: "0 0 20px 0", fontSize: "20px", fontWeight: "700", color: "#1f2937" }}>
                {t("dashboard.reviews")}
              </h2>
              {currentUserProfile.reviews && currentUserProfile.reviews.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {currentUserProfile.reviews.map((review) => (
                    <div
                      key={review.id}
                      style={{
                        padding: "16px",
                        backgroundColor: "#f9fafb",
                        borderRadius: "8px",
                        border: "1px solid #e5e7eb",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={{ fontWeight: "600", color: "#1f2937" }}>
                            {review.commenterName || "Anonymous"}
                          </span>
                          <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                              const isSelected = num <= review.rating;
                              return (
                                <span
                                  key={num}
                                  style={{
                                    width: "26.88px",
                                    height: "26.88px",
                                    borderRadius: "50%",
                                    border: "2px solid",
                                    borderColor: isSelected ? "#10b981" : "#d1d5db",
                                    backgroundColor: isSelected ? "#10b981" : "#ffffff",
                                    color: isSelected ? "#ffffff" : "#6b7280",
                                    fontSize: "11.52px",
                                    fontWeight: "600",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  {num}
                                </span>
                              );
                            })}
                          </div>
                          <span style={{ fontSize: "14px", color: "#6b7280" }}>
                            {review.rating}/10
                          </span>
                        </div>
                        <span style={{ fontSize: "12px", color: "#9ca3af" }}>
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {review.comment && (
                        <p style={{ margin: 0, fontSize: "14px", color: "#4b5563", lineHeight: "1.5" }}>
                          {review.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "40px 20px", color: "#6b7280" }}>
                  {t("dashboard.beTheFirstToReview") || "No reviews yet"}
                </div>
              )}
            </div>
            <footer className="dashboard-message-modal__actions">
              <button type="button" className="dashboard-message-modal__cancel" onClick={() => setShowReviewsModal(false)}>
                {t("common.close")}
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboardPage;
