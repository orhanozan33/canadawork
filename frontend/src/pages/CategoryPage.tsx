import { type KeyboardEvent, useCallback, useEffect, useMemo, useState, memo } from "react";
import "./LandingPage.css";
import "./LandingPageClassic.css";
import type { CategoryGroup } from "./categoryGroups";
import { getServiceIcons } from "./categoryGroups";
import { getFooterSections } from "./footerContent";
import { CATEGORY_SERVICE_LISTS } from "./categoryServiceData";
import { getFallbackCategoriesForGroup } from "./categoryFallbacks";
import { mapCategoryGroupToSlug } from "./priceOfferData";
import { useAuth } from "../context/AuthContext";
import { useEditMode } from "../context/EditModeContext";
import { slugify } from "../utils/slugify";
import { useLanguage } from "../context/LanguageContext";
import { useCommonTranslations } from "../hooks/useCommonTranslations";
import LanguageSelector from "../components/LanguageSelector";
import { SERVICE_TRANSLATIONS } from "./serviceTranslations";

const normalizeServiceTitle = (value: string) =>
  value
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

type ApiCategory = {
  id: string;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  categoryGroup?: CategoryGroup | null;
  professionalsCount: number;
  averageRating: number;
  reviewCount: number;
};

type DisplayCategory = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  professionalsCount: number;
  averageRating: number;
  reviewCount: number;
};

type FeatureCardDisplay = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
};

type FeatureCardApi = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  order: number;
  cardType: "POPULAR" | "LIST";
};

type ServiceOfferingApi = {
  id: string;
  slug: string;
  title: string;
  detailUrl?: string | null;
  estimatedCostMinCad?: number | null;
  estimatedCostMaxCad?: number | null;
  notes?: string | null;
  registeredUsersCount?: number | null;
  registeredCount?: number | null;
  membersCount?: number | null;
  subscribersCount?: number | null;
  professionalsCount?: number | null;
};

type ServiceDetail = {
  title: string;
  slug: string;
  detailUrl: string;
  description: string;
  steps: string[];
  notes: string | null;
  source: "api" | "fallback";
};

type ServiceListDisplayItem = {
  title: string;
  slug: string;
  registeredCount: number;
};

type CategoryPageConfig = {
  path: string;
  label: string;
  group: CategoryGroup;
  heroTagline: string;
  heroTitle: string;
  heroDescription: string;
  ctaLabel: string;
  fallbackKeywords?: string[];
  fallbackMode?: "include" | "exclude";
};

const toKeywordSet = (list: string[]) => list.map((item) => item.toLowerCase());

// Arama butonu component'i - React'in karıştırmasını önlemek için
const CategorySearchButton = memo(({ onClick }: { onClick: () => void }) => {
  // Buton içeriğini sabit tutmak için useMemo kullan
  const buttonText = useMemo(() => "Search", []);
  
  return (
    <button 
      key="category-search-button"
      id="category-search-button"
      type="button" 
      className="search-btn" 
      data-component="search-button"
      data-page="category"
      onClick={onClick}
      aria-label="Search"
    >
      <span key="category-search-button-text">{buttonText}</span>
    </button>
  );
});
CategorySearchButton.displayName = "CategorySearchButton";

const TEMIZLIK_KEYWORDS = toKeywordSet([
  "temizlik",
  "temizliği",
  "apartman",
  "ev temizliği",
  "cam temizliği",
  "boş ev",
  "koltuk",
  "halı",
  "böcek",
]);

const TADILAT_KEYWORDS = toKeywordSet([
  "tadilat",
  "boya",
  "duvar",
  "fayans",
  "mutfak",
  "dekoras",
  "duşakabin",
  "pimapen",
  "dekorasyon",
  "iç kapı",
  "iç mimar",
]);

const NAKLIYAT_KEYWORDS = toKeywordSet([
  "nakliyat",
  "nakliye",
  "taşıma",
  "taşımacı",
  "parça eşya",
  "şehirler arası",
  "evden eve",
]);

const TRANSFER_KEYWORDS = toKeywordSet([
  "transfer",
  "havaalanı",
  "vip transfer",
  "shuttle",
  "şoförlü araç",
  "özel transfer",
  "airport",
  "ulaşım",
]);

const TAMIRAT_KEYWORDS = toKeywordSet([
  "tamirat",
  "tamir",
  "servisi",
  "elektrik",
  "tesisat",
  "kombi",
  "klima",
  "buzdolabı",
  "çamaşır",
]);

const OZEL_DERS_KEYWORDS = toKeywordSet([
  "ders",
  "direksiyon",
  "ingilizce",
  "fransızca",
  "matematik",
  "psikolog",
  "diyetisyen",
  "online",
]);

const ORGANIZASYON_KEYWORDS = toKeywordSet([
  "organizasyon",
  "fotoğraf",
  "pastacı",
  "organizasyon",
  "etkinlik",
]);

const ALL_DEFINED_KEYWORDS = Array.from(
  new Set(
    [
      ...TEMIZLIK_KEYWORDS,
      ...TADILAT_KEYWORDS,
      ...NAKLIYAT_KEYWORDS,
      ...TAMIRAT_KEYWORDS,
      ...OZEL_DERS_KEYWORDS,
      ...ORGANIZASYON_KEYWORDS,
    ],
  ),
);

const createKeywordFilter = (keywords: string[], mode: "include" | "exclude" = "include") => {
  return (title: string) => {
    const normalized = title.toLowerCase();
    const hasKeyword = keywords.some((keyword) => normalized.includes(keyword));
    return mode === "include" ? hasKeyword : !hasKeyword;
  };
};

export const CATEGORY_PAGE_CONFIGS: CategoryPageConfig[] = [
  {
    path: "/temizlik",
    label: "Temizlik",
    group: "TEMIZLIK",
    heroTagline: "Hijyen Deneyimi",
    heroTitle: "Temizlik Hizmetleri",
    heroDescription: "Ev, ofis ve profesyonel temizlik hizmetlerini keşfedin. CanadaWork uzmanlarıyla tüm süreç zahmetsiz.",
    ctaLabel: "Temizlik talebi oluştur",
    fallbackKeywords: TEMIZLIK_KEYWORDS,
  },
  {
    path: "/tadilat",
    label: "Tadilat",
    group: "TADILAT",
    heroTagline: "Daha iyi yaşam alanları",
    heroTitle: "Tadilat & Dekorasyon",
    heroDescription: "Boyadan mutfak yenilemeye, uzman tadilat profesyonellerini tek noktadan yönetin.",
    ctaLabel: "Tadilat teklifleri al",
    fallbackKeywords: TADILAT_KEYWORDS,
  },
  {
    path: "/nakliyat",
    label: "Nakliyat",
    group: "NAKLIYAT",
    heroTagline: "Planlı taşıma",
    heroTitle: "Nakliyat Hizmetleri",
    heroDescription: "Evden eve taşımadan parça eşya taşımaya tüm taşıma ihtiyaçlarınız için güvenilir uzmanlar.",
    ctaLabel: "Nakliyat talebi oluştur",
    fallbackKeywords: NAKLIYAT_KEYWORDS,
  },
  {
    path: "/transfer",
    label: "Transfer",
    group: "TRANSFER",
    heroTagline: "Konforlu ulaşım",
    heroTitle: "Transfer Hizmetleri",
    heroDescription: "Havaalanı, otel ve şehir içi ulaşım ihtiyaçlarınız için güvenilir transfer çözümlerini keşfedin.",
    ctaLabel: "Transfer talebi oluştur",
    fallbackKeywords: TRANSFER_KEYWORDS,
  },
  {
    path: "/tamirat",
    label: "Tamirat",
    group: "TAMIR",
    heroTagline: "Usta çözümler",
    heroTitle: "Tamirat ve Teknik Servis",
    heroDescription: "Elektrik, tesisat, beyaz eşya ve iklimlendirme servisleri tek platformda.",
    ctaLabel: "Usta çağır",
    fallbackKeywords: TAMIRAT_KEYWORDS,
  },
  {
    path: "/ozel-ders",
    label: "Özel Ders",
    group: "OZEL_DERS",
    heroTagline: "Kişiye özel eğitim",
    heroTitle: "Özel Ders & Koçluk",
    heroDescription: "Yabancı dilden sürüş eğitimine tüm bireysel ders ihtiyaçlarınız için doğru eğitmeni bulun.",
    ctaLabel: "Ders talebi oluştur",
    fallbackKeywords: OZEL_DERS_KEYWORDS,
  },
  {
    path: "/organizasyon",
    label: "Organizasyon",
    group: "ORGANIZASYON",
    heroTagline: "Unutulmaz etkinlikler",
    heroTitle: "Organizasyon & Etkinlik",
    heroDescription: "Fotoğrafçılardan ikram hizmetlerine kadar organizasyonunuz için profesyonel destek alın.",
    ctaLabel: "Organizasyon planla",
    fallbackKeywords: ORGANIZASYON_KEYWORDS,
  },
  {
    path: "/is-ilanlari",
    label: "İş İlanları",
    group: "DIGER",
    heroTagline: "Yeni fırsatlar seni bekliyor",
    heroTitle: "İş İlanları",
    heroDescription: "Profesyoneller için en güncel iş ilanlarını inceleyin, yeteneklerinize uygun projeleri bulun.",
    ctaLabel: "İlanlara göz at",
    fallbackKeywords: ALL_DEFINED_KEYWORDS,
    fallbackMode: "exclude",
  },
];

