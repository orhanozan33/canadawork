import { useEffect, useState } from "react";
import "./QuoteRequestDetailPage.css";
import { useCommonTranslations } from "../hooks/useCommonTranslations";

type QuoteRequestDetail = {
  id: string;
  trackingCode: string;
  status: string;
  serviceLabel: string | null;
  categoryLabel: string | null;
  scheduleStart: string | null;
  scheduleEnd: string | null;
  offerType: string;
  offerPrice: number | null;
  address: Record<string, unknown> | null;
  contact: Record<string, unknown> | null;
  fields: Record<string, unknown> | null;
  note: string | null;
  createdAt: string;
};

export function QuoteRequestDetailPage() {
  const t = useCommonTranslations();
  const [request, setRequest] = useState<QuoteRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // URL'den requestId'yi al
    const path = window.location.pathname;
    const requestId = path.replace("/ilan/", "");
    
    if (!requestId) {
      setError(t("messages.requestNotFound"));
      setLoading(false);
      return;
    }

    const loadRequest = async () => {
      try {
        const response = await fetch(`/api/v1/quote/show?requestId=${encodeURIComponent(requestId)}`);
        if (!response.ok) {
          throw new Error(t("messages.requestLoadFailed"));
        }
        const data = await response.json();
        if (data.request) {
          setRequest(data.request);
          // Open Graph meta tag'lerini güncelle
          updateMetaTags(data.request);
        } else {
          setError(t("messages.requestIdNotFound"));
        }
      } catch (err) {
        console.error(err);
        setError(t("messages.requestLoadError"));
      } finally {
        setLoading(false);
      }
    };

    loadRequest();
  }, []);

  const updateMetaTags = (req: QuoteRequestDetail) => {
    const address = req.address as Record<string, unknown> | null;
    const fields = req.fields as Record<string, unknown> | null;
    
    const city = address && typeof address.city === "string" ? address.city : "";
    const province = address && typeof address.province === "string" ? address.province : "";
    const location = [city, province].filter(Boolean).join(", ") || t("dashboard.locationNotSpecified");
    
    const serviceName = req.serviceLabel || t("common.service");
    const categoryName = req.categoryLabel || "";
    
    const description = fields && typeof fields.adDescription === "string" 
      ? fields.adDescription 
      : `${serviceName} hizmeti için teklif talebi. ${location}`;
    
    const title = `${serviceName}${categoryName ? ` - ${categoryName}` : ""} | CanadaWork`;
    
    // Meta tag'leri güncelle
    document.title = title;
    
    const setMetaTag = (property: string, content: string) => {
      let meta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("property", property);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };

    const setMetaTagName = (name: string, content: string) => {
      let meta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", name);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };

    const currentUrl = window.location.href;
    const baseUrl = window.location.origin;
    
    // Open Graph meta tag'leri
    setMetaTag("og:title", title);
    setMetaTag("og:description", description);
    setMetaTag("og:type", "website");
    setMetaTag("og:url", currentUrl);
    setMetaTag("og:site_name", "CanadaWork");
    setMetaTag("og:locale", "tr_TR");
    // og:image ekle (logo veya placeholder)
    setMetaTag("og:image", `${baseUrl}/logo.png`);
    setMetaTag("og:image:width", "1200");
    setMetaTag("og:image:height", "630");
    setMetaTag("og:image:alt", title);
    
    // Twitter Card meta tag'leri
    setMetaTagName("twitter:card", "summary_large_image");
    setMetaTagName("twitter:title", title);
    setMetaTagName("twitter:description", description);
    setMetaTagName("twitter:site", "@canadawork");
    setMetaTagName("twitter:image", `${baseUrl}/logo.png`);
    
    // Genel meta tag'ler
    setMetaTagName("description", description);
  };

  const formatDate = (dateString: string | null): string => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat("tr-TR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(date);
    } catch {
      return dateString;
    }
  };

  const formatTime = (dateString: string | null): string => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="quote-detail-page">
        <div className="quote-detail__loading">Yükleniyor...</div>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="quote-detail-page">
        <div className="quote-detail__error">{error || t("messages.requestIdNotFound")}</div>
      </div>
    );
  }

  const address = request.address as Record<string, unknown> | null;
  const contact = request.contact as Record<string, unknown> | null;
  const fields = request.fields as Record<string, unknown> | null;

  const addressParts = [
    address?.street,
    address?.neighborhood,
    address?.city,
    address?.province,
    address?.postalCode,
  ].filter(Boolean) as string[];

  const fullAddress = addressParts.join(", ");

  const contactPreference = contact?.preference === "phone" ? "Telefon" : "E-posta";
  const contactValue = contact?.preferredValue ? String(contact.preferredValue) : "";

  return (
    <div className="quote-detail-page">
      <div className="quote-detail__container">
        <header className="quote-detail__header">
          <h1 className="quote-detail__title">{request.serviceLabel || "Hizmet Talebi"}</h1>
          {request.categoryLabel && (
            <p className="quote-detail__category">{request.categoryLabel}</p>
          )}
        </header>

        <div className="quote-detail__content">
          <div className="quote-detail__section">
            <h2 className="quote-detail__section-title">İlan Bilgileri</h2>
            <dl className="quote-detail__info-list">
              <div className="quote-detail__info-item">
                <dt>İlan No</dt>
                <dd>{request.trackingCode}</dd>
              </div>
              {request.scheduleStart && (
                <div className="quote-detail__info-item">
                  <dt>Tarih Aralığı</dt>
                  <dd>
                    {formatDate(request.scheduleStart)}
                    {request.scheduleEnd && request.scheduleEnd !== request.scheduleStart
                      ? ` → ${formatDate(request.scheduleEnd)}`
                      : ""}
                  </dd>
                </div>
              )}
              {request.scheduleStart && (
                <div className="quote-detail__info-item">
                  <dt>Saat Aralığı</dt>
                  <dd>
                    {formatTime(request.scheduleStart)}
                    {request.scheduleEnd ? ` → ${formatTime(request.scheduleEnd)}` : ""}
                  </dd>
                </div>
              )}
              {fullAddress && (
                <div className="quote-detail__info-item">
                  <dt>Adres</dt>
                  <dd>{fullAddress}</dd>
                </div>
              )}
              {contactValue && (
                <div className="quote-detail__info-item">
                  <dt>İletişim Tercihi</dt>
                  <dd>{contactPreference} — {contactValue}</dd>
                </div>
              )}
              <div className="quote-detail__info-item">
                <dt>Teklif Türü</dt>
                <dd>
                  {request.offerType === "GET" ? "Teklif Al" : "Teklif Ver"}
                  {request.offerPrice ? ` — ${request.offerPrice} CAD` : ""}
                </dd>
              </div>
            </dl>
          </div>

          {fields && Object.keys(fields).length > 0 && (
            <div className="quote-detail__section">
              <h2 className="quote-detail__section-title">Yapılacak İşlemler</h2>
              <dl className="quote-detail__info-list">
                {Object.entries(fields).map(([key, value]) => {
                  if (value === null || value === undefined || value === "" || value === false) {
                    return null;
                  }
                  if (Array.isArray(value) && value.length === 0) {
                    return null;
                  }
                  // Özel alanları atla (adTitle, adDescription, vb.)
                  if (["adTitle", "adDescription", "serviceLabel", "categoryLabel", "serviceName", "source", "trackingCode", "fields"].includes(key)) {
                    return null;
                  }
                  let displayValue: string;
                  if (Array.isArray(value)) {
                    displayValue = value.join(", ");
                  } else if (typeof value === "boolean") {
                    displayValue = value ? t("common.yes") : t("common.no");
                  } else {
                    displayValue = String(value);
                  }
                  return (
                    <div key={key} className="quote-detail__info-item">
                      <dt>{key}</dt>
                      <dd>{displayValue}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          )}

          {(() => {
            const adDescription = fields?.adDescription;
            if (adDescription && typeof adDescription === "string" && adDescription.trim()) {
              return (
                <div className="quote-detail__section">
                  <h2 className="quote-detail__section-title">Açıklama</h2>
                  <p className="quote-detail__description">{adDescription}</p>
                </div>
              );
            }
            return null;
          })()}

          <div className="quote-detail__cta">
            <a href="/fiyat-teklifi" className="quote-detail__button">
              Benzer İlan Oluştur
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

