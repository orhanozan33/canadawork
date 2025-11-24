import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useCommonTranslations } from "../hooks/useCommonTranslations";
import { type CategoryGroup } from "../pages/categoryGroups";
import { CATEGORY_SERVICE_LISTS } from "../pages/categoryServiceData";
import { SERVICE_TRANSLATIONS } from "../pages/serviceTranslations";
import { CANADIAN_PROVINCES } from "../constants/geo";
import "./AuthDialog.css";

// Available languages - same as LanguageSelector
const AVAILABLE_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "tr", label: "Türkçe" },
  { code: "it", label: "Italiano" },
  { code: "es", label: "Español" },
  { code: "ar", label: "العربية" },
  { code: "fa", label: "فارسی" },
  { code: "zh", label: "中文" },
  { code: "ja", label: "日本語" },
  { code: "hi", label: "हिन्दी" },
  { code: "he", label: "עברית" },
];

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u");

const uniqueSorted = (values: string[]) =>
  Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b, "tr"));

const baseTadilatServices = CATEGORY_SERVICE_LISTS.TADILAT?.items ?? [];
const baseNakliyatServices = CATEGORY_SERVICE_LISTS.NAKLIYAT?.items ?? [];
const baseTamiratServices = CATEGORY_SERVICE_LISTS.TAMIR?.items ?? [];
const baseLessonServices = CATEGORY_SERVICE_LISTS.OZEL_DERS?.items ?? [];
const baseOrganizationServices = CATEGORY_SERVICE_LISTS.ORGANIZASYON?.items ?? [];
const baseJobServices = CATEGORY_SERVICE_LISTS.DIGER?.items ?? [];

const transferKeywords = ["transfer", "şoför", "sofor", "şöför", "şöförlü", "driver", "taksi", "ambulans", "kurye"];
const transferServiceSet = new Set(
  baseNakliyatServices.filter((item) => {
    const normalized = normalizeText(item);
    return transferKeywords.some((keyword) => normalized.includes(normalizeText(keyword)));
  }),
);

const transferServices = uniqueSorted([...transferServiceSet]);
const nakliyatServices = uniqueSorted(baseNakliyatServices.filter((item) => !transferServiceSet.has(item)));

const brosurServiceSet = new Set(
  baseJobServices.filter((item) => {
    const normalized = normalizeText(item);
    return normalized.includes("brosa") || normalized.includes("brosur") || normalized.includes("afis");
  }),
);

const petServiceSet = new Set(
  baseJobServices.filter((item) => {
    const normalized = normalizeText(item);
    return ["pet", "kedi", "kopek", "hayvan"].some((keyword) => normalized.includes(keyword));
  }),
);

const brosurServices = uniqueSorted([...brosurServiceSet]);
const petServices = uniqueSorted([...petServiceSet]);
const jobServices = uniqueSorted(
  baseJobServices.filter((item) => !brosurServiceSet.has(item) && !petServiceSet.has(item)),
);

type RegisterServiceGroupConfig = {
  id: string;
  label: string;
  backendGroup: CategoryGroup;
  services: string[];
};

const REGISTER_SERVICE_GROUPS = (
  [
    {
      id: "temizlik",
      label: "Temizlik",
      backendGroup: "TEMIZLIK",
      services: uniqueSorted(CATEGORY_SERVICE_LISTS.TEMIZLIK?.items ?? []),
    },
    {
      id: "tadilat",
      label: "Tadilat",
      backendGroup: "TADILAT",
      services: uniqueSorted(baseTadilatServices),
    },
    {
      id: "transfer",
      label: "Transfer",
      backendGroup: "NAKLIYAT",
      services: uniqueSorted(transferServices),
    },
    {
      id: "nakliyat",
      label: "Nakliyat",
      backendGroup: "NAKLIYAT",
      services: uniqueSorted(nakliyatServices),
    },
    {
      id: "tamirat",
      label: "Tamirat",
      backendGroup: "TAMIR",
      services: uniqueSorted(baseTamiratServices),
    },
    {
      id: "organizasyon",
      label: "Organizasyon",
      backendGroup: "ORGANIZASYON",
      services: uniqueSorted(baseOrganizationServices),
    },
    {
      id: "is-ilanlari",
      label: "İş İlanları",
      backendGroup: "DIGER",
      services: uniqueSorted(jobServices),
    },
    {
      id: "ozel-ders",
      label: "Özel Ders",
      backendGroup: "OZEL_DERS",
      services: uniqueSorted(baseLessonServices),
    },
    {
      id: "brosur-afis",
      label: "Broşür Afiş Dağıtımı",
      backendGroup: "DIGER",
      services: uniqueSorted(brosurServices),
    },
    {
      id: "evcil-hayvan",
      label: "Evcil Hayvan",
      backendGroup: "DIGER",
      services: uniqueSorted(petServices),
    },
  ] satisfies RegisterServiceGroupConfig[]
).filter((group) => group.services.length > 0);