export const CATEGORY_NAV_ITEMS = CATEGORY_PAGE_CONFIGS.map((config) => ({
  label: config.label,
  path: config.path,
}));

type CategoryPageProps = {
  config: CategoryPageConfig;
};

export function CategoryPage({ config }: CategoryPageProps) {
  const { isAuthenticated, openAuthModal, logout, user, tokens } = useAuth();
  const { isEditMode } = useEditMode();
  const { language } = useLanguage();
  const t = useCommonTranslations();
  const serviceIcons = getServiceIcons(t);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

// Helper function to translate service names
  const translateServiceName = useCallback((serviceName: string): string => {
    if (!serviceName || language === "tr") {
      return serviceName;
    }
    const normalizedName = serviceName.trim();
  // Try exact match first
    if (SERVICE_TRANSLATIONS[normalizedName]?.[language]) {
      return SERVICE_TRANSLATIONS[normalizedName][language];
  }
  // Try case-insensitive match
  const lowerName = normalizedName.toLowerCase();
    for (const [key, value] of Object.entries(SERVICE_TRANSLATIONS)) {
      if (key.toLowerCase() === lowerName && value[language]) {
        return value[language];
    }
  }
  // If no translation found, return original name
    return serviceName;
  }, [language]);
  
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
  
  // Color mapping for service icons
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
  
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [featureCards, setFeatureCards] = useState<{ popular: FeatureCardDisplay[]; list: string[] }>({
    popular: [],
    list: [],
  });
  const [featureCardsLoading, setFeatureCardsLoading] = useState(true);
  const [featureCardsError, setFeatureCardsError] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [serviceOfferings, setServiceOfferings] = useState<ServiceOfferingApi[]>([]);
  const [selectedServiceDetail, setSelectedServiceDetail] = useState<ServiceDetail | null>(null);
  const [serviceCountMap, setServiceCountMap] = useState<Map<string, number>>(new Map());
  const [allServices, setAllServices] = useState<Array<{ id: number; name: string; slug: string; groupSlug: string }>>([]);
  const [searchResults, setSearchResults] = useState<Array<{ id: number; name: string; slug: string; groupSlug: string }>>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [jobServices, setJobServices] = useState<Array<{ id: number; name: string; slug: string; group?: { slug: string } }>>([]);
  const [footerPopup, setFooterPopup] = useState<{ title: string; content: string } | null>(null);
  const [serviceMembersPopup, setServiceMembersPopup] = useState<{ serviceName: string; categoryGroup: string } | null>(null);
  const [serviceMembers, setServiceMembers] = useState<Array<{ id: string; firstName: string; lastName: string; avatarUrl: string | null; email: string }>>([]);
  const [serviceMembersLoading, setServiceMembersLoading] = useState(false);
  const [selectedMemberProfile, setSelectedMemberProfile] = useState<{ userId: string; userName: string } | null>(null);
  const [memberProfileData, setMemberProfileData] = useState<{
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
    province: string | null;
    city: string | null;
    totalRating: number;
    totalReviews: number;
  } | null>(null);
  const [memberProfileLoading, setMemberProfileLoading] = useState(false);
  const [enlargedMemberAvatar, setEnlargedMemberAvatar] = useState<string | null>(null);

  // Sayfa değiştiğinde state'leri temizle
  useEffect(() => {
    setCategories([]);
    setFeatureCards({ popular: [], list: [] });
    setServiceOfferings([]);
    setServiceCountMap(new Map());
    setAllServices([]);
    setSearchResults([]);
    setJobServices([]);
    setLoading(true);
    setError(false);
    setFeatureCardsLoading(true);
    setFeatureCardsError(false);
    setSearchValue("");
    setShowSearchResults(false);
  }, [config.group]);
  
  useEffect(() => {
    let cancelled = false;
    const loadCategories = async () => {
      setLoading(true);
      setError(false);
      try {
        const response = await fetch("/api/v1/categories/public");
        if (!response.ok) {
          throw new Error(t("messages.categoriesLoadFailed"));
        }
        const data = (await response.json()) as { categories?: ApiCategory[] };
        if (!cancelled) {
          setCategories(Array.isArray(data.categories) ? data.categories : []);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadFeatureCards = async () => {
      setFeatureCardsLoading(true);
      setFeatureCardsError(false);

      const fallbackConfig = CATEGORY_SERVICE_LISTS[config.group];
      const fallbackPopularDisplay = (fallbackConfig?.popularFallback ?? []).map((item, index) => ({
        id: `fallback-${config.group}-${index}`,
        title: item.title,
        description: item.description,
        imageUrl: item.imageUrl,
      }));

      try {
        const response = await fetch(`/api/v1/category-feature-cards/public?group=${config.group}`);
        if (!response.ok) {
          throw new Error(t("categoryPage.cardsLoadFailed"));
        }

        const data = (await response.json()) as {
          popular?: FeatureCardApi[];
          list?: FeatureCardApi[];
        };

        if (cancelled) {
          return;
        }

        const fallbackList = fallbackConfig?.items ?? [];

        const popularApi = data.popular ?? [];
        const popularCards: FeatureCardDisplay[] = popularApi.map((card) => ({
          id: card.id,
          title: card.title,
          description: card.description ?? "",
          imageUrl:
            card.imageUrl ?? `https://source.unsplash.com/600x400/?${encodeURIComponent(card.title.replace(/\s+/g, "-"))}`,
        }));

        // LIST tipindeki kartları da POPULAR gibi kart olarak göster
        const listApi = data.list ?? [];
        const listCards: FeatureCardDisplay[] = listApi.map((card) => ({
          id: card.id,
          title: card.title,
          description: card.description ?? "",
          imageUrl:
            card.imageUrl ?? `https://source.unsplash.com/600x400/?${encodeURIComponent(card.title.replace(/\s+/g, "-"))}`,
        }));

        // POPULAR ve LIST kartlarını birleştir ve order'a göre sırala
        const allCards = [...popularCards, ...listCards].sort((a, b) => {
          const aOrder = popularApi.find(c => c.id === a.id)?.order ?? listApi.find(c => c.id === a.id)?.order ?? 999;
          const bOrder = popularApi.find(c => c.id === b.id)?.order ?? listApi.find(c => c.id === b.id)?.order ?? 999;
          return aOrder - bOrder;
        });

        const listItems = listApi
          .sort((a, b) => a.order - b.order)
          .map((card) => card.title);
        
        setFeatureCards({
          popular: allCards.length ? allCards : fallbackPopularDisplay,
          list: listItems.length ? listItems : fallbackList,
        });
      } catch (error) {
        console.error(error);
        if (cancelled) {
          return;
        }
        setFeatureCardsError(true);
        const fallbackConfig = CATEGORY_SERVICE_LISTS[config.group];
        if (fallbackConfig) {
          setFeatureCards({
            popular: (fallbackConfig.popularFallback ?? []).map((item, index) => ({
              id: `fallback-${config.group}-${index}`,
              title: item.title,
              description: item.description,
              imageUrl: item.imageUrl,
            })),
            list: fallbackConfig.items,
          });
        } else {
        setFeatureCards({ popular: [], list: [] });
        }
      } finally {
        if (!cancelled) {
          setFeatureCardsLoading(false);
        }
      }
    };

    loadFeatureCards();

    return () => {
      cancelled = true;
    };
  }, [config.group, user?.serviceExpertise]);

  useEffect(() => {
    let cancelled = false;

    const loadServiceOfferings = async () => {
      try {
        const response = await fetch(
          `/api/v1/service-offerings/public?group=${config.group}&includeCounts=1`,
        );
        if (!response.ok) {
          throw new Error(t("messages.servicesLoadFailed"));
        }
        const data = (await response.json()) as {
          offerings?: ServiceOfferingApi[];
          counts?: Record<string, number>;
        };
        if (!cancelled) {
          setServiceOfferings(Array.isArray(data.offerings) ? data.offerings : []);
          if (data.counts && typeof data.counts === "object" && Object.keys(data.counts).length > 0) {
            const next = new Map<string, number>();
            Object.entries(data.counts).forEach(([key, value]) => {
              const normalizedKey = normalizeServiceTitle(key);
              const numeric = typeof value === "number" ? value : Number(value);
              if (normalizedKey && !Number.isNaN(numeric)) {
                next.set(normalizedKey, numeric);
              }
            });
            // Counts mevcut olsa da job-services'tan gelen memberCount ile birleştir (daha yüksek olanı kullan)
            try {
              const jsResp = await fetch(`/api/v1/job-services?group=${encodeURIComponent(config.group)}`);
              if (jsResp.ok) {
                const jsData = (await jsResp.json()) as { services?: Array<{ slug: string; name?: string; memberCount?: number }> };
                (jsData.services ?? []).forEach((svc) => {
                  const val = typeof svc.memberCount === "number" ? svc.memberCount : 0;
                  // Hem slug hem de normalize edilmiş name ile kaydet
                  if (svc.name) {
                    const normalizedKey = normalizeServiceTitle(svc.name);
                    const prev = next.get(normalizedKey) ?? 0;
                    if (val > prev) {
                      next.set(normalizedKey, val);
                    }
                  }
                  // Slug ile de kaydet (fallback için)
                  const slugKey = slugify(svc.slug || (svc.name ?? ""));
                  if (slugKey) {
                    const prev = next.get(slugKey) ?? 0;
                    if (val > prev) {
                      next.set(slugKey, val);
                    }
                  }
                });
              }
            } catch (error) {
              console.error("[ServiceCountMap] job-services hatası:", error);
            }
            setServiceCountMap(next);
          } else {
            // Eğer counts boşsa, job-services endpointinden memberCount değerlerini al ve kullan
            try {
              const jsResp = await fetch(`/api/v1/job-services?group=${encodeURIComponent(config.group)}`);
              if (jsResp.ok) {
                const jsData = (await jsResp.json()) as { services?: Array<{ slug: string; name?: string; memberCount?: number }> };
                const next = new Map<string, number>();
                (jsData.services ?? []).forEach((svc) => {
                  const numeric = typeof svc.memberCount === "number" ? svc.memberCount : 0;
                  // Hem normalize edilmiş name hem de slug ile kaydet
                  if (svc.name) {
                    const normalizedKey = normalizeServiceTitle(svc.name);
                    next.set(normalizedKey, numeric);
                  }
                  // Slug ile de kaydet (fallback için)
                  const slugKey = slugify(svc.slug || (svc.name ?? ""));
                  if (slugKey) {
                    next.set(slugKey, numeric);
                  }
                });
                setServiceCountMap(next);
              } else {
                setServiceCountMap(new Map());
              }
            } catch {
              setServiceCountMap(new Map());
            }
          }
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setServiceOfferings([]);
          setServiceCountMap(new Map());
        }
      }
    };

    loadServiceOfferings();
    return () => {
      cancelled = true;
    };
  }, [config.group]);

  const primaryCategories = useMemo(() => {
    if (!categories.length) {
      return [];
    }
    return categories.filter((category) => {
      const group = (category.categoryGroup ?? "DIGER") as CategoryGroup;
      return group === config.group;
    });
  }, [categories, config.group]);

  const serviceCounts = useMemo(() => {
    const counts = new Map<string, number>();
    const normalizedCounts = serviceCountMap;

    serviceOfferings.forEach((offering) => {
      const slug = offering.slug || slugify(offering.title);
      const normalized = normalizeServiceTitle(offering.title);
      // Önce offering'den gelen count'u kontrol et, yoksa normalize edilmiş title ile ara, yoksa slug ile ara
      const resolvedCount =
        offering.registeredUsersCount ??
        offering.registeredCount ??
        offering.membersCount ??
        offering.subscribersCount ??
        offering.professionalsCount ??
        normalizedCounts.get(normalized) ??
        normalizedCounts.get(slug);
      if (typeof resolvedCount === "number" && !Number.isNaN(resolvedCount)) {
        counts.set(slug, resolvedCount);
      }
    });

    if (!serviceOfferings.length && normalizedCounts.size) {
      const fallbackList = CATEGORY_SERVICE_LISTS[config.group]?.items ?? [];
      fallbackList.forEach((title) => {
        const normalized = normalizeServiceTitle(title);
        const slug = slugify(title);
        // Hem normalize edilmiş title hem de slug ile ara
        const count = normalizedCounts.get(normalized) ?? normalizedCounts.get(slug);
        if (typeof count === "number" && !Number.isNaN(count)) {
          counts.set(slug, count);
        }
      });
    }

    primaryCategories.forEach((category) => {
      const slug = slugify(category.title);
      if (!counts.has(slug)) {
        const normalized = normalizeServiceTitle(category.title);
        // Hem normalize edilmiş title hem de slug ile ara
        const fallbackCount = normalizedCounts.get(normalized) ?? normalizedCounts.get(slug);
        counts.set(slug, fallbackCount ?? category.professionalsCount ?? 0);
      }
    });

    return counts;
  }, [config.group, primaryCategories, serviceCountMap, serviceOfferings]);

  const fallbackCategories = useMemo<DisplayCategory[]>(() => {
    return getFallbackCategoriesForGroup(config.group).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      imageUrl: item.imageUrl,
      professionalsCount: 24,
      averageRating: 4.8,
      reviewCount: 120,
    }));
  }, [config.group]);

  const fallbackFilter = useMemo(() => {
    if (!config.fallbackKeywords?.length) {
      return null;
    }
    return createKeywordFilter(config.fallbackKeywords, config.fallbackMode);
  }, [config]);

  const allServicesDisplay = useMemo(() => {
    // Önce job-services'den gelen hizmetleri kullan (Fiyat Teklifi formundaki hizmetler)
    // jobServices zaten grup bazlı yüklendiği için direkt kullanılabilir
    if (jobServices.length > 0) {
      return jobServices.map((service) => ({
        title: service.name,
        slug: service.slug,
      }));
    }
    
    // jobServices boşsa fallback listesini kullan
    const fallbackList = CATEGORY_SERVICE_LISTS[config.group]?.items ?? [];
    if (fallbackList.length > 0) {
      return fallbackList.map((item) => ({
        title: item,
        slug: slugify(item),
      }));
    }
    
    // Eğer fallback de yoksa boş array döndür
    return [];
  }, [config.group, jobServices]);

  const popularCardsDisplay = useMemo(() => {
    if (isEditMode) {
      return featureCards.popular;
    }
    return featureCards.popular.slice(0, 4);
  }, [featureCards.popular, isEditMode]);

  const serviceListDisplay = useMemo<ServiceListDisplayItem[]>(() => {
    if (!allServicesDisplay.length) {
      return [];
    }
    
    const base = allServicesDisplay.map((item) => {
      // Önce serviceCounts'tan ara (serviceOfferings'den gelen)
      let count = serviceCounts.get(item.slug);
      // Eğer bulunamazsa, serviceCountMap'ten ara (job-services'tan gelen)
      if (count === undefined) {
        const normalized = normalizeServiceTitle(item.title);
        count = serviceCountMap.get(normalized) ?? serviceCountMap.get(item.slug) ?? 0;
      }
      return {
        ...item,
        registeredCount: count,
      };
    });

    if (isEditMode || config.group === "TEMIZLIK") {
      return base;
    }

    const popularTitles = new Set(popularCardsDisplay.map((card) => card.title.toLowerCase()));
    const filtered = base.filter((item) => !popularTitles.has(item.title.toLowerCase()));
    
    // Eğer filtreleme sonrası hiçbir şey kalmadıysa, tüm listeyi göster
    const result = filtered.length > 0 ? filtered : base;
    return result;
  }, [allServicesDisplay, config.group, isEditMode, popularCardsDisplay, serviceCounts, serviceCountMap]);

  const registeredCountFormatter = useMemo(() => new Intl.NumberFormat("tr-TR"), []);

  const baseCategories = useMemo<DisplayCategory[]>(() => {
    const filterEmptyCategories = (cats: DisplayCategory[]) => {
      // Kullanılmayan verileri filtrele: professionalsCount, reviewCount ve averageRating hepsi 0 olan kartları gösterme
      return cats.filter((category) => {
        return category.professionalsCount > 0 || category.reviewCount > 0 || category.averageRating > 0;
      });
    };

    if (primaryCategories.length) {
      const mapped = primaryCategories.map((category) => ({
        id: category.id,
        title: category.title,
        description: category.description ?? t("categoryPage.serviceDescriptionFallback"),
        imageUrl: category.imageUrl ?? "https://via.placeholder.com/600x400.png?text=Hizmet",
        professionalsCount: category.professionalsCount ?? 0,
        averageRating: category.averageRating ?? 0,
        reviewCount: category.reviewCount ?? 0,
      }));
      const filtered = filterEmptyCategories(mapped);
      // Eğer filtreleme sonrası hiçbir şey kalmadıysa, fallback kategorileri göster
      return filtered.length > 0 ? filtered : fallbackCategories;
    }
    if (!categories.length) {
      return fallbackCategories;
    }
    if (fallbackFilter) {
      const fallback = categories
        .filter((category) => fallbackFilter(category.title))
        .map((category) => ({
          id: category.id,
          title: category.title,
          description: category.description ?? t("categoryPage.serviceDescriptionFallback"),
          imageUrl: category.imageUrl ?? "https://via.placeholder.com/600x400.png?text=Hizmet",
          professionalsCount: category.professionalsCount ?? 0,
          averageRating: category.averageRating ?? 0,
          reviewCount: category.reviewCount ?? 0,
        }))
        .filter((category) => {
          // Kullanılmayan verileri filtrele
          return category.professionalsCount > 0 || category.reviewCount > 0 || category.averageRating > 0;
        });
      if (fallback.length) {
        return fallback;
      }
    }
    if (categories.length) {
      return categories
        .map((category) => ({
          id: category.id,
          title: category.title,
          description: category.description ?? t("categoryPage.serviceDescriptionFallback"),
          imageUrl: category.imageUrl ?? "https://via.placeholder.com/600x400.png?text=Hizmet",
          professionalsCount: category.professionalsCount ?? 0,
          averageRating: category.averageRating ?? 0,
          reviewCount: category.reviewCount ?? 0,
        }))
        .filter((category) => {
          // Kullanılmayan verileri filtrele
          return category.professionalsCount > 0 || category.reviewCount > 0 || category.averageRating > 0;
        });
    }
    return fallbackCategories;
  }, [categories, fallbackCategories, fallbackFilter, primaryCategories]);

  const serviceListFallback = useMemo<DisplayCategory[]>(() => {
    const items = CATEGORY_SERVICE_LISTS[config.group]?.items ?? [];
    return items.map((title, index) => ({
      id: `service-list-fallback-${index}`,
      title,
      description: t("categoryPage.serviceDiscoverFallback"),
      imageUrl: `https://via.placeholder.com/600x400.png?text=${encodeURIComponent(title)}`,
      professionalsCount: 12,
      averageRating: 4.7,
      reviewCount: 45,
    })).filter((category) => {
      // Fallback verileri de filtrele: sadece gerçekten kullanılan verileri göster
      return category.professionalsCount > 0 || category.reviewCount > 0 || category.averageRating > 0;
    });
  }, [config.group]);

  const handleServiceClick = useCallback(
    (title: string) => {
      // Direkt "Fiyat Teklifi Al" sayfasına yönlendir
      const serviceSlug = slugify(title);
      const categorySlug = mapCategoryGroupToSlug(config.group);
      window.location.href = `/fiyat-teklifi?category=${categorySlug}&service=${serviceSlug}`;
    },
    [config.group],
  );

  const handlePopularCardClick = useCallback(
    (card: FeatureCardDisplay) => {
      // Direkt "Fiyat Teklifi Al" sayfasına yönlendir
      const serviceSlug = slugify(card.title);
      const categorySlug = mapCategoryGroupToSlug(config.group);
      window.location.href = `/fiyat-teklifi?category=${categorySlug}&service=${serviceSlug}`;
    },
    [config.group],
  );

  const closeServiceDetailModal = useCallback(() => {
    setSelectedServiceDetail(null);
  }, []);

  const filteredCategories = useMemo<DisplayCategory[]>(() => {
    const map = new Map<string, DisplayCategory>();
    baseCategories.forEach((item) => {
      map.set(item.title.toLowerCase(), item);
    });
    if (!map.size) {
      serviceListFallback.forEach((item) => {
        map.set(item.title.toLowerCase(), item);
      });
    } else if (serviceListFallback.length) {
      serviceListFallback.forEach((item) => {
        const key = item.title.toLowerCase();
        if (!map.has(key)) {
          map.set(key, item);
        }
      });
    }
    return Array.from(map.values());
  }, [baseCategories, serviceListFallback]);

  const handleLoginClick = useCallback(() => {
    if (isAuthenticated) {
      logout();
    } else {
      openAuthModal("login");
    }
  }, [isAuthenticated, logout, openAuthModal]);

  // Tüm hizmetleri yükle (arama için)
  useEffect(() => {
    let cancelled = false;
    const loadAllServices = async () => {
      try {
        const response = await fetch("/api/v1/job-services");
        if (!response.ok) return;
        const data = (await response.json()) as { services?: Array<{
          id: number;
          name: string;
          slug: string;
          group?: { slug: string };
        }> };
        if (!cancelled && data.services) {
          const services = data.services.map((service) => ({
            id: service.id,
            name: service.name,
            slug: service.slug,
            groupSlug: service.group?.slug || "diger",
          }));
          setAllServices(services);
        }
      } catch (error) {
        console.error("Hizmetler yüklenemedi:", error);
      }
    };
    void loadAllServices();
    return () => {
      cancelled = true;
    };
  }, []);

  // Member profile yükle
  useEffect(() => {
    if (!selectedMemberProfile || !tokens?.accessToken) {
      return;
    }
    let cancelled = false;
    const loadProfile = async () => {
      setMemberProfileLoading(true);
      try {
        const response = await fetch(`/api/v1/users/${selectedMemberProfile.userId}/profile`, {
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
          },
        });
        if (!cancelled) {
          if (response.ok) {
            const data = await response.json();
            setMemberProfileData({
              firstName: data.firstName || "",
              lastName: data.lastName || "",
              avatarUrl: data.avatarUrl || null,
              province: data.province || null,
              city: data.city || null,
              totalRating: data.totalRating || 0,
              totalReviews: data.totalReviews || 0,
            });
          } else {
            setMemberProfileData(null);
          }
        }
      } catch (error) {
        console.error("Error loading member profile:", error);
        if (!cancelled) {
          setMemberProfileData(null);
        }
      } finally {
        if (!cancelled) {
          setMemberProfileLoading(false);
        }
      }
    };
    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [selectedMemberProfile, tokens?.accessToken]);

  // Grup bazlı hizmetleri yükle (hizmet listesi için - Fiyat Teklifi formundaki hizmetler)
  useEffect(() => {
    let cancelled = false;
    const loadJobServicesByGroup = async () => {
      try {
        const groupSlugMap: Record<CategoryGroup, string> = {
          TEMIZLIK: "temizlik",
          TADILAT: "tadilat",
          NAKLIYAT: "nakliyat",
          TAMIR: "tamirat",
          OZEL_DERS: "ozel-ders",
          ORGANIZASYON: "organizasyon",
          DIGER: "diger",
          TRANSFER: "transfer",
        };
        const groupSlug = groupSlugMap[config.group] || "diger";
        const response = await fetch(`/api/v1/job-services?group=${encodeURIComponent(groupSlug)}`);
        if (!response.ok) {
          setJobServices([]);
          return;
        }
        const data = (await response.json()) as { services?: Array<{
          id: number;
          name: string;
          slug: string;
          group?: { slug: string };
        }> };
        if (!cancelled && data.services) {
          setJobServices(data.services);
        } else if (!cancelled) {
          setJobServices([]);
        }
      } catch (error) {
        console.error("Grup bazlı hizmetler yüklenemedi:", error);
        if (!cancelled) {
          setJobServices([]);
        }
      }
    };
    void loadJobServicesByGroup();
    return () => {
      cancelled = true;
    };
  }, [config.group]);

  // Çok dilli arama fonksiyonu
  const searchInAllLanguages = useCallback((searchTerm: string, services: Array<{ id: number; name: string; slug: string; groupSlug: string }>) => {
    if (!searchTerm.trim()) {
      return [];
    }
    
    const normalizedSearch = searchTerm.toLowerCase().trim();
    const matchedServices = new Set<number>(); // Duplicate'leri önlemek için
    
    // Her servis için kontrol et
    services.forEach((service) => {
      const serviceName = service.name;
      
      // 1. Türkçe isimle eşleşme kontrolü
      if (serviceName.toLowerCase().includes(normalizedSearch)) {
        matchedServices.add(service.id);
        return;
      }
      
      // 2. SERVICE_TRANSLATIONS'da tüm dillerde arama
      if (SERVICE_TRANSLATIONS[serviceName]) {
        const translations = SERVICE_TRANSLATIONS[serviceName];
        
        // İngilizce, Fransızca, Türkçe çevirilerini kontrol et
        const enTranslation = translations.en?.toLowerCase() || "";
        const frTranslation = translations.fr?.toLowerCase() || "";
        const trTranslation = translations.tr?.toLowerCase() || serviceName.toLowerCase();
        
        if (
          enTranslation.includes(normalizedSearch) ||
          frTranslation.includes(normalizedSearch) ||
          trTranslation.includes(normalizedSearch)
        ) {
          matchedServices.add(service.id);
        }
      }
    });
    
    // 3. Ters arama: Arama teriminin çevirilerini kontrol et (sadece bir kez)
    // Örneğin "cleaning" yazıldığında, "cleaning" içeren tüm servisleri bul
    Object.entries(SERVICE_TRANSLATIONS).forEach(([key, translations]) => {
      const enTrans = translations.en?.toLowerCase() || "";
      const frTrans = translations.fr?.toLowerCase() || "";
      const trTrans = translations.tr?.toLowerCase() || key.toLowerCase();
      
      if (
        enTrans.includes(normalizedSearch) ||
        frTrans.includes(normalizedSearch) ||
        trTrans.includes(normalizedSearch)
      ) {
        // Bu çeviriye sahip servisi bul
        const matchingService = services.find(s => s.name === key);
        if (matchingService) {
          matchedServices.add(matchingService.id);
        }
      }
    });
    
    // Eşleşen servisleri döndür
    return services.filter(service => matchedServices.has(service.id));
  }, []);

  // Arama sonuçlarını filtrele
  useEffect(() => {
    if (!searchValue.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }
    
    const filtered = searchInAllLanguages(searchValue, allServices).slice(0, 10); // İlk 10 sonucu göster
    setSearchResults(filtered);
    setShowSearchResults(filtered.length > 0);
  }, [searchValue, allServices, searchInAllLanguages]);

  const handleSearch = useCallback(() => {
    const trimmed = searchValue.trim();
    if (trimmed && searchResults.length > 0) {
      // İlk sonuca yönlendir
      const firstResult = searchResults[0];
      window.location.href = `/fiyat-teklifi?category=${firstResult.groupSlug}&service=${firstResult.slug}`;
    }
  }, [searchValue, searchResults]);

  const handleSearchKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleSearch();
      }
    },
    [handleSearch],
  );

  return (
    <div className="category-page">
      <header className="category-page__header" style={{ position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 20px", backgroundColor: "#fff", borderBottom: "1px solid #e2e8f0" }}>
          <div className="language-selector--mobile-compact">
            <LanguageSelector reverse={true} />
          </div>
          <a href="/" className="logo" aria-label="CanadaWork" style={{ position: "absolute", left: "50%", transform: "translateX(-44%)", display: "flex", alignItems: "center", gap: "12px" }}>
            <img 
              src="/images/canada-flag.png" 
              alt="Kanada Bayrağı" 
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
              alt="Kanada Bayrağı" 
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
          <ul className="nav-categories" aria-label={t("categoryPage.serviceCategories")}>
            {CATEGORY_NAV_ITEMS.map((item) => {
              const iconKey = pathToServiceIconKey[item.path];
              const icon = iconKey ? serviceIcons[iconKey] : null;
              const color = serviceIconColors[item.path] || "#6366F1";
              const isActive = typeof window !== "undefined" && window.location.pathname === item.path;
              
              // Kategori ismini path'e göre çevir
              const getCategoryLabel = (path: string): string => {
                switch (path) {
                  case "/temizlik":
                    return t("categories.cleaning");
                  case "/tadilat":
                    return t("categories.renovation");
                  case "/nakliyat":
                    return t("categories.moving");
                  case "/transfer":
                    return t("categories.transfer");
                  case "/tamirat":
                    return t("categories.repair");
                  case "/ozel-ders":
                    return t("categories.privateLessons");
                  case "/organizasyon":
                    return t("categories.organization");
                  case "/is-ilanlari":
                    return t("categories.jobListings");
                  default:
                    return item.label;
                }
              };
              
              return (
              <li key={item.path}>
                  <a 
                    href={item.path} 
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
                    <div className="service-name">{getCategoryLabel(item.path)}</div>
                </a>
              </li>
              );
            })}
          </ul>
          <div className="nav-links nav-links--compact">
            <a className="btn-offer" href="/fiyat-teklifi">
              {t("actions.cta")}
            </a>
            <button type="button" className="btn-login" onClick={handleLoginClick}>
              {isAuthenticated ? t("dashboard.logOut") : t("common.login")}
            </button>
            {isAuthenticated ? (
              <a className="btn-account" href="/uye-paneli">
                {t("dashboard.myAccount")}
            </a>
            ) : null}
          </div>
        </nav>
      </header>

      <main>
        <section className="hero hero--category">
          <div className="search-container" style={{ position: "relative" }}>
            <input
              key="category-search-input"
              id="category-search-input"
              type="text"
              className="search-input"
              placeholder={t("categoryPage.searchPlaceholder")}
              value={searchValue}
              onChange={(event) => {
                setSearchValue(event.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => {
                if (searchResults.length > 0) {
                  setShowSearchResults(true);
                }
              }}
              onBlur={() => {
                // Blur event'ini geciktirerek tıklama işleminin tamamlanmasını sağla
                setTimeout(() => setShowSearchResults(false), 200);
              }}
              onKeyDown={handleSearchKeyDown}
            />
            <CategorySearchButton 
              onClick={handleSearch}
            />
            {showSearchResults && searchResults.length > 0 && (
              <div style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                marginTop: "8px",
                background: "white",
                borderRadius: "12px",
                border: "1px solid rgba(37, 99, 235, 0.2)",
                boxShadow: "0 8px 24px rgba(15, 23, 42, 0.12)",
                maxHeight: "300px",
                overflowY: "auto",
                zIndex: 1000,
              }}>
                {searchResults.map((service) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => {
                      window.location.href = `/fiyat-teklifi?category=${service.groupSlug}&service=${service.slug}`;
                    }}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "none",
                      background: "transparent",
                      textAlign: "left",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                      transition: "background 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(37, 99, 235, 0.08)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <span style={{ fontWeight: "600", color: "#1f2a44", fontSize: "0.95rem" }}>
                      {translateServiceName(service.name)}
                    </span>
                    <span style={{ fontWeight: "600", color: "#1f2a44", fontSize: "0.95rem" }}>
                      {translateServiceName(service.name)}
                    </span>
                    <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                      {service.groupSlug === "temizlik" ? t("categoryPage.cleaning") :
                       service.groupSlug === "tadilat" ? t("categoryPage.renovation") :
                       service.groupSlug === "nakliyat" ? t("categoryPage.moving") :
                       service.groupSlug === "tamirat" ? t("categoryPage.repair") :
                       service.groupSlug === "ozel-ders" ? t("categoryPage.privateLessons") :
                       service.groupSlug === "organizasyon" ? t("categoryPage.organization") :
                       service.groupSlug === "transfer" ? t("categoryPage.transfer") :
                       t("categoryPage.jobListings")}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {popularCardsDisplay.length > 0 && !featureCardsLoading ? (
          <>
            <section className="section category-section category-section--popular">
              <div className="container">
                <h2>{t("categoryPage.featuredServices")}</h2>
                {featureCardsError ? (
                  <p className="category-error">{t("categoryPage.cardsLoadFailed")}</p>
                ) : null}
                {featureCardsLoading ? (
                  <p className="category-loading">{t("categoryPage.cardsLoading")}</p>
                ) : (
                  <div className="category-grid category-grid--temizlik">
                    {popularCardsDisplay.map((card) => (
                      <article
                        key={card.id}
                        className="category-card category-card--classic"
                        role="button"
                        tabIndex={0}
                        onClick={() => handlePopularCardClick(card)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            handlePopularCardClick(card);
                          }
                        }}
                      >
                        <img
                          src={card.imageUrl}
                          alt={translateServiceName(card.title)}
                          className="category-card__img"
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.src = "https://via.placeholder.com/600x400.png?text=Hizmet";
                          }}
                        />
                        <div className="category-card__body">
                          <h3>{translateServiceName(card.title)}</h3>
                          {card.description?.trim() ? (
                            <p className="category-card__description">{card.description}</p>
                          ) : null}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Hizmet Listesi - Sadece yüklendikten sonra render et */}
            {allServicesDisplay.length > 0 && jobServices.length >= 0 && (
              <section className="section category-section category-section--list" style={{ marginTop: "48px" }}>
                <div className="container">
                  <h3 className="section-title--center">{t("categoryPage.serviceList")}</h3>
                  <ul className="service-tag-list">
                    {(() => {
                      const servicesToDisplay = serviceListDisplay.length > 0 
                        ? serviceListDisplay 
                        : allServicesDisplay.map(item => ({
                            ...item,
                            registeredCount: 0
                          }));
                      
                      return servicesToDisplay.map((item) => (
                        <li key={item.slug} className="service-tag-list__item">
                        {isEditMode ? (
                          <button
                            type="button"
                            className="service-tag-list__button service-tag-list__button--editable"
                            onClick={() => handleServiceClick(item.title)}
                          >
                            <span className="service-tag-list__label">
                            <span className="category-card__edit-label">{t("categoryPage.edit")}</span>
                            {translateServiceName(item.title)}
                            </span>
                            <span className="service-tag-list__count">
                              {registeredCountFormatter.format(item.registeredCount)} {t("categoryPage.members")}
                            </span>
                          </button>
                        ) : (
                          <div className="service-tag-list__button" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                            <a
                              href={`/fiyat-teklifi?category=${mapCategoryGroupToSlug(config.group)}&service=${item.slug}`}
                              style={{ flex: 1, textDecoration: "none", color: "inherit" }}
                            >
                              <span className="service-tag-list__label">{translateServiceName(item.title)}</span>
                            </a>
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setServiceMembersPopup({ serviceName: item.title, categoryGroup: config.group });
                                setServiceMembersLoading(true);
                                try {
                                  const response = await fetch(`/api/v1/job-services/members?serviceName=${encodeURIComponent(item.title)}&categoryGroup=${encodeURIComponent(config.group)}`);
                                  if (response.ok) {
                                    const data = await response.json();
                                    setServiceMembers(data.members || []);
                                  } else {
                                    setServiceMembers([]);
                                  }
                                } catch (error) {
                                  console.error("Error fetching service members:", error);
                                  setServiceMembers([]);
                                } finally {
                                  setServiceMembersLoading(false);
                                }
                              }}
                              style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                padding: "4px 8px",
                                marginLeft: "8px",
                                borderRadius: "4px",
                                transition: "background 0.2s",
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = "rgba(0, 0, 0, 0.05)";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = "none";
                              }}
                            >
                              <span className="service-tag-list__count">
                                {registeredCountFormatter.format(item.registeredCount)} {t("categoryPage.members")}
                              </span>
                            </button>
                          </div>
                        )}
                        </li>
                      ));
                    })()}
                  </ul>
                </div>
              </section>
            )}
          </>
        ) : (
          <section className="section category-section">
            <div className="container">
              <h2>{config.label} {t("categoryPage.serviceProfessionals")}</h2>
              {loading ? (
                <p className="category-loading">{t("categoryPage.categoriesLoading")}</p>
              ) : (
                <>
                  {error ? (
                    <p className="category-error">
                      {t("categoryPage.categoriesLoadFailedDefault")}
                    </p>
                  ) : null}
                  {!loading && filteredCategories.length > 0 ? (
                    <div className="category-grid category-grid--temizlik">
                      {filteredCategories
                        .filter((category) => {
                          // Kullanılmayan verileri filtrele: professionalsCount 0 olan ve reviewCount 0 olan kartları göster
                          // Ancak fallback verileri göster (professionalsCount > 0 veya reviewCount > 0)
                          return category.professionalsCount > 0 || category.reviewCount > 0 || category.averageRating > 0;
                        })
                        .map((category) => (
                        <article
                          key={category.id}
                          className="category-card category-card--classic"
                          role="button"
                          tabIndex={0}
                          onClick={() => handleServiceClick(category.title)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              handleServiceClick(category.title);
                            }
                          }}
                        >
                          <div className="category-card__body">
                            <h3>{translateServiceName(category.title)}</h3>
                            <p className="category-card__description">{category.description}</p>
                            <div className="category-card__meta">
                              <span>
                                <span className="category-card__meta-icon" aria-hidden="true">
                                  👥
                                </span>
                                {category.professionalsCount.toLocaleString("tr-TR")} {t("categoryPage.professionals")}
                              </span>
                              <span>
                                <span className="category-card__meta-icon" aria-hidden="true">
                                  ★
                                </span>
                                {category.averageRating.toFixed(1)} ({category.reviewCount.toLocaleString("tr-TR")} {t("categoryPage.reviews")})
                              </span>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : !loading ? (
                    <p className="category-error">{t("categoryPage.noServiceFound")}</p>
                  ) : null}
                </>
              )}
            </div>
          </section>
        )}

        <section className="cta" id="profesyoneller">
          <div className="container">
            <h2>{t("categoryPage.areYouProfessional")}</h2>
            <p>{t("landing.joinCanadaWork")}</p>
            <div className="cta-buttons">
              <button 
                className="btn-white" 
                onClick={() => openAuthModal("register")}
                type="button"
              >
                {t("categoryPage.applyNow")}
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-content">
          {getFooterSections(language)
            .sort((a, b) => a.order - b.order)
            .map((section) => (
              <div key={section.id} className="footer-section">
                <h3>{section.title}</h3>
                {section.id === "social" ? (
                  <ul style={{ display: "flex", flexDirection: "row", gap: "16px", flexWrap: "wrap" }}>
                    {section.links
                      .sort((a, b) => a.order - b.order)
                      .map((link) => (
                        <li key={link.id}>
                          {link.href !== "#" ? (
                            <a 
                              href={link.href} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              style={{ 
                                display: "flex", 
                                alignItems: "center", 
                                justifyContent: "center",
                                width: "40px",
                                height: "40px",
                                borderRadius: "8px",
                                backgroundColor: "#f1f5f9",
                                transition: "all 0.2s ease"
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = link.label === "Facebook" ? "#1877F2" : 
                                                                      link.label === "Instagram" ? "#E4405F" : 
                                                                      "#000000";
                                e.currentTarget.style.transform = "scale(1.1)";
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = "#f1f5f9";
                                e.currentTarget.style.transform = "scale(1)";
                              }}
                              aria-label={link.label}
                            >
                              {link.label === "Facebook" && (
                                <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" style={{ color: "#1877F2" }}>
                                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                                </svg>
                              )}
                              {link.label === "Instagram" && (
                                <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" style={{ color: "#E4405F" }}>
                                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                                </svg>
                              )}
                              {link.label === "X" && (
                                <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" style={{ color: "#000000" }}>
                                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                                </svg>
                              )}
                            </a>
                          ) : (
                            <a 
                              href="#" 
                              onClick={(e) => {
                                e.preventDefault();
                                const content = link.content || t("landing.contentNotYetAdded");
                                setFooterPopup({ title: link.label, content: content });
                              }}
                              style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}
                            >
                              {link.label}
                            </a>
                          )}
                        </li>
                      ))}
                  </ul>
                ) : (
                  <ul>
                    {section.links
                      .sort((a, b) => a.order - b.order)
                      .map((link) => (
                        <li key={link.id}>
                          {link.href !== "#" ? (
                            <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
                          ) : (
                            <a 
                              href="#" 
                              onClick={(e) => {
                                e.preventDefault();
                                const content = link.content || t("landing.contentNotYetAdded");
                                setFooterPopup({ title: link.label, content: content });
                              }}
                              style={{ cursor: "pointer" }}
                            >
                              {link.label}
                            </a>
                          )}
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
        </div>
        <div className="footer-bottom">
          © 2025 <a href="https://www.canadawork.ca" target="_blank" rel="noopener noreferrer">CanadaWork.ca</a> {t("common.allRightsReserved")}
          <span className="footer-emblem" aria-hidden="true">
            <img src="/images/logo-small.png.png" alt="Design" style={{ width: "24px", height: "24px", verticalAlign: "middle" }} />
          </span>
        </div>
      </footer>

      {/* Footer Link Popup */}
      {footerPopup && (
        <div 
          className="modal active" 
          role="dialog" 
          aria-modal="true" 
          onClick={() => setFooterPopup(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10000,
          }}
        >
          <div 
            className="modal-content" 
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white",
              borderRadius: "16px",
              padding: "32px",
              maxWidth: "600px",
              width: "90%",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
            }}
          >
            <button 
              type="button" 
              onClick={() => setFooterPopup(null)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "none",
                border: "none",
                fontSize: "28px",
                cursor: "pointer",
                color: "#64748b",
                width: "32px",
                height: "32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="Kapat"
            >
              ×
            </button>
            <h2 style={{ margin: "0 0 16px 0", fontSize: "24px", fontWeight: "600", color: "#1f2937" }}>
              {footerPopup.title}
            </h2>
            <div style={{ 
              fontSize: "16px", 
              lineHeight: "1.6", 
              color: "#4b5563", 
              whiteSpace: "pre-wrap",
              minHeight: "50px"
            }}>
              {footerPopup.content || t("landing.contentNotYetAdded")}
            </div>
          </div>
        </div>
      )}

      {/* Service Members Popup */}
      {serviceMembersPopup && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10000,
          }}
          onClick={() => setServiceMembersPopup(null)}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "24px",
              position: "relative",
              maxWidth: "700px",
              width: "90%",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setServiceMembersPopup(null)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "none",
                border: "none",
                fontSize: "28px",
                cursor: "pointer",
                color: "#64748b",
                width: "32px",
                height: "32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="Close"
            >
              ×
            </button>
            <h2 style={{ margin: "0 0 20px 0", fontSize: "24px", fontWeight: "600", color: "#1f2937" }}>
              {translateServiceName(serviceMembersPopup.serviceName)} - {t("categoryPage.members")}
            </h2>
            {serviceMembersLoading ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>Loading...</div>
            ) : serviceMembers.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>No members found</div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                  gap: "16px",
                  padding: "8px",
                }}
              >
                {serviceMembers.map((member, index) => (
                  <div
                    key={member.id}
                    onClick={() => {
                      setSelectedMemberProfile({ userId: member.id, userName: `${member.firstName} ${member.lastName}`.trim() });
                    }}
                    style={{
                      padding: "16px",
                      backgroundColor: "#f9fafb",
                      borderRadius: "12px",
                      border: "1px solid #e5e7eb",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      transform: `perspective(1000px) rotateY(${index % 2 === 0 ? "-2deg" : "2deg"}) rotateX(2deg)`,
                      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "perspective(1000px) rotateY(0deg) rotateX(0deg) scale(1.05)";
                      e.currentTarget.style.boxShadow = "0 8px 16px rgba(0, 0, 0, 0.2)";
                      e.currentTarget.style.zIndex = "10";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = `perspective(1000px) rotateY(${index % 2 === 0 ? "-2deg" : "2deg"}) rotateX(2deg)`;
                      e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.1)";
                      e.currentTarget.style.zIndex = "1";
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl.startsWith("data:image/") ? member.avatarUrl : member.avatarUrl.startsWith("http") ? member.avatarUrl : `/api${member.avatarUrl}`}
                          alt={`${member.firstName} ${member.lastName}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setEnlargedMemberAvatar(member.avatarUrl!);
                          }}
                          style={{
                            width: "48px",
                            height: "48px",
                            borderRadius: "8px",
                            objectFit: "cover",
                            border: "2px solid #e5e7eb",
                            cursor: "pointer",
                            transition: "transform 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "scale(1.1)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "scale(1)";
                          }}
                          onError={(e) => {
                            const target = e.currentTarget;
                            target.style.display = "none";
                            if (target.nextElementSibling) {
                              (target.nextElementSibling as HTMLElement).style.display = "flex";
                            }
                          }}
                        />
                      ) : null}
                      <div
                        style={{
                          display: member.avatarUrl ? "none" : "flex",
                          width: "48px",
                          height: "48px",
                          borderRadius: "8px",
                          backgroundColor: "#3b82f6",
                          color: "#ffffff",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "18px",
                          fontWeight: "600",
                          border: "2px solid #e5e7eb",
                        }}
                      >
                        {member.firstName?.[0]?.toUpperCase() || "U"}
                      </div>
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: "600", color: "#1f2937" }}>
                      {member.firstName} {member.lastName}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* User Profile Modal */}
      {selectedMemberProfile && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10001,
          }}
          onClick={() => {
            setSelectedMemberProfile(null);
            setMemberProfileData(null);
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "24px",
              position: "relative",
              maxWidth: "600px",
              width: "90%",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setSelectedMemberProfile(null);
                setMemberProfileData(null);
              }}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "none",
                border: "none",
                fontSize: "28px",
                cursor: "pointer",
                color: "#64748b",
                width: "32px",
                height: "32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="Close"
            >
              ×
            </button>
            {memberProfileLoading ? (
              <div style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>Loading profile...</div>
            ) : memberProfileData ? (
              <div>
                <div style={{ display: "flex", alignItems: "flex-start", gap: "20px", marginBottom: "24px" }}>
                  {memberProfileData.avatarUrl ? (
                    <img
                      src={memberProfileData.avatarUrl.startsWith("data:image/") ? memberProfileData.avatarUrl : memberProfileData.avatarUrl.startsWith("http") ? memberProfileData.avatarUrl : `/api${memberProfileData.avatarUrl}`}
                      alt={`${memberProfileData.firstName} ${memberProfileData.lastName}`}
                      onClick={() => setEnlargedMemberAvatar(memberProfileData.avatarUrl!)}
                      style={{
                        width: "80px",
                        height: "80px",
                        borderRadius: "0",
                        objectFit: "cover",
                        border: "none",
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
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        width: "80px",
                        height: "80px",
                        borderRadius: "0",
                        backgroundColor: "#3b82f6",
                        color: "#ffffff",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "32px",
                        fontWeight: "600",
                      }}
                    >
                      {memberProfileData.firstName?.[0]?.toUpperCase() || "U"}
                    </div>
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "24px", fontWeight: "700", color: "#1f2937", marginBottom: "8px" }}>
                      {memberProfileData.firstName} {memberProfileData.lastName}
                    </div>
                    {memberProfileData.totalRating > 0 && (
                      <div style={{ fontSize: "20px", fontWeight: "700", color: "#f59e0b", marginTop: "4px" }}>
                        ⭐ {memberProfileData.totalRating}
                      </div>
                    )}
                    {(memberProfileData.province || memberProfileData.city) && (
                      <div style={{ fontSize: "14px", color: "#6b7280", marginTop: "8px" }}>
                        {[memberProfileData.province, memberProfileData.city].filter(Boolean).join(", ")}
                      </div>
                    )}
                  </div>
                </div>
                {memberProfileData.totalReviews > 0 && (
                  <div style={{ marginTop: "16px", padding: "12px", backgroundColor: "#f9fafb", borderRadius: "8px" }}>
                    <div style={{ fontSize: "14px", fontWeight: "600", color: "#1f2937", marginBottom: "4px" }}>
                      {t("dashboard.totalReviews")}: {memberProfileData.totalReviews}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "40px", color: "#6b7280" }}>Profile not found</div>
            )}
          </div>
        </div>
      )}


      {selectedServiceDetail ? (
        <div className="modal active" role="dialog" aria-modal="true" onClick={closeServiceDetailModal}>
          <div className="modal-content modal-content--service" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="modal-close" onClick={closeServiceDetailModal} aria-label={t("common.close")}>
              &times;
            </button>
            <header className="service-modal__header">
              <div className="service-modal__intro">
                <h2>{selectedServiceDetail.title}</h2>
                <p className="service-modal__note">{selectedServiceDetail.description}</p>
                {selectedServiceDetail.steps.length ? (
                  <ul className="service-modal__steps">
                    {selectedServiceDetail.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                ) : null}
                {selectedServiceDetail.notes ? (
                  <p className="service-modal__note">{selectedServiceDetail.notes}</p>
                ) : null}
              </div>
              <a className="btn-submit" href={selectedServiceDetail.detailUrl} target="_blank" rel="noreferrer">
                Detaylı Teklif Al
              </a>
            </header>
          </div>
        </div>
      ) : null}

      {/* Enlarged Member Avatar Modal */}
      {enlargedMemberAvatar && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10002,
          }}
          onClick={() => setEnlargedMemberAvatar(null)}
        >
          <div
            style={{
              position: "relative",
              maxWidth: "90vw",
              maxHeight: "90vh",
              padding: "20px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEnlargedMemberAvatar(null)}
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                background: "rgba(255, 255, 255, 0.9)",
                border: "none",
                fontSize: "28px",
                cursor: "pointer",
                color: "#64748b",
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 10,
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
              }}
              aria-label="Close"
            >
              ×
            </button>
            <img
              src={enlargedMemberAvatar.startsWith("data:image/") ? enlargedMemberAvatar : enlargedMemberAvatar.startsWith("http") ? enlargedMemberAvatar : `/api${enlargedMemberAvatar}`}
              alt="Enlarged Profile"
              style={{
                maxWidth: "100%",
                maxHeight: "90vh",
                objectFit: "contain",
                borderRadius: "8px",
                boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export type { CategoryPageConfig };

