import type { FormEvent, KeyboardEvent } from "react";
import { useCallback, useEffect, useMemo, useState, memo } from "react";
import "./LandingPageClassic.css";
import { getFooterSections } from "./footerContent";
import type { CategoryGroup } from "./categoryGroups";
import { getServiceIcons } from "./categoryGroups";
import { mapCategoryGroupToSlug } from "./priceOfferData";
import { useAuth } from "../context/AuthContext";
import LanguageSelector from "../components/LanguageSelector";
import { useLanguage } from "../context/LanguageContext";
import { useCommonTranslations } from "../hooks/useCommonTranslations";
import { translations } from "../localization/translations";
import { SERVICE_TRANSLATIONS } from "./serviceTranslations";
// Kanada bayrağı görseli - görseli assets klasörüne ekleyin: canada-flag.png


type StatsData = {
  totalListings: number;
  serviceCategories: number;
  professionals: number;
  completedJobs: number;
};

type ServiceOfferingApi = {
  id: string;
  slug: string;
  title: string;
  detailUrl?: string | null;
  estimatedCostMinCad?: number | null;
  estimatedCostMaxCad?: number | null;
  notes?: string | null;
};

type ServiceDetail = {
  title: string;
  slug: string;
  detailUrl: string;
  description: string;
  steps: string[];
  notes: string | null;
  source: "api" | "fallback";
  group: CategoryGroup;
};


// Format number with K, M suffixes
const formatStatValue = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M+`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(0)}K+`;
  }
  return value.toString();
};

const getTopCategoryLinks = (t: (key: string) => string) => {
  const icons = getServiceIcons(t);
  return [
    { label: icons.temizlik.name, href: "/temizlik", emoji: icons.temizlik.emoji, color: "#8B5CF6" },
    { label: icons.tadilat.name, href: "/tadilat", emoji: icons.tadilat.emoji, color: "#8B5CF6" },
    { label: icons.nakliyat.name, href: "/nakliyat", emoji: icons.nakliyat.emoji, color: "#6366F1" },
    { label: icons.transfer.name, href: "/transfer", emoji: icons.transfer.emoji, color: "#6366F1" },
    { label: icons.tamirat.name, href: "/tamirat", emoji: icons.tamirat.emoji, color: "#6366F1" },
    { label: icons.ozelDers.name, href: "/ozel-ders", emoji: icons.ozelDers.emoji, color: "#6366F1" },
    { label: icons.organizasyon.name, href: "/organizasyon", emoji: icons.organizasyon.emoji, color: "#6366F1" },
    { label: icons.isIlanlari.name, href: "/is-ilanlari", emoji: icons.isIlanlari.emoji, color: "#6366F1" },
  ];
};

// Arama butonu component'i - React'in karıştırmasını önlemek için
const SearchButton = memo(({ onClick }: { onClick: () => void }) => {
  // Buton içeriğini sabit tutmak için useMemo kullan
  const buttonText = useMemo(() => "Search", []);
  
  return (
    <button 
      key="hero-search-button"
      id="hero-search-button"
      type="button" 
      className="search-btn" 
      data-component="search-button"
      data-page="landing"
      onClick={onClick}
      aria-label="Search"
    >
      <span key="hero-search-button-text">{buttonText}</span>
    </button>
  );
});
SearchButton.displayName = "SearchButton";