type RegisterServiceGroupId = (typeof REGISTER_SERVICE_GROUPS)[number]["id"];

const REGISTER_SERVICE_GROUP_MAP = new Map(REGISTER_SERVICE_GROUPS.map((group) => [group.id, group]));
const DEFAULT_REGISTER_GROUP_ID = REGISTER_SERVICE_GROUPS[0]?.id ?? "tadilat";
const UNIQUE_BACKEND_GROUPS = Array.from(
  new Set(REGISTER_SERVICE_GROUPS.map((group) => group.backendGroup)),
);

type AuthFormState = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  addressLine: string;
  postalCode: string;
  serviceAreas: RegisterServiceGroupId[];
  serviceExpertise: Record<RegisterServiceGroupId, string[]>;
};

const createEmptyServiceExpertise = () =>
  REGISTER_SERVICE_GROUPS.reduce(
    (acc, group) => {
      acc[group.id] = [];
      return acc;
    },
    {} as Record<RegisterServiceGroupId, string[]>,
  );

const createInitialFormState = (): AuthFormState => ({
  email: "",
  password: "",
  firstName: "",
  lastName: "",
  phone: "",
  province: "",
  city: "",
  district: "",
  addressLine: "",
  postalCode: "",
  serviceAreas: [],
  serviceExpertise: createEmptyServiceExpertise(),
});

