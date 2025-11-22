import { useCallback, useEffect, useMemo, useState } from "react";
import type { CategoryGroup } from "../../pages/categoryGroups";
import { CATEGORY_GROUP_LABEL_MAP, CATEGORY_GROUP_OPTIONS, type CategoryGroup as StaticCategoryGroup } from "../../pages/categoryGroups";
import { getServiceFallbackDetailsForGroup } from "../../pages/categoryServiceData";
import { slugify } from "../../utils/slugify";
import { DEFAULT_TEMPLATE_KEY, QUOTE_TEMPLATES, type QuoteField } from "./quoteTemplates";
import { useLanguage } from "../../context/LanguageContext";
import { useCommonTranslations } from "../../hooks/useCommonTranslations";
import "./QuotePanel.css";

type JobGroupApi = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  orderNo: number;
  isActive: boolean;
};

type JobServiceApi = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  templateKey: string | null;
  fieldsSchema: unknown;
  isPublished: boolean;
  group: {
    id: number;
    slug: string;
    name: string;
  } | null;
};

type QuoteService = {
  id: string;
  title: string;
  slug: string;
  categoryGroup: CategoryGroup;
  description: string | null;
  detailUrl: string | null;
  source: "admin" | "fallback";
  fieldsSchema?: QuoteField[];
};

type FieldValue = string | boolean | string[];
type DynamicValues = Record<string, FieldValue>;

type BackendQuoteField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "select" | "checkbox" | "chips";
  required?: boolean;
  options?: Array<string | { value: string; label: string }> | null;
  min?: number;
  max?: number;
  placeholder?: string;
  default?: string | number | boolean;
  showIf?: Record<string, string> | null;
  width?: number;
};

function mapSlugToCategory(slug: string | null | undefined): CategoryGroup {
  const normalized = (slug ?? "").toLowerCase();
  const mapping: Record<string, CategoryGroup> = {
    temizlik: "TEMIZLIK",
    tadilat: "TADILAT",
    nakliyat: "NAKLIYAT",
    transfer: "NAKLIYAT",
    tamirat: "TAMIR",
    tamir: "TAMIR",
    "ozel-ders": "OZEL_DERS",
    organizasyon: "ORGANIZASYON",
    diger: "DIGER",
  };
  return mapping[normalized] ?? "DIGER";
}

function transformBackendField(field: BackendQuoteField): QuoteField {
  const options = (field.options ?? undefined)?.map((option) => {
    if (typeof option === "string") {
      return option;
    }
    return { value: option.value, label: option.label };
  });
  let showIf: QuoteField["showIf"];
  if (field.showIf) {
    const [key, equals] = Object.entries(field.showIf)[0] ?? [];
    showIf = key ? { key, equals } : undefined;
  }
  return {
    key: field.key,
    label: field.label,
    type: field.type,
    required: field.required,
    options,
    min: field.min,
    max: field.max,
    placeholder: field.placeholder,
    defaultValue: typeof field.default === "boolean" ? field.default : undefined,
    width: field.width,
    showIf,
  };
}

function parseFieldsSchema(input: unknown): QuoteField[] {
  if (!Array.isArray(input)) {
    return [];
  }
  return input
    .map((entry) => {
      try {
        return transformBackendField(entry as BackendQuoteField);
      } catch (error) {
        console.warn("Failed to transform field schema", error);
        return null;
      }
    })
    .filter((entry): entry is QuoteField => Boolean(entry));
}