export function LandingPage() {
  const { isAuthenticated, openAuthModal, logout } = useAuth();
  const { language } = useLanguage();
  const t = useCommonTranslations();
  const pageTranslations = useMemo(() => translations[language] || translations.en, [language]);
  const [searchValue, setSearchValue] = useState("");
  const [serviceModalService, setServiceModalService] = useState<string | null>(null);
  const [isServiceModalOpen, setServiceModalOpen] = useState(false);
  const [_serviceOfferings, setServiceOfferings] = useState<ServiceOfferingApi[]>([]);
  const [selectedServiceDetail, setSelectedServiceDetail] = useState<ServiceDetail | null>(null);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [allServices, setAllServices] = useState<Array<{ id: number; name: string; slug: string; groupSlug: string }>>([]);
  const [searchResults, setSearchResults] = useState<Array<{ id: number; name: string; slug: string; groupSlug: string }>>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [footerPopup, setFooterPopup] = useState<{ title: string; content: string } | null>(null);
  const [popularCards, setPopularCards] = useState<Array<{ id: string; title: string; description: string; imageUrl: string; group: CategoryGroup }>>([]);
  const [popularCardsLoading, setPopularCardsLoading] = useState(true);

  const openServiceModal = useCallback((service: string) => {
    setServiceModalService(service);
    setServiceModalOpen(true);
  }, []);

  const closeServiceModal = useCallback(() => {
    setServiceModalOpen(false);
  }, []);

  // Tüm hizmetleri yükle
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
        console.error(t("messages.servicesLoadFailed"), error);
      }
    };
    void loadAllServices();
    return () => {
      cancelled = true;
    };
  }, []);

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

  const handleServiceSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const minBudget = formData.get("budgetMin")?.toString().trim();
      const maxBudget = formData.get("budgetMax")?.toString().trim();
      const budgetText = minBudget || maxBudget
            ? `CAD$${minBudget || "?"} – CAD$${maxBudget || "?"}`
        : t("common.notSpecified");
      const message = t("messages.requestReceived").replace("{budgetText}", budgetText);
      window.alert(message);
      event.currentTarget.reset();
      closeServiceModal();
    },
    [closeServiceModal, t],
  );

  const modalServiceName = useMemo(() => {
    if (serviceModalService) return serviceModalService;
    return t("common.service");
  }, [serviceModalService, language]);




  const closeServiceDetailModal = useCallback(() => {
    setSelectedServiceDetail(null);
  }, []);

  const handlePopularCardClick = useCallback((card: { id: string; title: string; description: string; imageUrl: string; group: CategoryGroup }) => {
    const categorySlug = mapCategoryGroupToSlug(card.group);
    window.location.href = `/fiyat-teklifi?category=${categorySlug}`;
  }, []);

  const handleRequestFromDetail = useCallback(() => {
    if (selectedServiceDetail) {
      openServiceModal(selectedServiceDetail.title);
      setSelectedServiceDetail(null);
    }
  }, [openServiceModal, selectedServiceDetail]);

  useEffect(() => {
    let cancelled = false;

    const loadServiceOfferings = async () => {
      try {
        const response = await fetch("/api/v1/service-offerings/public?limit=500");
        if (!response.ok) {
          throw new Error(t("messages.serviceDataLoadFailed"));
        }
        const data = (await response.json()) as { offerings?: ServiceOfferingApi[] };
        if (!cancelled) {
          setServiceOfferings(Array.isArray(data.offerings) ? data.offerings : []);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setServiceOfferings([]);
        }
      }
    };

    const loadStats = async () => {
      setStatsLoading(true);
      try {
        const response = await fetch("/api/v1/stats");
        if (!response.ok) {
          throw new Error(t("messages.statsLoadFailed"));
        }
        const data = (await response.json()) as StatsData;
        if (!cancelled) {
          setStats(data);
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) {
          setStats(null);
        }
      } finally {
        if (!cancelled) {
          setStatsLoading(false);
        }
      }
    };

    const loadPopularCards = async () => {
      setPopularCardsLoading(true);
      try {
        // Ana sayfada gösterilecek 4 kategori: TEMIZLIK, TADILAT, NAKLIYAT, TAMIR
        const groups: CategoryGroup[] = ["TEMIZLIK", "TADILAT", "NAKLIYAT", "TAMIR"];
        const cardPromises = groups.map(async (group) => {
          try {
            const response = await fetch(`/api/v1/category-feature-cards/public?group=${group}`);
            if (!response.ok) {
              return null;
            }
            const data = (await response.json()) as {
              popular?: Array<{
              id: string;
              title: string;
              description: string | null;
              imageUrl: string | null;
              order: number;
              }>;
            };
            
            // İlk kartı al (en düşük order numarasına sahip)
            const firstCard = data.popular?.[0];
            if (!firstCard) {
              return null;
            }
            
            return {
              id: firstCard.id,
              title: firstCard.title,
              description: firstCard.description || "",
              imageUrl: firstCard.imageUrl || `https://source.unsplash.com/600x400/?${encodeURIComponent(firstCard.title.replace(/\s+/g, "-"))}`,
              group,
            };
          } catch {
            return null;
          }
        });
        
        const cards = (await Promise.all(cardPromises)).filter((card): card is { id: string; title: string; description: string; imageUrl: string; group: CategoryGroup } => card !== null);
        if (!cancelled && cards.length > 0) {
          setPopularCards(cards);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) {
          setPopularCardsLoading(false);
        }
      }
    };

    loadServiceOfferings();
    loadStats();
    loadPopularCards();
    return () => {
      cancelled = true;
    };
  }, []);


  useEffect(() => {
    document.title = "CanadaWork";
  }, []);

  return (
    <div>
      <header>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 20px", backgroundColor: "#fff", borderBottom: "1px solid #e2e8f0", position: "relative" }}>
          <div className="language-selector--mobile-compact">
            <LanguageSelector reverse={true} />
          </div>
          <a href="#" className="logo" style={{ position: "absolute", left: "50%", transform: "translateX(-44%)", display: "flex", alignItems: "center", gap: "12px" }}>
            <img 
              src="/images/canada-flag.png" 
              alt="Kanada Bayrağı" 
              className="logo-flag"
              style={{ marginRight: "0" }}
              onError={(e) => {
                // Görsel yüklenemezse emoji göster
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
                // Görsel yüklenemezse emoji göster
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
          <ul className="nav-categories" aria-label={t("nav.categories")}>
            {getTopCategoryLinks(t).map((item) => {
              const isActive = typeof window !== "undefined" && window.location.pathname === item.href;
              
              return (
                <li key={item.href}>
                  <a 
                    href={item.href} 
                    className={`service-item ${isActive ? "active" : ""}`}
                  >
                    <div 
                      className="icon-circle"
                      style={{
                        background: isActive ? "#EF4444" : item.color
                      }}
                    >
                      {item.emoji}
                    </div>
                    <div className="service-name">{item.label}</div>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="nav-links nav-links--compact">
            <a className="btn-offer" href="/fiyat-teklifi">
              {t("actions.cta")}
            </a>
            <button
              type="button"
              className="btn-login"
              onClick={() => {
                if (isAuthenticated) {
                  logout();
                } else {
                  openAuthModal("login");
                }
              }}
            >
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
        <section className="hero hero--category hero--landing">
          <div className="search-container" style={{ position: "relative" }}>
            <input
              key="hero-search-input"
              id="hero-search-input"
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
            <SearchButton 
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
                    <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                      {service.groupSlug === "temizlik" ? t("categories.cleaning") :
                       service.groupSlug === "tadilat" ? t("categories.renovation") :
                       service.groupSlug === "nakliyat" ? t("categories.moving") :
                       service.groupSlug === "tamirat" ? t("categories.repair") :
                       service.groupSlug === "ozel-ders" ? t("categories.privateLessons") :
                       service.groupSlug === "organizasyon" ? t("categories.organization") :
                       service.groupSlug === "transfer" ? t("categories.transfer") :
                       t("categories.jobListings")}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {!popularCardsLoading && popularCards.length > 0 ? (
          <section className="section category-section category-section--popular" style={{ padding: "72px 20px", background: "#f8f9fa" }}>
            <div className="container" style={{ maxWidth: "1200px", margin: "0 auto" }}>
              <h2 className="section-title section-title--center" style={{ textAlign: "center", fontSize: "24px", marginBottom: "30px", color: "#0f172a" }}>
                {t("landing.popularCategories")}
              </h2>
              <div className="category-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "24px" }}>
                {popularCards.map((card) => (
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
                      style={{ cursor: "pointer" }}
          >
              <img
                        src={card.imageUrl}
                        alt={card.title}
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
            </div>
        </section>
        ) : popularCardsLoading ? (
          <section className="section category-section category-section--popular" style={{ padding: "72px 20px", background: "#f8f9fa" }}>
            <div className="container" style={{ maxWidth: "1200px", margin: "0 auto" }}>
              <h2 className="section-title section-title--center" style={{ textAlign: "center", fontSize: "24px", marginBottom: "30px", color: "#0f172a" }}>
                {t("landing.popularCategories")}
              </h2>
              <p style={{ textAlign: "center", color: "#64748b" }}>
                  {t("landing.loadingCards")}
                </p>
            </div>
          </section>
        ) : null}

        <section className="how-it-works" id="nasil-calisir">
          <div className="container">
            <h2 className="section-title">{pageTranslations.steps.title}</h2>
            <div className="steps">
              <div className="step">
                <div className="step-number">1</div>
                <h3>{pageTranslations.steps.items[0].title}</h3>
                <p>{pageTranslations.steps.items[0].description}</p>
              </div>
              <div className="step">
                <div className="step-number">2</div>
                <h3>{pageTranslations.steps.items[1].title}</h3>
                <p>{pageTranslations.steps.items[1].description}</p>
              </div>
              <div className="step">
                <div className="step-number">3</div>
                <h3>{pageTranslations.steps.items[2].title}</h3>
                <p>{pageTranslations.steps.items[2].description}</p>
                </div>
            </div>
          </div>
        </section>

        <section className="stats">
          <div className="stats-grid">
            {statsLoading ? (
              <>
                <div className="stat-item">
                  <h2>...</h2>
                  <p>{t("landing.totalListings")}</p>
                </div>
                <div className="stat-item">
                  <h2>...</h2>
                  <p>{t("landing.serviceCategories")}</p>
                </div>
                <div className="stat-item">
                  <h2>...</h2>
                  <p>{t("landing.professionals")}</p>
                </div>
                <div className="stat-item">
                  <h2>...</h2>
                  <p>{t("landing.completedJobs")}</p>
                </div>
              </>
            ) : stats ? (
              <>
                <div className="stat-item">
                  <h2>{formatStatValue(stats.totalListings)}</h2>
                  <p>{t("landing.totalListings")}</p>
                </div>
                <div className="stat-item">
                  <h2>{formatStatValue(stats.serviceCategories)}</h2>
                  <p>{t("landing.serviceCategories")}</p>
                </div>
                <div className="stat-item">
                  <h2>{formatStatValue(stats.professionals)}</h2>
                  <p>{t("landing.professionals")}</p>
                </div>
                <div className="stat-item">
                  <h2>{formatStatValue(stats.completedJobs)}</h2>
                  <p>{t("landing.completedJobs")}</p>
                </div>
              </>
            ) : (
              <>
                <div className="stat-item">
                  <h2>1M+</h2>
                  <p>{t("landing.totalListings")}</p>
                </div>
                <div className="stat-item">
                  <h2>500+</h2>
                  <p>{t("landing.serviceCategories")}</p>
                </div>
                <div className="stat-item">
                  <h2>50K+</h2>
                  <p>{t("landing.professionals")}</p>
                </div>
                <div className="stat-item">
                  <h2>5M+</h2>
                  <p>{t("landing.completedJobs")}</p>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="cta" id="profesyoneller">
          <div className="container">
            <h2>{t("categoryPage.areYouProfessional")}</h2>
            <p>{t("landing.joinCanadaWork")}</p>
            <button 
              className="btn-white" 
              onClick={() => openAuthModal("register")}
              type="button"
            >
              {t("categoryPage.applyNow")}
            </button>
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
          {pageTranslations.footer.bottom}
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
              aria-label={t("landing.close")}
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
              <div className="service-modal__actions">
                <a
                  className="btn-white"
                  href={selectedServiceDetail.detailUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t("landing.getDetailedQuote")}
                </a>
                <button type="button" className="btn-submit" onClick={handleRequestFromDetail}>
                  {t("landing.createRequest")}
                </button>
              </div>
            </header>
          </div>
        </div>
      ) : null}

      <div
        className={`modal${isServiceModalOpen ? " active" : ""}`}
        role="dialog"
        aria-modal="true"
        onClick={closeServiceModal}
      >
        <div className="modal-content" onClick={(event) => event.stopPropagation()}>
          <button type="button" className="modal-close" onClick={closeServiceModal} aria-label={t("common.close")}>
            &times;
          </button>
          <h2>{t("landing.createServiceRequest")}</h2>
          <form onSubmit={handleServiceSubmit}>
            <div className="form-group">
              <label htmlFor="service-name">{t("common.service")}:</label>
              <input id="service-name" type="text" value={modalServiceName} readOnly />
            </div>
            <div className="form-group">
              <label htmlFor="customer-name">{t("landing.yourName")}</label>
              <input id="customer-name" type="text" required />
            </div>
            <div className="form-group">
              <label htmlFor="customer-phone">{t("common.phone")}:</label>
              <input id="customer-phone" type="tel" required />
            </div>
            <div className="form-group">
              <label htmlFor="customer-location">{t("landing.provinceCity")}</label>
              <input id="customer-location" type="text" required />
            </div>
            <div className="form-group">
              <label htmlFor="job-details">{t("landing.jobDetails")}</label>
              <textarea id="job-details" required placeholder={t("landing.writeJobDetails")} />
            </div>
            <div className="form-group form-group--inline">
              <div>
                <label htmlFor="budget-min">{t("landing.minimumAmount")}</label>
                <input id="budget-min" name="budgetMin" type="number" min={0} placeholder={t("landing.example200")} />
              </div>
              <div>
                <label htmlFor="budget-max">{t("landing.maximumAmount")}</label>
                <input id="budget-max" name="budgetMax" type="number" min={0} placeholder={t("landing.example350")} />
              </div>
            </div>
            <button type="submit" className="btn-submit">
              {t("landing.createRequest")}
            </button>
          </form>
          </div>
        </div>

    </div>
  );
}

export default LandingPage;