export function AuthDialog() {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalMode,
    login,
    register,
    error,
    clearAuthError,
    openAuthModal,
  } = useAuth();
  const t = useCommonTranslations();
  const [formState, setFormState] = useState<AuthFormState>(createInitialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [activeServiceGroup, setActiveServiceGroup] = useState<RegisterServiceGroupId>(DEFAULT_REGISTER_GROUP_ID);
  const [rememberMe, setRememberMe] = useState(true);
  const [serviceOptionsMap, setServiceOptionsMap] = useState<Record<RegisterServiceGroupId, string[]>>(() =>
    REGISTER_SERVICE_GROUPS.reduce(
      (acc, group) => {
        acc[group.id] = group.services;
        return acc;
      },
      {} as Record<RegisterServiceGroupId, string[]>,
    ),
  );
  const serviceOptions = useMemo(
    () => serviceOptionsMap[activeServiceGroup] ?? [],
    [activeServiceGroup, serviceOptionsMap],
  );

  // Get current language
  const { language: languageFromContext } = useLanguage();
  const language = languageFromContext || "en";

  // Helper function to translate service names
  const translateServiceName = useCallback((name: string, lang: string): string => {
    // If language is Turkish or undefined, return original name
    if (!lang || lang === "tr") {
      return name;
    }
    // Normalize the name for lookup (trim whitespace)
    const normalizedName = name.trim();
    
    // Use SERVICE_TRANSLATIONS from the imported file
    // Try exact match first
    if (SERVICE_TRANSLATIONS[normalizedName]?.[lang]) {
      return SERVICE_TRANSLATIONS[normalizedName][lang];
    }
    // Try case-insensitive match
    const lowerName = normalizedName.toLowerCase();
    for (const [key, value] of Object.entries(SERVICE_TRANSLATIONS)) {
      if (key.toLowerCase() === lowerName && value[lang]) {
        return value[lang];
      }
    }
    // If no translation found, return original name
    return name;
  }, []);

  useEffect(() => {
    if (!isAuthModalOpen) {
      setFormState(createInitialFormState());
      setLocalError(null);
      clearAuthError();
      setActiveServiceGroup(DEFAULT_REGISTER_GROUP_ID);
      setRememberMe(true);
    }
  }, [isAuthModalOpen, clearAuthError]);

  useEffect(() => {
    if (authModalMode === "login") {
      setRememberMe(true);
    }
  }, [authModalMode]);

  useEffect(() => {
    if (!isAuthModalOpen || authModalMode !== "register") {
      return;
    }
    let cancelled = false;

    const loadOfferings = async () => {
      try {
        const responses = await Promise.all(
          UNIQUE_BACKEND_GROUPS.map(async (backendGroup) => {
            try {
              const response = await fetch(`/api/v1/service-offerings/public?group=${backendGroup}`);
              if (!response.ok) {
                throw new Error(`${t("messages.serviceListLoadFailed")} (${backendGroup})`);
              }
              const data = (await response.json()) as { offerings?: Array<{ title?: string | null }> };
              const titles = uniqueSorted(
                (data.offerings ?? []).map((offering) => offering.title).filter((title): title is string => Boolean(title)),
              );
              return { backendGroup, titles };
            } catch (loadError) {
              console.error(loadError);
              return { backendGroup, titles: [] as string[] };
            }
          }),
        );

        if (cancelled) {
          return;
        }

        setServiceOptionsMap((prev) => {
          const next = { ...prev };
          responses.forEach(({ backendGroup, titles }) => {
            REGISTER_SERVICE_GROUPS.forEach((group) => {
              if (group.backendGroup === backendGroup) {
                next[group.id] = titles.length ? titles : group.services;
              }
            });
          });
          return next;
        });
      } catch (error) {
        console.error(t("messages.serviceListLoadFailed"), error);
      }
    };

    void loadOfferings();

    return () => {
      cancelled = true;
    };
  }, [authModalMode, isAuthModalOpen]);

const handleChange = useCallback((event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  }, []);

const handleServiceGroupClick = useCallback((groupId: RegisterServiceGroupId) => {
  setActiveServiceGroup(groupId);
  setFormState((prev) => {
    const exists = prev.serviceAreas.includes(groupId);
    const nextExpertise = { ...prev.serviceExpertise };
    if (!nextExpertise[groupId]) {
      nextExpertise[groupId] = [];
    }
    if (exists) {
      nextExpertise[groupId] = [];
    }
    return {
      ...prev,
      serviceAreas: exists ? prev.serviceAreas.filter((item) => item !== groupId) : [...prev.serviceAreas, groupId],
      serviceExpertise: nextExpertise,
    };
  });
}, []);

const handleServiceGroupClear = useCallback((groupId: RegisterServiceGroupId) => {
  setFormState((prev) => {
    if (!prev.serviceAreas.includes(groupId)) {
      return prev;
    }
    const nextAreas = prev.serviceAreas.filter((item) => item !== groupId);
    const nextExpertise = { ...prev.serviceExpertise, [groupId]: [] };
    setActiveServiceGroup((current) => (current === groupId ? nextAreas[0] ?? DEFAULT_REGISTER_GROUP_ID : current));
    return {
      ...prev,
      serviceAreas: nextAreas,
      serviceExpertise: nextExpertise,
    };
  });
}, []);


const handleServiceSelectionToggle = useCallback((groupId: RegisterServiceGroupId, service: string) => {
  setActiveServiceGroup(groupId);
  setFormState((prev) => {
    const current = prev.serviceExpertise[groupId] ?? [];
    const exists = current.includes(service);
    const nextExpertise = {
      ...prev.serviceExpertise,
      [groupId]: exists ? current.filter((item) => item !== service) : [...current, service],
    };
    const nextAreas = prev.serviceAreas.includes(groupId) ? prev.serviceAreas : [...prev.serviceAreas, groupId];
    return {
      ...prev,
      serviceAreas: nextAreas,
      serviceExpertise: nextExpertise,
    };
  });
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setIsSubmitting(true);
      setLocalError(null);
      clearAuthError();
      try {
        if (authModalMode === "login") {
          await login(formState.email.trim(), formState.password, rememberMe);
          if (typeof window !== "undefined" && !window.location.pathname.startsWith("/admin")) {
            window.location.assign("/uye-paneli");
          }
        } else {
          const backendSelections = formState.serviceAreas.reduce((acc, groupId) => {
            const config = REGISTER_SERVICE_GROUP_MAP.get(groupId);
            if (!config) {
              return acc;
            }
            const selections = formState.serviceExpertise[groupId] ?? [];
            if (!selections.length) {
              return acc;
            }
            if (!acc.has(config.backendGroup)) {
              acc.set(config.backendGroup, new Set<string>());
            }
            const bucket = acc.get(config.backendGroup)!;
            selections.forEach((service) => bucket.add(service));
            return acc;
          }, new Map<CategoryGroup, Set<string>>());

          const payloadServiceAreas = Array.from(backendSelections.keys());
          const payloadServiceExpertise = Array.from(backendSelections.entries()).reduce(
            (acc, [group, selections]) => {
              acc[group] = Array.from(selections);
              return acc;
            },
            {} as Record<CategoryGroup, string[]>,
          );

          await register({
            email: formState.email.trim(),
            password: formState.password,
            firstName: formState.firstName.trim(),
            lastName: formState.lastName.trim(),
            phone: formState.phone.trim(),
            province: formState.province,
            city: formState.city.trim(),
            district: formState.district.trim() || undefined,
            addressLine: formState.addressLine.trim(),
            postalCode: formState.postalCode.trim() || undefined,
            serviceAreas: payloadServiceAreas,
            serviceExpertise: payloadServiceExpertise,
            isEmployer: false,
          });
        }
      } catch (submitError) {
        const message = submitError instanceof Error ? submitError.message : t("messages.somethingWentWrong");
        setLocalError(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [authModalMode, formState, login, register, rememberMe, t, clearAuthError],
  );

  const isSubmitDisabled = useMemo(() => {
    if (isSubmitting) return true;
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      province,
      city,
      addressLine,
      serviceAreas,
      serviceExpertise,
    } = formState;
    if (!email.trim() || !password.trim()) {
      return true;
    }
    if (authModalMode === "register") {
      const totalServiceSelections = serviceAreas.reduce(
        (sum, group) => sum + (serviceExpertise[group]?.length ?? 0),
        0,
      );
      return (
        !firstName.trim() ||
        !lastName.trim() ||
        !phone.trim() ||
        !province ||
        !city.trim() ||
        !addressLine.trim() ||
        serviceAreas.length === 0 ||
        totalServiceSelections === 0
      );
    }
    return false;
  }, [authModalMode, formState, isSubmitting]);

  if (!isAuthModalOpen) {
    return null;
  }

  const cardClassName =
    "auth-modal__card" + (authModalMode === "login" ? " auth-modal__card--compact" : " auth-modal__card--expanded");

  return (
    <div className="auth-modal__overlay" role="dialog" aria-modal="true" onClick={closeAuthModal}>
      <div className={cardClassName} onClick={(event) => event.stopPropagation()}>
        <button type="button" className="auth-modal__close" onClick={closeAuthModal} aria-label={t("common.close")}>
          ×
        </button>
        <form className="auth-modal__form" onSubmit={handleSubmit}>
          <div className="auth-modal__fields">
            <label>
              <span>{t("auth.email")}</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={formState.email}
                onChange={handleChange}
                required
                placeholder={t("auth.email")}
              />
            </label>
            {authModalMode === "register" ? (
              <>
                <div className="auth-modal__grid">
                  <label>
                    <span>{t("auth.firstName")}</span>
                    <input
                      type="text"
                      name="firstName"
                      autoComplete="given-name"
                      value={formState.firstName}
                      onChange={handleChange}
                      required
                      placeholder={t("auth.firstName")}
                    />
                  </label>
                  <label>
                    <span>{t("auth.lastName")}</span>
                    <input
                      type="text"
                      name="lastName"
                      autoComplete="family-name"
                      value={formState.lastName}
                      onChange={handleChange}
                      required
                      placeholder={t("auth.lastName")}
                    />
                  </label>
                </div>
                <label>
                  <span>{t("auth.phone")}</span>
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    value={formState.phone}
                    onChange={handleChange}
                    required
                    placeholder={t("auth.phone")}
                  />
                </label>
                <div className="auth-modal__grid auth-modal__grid--address">
                  <label>
                    <span>{t("dashboard.province")}</span>
                    <select
                      name="province"
                      value={formState.province}
                      onChange={handleChange}
                      required
                    >
                      <option value="" disabled>
                        {t("common.select")}
                      </option>
                      {CANADIAN_PROVINCES.map((province) => (
                        <option key={province.code} value={province.code}>
                          {province.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>{t("dashboard.city")}</span>
                    <input
                      type="text"
                      name="city"
                      value={formState.city}
                      onChange={handleChange}
                      required
                      placeholder={t("dashboard.city")}
                    />
                  </label>
                </div>
                <label>
                  <span>{t("dashboard.district")}</span>
                  <input
                    type="text"
                    name="district"
                    value={formState.district}
                    onChange={handleChange}
                    placeholder={t("common.optional")}
                  />
                </label>
                <label>
                  <span>{t("dashboard.address")}</span>
                  <input
                    type="text"
                    name="addressLine"
                    value={formState.addressLine}
                    onChange={handleChange}
                    required
                    placeholder={t("dashboard.address")}
                  />
                </label>
                <label>
                  <span>{t("dashboard.postalCode")}</span>
                  <input
                    type="text"
                    name="postalCode"
                    value={formState.postalCode}
                    onChange={handleChange}
                    placeholder={t("common.optional")}
                  />
                </label>
              </>
            ) : null}
            <label>
              <span>{t("auth.password")}</span>
              <input
                type="password"
                name="password"
                autoComplete={authModalMode === "login" ? "current-password" : "new-password"}
                value={formState.password}
                onChange={handleChange}
                required
                minLength={authModalMode === "login" ? 6 : 8}
                placeholder={t("auth.password")}
              />
            </label>
            {authModalMode === "login" ? (
              <label className="auth-modal__toggle auth-modal__toggle--inline">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />
                <span>{t("auth.rememberMe")}</span>
              </label>
            ) : null}
            {authModalMode === "register" ? (
              <div className="auth-modal__service-panel">
                <div className="auth-modal__section-heading">
                  <h3>{t("auth.serviceArea")}</h3>
                  <p className="auth-modal__service-note">
                    <span>{t("auth.serviceAreaNote")}</span>
                    <span>{t("auth.professionGroupNote")}</span>
                  </p>
                </div>
                <div className="auth-modal__service-groups">
                  {REGISTER_SERVICE_GROUPS.map((group) => {
                    const isSelected = formState.serviceAreas.includes(group.id);
                    return (
                      <div key={group.id} className="auth-modal__service-group-wrapper">
                      <button
                        type="button"
                        className={`auth-modal__service-group ${isSelected ? "selected" : ""} ${
                            activeServiceGroup === group.id ? "active" : ""
                        }`}
                          onClick={() => handleServiceGroupClick(group.id)}
                          onFocus={() => setActiveServiceGroup(group.id)}
                      >
                          {group.id === "temizlik" ? t("categories.cleaning") :
                            group.id === "tadilat" ? t("categories.renovation") :
                            group.id === "transfer" ? t("categories.transfer") :
                            group.id === "nakliyat" ? t("categories.moving") :
                            group.id === "tamirat" ? t("categories.repair") :
                            group.id === "organizasyon" ? t("categories.organization") :
                            group.id === "is-ilanlari" ? t("categories.jobListings") :
                            group.id === "ozel-ders" ? t("categories.privateLessons") :
                            group.id === "brosur-afis" ? t("categories.brochureDistribution") :
                            group.id === "evcil-hayvan" ? t("categories.petCare") :
                            group.label}
                      </button>
                      </div>
                    );
                  })}
                </div>
                <div className="auth-modal__service-grid" role="group" aria-label={t("auth.serviceOptions")}>
                  {serviceOptions.length ? (
                    serviceOptions.map((service) => {
                      const isChecked = formState.serviceExpertise[activeServiceGroup]?.includes(service);
                      return (
                        <label key={`${activeServiceGroup}-${service}`} className="auth-modal__service-tile">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleServiceSelectionToggle(activeServiceGroup, service)}
                          />
                          <span>{translateServiceName(service, language)}</span>
                        </label>
                      );
                    })
                  ) : (
                    <span className="auth-modal__service-empty">{t("auth.noOptionsInCategory")}</span>
                  )}
                </div>
                <div className="auth-modal__service-actions">
                  <button
                    type="button"
                    className="auth-modal__service-clear"
                    onClick={() => handleServiceGroupClear(activeServiceGroup)}
                    disabled={!formState.serviceAreas.includes(activeServiceGroup)}
                  >
                    {t("auth.clearSelection")}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
          {localError || error ? <p className="auth-modal__error">{localError ?? error}</p> : null}
          <button type="submit" className="auth-modal__submit" disabled={isSubmitDisabled}>
            {isSubmitting ? t("auth.submitting") : authModalMode === "login" ? t("auth.login") : t("auth.register")}
          </button>
        </form>
        <footer className="auth-modal__footer">
          {authModalMode === "login" ? (
            <p>
              {t("auth.noAccount")}{" "}
              <button
                type="button"
                onClick={() => {
                  setFormState(createInitialFormState());
                  setActiveServiceGroup(DEFAULT_REGISTER_GROUP_ID);
                  openAuthModal("register");
                }}
              >
                {t("auth.register")}
              </button>
            </p>
          ) : (
            <p>
              {t("auth.alreadyMember")}{" "}
              <button
                type="button"
                onClick={() => {
                  setFormState(createInitialFormState());
                  setActiveServiceGroup(DEFAULT_REGISTER_GROUP_ID);
                  openAuthModal("login");
                }}
              >
                {t("auth.login")}
              </button>
            </p>
          )}
        </footer>
      </div>
    </div>
  );
}