export function QuotePanel() {
  const { language } = useLanguage();
  const t = useCommonTranslations();
  const [jobGroups, setJobGroups] = useState<JobGroupApi[]>([]);
  const [jobServices, setJobServices] = useState<JobServiceApi[]>([]);
  const [jobDataLoading, setJobDataLoading] = useState(false);
  const [jobDataError, setJobDataError] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<CategoryGroup>(CATEGORY_GROUP_OPTIONS[0]?.value ?? "TEMIZLIK");
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  const [offerType, setOfferType] = useState<"get" | "give">("get");
  const [offerPrice, setOfferPrice] = useState("");
  const [contactPreference, setContactPreference] = useState<"phone" | "email">("phone");
  const [toastMessage, setToastMessage] = useState("");

  const [dynamicValues, setDynamicValues] = useState<DynamicValues>({});
  const [averagePrice, setAveragePrice] = useState<number | null>(null);
  const [averageLoading, setAverageLoading] = useState(false);

  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);

  const fetchJobData = useCallback(async () => {
    setJobDataLoading(true);
    setJobDataError(false);
    try {
      const langParam = language && language !== "tr" ? `?lang=${language}` : "";
      const [groupResponse, serviceResponse] = await Promise.all([
        fetch(`/api/v1/job-groups${langParam}`),
        fetch(`/api/v1/job-services${langParam}`),
      ]);
      if (!groupResponse.ok || !serviceResponse.ok) {
        throw new Error("Job data fetch failed");
      }
      const groupPayload = (await groupResponse.json()) as { groups?: JobGroupApi[] };
      const servicePayload = (await serviceResponse.json()) as { services?: JobServiceApi[] };
      setJobGroups(groupPayload.groups ?? []);
      setJobServices(servicePayload.services ?? []);
    } catch (error) {
      console.error(error);
      setJobDataError(true);
      setJobGroups([]);
      setJobServices([]);
    } finally {
      setJobDataLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchJobData();
  }, [fetchJobData]);

  const categoryOptions = useMemo(() => {
    if (!jobGroups.length) {
      return CATEGORY_GROUP_OPTIONS;
    }
    return jobGroups
      .map((group) => {
        const category = mapSlugToCategory(group.slug);
        return { label: group.name, value: category };
      })
      .sort((a, b) => a.label.localeCompare(b.label, "tr"));
  }, [jobGroups]);

  const servicesByCategory = useMemo(() => {
    const map = new Map<CategoryGroup, QuoteService[]>();

    categoryOptions.forEach((option) => {
      map.set(option.value as CategoryGroup, []);
    });

    jobServices
      .filter((service) => service.isPublished)
      .forEach((service) => {
        const groupSlug = service.group?.slug ?? null;
        const categoryGroup = mapSlugToCategory(groupSlug);
        const parsedFields = parseFieldsSchema(service.fieldsSchema);
        const slug = service.slug || slugify(service.name);
        const fieldsSchema = parsedFields.length ? parsedFields : QUOTE_TEMPLATES[slug] ?? QUOTE_TEMPLATES[DEFAULT_TEMPLATE_KEY];
        const list = map.get(categoryGroup) ?? [];
        list.push({
          id: `${service.id}`,
          title: service.name,
          slug,
          categoryGroup,
          description: service.description ?? null,
          detailUrl: null,
          source: "admin",
          fieldsSchema,
        });
        map.set(categoryGroup, list);
      });

    CATEGORY_GROUP_OPTIONS.forEach((option) => {
      const group = option.value as CategoryGroup;
      const fallback = getServiceFallbackDetailsForGroup(group).map<QuoteService>((detail) => ({
        id: detail.slug,
        title: detail.title,
        slug: detail.slug,
        categoryGroup: group,
        description: detail.description ?? null,
        detailUrl: detail.detailUrl,
        source: "fallback",
      }));
      const existing = map.get(group) ?? [];
      const existingSlugs = new Set(existing.map((svc) => svc.slug));
      fallback.forEach((svc) => {
        if (!existingSlugs.has(svc.slug)) {
          existing.push({
            ...svc,
            fieldsSchema: QUOTE_TEMPLATES[svc.slug] ?? QUOTE_TEMPLATES[DEFAULT_TEMPLATE_KEY],
          });
        }
      });
      existing.sort((a, b) => a.title.localeCompare(b.title, "tr"));
      map.set(group, existing);
    });

    return map;
  }, [jobServices, categoryOptions]);

  const servicesForSelectedCategory = useMemo(() => {
    return servicesByCategory.get(selectedCategory) ?? [];
  }, [servicesByCategory, selectedCategory]);

  useEffect(() => {
    if (!servicesForSelectedCategory.length) {
      setSelectedServiceId(null);
      return;
    }
    setSelectedServiceId((prev) => {
      if (prev && servicesForSelectedCategory.some((svc) => svc.id === prev || svc.slug === prev)) {
        return prev;
      }
      const first = servicesForSelectedCategory[0];
      return first.id || first.slug;
    });
  }, [servicesForSelectedCategory]);

  const selectedService = useMemo(() => {
    if (!servicesForSelectedCategory.length) {
      return null;
    }
    if (!selectedServiceId) {
      return servicesForSelectedCategory[0];
    }
    return (
      servicesForSelectedCategory.find((svc) => svc.id === selectedServiceId || svc.slug === selectedServiceId) ??
      servicesForSelectedCategory[0]
    );
  }, [servicesForSelectedCategory, selectedServiceId]);

  const templateFields: QuoteField[] = useMemo(() => {
    if (!selectedService) {
      return [];
    }
    if (selectedService.fieldsSchema?.length) {
      return selectedService.fieldsSchema;
    }
    return QUOTE_TEMPLATES[selectedService.slug] ?? QUOTE_TEMPLATES[DEFAULT_TEMPLATE_KEY];
  }, [selectedService]);

  useEffect(() => {
    if (!selectedService) {
      setDynamicValues({});
      return;
    }
    const initial: DynamicValues = {};
    (templateFields.length ? templateFields : []).forEach((field) => {
      if (field.type === "checkbox") {
        initial[field.key] = field.defaultValue ?? false;
      } else if (field.type === "chips") {
        initial[field.key] = [];
      } else if (field.type === "select") {
        if (Array.isArray(field.options) && field.options.length) {
          const first = field.options[0];
          initial[field.key] = typeof first === "string" ? first : first.value;
        } else {
          initial[field.key] = "";
        }
      } else {
        initial[field.key] = "";
      }
    });
    setDynamicValues(initial);
  }, [selectedService, templateFields]);

  useEffect(() => {
    if (!selectedService?.slug) {
      setAveragePrice(null);
      return;
    }

    const controller = new AbortController();
    setAverageLoading(true);
    fetch(`/api/v1/quote-requests/average/${encodeURIComponent(selectedService.slug)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Average fetch failed");
        }
        const data = (await response.json()) as { averagePrice?: number | null };
        setAveragePrice(typeof data.averagePrice === "number" ? data.averagePrice : null);
      })
      .catch((error) => {
        if ((error as Error).name !== "AbortError") {
          setAveragePrice(null);
        }
      })
      .finally(() => setAverageLoading(false));

    return () => controller.abort();
  }, [selectedService?.slug]);

  const handleCategorySelect = (category: CategoryGroup) => {
    setSelectedCategory(category);
    setSelectedServiceId(null);
  };

  const handleServiceSelect = (service: QuoteService) => {
    setSelectedServiceId(service.id || service.slug);
  };

  const shouldShowField = (field: QuoteField) => {
    if (!field.showIf) {
      return true;
    }
    const current = dynamicValues[field.showIf.key];
    return current === field.showIf.equals;
  };

  const handleFieldChange = (field: QuoteField, value: FieldValue) => {
    setDynamicValues((prev) => ({ ...prev, [field.key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    if (!selectedService) {
      setToastMessage("Lütfen bir hizmet seçin.");
      setTimeout(() => setToastMessage(""), 2400);
      return;
    }

    if (offerType === "give") {
      const numericPrice = Number(offerPrice);
      if (Number.isNaN(numericPrice) || numericPrice <= 0) {
        setToastMessage("Lütfen geçerli bir teklif tutarı yazın.");
        setTimeout(() => setToastMessage(""), 2400);
        return;
      }
    }

    const formData = new FormData(form);

    const fieldsPayload = templateFields.reduce<Record<string, FieldValue>>((acc, field) => {
      if (shouldShowField(field)) {
        acc[field.key] = dynamicValues[field.key];
      }
      return acc;
    }, {});

    const contactPreferenceValue = (formData.get("contactPreference") as "phone" | "email" | null) ?? "phone";
    const phoneValue = String(formData.get("phone") ?? "").trim();
    const emailValue = String(formData.get("email") ?? "").trim();

    if (contactPreferenceValue === "phone" && !phoneValue) {
      setToastMessage("Telefon numarası gerekli.");
      setTimeout(() => setToastMessage(""), 2400);
      return;
    }

    if (contactPreferenceValue === "email" && !emailValue) {
      setToastMessage("E-posta adresi gerekli.");
      setTimeout(() => setToastMessage(""), 2400);
      return;
    }

    const payload = {
      categoryGroup: selectedCategory,
      categoryLabel: CATEGORY_GROUP_LABEL_MAP[selectedCategory],
      serviceId: selectedService.id,
      serviceSlug: selectedService.slug,
      serviceLabel: selectedService.title,
      adTitle: formData.get("adTitle"),
      adDescription: formData.get("adDescription"),
      schedule: {
        dateStart: formData.get("dateStart"),
        dateEnd: formData.get("dateEnd"),
        timeStart: formData.get("timeStart"),
        timeEnd: formData.get("timeEnd"),
      },
      address: {
        province: formData.get("province"),
        city: formData.get("city"),
        neighborhood: formData.get("neighborhood"),
        street: formData.get("street"),
        postalCode: formData.get("postalCode"),
      },
      contact: {
        fullName: formData.get("fullName"),
        phone: phoneValue,
        email: emailValue,
        preference: contactPreferenceValue,
        preferredValue: contactPreferenceValue === "phone" ? phoneValue : emailValue,
      },
      offer: {
        type: offerType,
        price: offerType === "give" ? Number(offerPrice) : null,
        currency: "CAD",
      },
      fields: fieldsPayload,
    };

    try {
      const response = await fetch("/api/v1/quote-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Gönderim başarısız");
      }

      const result = (await response.json()) as { averagePrice?: number | null };
      if (typeof result.averagePrice === "number") {
        setAveragePrice(result.averagePrice);
      }

      setToastMessage("Talebiniz başarıyla alındı.");
      form.reset();
      setOfferType("get");
      setContactPreference("phone");
      setOfferPrice("");
      setDynamicValues((prev) => {
        const next: DynamicValues = {};
        Object.entries(prev).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            next[key] = [];
          } else if (typeof value === "boolean") {
            next[key] = false;
          } else {
            next[key] = "";
          }
        });
        return next;
      });
    } catch (error) {
      console.error(error);
      setToastMessage("Bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setTimeout(() => setToastMessage(""), 2600);
    }
  };

  return (
    <div className="quote-panel">
      <aside className="quote-panel__sidebar">
        {jobDataLoading ? <div className="quote-panel__empty">{t("quotePanel.jobGroupsLoading")}</div> : null}
        {jobDataError ? (
          <div className="quote-panel__empty">
            Yayınlanan hizmetler alınamadı, varsayılan katalog gösteriliyor.
          </div>
        ) : null}
        <div className="quote-panel__category-grid">
          {categoryOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`quote-panel__category-button ${selectedCategory === option.value ? "active" : ""}`}
              onClick={() => handleCategorySelect(option.value as CategoryGroup)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="quote-panel__services-title">{t("quotePanel.services")}</div>
        <div className="quote-panel__service-list">
          {jobDataLoading ? <div className="quote-panel__empty">{t("quotePanel.servicesLoading")}</div> : null}
          {!jobDataLoading && !servicesForSelectedCategory.length ? (
            <div className="quote-panel__empty">{t("quotePanel.noServicesInCategory")}</div>
          ) : null}
          {servicesForSelectedCategory.map((service) => {
            const isActive = selectedService?.id === service.id || selectedService?.slug === service.slug;
            return (
              <button
                key={service.id ?? service.slug}
                type="button"
                className={`quote-panel__service ${isActive ? "active" : ""}`}
                onClick={() => handleServiceSelect(service)}
              >
                <span>{service.title}</span>
                <span className="quote-panel__service-source">
                  {service.source === "admin" ? t("quotePanel.published") : t("quotePanel.catalog")}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <main className="quote-panel__main">
        <div className="quote-panel__header">
          <div className="quote-panel__title">{selectedService?.title ?? t("quotePanel.selectService")}</div>
          <div className="quote-panel__summary">
            {averageLoading ? (
              <span className="quote-panel__summary-pill">{t("quotePanel.averagePriceLoading")}</span>
            ) : averagePrice !== null ? (
              <span className="quote-panel__summary-pill">{t("quotePanel.averageQuote")} {averagePrice.toFixed(2)} CAD</span>
            ) : (
              <span className="quote-panel__summary-pill --muted">{t("quotePanel.noQuoteDataYet")}</span>
            )}
          </div>
        </div>

        <form className="quote-form" onSubmit={handleSubmit}>
          <div className="quote-form__section-title">{t("quotePanel.generalInformation")}</div>
          <div className="quote-form__grid">
            <div className="quote-form__col-6">
              <label htmlFor="adTitle">{t("quotePanel.listingTitle")}</label>
              <input id="adTitle" name="adTitle" placeholder={t("quotePanel.listingTitlePlaceholder")} defaultValue={selectedService?.title ?? ""} required />
            </div>
            <div className="quote-form__col-3">
              <label>{t("quotePanel.category")}</label>
              <input value={CATEGORY_GROUP_LABEL_MAP[selectedCategory as StaticCategoryGroup]} disabled />
            </div>
            <div className="quote-form__col-3">
              <label>{t("quotePanel.serviceType")}</label>
              <input value={selectedService?.title ?? ""} disabled />
            </div>
            <div className="quote-form__col-12">
              <label htmlFor="adDescription">{t("quotePanel.detailedDescription")}</label>
              <textarea id="adDescription" name="adDescription" placeholder={t("quotePanel.detailedDescriptionPlaceholder")} />
            </div>
          </div>

          <hr className="quote-form__divider" />

          <div className="quote-form__section-title">{t("quotePanel.serviceDetails")}</div>
          <div className="quote-form__grid">
            {(templateFields.length ? templateFields : []).map((field) => {
              if (!shouldShowField(field)) {
                return null;
              }
              const colClass = `quote-form__col-${field.width ?? 4}`;
              const fieldId = `field-${field.key}`;

              if (field.type === "text") {
                return (
                  <div className={colClass} key={field.key}>
                    <label htmlFor={fieldId}>
                      {field.label}
                      {field.required ? " *" : ""}
                    </label>
                    <input
                      id={fieldId}
                      type="text"
                      placeholder={field.placeholder ?? ""}
                      required={Boolean(field.required)}
                      value={String(dynamicValues[field.key] ?? "")}
                      onChange={(event) => handleFieldChange(field, event.target.value)}
                    />
                  </div>
                );
              }

              if (field.type === "textarea") {
                return (
                  <div className={colClass} key={field.key}>
                    <label htmlFor={fieldId}>
                      {field.label}
                      {field.required ? " *" : ""}
                    </label>
                    <textarea
                      id={fieldId}
                      placeholder={field.placeholder ?? ""}
                      required={Boolean(field.required)}
                      value={String(dynamicValues[field.key] ?? "")}
                      onChange={(event) => handleFieldChange(field, event.target.value)}
                      rows={3}
                    />
                  </div>
                );
              }

              if (field.type === "number") {
                return (
                  <div className={colClass} key={field.key}>
                    <label htmlFor={fieldId}>
                      {field.label}
                      {field.required ? " *" : ""}
                    </label>
                    <input
                      id={fieldId}
                      type="number"
                      min={field.min}
                      max={field.max}
                      required={Boolean(field.required)}
                      value={String(dynamicValues[field.key] ?? "")}
                      onChange={(event) => handleFieldChange(field, event.target.value)}
                    />
                  </div>
                );
              }

              if (field.type === "select") {
                return (
                  <div className={colClass} key={field.key}>
                    <label htmlFor={fieldId}>
                      {field.label}
                      {field.required ? " *" : ""}
                    </label>
                    <select
                      id={fieldId}
                      required={Boolean(field.required)}
                      value={String(dynamicValues[field.key] ?? "")}
                      onChange={(event) => handleFieldChange(field, event.target.value)}
                    >
                      {(field.options ?? []).map((option) => {
                        if (typeof option === "string") {
                          return (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          );
                        }
                        return (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                );
              }

              if (field.type === "checkbox") {
                return (
                  <div className={colClass} key={field.key}>
                    <div className="quote-form__checkbox-row">
                      <input
                        id={fieldId}
                        type="checkbox"
                        checked={Boolean(dynamicValues[field.key])}
                        onChange={(event) => handleFieldChange(field, event.target.checked)}
                      />
                      <label htmlFor={fieldId}>{field.label}</label>
                    </div>
                  </div>
                );
              }

              if (field.type === "chips") {
                const fieldValue = dynamicValues[field.key];
                const current: string[] = Array.isArray(fieldValue) ? fieldValue : [];
                return (
                  <div className={colClass} key={field.key}>
                    <label>{field.label}</label>
                    <div className="quote-form__chips">
                      {(field.options ?? []).map((option) => {
                        const optionValue = typeof option === "string" ? option : option.value;
                        const optionLabel = typeof option === "string" ? option : option.label;
                        const active = current.includes(optionValue);
                        return (
                          <label key={optionValue} className={`quote-form__chip ${active ? "active" : ""}`}>
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={(event) => {
                                const next = new Set(current);
                                if (event.target.checked) {
                                  next.add(optionValue);
                                } else {
                                  next.delete(optionValue);
                                }
                                handleFieldChange(field, Array.from(next));
                              }}
                            />
                            {optionLabel}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              return null;
            })}
          </div>

          <hr className="quote-form__divider" />

          <div className="quote-form__section-title">{t("quotePanel.addressScheduling")}</div>
          <div className="quote-form__grid">
            <div className="quote-form__col-3">
              <label htmlFor="province">{t("quotePanel.province")}</label>
              <input id="province" name="province" placeholder={t("quotePanel.provincePlaceholder")} required />
            </div>
            <div className="quote-form__col-3">
              <label htmlFor="city">{t("quotePanel.city")}</label>
              <input id="city" name="city" placeholder={t("quotePanel.cityPlaceholder")} required />
            </div>
            <div className="quote-form__col-3">
              <label htmlFor="neighborhood">{t("quotePanel.neighborhood")}</label>
              <input id="neighborhood" name="neighborhood" placeholder={t("quotePanel.neighborhoodPlaceholder")} />
            </div>
            <div className="quote-form__col-2 quote-form__postal">
              <label htmlFor="postalCode">{t("quotePanel.postalCode")}</label>
              <input id="postalCode" name="postalCode" placeholder="M5V 2T6" />
            </div>
            <div className="quote-form__col-12">
              <label htmlFor="street">{t("quotePanel.streetAddress")}</label>
              <input id="street" name="street" placeholder="123 Queen St W" required />
            </div>
            <div className="quote-form__col-3">
              <label htmlFor="dateStart">{t("quotePanel.startDate")}</label>
              <input id="dateStart" name="dateStart" type="date" defaultValue={tomorrow} required />
            </div>
            <div className="quote-form__col-3">
              <label htmlFor="dateEnd">{t("quotePanel.endDate")}</label>
              <input id="dateEnd" name="dateEnd" type="date" defaultValue={tomorrow} required />
            </div>
            <div className="quote-form__col-3">
              <label htmlFor="timeStart">{t("quotePanel.startTime")}</label>
              <input id="timeStart" name="timeStart" type="time" defaultValue="09:00" required />
            </div>
            <div className="quote-form__col-3">
              <label htmlFor="timeEnd">{t("quotePanel.endTime")}</label>
              <input id="timeEnd" name="timeEnd" type="time" defaultValue="17:00" required />
            </div>
          </div>

          <hr className="quote-form__divider" />

          <div className="quote-form__section-title">{t("quotePanel.contactInformation")}</div>
          <div className="quote-form__grid">
            <div className="quote-form__col-4">
              <label htmlFor="fullName">{t("quotePanel.fullName")}</label>
              <input id="fullName" name="fullName" placeholder={t("quotePanel.fullNamePlaceholder")} required />
            </div>
            <div className="quote-form__col-4">
              <label htmlFor="phone">{t("quotePanel.phone")}</label>
              <input id="phone" name="phone" placeholder="+90 5XX XXX XX XX" required={contactPreference === "phone"} />
            </div>
            <div className="quote-form__col-4">
              <label htmlFor="email">{t("quotePanel.emailOptional")}</label>
              <input id="email" name="email" placeholder="mail@orneksite.com" required={contactPreference === "email"} />
            </div>
          </div>

          <div className="offer-section">
            <label className={`offer-chip ${offerType === "get" ? "active" : ""}`}>
              <input
                type="radio"
                name="offerType"
                value="get"
                checked={offerType === "get"}
                onChange={() => {
                  setOfferType("get");
                  setOfferPrice("");
                }}
              />
              {t("forms.getQuote")}
            </label>
            <label className={`offer-chip ${offerType === "give" ? "active" : ""}`}>
              <input type="radio" name="offerType" value="give" checked={offerType === "give"} onChange={() => setOfferType("give")} />
              {t("forms.giveQuote")}
            </label>
            <div className="contact-preference">
              <span className="contact-preference__label">{t("quotePanel.contactPreference")}</span>
              <label className={`contact-chip ${contactPreference === "phone" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="contactPreference"
                  value="phone"
                  checked={contactPreference === "phone"}
                  onChange={() => setContactPreference("phone")}
                />
                {t("quotePanel.phone")}
              </label>
              <label className={`contact-chip ${contactPreference === "email" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="contactPreference"
                  value="email"
                  checked={contactPreference === "email"}
                  onChange={() => setContactPreference("email")}
                />
                {t("auth.email")}
              </label>
            </div>
            {offerType === "give" ? (
              <div className="offer-price">
                <label htmlFor="offerPrice">{t("quotePanel.yourPrice")}</label>
                <input
                  id="offerPrice"
                  type="number"
                  min="0"
                  placeholder="150"
                  value={offerPrice}
                  onChange={(event) => setOfferPrice(event.target.value)}
                  required
                />
              </div>
            ) : null}
          </div>

          <div className="quote-actions">
            <button type="reset" className="quote-btn quote-btn--ghost">
              {t("quotePanel.clear")}
            </button>
            <button type="submit" className="quote-btn quote-btn--primary" disabled={!selectedService}>
              {t("quotePanel.sendRequest")}
            </button>
          </div>
        </form>
      </main>

      <div className={`quote-toast ${toastMessage ? "show" : ""}`}>{toastMessage}</div>
    </div>
  );
}

export default QuotePanel;


