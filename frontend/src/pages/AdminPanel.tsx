import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { getFooterSections, saveFooterSections, type FooterSection, type FooterLink } from "./footerContent";
import { CATEGORY_SERVICE_LISTS } from "./categoryServiceData";
import "./AdminPanel.css";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useCommonTranslations } from "../hooks/useCommonTranslations";
import LanguageSelector from "../components/LanguageSelector";
import { slugify } from "../utils/slugify";
import { CATEGORY_GROUP_OPTIONS, CATEGORY_GROUP_LABEL_MAP, type CategoryGroup } from "./categoryGroups";
import {
  saveDraft,
  loadDraft,
  clearDraft,
  listDrafts,
} from "../utils/draftManager";

const ONLINE_ACTIVITY_THRESHOLD_MINUTES = 20;
const ONLINE_LOGIN_THRESHOLD_MINUTES = 360;

function parseDate(value: string | null | undefined) {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date;
}

function isDateRecent(value: string | null | undefined, thresholdMinutes = ONLINE_ACTIVITY_THRESHOLD_MINUTES) {
  const date = parseDate(value);
  if (!date) {
    return false;
  }
  const diff = Date.now() - date.getTime();
  return diff <= thresholdMinutes * 60 * 1000;
}

const API_BASE = "/api/v1";
const ICON_STORAGE_KEY = "admin.job-group-icons";
const REGISTER_GROUP_LABEL_MAP: Record<string, string> = {
  temizlik: "Temizlik",
  tadilat: "Tadilat",
  transfer: "Transfer",
  nakliyat: "Nakliyat",
  tamirat: "Tamirat",
  organizasyon: "Organizasyon",
  "is-ilanlari": "İş İlanları",
  "ozel-ders": "Özel Ders",
  "brosur-afis": "Broşür Afiş Dağıtımı",
  "evcil-hayvan": "Evcil Hayvan",
};
const ICON_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "🧹", label: "Temizlik" },
  { value: "🧽", label: "Detaylı Temizlik" },
  { value: "🪣", label: "Hijyen" },
  { value: "🪜", label: "Merdiven" },
  { value: "🧼", label: "Dezenfeksiyon" },
  { value: "🧴", label: "Sterilizasyon" },
  { value: "🏠", label: "Ev" },
  { value: "🏡", label: "Bahçe" },
  { value: "🏢", label: "Ofis" },
  { value: "🏗️", label: "İnşaat" },
  { value: "🚧", label: "Şantiye" },
  { value: "🧱", label: "Tadilat" },
  { value: "🛠️", label: "Usta" },
  { value: "🧰", label: "Alet" },
  { value: "🔧", label: "Tamirat" },
  { value: "🔨", label: "Mobilya" },
  { value: "🪚", label: "Ahşap" },
  { value: "🏚️", label: "Restorasyon" },
  { value: "🛁", label: "Banyo" },
  { value: "🚿", label: "Duş" },
  { value: "🚽", label: "Sıhhi Tesisat" },
  { value: "🪠", label: "Tıkanıklık" },
  { value: "💡", label: "Elektrik" },
  { value: "🔌", label: "Kablo" },
  { value: "💧", label: "Su" },
  { value: "🔥", label: "Isınma" },
  { value: "🌡️", label: "Klima" },
  { value: "🧊", label: "Soğutma" },
  { value: "🔒", label: "Güvenlik" },
  { value: "🛡️", label: "Koruma" },
  { value: "📦", label: "Depolama" },
  { value: "🚚", label: "Nakliyat" },
  { value: "🚛", label: "Yük" },
  { value: "🚐", label: "Transfer" },
  { value: "🚗", label: "Araç" },
  { value: "🛻", label: "Pickup" },
  { value: "🧳", label: "Taşıma" },
  { value: "🎓", label: "Özel Ders" },
  { value: "📚", label: "Eğitim" },
  { value: "🎹", label: "Müzik" },
  { value: "⚽", label: "Spor" },
  { value: "🏊", label: "Yüzme" },
  { value: "🚴", label: "Aktivite" },
  { value: "🎯", label: "Kurs" },
  { value: "🎉", label: "Organizasyon" },
  { value: "💍", label: "Düğün" },
  { value: "🎁", label: "Doğum Günü" },
  { value: "🎈", label: "Etkinlik" },
  { value: "🍽️", label: "Catering" },
  { value: "🍰", label: "Pasta" },
  { value: "🍹", label: "İkram" },
  { value: "📷", label: "Fotoğraf" },
  { value: "🎧", label: "DJ" },
  { value: "🪑", label: "Mobilya" },
  { value: "🛏️", label: "Yatak" },
  { value: "🪟", label: "Cam" },
  { value: "🪟", label: "Cephe" },
  { value: "🧊", label: "Soğutucu" },
  { value: "🧯", label: "Yangın" },
  { value: "🌿", label: "Peyzaj" },
  { value: "🌳", label: "Ağaç" },
  { value: "🌷", label: "Çiçek" },
  { value: "🌦️", label: "Mevsimsel" },
  { value: "❄️", label: "Kış" },
  { value: "☀️", label: "Yaz" },
  { value: "🧺", label: "Çamaşır" },
  { value: "🧦", label: "Kuru Temizleme" },
  { value: "🫧", label: "Köpük" },
  { value: "🧵", label: "Dikiş" },
  { value: "🪡", label: "Nakit" },
  { value: "💼", label: "Profesyonel" },
  { value: "🗂️", label: "Yönetim" },
  { value: "📝", label: "Plan" },
  { value: "📎", label: "Ofis" },
  { value: "📦", label: "Paketleme" },
  { value: "🧗", label: "Tırmanış" },
  { value: "🧎", label: "Yoga" },
  { value: "👶", label: "Bebek" },
  { value: "🐶", label: "Evcil Hayvan" },
  { value: "🐱", label: "Kedi" },
  { value: "🐔", label: "Kümes" },
  { value: "🐴", label: "At" },
  { value: "🐟", label: "Akvaryum" },
  { value: "🌊", label: "Su Sporu" },
  { value: "🚤", label: "Tekne" },
  { value: "🛥️", label: "Yat" },
  { value: "🏕️", label: "Kamp" },
  { value: "🪵", label: "Odun" },
  { value: "🔑", label: "Anahtar" },
  { value: "🧭", label: "Navigasyon" },
  { value: "🛰️", label: "Uydu" },
  { value: "📡", label: "Anten" },
  { value: "💻", label: "Bilgisayar" },
  { value: "🖨️", label: "Printer" },
  { value: "🛞", label: "Jant" },
  { value: "🛻", label: "Servis" },
  { value: "🪞", label: "Ayna" },
  { value: "🪟", label: "Pencere" },
  { value: "🧊", label: "Soğuk Depo" },
  { value: "🧯", label: "Yangın Güvenliği" },
  { value: "🪷", label: "Spa" },
  { value: "💇", label: "Saç" },
  { value: "💅", label: "Güzellik" },
  { value: "🦷", label: "Diş" },
  { value: "🩺", label: "Sağlık" },
  { value: "📦", label: "Lojistik" },
  { value: "📦", label: "Koli" },
  { value: "🧃", label: "İçecek" },
  { value: "🥗", label: "Sağlıklı" },
  { value: "🍲", label: "Yemek" },
  { value: "🍢", label: "Atıştırmalık" },
  { value: "🍿", label: "İkram" },
];
const DEFAULT_ICON = ICON_OPTIONS[0].value;

function resolveMediaUrl(value: string) {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  if (/^(?:https?:)?\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
    return trimmed;
  }
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const apiBase = API_BASE.replace(/\/$/, "");
  if (normalized.startsWith(apiBase)) {
    return normalized;
  }
  return `${apiBase}${normalized}`;
}

function coerceMediaValue(value: unknown): string | null {
  if (!value) {
    return null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
      try {
        const parsed = JSON.parse(trimmed) as unknown;
        return coerceMediaValue(parsed);
      } catch {
        // ignore JSON parse errors, treat as plain string
      }
    }
    return resolveMediaUrl(trimmed);
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const resolved = coerceMediaValue(item);
      if (resolved) {
        return resolved;
      }
    }
    return null;
  }
  if (typeof value === "object") {
    const candidate = value as Record<string, unknown>;
    const keysToTry = ["url", "path", "src", "secure_url", "secureUrl", "file", "downloadUrl", "data"];
    for (const key of keysToTry) {
      if (key in candidate) {
        const resolved = coerceMediaValue(candidate[key]);
        if (resolved) {
          return resolved;
        }
      }
    }
    return null;
  }
  return null;
}

function resolveImageSource(...sources: Array<unknown>) {
  for (const source of sources) {
    const resolved = coerceMediaValue(source);
    if (resolved) {
      return resolved;
    }
  }
  return null;
}

const getNavItems = (t: (key: string) => string) => [
  {
    key: "dashboard" as const,
    label: "Dashboard",
    description: "Genel bakış ve istatistikler",
  },
  {
    key: "categories" as const,
    label: t("admin.nav.categories"),
    description: t("admin.nav.categoriesDescription"),
  },
  {
    key: "services" as const,
    label: t("admin.nav.services"),
    description: t("admin.nav.servicesDescription"),
  },
  {
    key: "users" as const,
    label: t("admin.nav.users"),
    description: t("admin.nav.usersDescription"),
  },
  {
    key: "footer" as const,
    label: t("admin.nav.footer"),
    description: t("admin.nav.footerDescription"),
  },
  {
    key: "messages" as const,
    label: t("admin.nav.messages"),
    description: t("admin.nav.messagesDescription"),
  },
  {
    key: "cards" as const,
    label: t("admin.nav.cards"),
    description: t("admin.nav.cardsDescription"),
  },
  {
    key: "request-management" as const,
    label: t("admin.nav.requestManagement"),
    description: t("admin.nav.requestManagementDescription"),
  },
  {
    key: "offers" as const,
    label: "Teklif Yönetimi",
    description: "Tüm teklifleri görüntüleme ve yönetme",
  },
  {
    key: "settings" as const,
    label: "Sistem Ayarları",
    description: "Genel sistem ayarları ve yapılandırma",
  },
  {
    key: "form-editor" as const,
    label: "Form Düzenleyici",
    description: "Hizmet form alanlarını manuel olarak düzenleyin",
  },
];

const SUPPORT_MESSAGE_DEPARTMENTS = [
  { id: "REKLAM", label: "Reklam" },
  { id: "YONETIM", label: "Yönetim" },
  { id: "KATEGORI_TALEBI", label: "Kategori Talebi" },
  { id: "SIKAYET", label: "Şikayet" },
] as const;

const getSupportDepartmentLabel = (id: string) =>
  SUPPORT_MESSAGE_DEPARTMENTS.find((department) => department.id === id)?.label ?? id;

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Süper Admin",
  ADMIN: "Yönetici",
  PROVIDER: "Hizmet Sağlayıcı",
  CUSTOMER: "Müşteri",
};

const getRoleLabel = (role?: string | null) => (role ? ROLE_LABELS[role] ?? role : "Kullanıcı");

export type JobGroup = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  orderNo: number;
  isActive: boolean;
  updatedAt: string;
};

type JobGroupFormState = {
  id: number | null;
  name: string;
  slug: string;
    description: string;
  orderNo: string;
  isActive: boolean;
  icon: string;
};

const INITIAL_FORM: JobGroupFormState = {
  id: null,
  name: "",
    slug: "",
    description: "",
  orderNo: "100",
    isActive: true,
    icon: DEFAULT_ICON,
};

function normalizeSlug(value: string) {
  return slugify(value.trim());
}

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return date.toLocaleString("tr-TR");
}

function getInitials(value: string | null | undefined) {
  if (!value) {
    return "🙂";
  }
  const parts = value
    .split(" ")
    .filter(Boolean)
    .slice(0, 2);
  if (!parts.length) {
    return value.slice(0, 2).toUpperCase();
  }
  return parts
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function JobGroupForm({
  form,
  onChange,
  onSubmit,
  onReset,
  saving,
  onOpenIconPicker,
  onSlugChange,
}: {
  form: JobGroupFormState;
  onChange: (value: Partial<JobGroupFormState>) => void;
  onSubmit: () => void;
  onReset: () => void;
  saving: boolean;
  onOpenIconPicker: () => void;
  onSlugChange: (value: string) => void;
}) {
  const update = (key: keyof JobGroupFormState) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = event.target.type === "checkbox" ? (event.target as HTMLInputElement).checked : event.target.value;
    onChange({ [key]: value } as Partial<JobGroupFormState>);
  };

  return (
    <form
      className="admin-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label>
        <span>Slug (bağlantı) *</span>
        <div className="admin-input-with-action">
          <input
            className="admin-input"
            type="text"
            value={form.slug}
            onChange={(event) => onSlugChange(event.target.value)}
            placeholder="örn. transfer"
            required
          />
          <button
            type="button"
            className="admin-button secondary"
            onClick={() => {
              if (form.name.trim().length) {
                const generated = normalizeSlug(form.name);
                onSlugChange(generated);
              }
            }}
          >
            İsimden üret
          </button>
        </div>
      </label>
      <label>
        <span>Kategori adı *</span>
        <input
          className="admin-input"
          type="text"
          value={form.name}
          onChange={update("name")}
          placeholder="örn. Transfer"
          required
        />
      </label>
      <label>
        <span>İkon</span>
        <div className="icon-field">
          <button type="button" className="admin-button secondary" onClick={onOpenIconPicker}>
            İkon Seç
          </button>
          <span className="icon-field__preview" aria-label="Seçili ikon">
            {form.icon}
          </span>
        </div>
      </label>
      <label>
        <span>Açıklama</span>
        <textarea
          className="admin-input"
          value={form.description}
          onChange={update("description")}
          rows={3}
          placeholder="Opsiyonel açıklama"
        />
      </label>
      <label>
        <span>Sıra numarası</span>
        <input
          className="admin-input"
          type="number"
          min={0}
          value={form.orderNo}
          onChange={update("orderNo")}
        />
      </label>
      <label className="admin-toggle">
        <input type="checkbox" checked={form.isActive} onChange={update("isActive")} />
        <span>Yayında</span>
      </label>
      <div className="admin-button-group">
        <button type="button" className="admin-button secondary" onClick={onReset}>
          Sıfırla
        </button>
        <button type="submit" className="admin-button" disabled={saving} style={{ fontWeight: "600", fontSize: "15px" }}>
          {saving ? "Kaydediliyor…" : form.id ? "💾 Güncelle" : "💾 Oluştur"}
        </button>
      </div>
    </form>
  );
}

type JobService = {
  id: number;
    slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  templateKey: string | null;
  fieldsSchema: unknown;
  isPublished: boolean;
    createdAt: string;
  updatedAt: string;
  group: {
    id: number;
  slug: string;
    name: string;
  };
};

type JobServiceFormState = {
  id: number | null;
  name: string;
  slug: string;
  description: string;
  icon: string;
  templateKey: string;
  fieldsSchema: string;
  isPublished: boolean;
  groupSlug: string;
};

type AdminUserProfile = {
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  province?: string | null;
  city?: string | null;
  district?: string | null;
  neighborhood?: string | null;
  addressLine?: string | null;
  postalCode?: string | null;
  avatarUrl?: string | null;
  photoUrl?: string | null;
  photo?: string | null;
  imageUrl?: string | null;
};

type AdminUser = {
  id: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "PROVIDER" | "CUSTOMER" | string;
  createdAt?: string | null;
  updatedAt?: string | null;
  lastLoginAt?: string | null;
  isEmailVerified?: boolean | null;
  phone?: string | null;
  isEmployer?: boolean | null;
  status?: string | null;
  isOnline?: boolean | null;
  isActive?: boolean | null;
  lastActivity?: string | null;
  profile?: AdminUserProfile | null;
  serviceAreas?: string[] | null;
  serviceExpertise?: Record<string, string[]> | null;
  avatarUrl?: string | null;
  photoUrl?: string | null;
  offerStats?: {
    total: number;
    pending: number;
    approved: number;
    declined: number;
    totalEarnings?: number;
  };
};

function deriveIsOnline(user: AdminUser) {
  if (user.isOnline === true) {
    return true;
  }
  if (typeof user.status === "string") {
    const normalized = user.status.trim().toUpperCase();
    if (normalized.includes("OFFLINE")) {
      return false;
    }
    if (normalized.includes("ONLINE") || normalized.includes("CONNECTED")) {
      return true;
    }
  }
  if (isDateRecent(user.lastActivity, ONLINE_ACTIVITY_THRESHOLD_MINUTES)) {
    return true;
  }
  if (isDateRecent(user.lastLoginAt, ONLINE_LOGIN_THRESHOLD_MINUTES)) {
    return true;
  }
  return false;
}

function formatLastSeen(user: AdminUser) {
  const baseTimestamp = user.lastActivity ?? user.lastLoginAt ?? user.updatedAt ?? user.createdAt ?? null;
  const formatted = formatDate(baseTimestamp);
  if (deriveIsOnline(user)) {
    return formatted ? `${formatted} • Online` : "Şu an aktif";
  }
  return formatted;
}

type AdminSupportMessage = {
  id: string;
  department: string;
  departmentLabel: string;
  message: string;
  attachment?: string | null;
  attachmentName?: string | null;
  status: string;
  createdAt?: string | null;
  from: {
    id: string;
    name: string;
    email: string;
  };
  replies: Array<{
    id: string;
    message: string;
    attachment?: string | null;
    attachmentName?: string | null;
    createdAt?: string | null;
    from: {
      id: string;
      name: string;
      email: string;
    };
  }>;
};

const DUPLICATE_SUFFIX_RE = /-\d+$/u;

const SERVICE_PRESETS: Record<string, string[]> = {
  temizlik: [
    "Apartman Temizliği",
    "Böcek İlaçlama",
    "Buharlı Ev Temizliği",
    "Cam Silme",
    "Dış Cephe Cam Silme",
    "Dükkan Temizliği",
    "Ev Cam Silme",
    "Evde Koltuk Yıkama",
    "Ev İlaçlama",
    "Halı Yıkama",
    "Halı Yıkama Makinesi Kiralama",
    "İnşaat Sonrası Temizlik",
    "Kuru Temizleme",
    "Mağaza Cam Temizliği",
    "Merdiven Temizliği",
    "Mermer Cilalama",
    "Mermer Silim",
    "Ofis Halı Yıkama",
    "Ofis Temizliği",
    "Su Deposu Temizliği",
    "Tahta Kurusu İlaçlama",
    "Yatak Yıkama",
    "Yerinde Araç Yıkama",
  ],
  tadilat: [
    "3D Mimari Modelleme",
    "Ağaç Budama",
    "Ahşap Ev Yapımı",
    "Alçı Ustası",
    "Alçıpan Asma Tavan",
    "Alçıpan Bölme Duvar",
    "Alçıpan Duvar Yapımı",
    "Alçıpan Oda Yapımı",
    "Alçıpan TV Ünitesi",
    "Alüminyum Asma Tavan",
    "Alüminyum Balkon Korkuluk",
    "Alüminyum Cam Balkon",
    "Alüminyum Merdiven Korkuluğu",
    "Asma Tavan",
    "Bahçe Bakımı",
    "Bahçe Çapalama",
    "Bahçe Çiti",
    "Bahçe Çit Teli",
    "Bahçe Düzenleme",
    "Bahçe Peyzaj",
    "Bahçe Temizliği",
    "Bahçıvan",
    "Balkon Filesi",
    "Balkon Kapatma",
    "Balkon Kedi Filesi",
    "Banyo Fayans Döşeme",
    "Banyo Tadilat",
    "Banyo Yenileme",
    "Beton Bahçe Duvarı",
    "Beton Döküm",
    "Betonarme Ev Yapımı",
    "Bina Güçlendirme",
    "Boya Badana",
    "Bungalov Ev Yapımı",
    "Cam Balkon",
    "Cam Teras Kapatma",
    "Çatı İzolasyon",
    "Çatı Oluk Temizleme",
    "Çatı Su Yalıtımı",
    "Çatı Tadilatı",
    "Çatı Tamiri",
    "Çatı Ustası",
    "Çelik Çatı",
    "Çelik Ev Yapımı",
    "Çelik Kapı",
    "Daire Boyama",
    "Daire Su Tesisatı Döşeme",
    "Demir Doğrama",
    "Demir Merdiven Yapımı",
    "Demir Pencere Korkuluk",
    "Desenli Bahçe Duvarı",
    "Duvar Dekorasyonu",
    "Duvar Kağıdı Döşeme",
    "Duvar Örme",
    "Duşakabin",
    "Duşakabin Camı",
    "Duşakabin Montajı",
    "Epoksi Zemin Kaplama",
    "Ev Dekorasyon",
    "Ev Tadilat",
    "Ferforje Balkon Korkuluğu",
    "Ferforje Kapı",
    "Ferforje Merdiven Korkuluğu",
    "Fayans Ustası",
    "Gergi Tavan",
    "Gölgelik Yapımı",
    "Hazır Beton",
    "İç Mimar",
    "İç Mekan Tasarımı",
    "Isı Yalıtım",
    "Katlanır Cam Balkon",
    "Kepenk",
    "Korkuluk",
    "Köşe Süpürgelik",
    "Kule Vinç Kiralama",
    "Küvet Montaj",
    "Lambiri Kaplama",
    "Laminat Parke",
    "Mantolama",
    "Metal Asma Tavan",
    "Mezar Yapımı",
    "Mutfak Dekorasyon",
    "Mutfak Dolabı Boyama",
    "Mutfak Dolabı Kapak Değişimi",
    "Mutfak Yapımı",
    "Mutfak Fayans Döşeme",
    "Mutfak Yapımı",
    "Parke Döşeme",
    "Peyzaj Mimarı",
    "Pimapen",
    "Prefabrik Ev Yapımı",
    "Prefabrik Ofis",
    "Proje Çizim",
    "Seramik Ustası",
    "Sineklik",
    "Sıva Ustası",
    "Şömine Yapımı",
    "Tadilat",
    "Tadilat Danışmanlığı",
    "Tamir Hizmetleri",
    "Teras Kapama",
    "Teras Kapatma",
    "Tüm Ev Tadilatı",
    "Yalıtım",
    "Yer Fayans Döşeme",
    "Zemin Etüdü",
    "Zemin Kaplama",
    "Zemin Onarım",
  ],
  nakliyat: [
    "Asansörlü Nakliyat",
    "Bulaşık Makinesi Taşıma",
    "Buzdolabı Taşıma",
    "Çamaşır Makinesi Taşıma",
    "Çöp Taşıma",
    "Depo Kiralama",
    "Eşya Depolama",
    "Ev Eşyası Depolama",
    "Ev İçi Eşya Taşıma",
    "Ev Taşıma",
    "Kamyonet Kiralama",
    "Karavan Çekme",
    "Kedi Taşıma",
    "Kısa Mesafe Nakliye",
    "Koli Taşıma",
    "Koltuk Taşıma",
    "Köpek Taşıma Gezdirme",
    "Kurye Çağır",
    "Minibüs Kiralama",
    "Minivan Nakliye",
    "Motorlu Kurye",
    "Otobüs Kiralama",
    "Oto Çekici",
    "Özel Ambulans",
    "Özel Şoför",
    "Personel Servisi",
    "Pet Taksi",
    "Şehir İçi Nakliye",
    "Şehirler Arası Araç Taşıma",
    "Şehirler Arası Eşya Taşıma",
    "Şehirler Arası Motosiklet Taşıma",
    "Şehirler Arası Nakliye",
    "Şehirler Arası Taksi",
    "Şehirler Arası Yük Taşıma",
    "Şöförlü Araç Kiralama",
    "Şoförsüz Kiralık Kamyonet",
    "Taksi",
    "Tekne Taşıma",
    "Para Transferi",
    "Uluslararası Ev Taşıma",
    "Uluslararası Nakliyat",
    "Vip Transfer",
    "Yatak Taşıma",
    "Yük Taşıma",
    "Yurtdışı Kargo",
    "Eyalet Dışına Ev Taşıma",
  ],
  tamirat: [
    "Ahşap Kapı Montajı",
    "Ahşap Kapı Tamiri",
    "Güvenlik Kamera",
    "Alarm Sistemleri",
    "Su Sızması Tamiri",
    "Ankastre Ocak Mermer Kesimi",
    "Cep Telefonu Servis",
    "Asansör Bakım",
    "Avize Montaj",
    "Baza Tamiri",
    "Beyaz Eşya Servisi",
    "Bilgisayar Tamiri",
    "Bina Elektrik Tesisatı",
    "Bina Su Tesisatı",
    "Bulaşık Makinesi Tamiri",
    "Buzdolabı Gaz Dolumu",
    "Buzdolabı Motor Değişimi",
    "Buzdolabı Servisi",
    "Cama Menfez Açma",
    "Çamaşır Makinesi Kart Tamiri",
    "Çamaşır Makinesi Su Kaçırıyor",
    "Çamaşır Makinesi Tamiri",
    "Çanak Anten Kurulumu",
    "Çelik Kapı Kilit Değiştirme",
    "Çilingir Kapı Açma",
    "Daire Elektrik Tesisatı",
    "Diafon Sistemleri",
    "Dolap Kurulumu",
    "Dolap Montajı",
    "Dolap Sökme Takma",
    "Duşakabin Cam Değişimi",
    "Duşakabin Montajı",
    "Duşakabin Tamiri",
    "Duvara Raf Montajı",
    "Elektrik Hattı Çekme",
    "Elektrikli Panjur Tamiri",
    "Elektrikli Süpürge Tamiri",
    "Elektrik Montaj",
    "Elektrik Proje Çizimi",
    "Elektrik Tamiri",
    "Elektrik Tesisatı",
    "Fan Temizliği ve Termal Macun Değişimi",
    "Fiber Kablo Çekimi",
    "Fırın Tamiri",
    "Gardrop Montajı",
    "Su Gider Açma",
    "Görüntülü Diafon",
    "Güvenlik Kamera Sistemleri",
    "Harddisk Veri Kurtarma",
    "Havalandırma Sistemleri",
    "IKEA Montaj",
    "İnşaat Elektrik Tesisatı",
    "İnternet Kablosu Çekme",
    "Kanalizasyon Açma",
    "Kapı Camı Değişimi",
    "Kapı Kilidi Değiştirme",
    "Laptop Tamiri",
    "Merkezi İklimlendirme",
    "Modem Kurulumu",
    "Notebook Tamiri",
    "Otomasyon Sistemleri",
    "PVC Kapı Tamiri",
    "Router Kurulumu",
    "Stor Perde Motor Tamiri",
    "Su Tesisatı Tamiri",
    "Tadilat",
    "Televizyon Kurulum",
    "Televizyon Tamiri",
    "Termosifon Montajı",
    "Termosifon Tamiri",
    "Tesisatçı",
    "Video Kamera Montajı",
    "WiFi Çekim Güçlendirici",
    "Zil Tesisatı",
  ],
  "ozel-ders": [
    "Almanca Özel Ders",
    "Arapça Özel Ders",
    "AutoCAD Özel Ders",
    "Bağlama Dersi",
    "Basketbol Özel Ders",
    "Bateri Dersi",
    "Bilgisayar Eğitimi",
    "Boks Dersi",
    "Bölgesel Zayıflama",
    "Çocuk Piyano Dersi",
    "Çocuk Yüzme Dersi",
    "Dans Dersi",
    "Diksiyon Dersi",
    "Direksiyon Dersi",
    "Eğitim Koçu",
    "Ehliyet Kursu",
    "Elektro Gitar Dersi",
    "E Ticaret Eğitimi",
    "Evde Özel Eğitim",
    "Evde Pilates",
    "Excel Dersi",
    "Fitness Özel Ders",
    "Fransızca Özel Ders",
    "Futbol Özel Ders",
    "Gitar Dersi",
    "Grup Pilates Dersi",
    "Hızlı Okuma Dersi",
    "Keman Dersi",
    "Kick Boks Dersi",
    "Kimya Özel Ders",
    "Klarnet Dersi",
    "Kuran Özel Ders",
    "Matematik / İngilizce vb. Özel Ders",
    "Motor Ehliyet Kursu",
    "Motosiklet Eğitimi",
    "Müzik Öğretmeni",
    "Ödev Ablası",
    "Öğrenci Koçu",
    "Öğretmen",
    "Okuma Yazma Özel Ders",
    "Online Almanca Özel Ders",
    "Online Arapça Özel Ders",
    "Online Diksiyon Dersi",
    "Online Eğitim Koçu",
    "Online Excel Dersi",
    "Online Fizik Özel Ders",
    "Online Fransızca Özel Ders",
    "Online Gitar Dersi",
    "Online Hızlı Okuma Dersi",
    "Online İlkokul Matematik Özel Ders",
    "Online İlkokul Özel Ders",
    "Online İngilizce Konuşma",
    "Online İngilizce Özel Ders",
    "Online İspanyolca Özel Ders",
    "Online İtalyanca Özel Ders",
    "Online Keman Dersi",
    "Online Kimya Özel Ders",
    "Online Öğrenci Koçu",
    "Online Pilates Dersi",
    "Online Piyano Dersi",
    "Online Resim Dersi",
    "Online Rusça Özel Ders",
    "Online Şan Dersi",
    "Online Satranç Dersi",
    "Online Yabancılar İçin Türkçe Dersi",
    "Online Yoga Dersi",
    "Otizm Özel Ders",
    "Oyun Ablası",
    "Özel Ders",
    "Piyano Dersi",
    "Satranç Dersi",
    "Spor / Sanat Dersleri (Piyano, Yüzme vb.)",
    "Yüzme Dersi",
    "Yoga Dersi",
  ],
  organizasyon: [
    "Abiye Dikimi",
    "Açılış Organizasyonu",
    "Butik Pasta",
    "Çiçekçi",
    "Danscı Kiralama",
    "Davet Catering",
    "Dini Nikah Kıyma",
    "DJ",
    "Doğum Günü Animatör",
    "Doğum Günü Catering",
    "Doğum Günü Mekanları",
    "Doğum Günü Pastası",
    "Düğün Catering",
    "Düğün Organizasyon",
    "Düğün Orkestrası",
    "Düğün Salonu",
    "Evde Nişan Organizasyonu",
    "Evlilik Teklifi Organizasyon",
    "Fasıl Ekibi",
    "Gelin Arabası Kiralama",
    "Gelin Arabası Süsleme",
    "Gelinlik Dikimi",
    "Hastane Odası Süsleme",
    "İmam Nikahı Kıyma",
    "Kemancı Kiralama",
    "Kokteyl Catering",
    "Nişan Mekanları",
    "Nişan Organizasyon",
    "Nişan Pastası",
    "Oyun Ablası",
    "Palyaço",
    "Plastik Masa Sandalye Kiralama",
    "Ses Sistemi Kiralama",
    "Tabldot Yemek",
    "Yaş Pasta",
    "Yat Kiralama",
  ],
  "is-ilanlari": [
    "Garson",
    "Barmen / Bar Görevlisi",
    "Belboy",
    "Resepsiyonist",
    "Temizlik Görevlisi",
    "Temizlik Sorumlusu",
    "Kasiyer",
    "Gıda Servis Görevlisi / Tezgâhtar",
    "Restoran Müdürü",
    "Otel Müdürü",
    "Aşçı",
    "Fırıncı",
    "Güvenlik Görevlisi",
    "Şoför",
    "Günlük Şoför",
    "Kamyon Şoförü",
    "Depo Görevlisi",
    "İnşaat İşçisi",
    "Hasta / Yaşlı Bakım Görevlisi",
    "Hemşire",
    "Doktor",
    "Ebe",
    "Fizyoterapist",
    "Kreş / Çocuk Eğitim Görevlisi",
    "Öğretmen",
    "Müzik Öğretmeni",
    "Muhasebeci",
    "İnsan Kaynakları Uzmanı",
    "Pazarlama Koordinatörü",
    "Reklam / Pazarlama Uzmanı",
    "Satış Temsilcisi",
    "Müşteri Hizmetleri Temsilcisi",
    "Tornacı / CNC Operatörü",
    "Kaporta Ustası",
    "Elektrikçi",
    "Elektrikçi Yardımcısı",
    "Klima ve Havalandırma Teknikeri",
    "Tesisatçı",
    "Marangoz",
    "Kaynakçı",
    "Mekanik / Tamirci",
    "Boyacı / Dekoratör",
    "Duvarcı / Tuğla Ustası",
    "Bahçıvan / Peyzaj Görevlisi",
    "Kuaför",
    "Güzellik Uzmanı",
    "Masaj Terapisti",
    "Grafiker / Grafik Tasarımcı",
    "Tasarımcı",
    "Moda Tasarımcısı",
    "Fotoğrafçı",
    "Yazılım Geliştirici",
    "Web Tasarımcısı",
    "Veri Analisti",
    "Bilgi Teknolojileri Destek Uzmanı",
    "Freelance Yazılım Projesi",
    "Grafik Tasarım İlanı",
    "Dijital Pazarlama Uzmanı",
    "Müşteri Temsilcisi İlanı",
    "Proje Bazlı Çeviri",
    "İK Danışmanı",
    "Eğitim ve Workshop Eğitmeni",
    "Operasyon Destek Uzmanı",
    "Kedi Bakımı",
    "Köpek Bakımı",
    "Köpek Gezdirme",
    "Afiş Dağıtımı",
    "Broşür Dağıtımı",
    "Pet Taksi",
    "Pet Bakımı",
  ],
};

function normalizeServiceSlug(slug: string) {
  return slug.replace(DUPLICATE_SUFFIX_RE, "");
}

function isAutoDuplicateSlug(slug: string) {
  return DUPLICATE_SUFFIX_RE.test(slug);
}

function findDuplicateServices(services: JobService[]): JobService[] {
  if (!services.length) {
    return [];
  }
  const sorted = [...services].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  const keepers = new Map<string, JobService>();
  const duplicates: JobService[] = [];

  for (const service of sorted) {
    const baseSlug = normalizeServiceSlug(service.slug);
    const existing = keepers.get(baseSlug);
    if (!existing) {
      keepers.set(baseSlug, service);
      continue;
    }
    const existingIsDuplicate = isAutoDuplicateSlug(existing.slug);
    const currentIsDuplicate = isAutoDuplicateSlug(service.slug);
    if (!currentIsDuplicate && existingIsDuplicate) {
      duplicates.push(existing);
      keepers.set(baseSlug, service);
      continue;
    }
    if (currentIsDuplicate) {
      duplicates.push(service);
      continue;
    }
    duplicates.push(service);
  }

  return duplicates;
}

function buildInitialServiceForm(groupSlug: string): JobServiceFormState {
  return {
    id: null,
    name: "",
    slug: "",
    description: "",
    icon: "",
    templateKey: "",
    fieldsSchema: "[]",
    isPublished: true,
    groupSlug,
  };
}

function stringifyFieldsSchema(schema: unknown): string {
  try {
    return JSON.stringify(schema ?? [], null, 2);
  } catch {
    return "[]";
  }
}

function parseFieldsSchemaInput(value: string): unknown[] {
  const trimmed = value.trim();
  if (!trimmed.length) {
    return [];
  }
  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // ignore, we will throw below
  }
  throw new Error("Alan şeması geçerli bir JSON dizi olmalıdır.");
}

function JobServiceForm({
  form,
  onChange,
  onSubmit,
  onReset,
  saving,
  groups,
}: {
  form: JobServiceFormState;
  onChange: (value: Partial<JobServiceFormState>) => void;
  onSubmit: () => void;
  onReset: () => void;
  saving: boolean;
  groups: JobGroup[];
}) {
  const update = (key: keyof JobServiceFormState) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = event.target.type === "checkbox" ? (event.target as HTMLInputElement).checked : event.target.value;
    onChange({ [key]: value } as Partial<JobServiceFormState>);
  };

  return (
    <form
      className="admin-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label>
        <span>Kategori *</span>
        <select
          className="admin-select"
          value={form.groupSlug}
          onChange={(event) => onChange({ groupSlug: event.target.value })}
          required
        >
          <option value="" disabled>
            Kategori seçin
          </option>
          {groups.map((group) => (
            <option key={group.slug} value={group.slug}>
              {group.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span>Hizmet adı *</span>
        <input
          className="admin-input"
          type="text"
          value={form.name}
          onChange={update("name")}
          placeholder="örn. Ev Temizliği"
          required
        />
      </label>
      <label>
        <span>Slug</span>
        <div className="admin-input-with-action">
          <input
            className="admin-input"
            type="text"
            value={form.slug}
            onChange={update("slug")}
            placeholder="örn. ev-temizligi"
          />
          <button
            type="button"
            className="admin-button secondary"
            onClick={() => {
              if (form.name.trim().length) {
                onChange({ slug: slugify(form.name) });
              }
            }}
          >
            İsimden üret
          </button>
        </div>
      </label>
      <label>
        <span>Açıklama</span>
        <textarea
          className="admin-textarea"
          value={form.description}
          onChange={update("description")}
          placeholder="Opsiyonel kısa açıklama"
          rows={3}
        />
      </label>
      <label>
        <span>İkon</span>
        <input
          className="admin-input"
          type="text"
          value={form.icon}
          onChange={update("icon")}
          placeholder="örn. 🧹"
          maxLength={2}
        />
      </label>
      <label>
        <span>Şablon anahtarı</span>
        <input
          className="admin-input"
          type="text"
          value={form.templateKey}
          onChange={update("templateKey")}
          placeholder="örn. cleaning_basic"
        />
      </label>
      <label>
        <span>Alan şeması (JSON)</span>
        <textarea
          className="admin-textarea"
          value={form.fieldsSchema}
          onChange={update("fieldsSchema")}
          rows={6}
          spellCheck={false}
          placeholder='örn. [{ "key": "rooms", "label": "Oda Sayısı", "type": "number" }]'
        />
      </label>
      <label className="admin-toggle">
        <input type="checkbox" checked={form.isPublished} onChange={update("isPublished")} />
        <span>Yayında</span>
      </label>
      <div className="admin-button-group">
        <button type="button" className="admin-button secondary" onClick={onReset}>
          Sıfırla
        </button>
        <button type="submit" className="admin-button" disabled={saving} style={{ fontWeight: "600", fontSize: "15px" }}>
          {saving ? "Kaydediliyor…" : form.id ? "💾 Güncelle" : "💾 Oluştur"}
        </button>
      </div>
    </form>
  );
}

function IconPickerModal({
  selectedIcon,
  onSelect,
  onClose,
}: {
  selectedIcon: string;
  onSelect: (icon: string) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div className="icon-modal" role="dialog" aria-modal="true">
      <div className="icon-modal__backdrop" onClick={onClose} />
      <div className="icon-modal__dialog">
        <header className="icon-modal__header">
          <h3>İkon seç</h3>
          <button type="button" className="icon-modal__close" onClick={onClose} aria-label="Kapat">
            ×
          </button>
        </header>
        <div className="icon-modal__grid">
          {ICON_OPTIONS.map((option) => (
            <button
              key={option.value + option.label}
              type="button"
              className={`icon-modal__item${selectedIcon === option.value ? " is-selected" : ""}`}
              onClick={() => onSelect(option.value)}
            >
              <span className="icon-modal__emoji" aria-hidden>
                {option.value}
              </span>
              <span className="icon-modal__text">{option.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminPanel() {
  const { tokens, user, isAuthenticated, isLoading, openAuthModal, logout } = useAuth();
  const { language } = useLanguage();
  const t = useCommonTranslations();
  const token = tokens?.accessToken ?? "";
  const isAuthorized = isAuthenticated && (user?.role === "SUPER_ADMIN" || user?.role === "ADMIN");
  const [activePage, setActivePage] = useState<ReturnType<typeof getNavItems>[number]["key"]>("dashboard");

  const headers = useMemo(() => {
    if (!token) {
      return undefined;
    }
        return {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
    } satisfies Record<string, string>;
  }, [token]);

  const [groups, setGroups] = useState<JobGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<JobGroupFormState>(INITIAL_FORM);
  const [iconMap, setIconMap] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") {
      return {};
    }
    try {
      const raw = window.localStorage.getItem(ICON_STORAGE_KEY);
      if (!raw) {
        return {};
      }
      const parsed = JSON.parse(raw) as Record<string, string>;
      if (parsed && typeof parsed === "object") {
        return parsed;
      }
    } catch {
      // ignore parse errors
    }
    return {};
  });
  const [isIconPickerOpen, setIconPickerOpen] = useState(false);
  const [selectedServiceGroup, setSelectedServiceGroup] = useState<string>("");
  const [jobServices, setJobServices] = useState<JobService[]>([]);
  const [serviceLoading, setServiceLoading] = useState(false);
  const [serviceSaving, setServiceSaving] = useState(false);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [serviceSearch, setServiceSearch] = useState("");
  const [serviceStatus, setServiceStatus] = useState<"all" | "active" | "inactive">("all");
  const [serviceForm, setServiceForm] = useState<JobServiceFormState>(() => buildInitialServiceForm(""));
  const [isServiceSeederRunning, setServiceSeederRunning] = useState(false);
  const seededServiceGroupsRef = useRef<Set<string>>(new Set());
  const loadedServiceGroupsRef = useRef<Set<string>>(new Set());
  const servicePresets = useMemo(() => SERVICE_PRESETS[selectedServiceGroup] ?? [], [selectedServiceGroup]);
  
  // Form Editor States
  const [formEditorCategory, setFormEditorCategory] = useState<string>("");
  const [formEditorService, setFormEditorService] = useState<string>("");
  const [formEditorFields, setFormEditorFields] = useState<string>("");
  const [formEditorSaving, setFormEditorSaving] = useState(false);
  const [formEditorError, setFormEditorError] = useState<string | null>(null);
  const servicePresetSlugSet = useMemo(() => {
    const entries = new Map<string, string>();
    servicePresets.forEach((name) => {
      entries.set(slugify(name), name);
    });
    return entries;
  }, [servicePresets]);
  const existingPresetSlugs = useMemo(() => {
    const entries = new Set<string>();
    jobServices.forEach((service) => {
      const baseSlug = normalizeServiceSlug(service.slug);
      entries.add(baseSlug);
    });
    return entries;
  }, [jobServices]);
  const missingPresetNames = useMemo(() => {
    if (!servicePresets.length) {
      return [];
    }
    if (!servicePresetSlugSet.size) {
      return servicePresets;
    }
    const missing: string[] = [];
    servicePresetSlugSet.forEach((name, slug) => {
      if (!existingPresetSlugs.has(slug)) {
        missing.push(name);
      }
    });
    return missing;
  }, [existingPresetSlugs, servicePresetSlugSet, servicePresets]);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [userLoading, setUserLoading] = useState(false);
  const [userError, setUserError] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [supportMessages, setSupportMessages] = useState<AdminSupportMessage[]>([]);
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportError, setSupportError] = useState<string | null>(null);
  const [supportFilter, setSupportFilter] = useState<"ALL" | "REKLAM" | "YONETIM" | "KATEGORI_TALEBI" | "SIKAYET">("ALL");
  const [supportCounts, setSupportCounts] = useState<{ total: Record<string, number>; unread: Record<string, number> }>({
    total: {},
    unread: {},
  });
  const [activeSupportMessageId, setActiveSupportMessageId] = useState<string | null>(null);
  const [supportReplyMessage, setSupportReplyMessage] = useState("");
  const [supportReplySending, setSupportReplySending] = useState(false);
  const [supportReplyError, setSupportReplyError] = useState<string | null>(null);
  const [supportReplySuccess, setSupportReplySuccess] = useState<string | null>(null);
  const [supportReplyDrafts, setSupportReplyDrafts] = useState<Record<string, string>>({});
  const [supportProfiles, setSupportProfiles] = useState<Record<string, AdminUser>>({});
  const [supportProfileLoading, setSupportProfileLoading] = useState<Record<string, boolean>>({});
  
  // Kullanıcıya Mesaj Gönderme state'leri
  const [userMessageModalOpen, setUserMessageModalOpen] = useState(false);
  const [userMessageForm, setUserMessageForm] = useState({
    department: "YONETIM" as "REKLAM" | "YONETIM" | "KATEGORI_TALEBI" | "SIKAYET",
    message: "",
  });
  const [userMessageSending, setUserMessageSending] = useState(false);
  const [userMessageError, setUserMessageError] = useState<string | null>(null);
  
  // İlan Yönetimi state'leri
  const [selectedManagementUserId, setSelectedManagementUserId] = useState<string | null>(null);
  const [managementCategory, setManagementCategory] = useState<"ilanlar" | "mesajlar" | "teklifler" | null>(null);
  const [managementData, setManagementData] = useState<any[]>([]);
  const [managementLoading, setManagementLoading] = useState(false);
  const [managementError, setManagementError] = useState<string | null>(null);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  const messageListRef = useRef<HTMLDivElement | null>(null);
  const conversationRef = useRef<HTMLDivElement | null>(null);
  
  // Kart Yönetimi state (Kategori sayfaları için)
  const [featureCards, setFeatureCards] = useState<Array<{
    id: string;
    title: string;
    description: string | null;
    imageUrl: string | null;
    order: number;
    categoryGroup: string;
  }>>([]);
  const [cardLoading, setCardLoading] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);
  const [selectedPage, setSelectedPage] = useState<string>("HOME"); // "HOME" or CategoryGroup
  const [selectedCardGroup, setSelectedCardGroup] = useState<string>("TEMIZLIK");
  const [editingCard, setEditingCard] = useState<{
    id: string | null;
    title: string;
    description: string;
    imageUrl: string;
    order: number;
    cardType?: "POPULAR" | "LIST";
  } | null>(null);
  const [cardSaving, setCardSaving] = useState(false);
  
  // Ana Sayfa Kartları state
  const [homePageCards, setHomePageCards] = useState<Array<{
    id: string;
    title: string;
    description: string | null;
    imageUrl: string | null;
    order: number;
    categoryGroup: string;
  }>>([]);
  const [homePageCardLoading, setHomePageCardLoading] = useState(false);
  const [homePageCardError, setHomePageCardError] = useState<string | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  
  // Footer state
  const [footerSections, setFooterSections] = useState<FooterSection[]>([]);
  const [editingLink, setEditingLink] = useState<{ sectionId: string; linkId: string } | null>(null);
  const [previewPopup, setPreviewPopup] = useState<{ title: string; content: string } | null>(null);

  useEffect(() => {
    if (!avatarPreviewUrl) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAvatarPreviewUrl(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [avatarPreviewUrl]);
  const userDetailCacheRef = useRef<Set<string>>(new Set());

  const fetchUserDetail = useCallback(
    async (userId: string) => {
      if (!token || userDetailCacheRef.current.has(userId)) {
        return;
      }
      try {
        const response = await fetch(`${API_BASE}/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error("Üye detayı alınamadı");
        }
        const payload = (await response.json()) as unknown;
        let detail: AdminUser | null = null;
        if (payload && typeof payload === "object") {
          const candidate = payload as Record<string, unknown>;
          if (candidate.user && typeof candidate.user === "object") {
            detail = candidate.user as AdminUser;
          } else if (candidate.data && typeof candidate.data === "object") {
            detail = candidate.data as AdminUser;
          }
        }
        if (!detail && payload && typeof payload === "object") {
          detail = payload as AdminUser;
        }
        if (detail && detail.id) {
          userDetailCacheRef.current.add(detail.id);
          setUsers((prev) => {
            const index = prev.findIndex((user) => user.id === detail!.id);
            if (index === -1) {
              return [...prev, detail];
            }
            const next = [...prev];
            next[index] = {
              ...next[index],
              ...detail,
              profile: { ...next[index].profile, ...detail.profile },
              serviceAreas: detail.serviceAreas ?? next[index].serviceAreas,
              serviceExpertise: detail.serviceExpertise ?? next[index].serviceExpertise,
              isOnline: detail.isOnline ?? next[index].isOnline,
              lastLoginAt: detail.lastLoginAt ?? next[index].lastLoginAt,
              updatedAt: detail.updatedAt ?? next[index].updatedAt,
              lastActivity: detail.lastActivity ?? next[index].lastActivity,
            };
            return next;
          });
        }
      } catch (error) {
        console.error(error);
      }
    },
    [token],
  );

  const handleUserMessageSubmit = useCallback(async () => {
    if (!token || !selectedUserId) {
      return;
    }
    const user = users.find((u) => u.id === selectedUserId);
    if (!user) {
      setUserMessageError("Kullanıcı bulunamadı.");
      return;
    }
    const trimmed = userMessageForm.message.trim();
    if (trimmed.length < 5) {
      setUserMessageError("Mesajınız en az 5 karakter olmalıdır.");
      return;
    }
    setUserMessageSending(true);
    setUserMessageError(null);
    try {
      // Admin'in kullanıcıya mesaj göndermesi için backend endpoint'i
      const response = await fetch(`${API_BASE}/support-messages/send-to-user`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: user.id,
          department: userMessageForm.department,
          message: trimmed,
        }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(payload?.message ?? "Mesaj gönderilirken bir sorun oluştu.");
      }
      setUserMessageModalOpen(false);
      setUserMessageForm({
        department: "YONETIM",
        message: "",
      });
      // Başarı mesajı göster
      alert("Mesaj başarıyla gönderildi.");
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Mesaj gönderilemedi.";
      setUserMessageError(messageText);
    } finally {
      setUserMessageSending(false);
    }
  }, [token, selectedUserId, users, userMessageForm]);

  const loadUsers = useCallback(async () => {
    if (!token) {
      return;
    }
    setUserLoading(true);
    setUserError(null);
    try {
      const response = await fetch("/api/v1/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error("Kullanıcılar alınamadı");
      }
      const body = (await response.json()) as unknown;
      let list: AdminUser[] = [];
      if (Array.isArray(body)) {
        list = body as AdminUser[];
      } else if (body && typeof body === "object") {
        const payload = body as { users?: unknown; data?: unknown };
        if (Array.isArray(payload.users)) {
          list = payload.users as AdminUser[];
        } else if (Array.isArray(payload.data)) {
          list = payload.data as AdminUser[];
        }
      }
      setUsers(list);
      list.forEach((item) => {
        const hasExpertise =
          item.serviceExpertise &&
          Object.values(item.serviceExpertise).some((entries) => Array.isArray(entries) && entries.length > 0);
        const hasOnlineInfo = Boolean(
          item.isOnline ??
            item.status ??
            item.lastActivity ??
            item.lastLoginAt ??
            item.updatedAt ??
            item.createdAt,
        );
        if (!hasExpertise || !hasOnlineInfo) {
          void fetchUserDetail(item.id);
        }
      });
      setSelectedUserId((prev) => {
        if (prev && list.some((user) => user.id === prev)) {
          return prev;
        }
        return list.length ? list[0]?.id ?? null : null;
      });
    } catch (requestError) {
      console.error(requestError);
      setUserError("Kullanıcılar yüklenirken bir sorun oluştu.");
      setUsers([]);
      setSelectedUserId(null);
    } finally {
      setUserLoading(false);
    }
  }, [token, fetchUserDetail]);

  const loadSupportMessages = useCallback(
    async (departmentOverride?: string) => {
      if (!token) {
        setSupportMessages([]);
        return;
      }
      setSupportLoading(true);
      setSupportError(null);
      try {
        const query =
          departmentOverride && departmentOverride !== "ALL"
            ? `?department=${departmentOverride}`
            : "";
        const response = await fetch(`/api/v1/support-messages${query}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error("Mesajlar alınamadı");
        }
        const payload = (await response.json()) as {
          messages?: Array<{
            id: string;
            department: string;
            message: string;
            attachment?: string | null;
            attachmentName?: string | null;
            status: string;
            createdAt?: string | null;
            from?: { id?: string; name?: string; email?: string };
            replies?: Array<{
              id: string;
              message: string;
              attachment?: string | null;
              attachmentName?: string | null;
              createdAt?: string | null;
              from?: { id?: string; name?: string; email?: string };
            }>;
          }>;
          counts?: {
            total?: Record<string, number>;
            unread?: Record<string, number>;
          };
        };
        const mapped: AdminSupportMessage[] = (payload.messages ?? []).map((item) => ({
          id: item.id,
          department: item.department,
          departmentLabel: getSupportDepartmentLabel(item.department),
          message: item.message,
          attachment: item.attachment ?? null,
          attachmentName: item.attachmentName ?? null,
          status: item.status,
          createdAt: item.createdAt ?? null,
          from: {
            id: item.from?.id ?? "",
            name: item.from?.name ?? "Bilinmeyen Üye",
            email: item.from?.email ?? "",
          },
          replies: (item.replies ?? [])
            .map((reply) => ({
              id: reply.id,
              message: reply.message,
              attachment: reply.attachment ?? null,
              attachmentName: reply.attachmentName ?? null,
              createdAt: reply.createdAt ?? null,
              from: {
                id: reply.from?.id ?? "",
                name: reply.from?.name ?? "Destek Ekibi",
                email: reply.from?.email ?? "",
              },
            }))
            .sort((a, b) => {
              const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
              const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
              return aTime - bTime;
            }),
        }));
        setSupportMessages(mapped);
        setSupportCounts({
          total: payload.counts?.total ?? {},
          unread: payload.counts?.unread ?? {},
        });
        if (mapped.length) {
          setActiveSupportMessageId(mapped[0].id);
        } else {
          setActiveSupportMessageId(null);
        }
      } catch (error) {
        const messageText = error instanceof Error ? error.message : "Mesajlar yüklenemedi.";
        setSupportError(messageText);
        setSupportMessages([]);
      } finally {
        setSupportLoading(false);
      }
    },
    [token],
  );

  const loadFeatureCards = useCallback(async (groupOverride?: string, loadAll?: boolean) => {
    if (!token || !headers) {
      console.warn("loadFeatureCards: token veya headers yok");
      return;
    }
    setCardLoading(true);
    setCardError(null);
    try {
      let url: string;
      if (loadAll && groupOverride) {
        // Seçilen kategoriye göre tüm kartları getir (hem POPULAR hem LIST)
        url = `/api/v1/category-feature-cards/?group=${groupOverride}`;
        console.log("loadFeatureCards: Kategori kartları getiriliyor, group:", groupOverride);
      } else if (loadAll) {
        // Tüm kartları getir (tüm kategoriler)
        url = `/api/v1/category-feature-cards/`;
        console.log("loadFeatureCards: Tüm kartlar getiriliyor");
      } else {
        const groupToUse = groupOverride || selectedCardGroup;
        if (!groupToUse) {
          console.warn("loadFeatureCards: group belirtilmedi");
          setCardLoading(false);
          return;
        }
        url = `/api/v1/category-feature-cards/?group=${groupToUse}&cardType=POPULAR`;
        console.log("loadFeatureCards çağrıldı, group:", groupToUse);
      }
      console.log("API URL:", url);
      const response = await fetch(url, {
        headers,
      });
      console.log("API Response status:", response.status, response.ok);
      if (!response.ok) {
        const errorText = await response.text();
        console.error("API Error:", errorText);
        console.error("API URL:", url);
        throw new Error(`Kartlar alınamadı: ${response.status} - ${errorText}`);
      }
      const payload = (await response.json()) as { cards?: Array<{
        id: string;
        title: string;
        description: string | null;
        imageUrl: string | null;
        order: number;
        categoryGroup: string;
        cardType?: "POPULAR" | "LIST";
      }> };
      console.log("API Response payload:", payload);
      const cards = payload.cards ?? [];
      console.log("Yüklenen kart sayısı:", cards.length);
      setFeatureCards(cards);
      if (groupOverride && !loadAll) {
        setSelectedCardGroup(groupOverride);
      }
    } catch (requestError) {
      console.error("loadFeatureCards hatası:", requestError);
      const errorMessage = requestError instanceof Error ? requestError.message : "Kartlar yüklenirken bir sorun oluştu.";
      setCardError(errorMessage);
      setFeatureCards([]);
    } finally {
      setCardLoading(false);
    }
  }, [token, headers, selectedCardGroup]);
  
  // Debug: editingCard değiştiğinde log
  useEffect(() => {
    console.log("editingCard değişti:", editingCard);
  }, [editingCard]);

  useEffect(() => {
    if (isAuthorized) {
      void loadUsers();
    } else {
      setUsers([]);
      setSelectedUserId(null);
    }
  }, [isAuthorized, loadUsers]);

  useEffect(() => {
    if (!selectedUserId) {
      return;
    }
    const user = users.find((item) => item.id === selectedUserId);
    const hasExpertise =
      user &&
      user.serviceExpertise &&
      Object.values(user.serviceExpertise).some((list) => Array.isArray(list) && list.length > 0);
    const hasOnlineInfo =
      Boolean(
        user &&
          (user.isOnline ??
            user.status ??
            user.lastActivity ??
            user.lastLoginAt ??
            user.updatedAt ??
            user.createdAt),
      );
    if (!hasExpertise || !hasOnlineInfo) {
      void fetchUserDetail(selectedUserId);
    }
  }, [fetchUserDetail, selectedUserId, users]);

  useEffect(() => {
    if (!isAuthorized) {
      return;
    }
    if (activePage === "messages") {
      void loadSupportMessages(supportFilter);
    }
  }, [activePage, isAuthorized, loadSupportMessages, supportFilter]);

  const filteredUsers = useMemo(() => {
    const term = userSearch.trim().toLowerCase();
    if (!term) {
      return users;
    }
    return users.filter((user) => {
      const values = [
        user.email,
        user.profile?.firstName,
        user.profile?.lastName,
        user.profile?.phone,
        user.phone,
      ];
      return values.some((value) => value?.toLowerCase().includes(term));
    });
  }, [userSearch, users]);

  const selectedUser = useMemo(
    () => (selectedUserId ? users.find((user) => user.id === selectedUserId) ?? null : null),
    [selectedUserId, users],
  );

  const handleUserSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setUserSearch(event.target.value);
  }, []);

  const handleUserSelect = useCallback(
    (userId: string) => {
      setSelectedUserId(userId);
      const user = users.find((item) => item.id === userId);
      const hasExpertise =
        user &&
        user.serviceExpertise &&
        Object.values(user.serviceExpertise).some((list) => Array.isArray(list) && list.length > 0);
      const hasOnlineInfo = Boolean(
        user &&
          (user.isOnline ??
            user.status ??
            user.lastActivity ??
            user.lastLoginAt ??
            user.updatedAt ??
            user.createdAt),
      );
      if (!hasExpertise || !hasOnlineInfo) {
        void fetchUserDetail(userId);
      }
    },
    [users, fetchUserDetail],
  );

  const getUserFullName = useCallback((user: AdminUser) => {
    const first = user.profile?.firstName?.trim();
    const last = user.profile?.lastName?.trim();
    if (first || last) {
      return [first, last].filter(Boolean).join(" ");
    }
    return "-";
  }, []);

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    CATEGORY_GROUP_OPTIONS.forEach((option) => {
      map.set(option.value, option.label);
    });
    Object.entries(REGISTER_GROUP_LABEL_MAP).forEach(([key, label]) => {
      map.set(key, label);
    });
    return map;
  }, []);

  const resolveServiceLabel = useCallback(
    (value: string) => {
      const normalized = value.trim();
      return (
        REGISTER_GROUP_LABEL_MAP[normalized] ??
        categoryLabelMap.get(normalized) ??
        CATEGORY_GROUP_LABEL_MAP[normalized as CategoryGroup] ??
        normalized
      );
    },
    [categoryLabelMap],
  );

  const collectFlatServices = useCallback(
    (expertise?: Record<string, string[]> | null, fallbackAreas?: string[] | null) => {
      const list = new Set<string>();
      if (expertise) {
        Object.values(expertise)
          .filter((items) => Array.isArray(items) && items.length > 0)
          .forEach((items) => {
            items
              .filter((item) => typeof item === "string" && item.trim().length)
              .forEach((item) => list.add(resolveServiceLabel(item)));
          });
      }
      if (!list.size && fallbackAreas) {
        fallbackAreas
          .filter((area) => typeof area === "string" && area.trim().length)
          .forEach((area) => list.add(resolveServiceLabel(area)));
      }
      return Array.from(list);
    },
    [resolveServiceLabel],
  );

  const formatExpertise = useCallback(
    (expertise?: Record<string, string[]> | null) => {
      if (!expertise) {
        return "-";
      }
      const entries = Object.entries(expertise).filter(([, list]) => Array.isArray(list) && list.length);
      if (!entries.length) {
        return "-";
      }
      const flatList = collectFlatServices(expertise);
      return flatList.length ? flatList.join(", ") : "-";
    },
    [collectFlatServices],
  );

  const updateIconMap = useCallback(
    (updater: (prev: Record<string, string>) => Record<string, string>) => {
      setIconMap((prev) => {
        const next = updater(prev);
        if (next === prev) {
          return prev;
        }
        if (typeof window !== "undefined") {
          window.localStorage.setItem(ICON_STORAGE_KEY, JSON.stringify(next));
        }
        return next;
      });
    },
    [],
  );

  const applyIconPreview = useCallback(
    (slug: string, icon: string) => {
      const normalized = slug.trim();
      if (!normalized) {
      return;
    }
      updateIconMap((prev) => ({ ...prev, [normalized]: icon }));
    },
    [updateIconMap],
  );

  const upsertIcon = useCallback(
    (slug: string, icon: string) => {
      applyIconPreview(slug, icon);
    },
    [applyIconPreview],
  );

  const removeIcon = useCallback(
    (slug: string) => {
      const normalized = slug.trim();
      if (!normalized) {
      return;
    }
      updateIconMap((prev) => {
        if (!prev[normalized]) {
          return prev;
        }
        const next = { ...prev };
        delete next[normalized];
        return next;
      });
    },
    [updateIconMap],
  );

  const fetchPublicGroups = useCallback(async () => {
    const response = await fetch(`${API_BASE}/job-groups`);
      if (!response.ok) {
      throw new Error("İş grupları alınamadı");
    }
    const data = (await response.json()) as { groups?: JobGroup[] };
    return Array.isArray(data.groups) ? data.groups : [];
  }, []);

  const loadGroups = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (headers) {
        const response = await fetch(`${API_BASE}/admin/job-groups`, { headers });
        if (response.ok) {
          const data = (await response.json()) as { groups?: JobGroup[] };
          const next = Array.isArray(data.groups) ? data.groups : [];
          if (next.length) {
            setGroups(next);
      return next;
          }
        }
      }
      const publicGroups = await fetchPublicGroups();
      setGroups(publicGroups);
      return publicGroups;
    } catch (requestError) {
      console.error(requestError);
      setError("İş grupları yüklenemedi");
      setGroups([]);
      return [] as JobGroup[];
    } finally {
      setLoading(false);
    }
  }, [fetchPublicGroups, headers]);

  const deleteDuplicateServices = useCallback(
    async (services: JobService[]) => {
      if (!headers || !services.length) {
        return false;
      }
      let hadFailure = false;
      for (const service of services) {
        try {
          const response = await fetch(`${API_BASE}/admin/job-services/${service.id}`, {
        method: "DELETE",
            headers,
      });
      if (!response.ok) {
            throw new Error(`Silinemedi: ${service.slug}`);
          }
        } catch (deleteError) {
          console.error(deleteError);
          hadFailure = true;
        }
      }
      if (hadFailure) {
        setServiceError("Yinelenen hizmetler tamamen temizlenemedi.");
      }
      return !hadFailure;
    },
    [headers],
  );

  const loadJobServices = useCallback(
    async (groupOverride?: string, options?: { skipCleanup?: boolean }) => {
      if (!headers) {
        setServiceError("Yönetici oturumu doğrulanamadı.");
        return [] as JobService[];
      }
      const activeGroupSlug = (groupOverride ?? selectedServiceGroup)?.trim();
      if (!activeGroupSlug) {
        setJobServices([]);
        return [] as JobService[];
      }

      // PriceOfferPage ile eşleştirme: grup slug'ını normalize et
      // PriceOfferPage'deki kategori yapısıyla uyumlu olması için
      const normalizedGroupSlug = activeGroupSlug.toLowerCase().trim();
      
      // CategoryGroup key'lerini slug'a çevir (TEMIZLIK -> temizlik, OZEL_DERS -> ozel-ders, etc.)
      const categoryGroupSlugMap: Record<string, string> = {
        temizlik: "temizlik",
        tadilat: "tadilat",
        nakliyat: "nakliyat",
        transfer: "transfer",
        tamirat: "tamirat",
        "ozel-ders": "ozel-ders",
        ozel_ders: "ozel-ders", // alt çizgi desteği
        organizasyon: "organizasyon",
        diger: "diger",
      };
      
      const finalGroupSlug = categoryGroupSlugMap[normalizedGroupSlug] ?? normalizedGroupSlug;

    setServiceLoading(true);
      setServiceError(null);
    try {
      const params = new URLSearchParams();
        params.set("group", finalGroupSlug);
        if (serviceSearch.trim().length) {
          params.set("search", serviceSearch.trim());
        }
        if (serviceStatus !== "all") {
          params.set("published", serviceStatus === "active" ? "active" : "inactive");
        }
        const response = await fetch(`${API_BASE}/admin/job-services?${params.toString()}`, { headers });
      if (!response.ok) {
          throw new Error("Hizmetler alınamadı");
        }
        const data = (await response.json()) as { services?: JobService[] };
        const list = Array.isArray(data.services) ? data.services : [];
        if (!options?.skipCleanup) {
          const duplicates = findDuplicateServices(list).filter((item) => isAutoDuplicateSlug(item.slug));
          if (duplicates.length) {
            const cleaned = await deleteDuplicateServices(duplicates);
            if (cleaned) {
              return loadJobServices(activeGroupSlug, { skipCleanup: true });
            }
          }
        }
        setJobServices(list);
        if (activeGroupSlug) {
          loadedServiceGroupsRef.current.add(activeGroupSlug);
        }
        return list;
      } catch (requestError) {
        console.error(requestError);
        setServiceError("Hizmetler yüklenemedi");
        setJobServices([]);
        return [] as JobService[];
      } finally {
      setServiceLoading(false);
      }
    },
    [deleteDuplicateServices, headers, selectedServiceGroup, serviceSearch, serviceStatus],
  );

  useEffect(() => {
    if (isAuthorized && (activePage === "categories" || activePage === "services")) {
      void loadGroups();
    }
  }, [activePage, isAuthorized, loadGroups]);

  // Footer sections'ı yükle
  useEffect(() => {
    if (activePage === "footer" && footerSections.length === 0) {
      // Önce draft'ı kontrol et
      const draft = loadDraft("footer", null);
      if (draft && draft.data.sections) {
        setFooterSections(draft.data.sections as FooterSection[]);
      } else {
        setFooterSections(getFooterSections());
      }
    }
  }, [activePage, footerSections.length]);

  // Footer değişikliklerini draft'a kaydet
  useEffect(() => {
    if (activePage === "footer" && footerSections.length > 0) {
      saveDraft("footer", null, { sections: footerSections });
    }
  }, [activePage, footerSections]);

  useEffect(() => {
    if (!groups.length) {
      return;
    }
    setSelectedServiceGroup((prev) => {
      if (prev && groups.some((group) => group.slug === prev)) {
        return prev;
    }
      return groups[0]?.slug ?? "";
    });
  }, [groups]);

  useEffect(() => {
    if (!selectedServiceGroup) {
      return;
    }
    setServiceForm((prev) => {
      if (prev.id || prev.groupSlug === selectedServiceGroup) {
          return prev;
        }
      return { ...prev, groupSlug: selectedServiceGroup };
    });
  }, [selectedServiceGroup]);

  useEffect(() => {
    if (!isAuthorized || activePage !== "services") {
      return;
    }
    if (!selectedServiceGroup) {
      return;
    }
    void loadJobServices(selectedServiceGroup);
  }, [activePage, isAuthorized, loadJobServices, selectedServiceGroup]);

  useEffect(() => {
    if (!isAuthorized || activePage !== "services") {
      return;
    }
    if (!selectedServiceGroup) {
      return;
    }
    const timer = window.setTimeout(() => {
      void loadJobServices(selectedServiceGroup);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [activePage, isAuthorized, loadJobServices, selectedServiceGroup, serviceSearch, serviceStatus]);

  const handleSelect = (group: JobGroup) => {
    const groupId = Number.isFinite(group.id) ? group.id : null;
    // Önce draft'ı kontrol et
    const draft = loadDraft("category", groupId?.toString() || null);
    const baseForm = {
      id: groupId,
      name: group.name,
      slug: group.slug,
      description: group.description ?? "",
      orderNo: String(group.orderNo ?? 100),
      isActive: group.isActive,
      icon: iconMap[group.slug] ?? DEFAULT_ICON,
    };
    // Draft varsa onu kullan, yoksa orijinal formu kullan
    setForm(draft ? (draft.data as JobGroupFormState) : baseForm);
    setIconPickerOpen(false);
  };

  const handleReset = () => {
    // Draft'ı da temizle
    clearDraft("category", form.id?.toString() || null);
    setForm(INITIAL_FORM);
    setIconPickerOpen(false);
  };

  const handleChange = (value: Partial<JobGroupFormState>) => {
    setForm((prev) => {
      const next = { ...prev, ...value };
      // Değişiklikleri draft'a kaydet
      saveDraft("category", prev.id?.toString() || null, next);
      return next;
    });
  };

  const handleSlugChange = useCallback(
    (nextSlug: string) => {
      setForm((prev) => {
        const prevSlug = prev.slug.trim();
        const normalizedNext = nextSlug.trim();
        if (prevSlug && prevSlug !== normalizedNext) {
          removeIcon(prevSlug);
        }
        if (normalizedNext && prev.icon && prev.icon !== DEFAULT_ICON) {
          applyIconPreview(normalizedNext, prev.icon);
        }
        const next = { ...prev, slug: nextSlug };
        // Değişiklikleri draft'a kaydet
        saveDraft("category", prev.id?.toString() || null, next);
        return next;
      });
    },
    [applyIconPreview, removeIcon],
  );

  const handleSubmit = async () => {
    if (!headers) {
      return;
    }
    if (!form.name.trim()) {
      setError("Kategori adı zorunludur");
      return;
    }
    if (!form.slug.trim()) {
      setError("Slug alanı zorunludur");
      return;
    }

    // Onay iste
    if (!window.confirm("Değişiklikleri kaydetmek istediğinize emin misiniz?")) {
      return;
    }

    setSaving(true);
    setError(null);

    const normalizedSlug = normalizeSlug(form.slug) || normalizeSlug(form.name) || form.slug.trim();
    const payload = {
      name: form.name.trim(),
      slug: normalizedSlug,
      description: form.description.trim() || null,
      orderNo: Number.parseInt(form.orderNo, 10) || 100,
      isActive: form.isActive,
    };

    const requestInit: RequestInit = {
      method: form.id ? "PUT" : "POST",
      headers,
      body: JSON.stringify(payload),
    };

    const url = form.id ? `${API_BASE}/admin/job-groups/${form.id}` : `${API_BASE}/admin/job-groups`;

    try {
      const response = await fetch(url, requestInit);
      if (!response.ok) {
        throw new Error("Kayıt başarısız");
      }
      const data = (await response.json()) as { group?: JobGroup };
      const persistedSlug = data.group?.slug ?? normalizedSlug;
      upsertIcon(persistedSlug, form.icon);
      // Draft'ı temizle
      clearDraft("category", form.id?.toString() || null);
      setForm(INITIAL_FORM);
      await loadGroups();
    } catch (requestError) {
      console.error(requestError);
      setError("Kategori kaydedilemedi");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (group: JobGroup) => {
    if (!group.id || !headers) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/admin/job-groups/${group.id}/toggle`, {
        method: "POST",
        headers,
      });
      if (!response.ok) {
        throw new Error("Durum güncellenemedi");
      }
      await loadGroups();
    } catch (requestError) {
      console.error(requestError);
      setError("Durum değiştirilemedi");
    }
  };

  const handleDelete = async (group: JobGroup) => {
    if (!group.id || !headers) {
      return;
    }
    if (!window.confirm(`"${group.name}" kategorisini silmek istediğinize emin misiniz?`)) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/admin/job-groups/${group.id}`, {
          method: "DELETE",
        headers,
      });
      if (!response.ok) {
        throw new Error("Silme işlemi başarısız");
      }
      if (form.id === group.id) {
        setForm(INITIAL_FORM);
      }
      removeIcon(group.slug);
      await loadGroups();
    } catch (requestError) {
      console.error(requestError);
      setError("Kategori silinemedi");
    }
  };

  const activeCount = useMemo(() => groups.filter((group) => group.isActive).length, [groups]);
  const servicePublishedCount = useMemo(
    () => jobServices.filter((service) => service.isPublished).length,
    [jobServices],
  );

  const handleServiceChange = (value: Partial<JobServiceFormState>) => {
    setServiceForm((prev) => {
      const next = { ...prev, ...value };
      // Değişiklikleri draft'a kaydet
      saveDraft("service", prev.id?.toString() || null, next);
      return next;
    });
  };

  const handleServiceReset = useCallback(() => {
    // Draft'ı da temizle
    clearDraft("service", serviceForm.id?.toString() || null);
    setServiceForm(buildInitialServiceForm(selectedServiceGroup));
    setServiceError(null);
  }, [selectedServiceGroup, serviceForm.id]);

  const handleServiceSelect = (service: JobService) => {
    const groupSlug = service.group.slug;
    setSelectedServiceGroup(groupSlug);
    const serviceId = Number.isFinite(service.id) ? service.id : null;
    // Önce draft'ı kontrol et
    const draft = loadDraft("service", serviceId?.toString() || null);
    const baseForm = {
      id: serviceId,
      name: service.name,
      slug: service.slug,
      description: service.description ?? "",
      icon: service.icon ?? "",
      templateKey: service.templateKey ?? "",
      fieldsSchema: stringifyFieldsSchema(service.fieldsSchema),
      isPublished: Boolean(service.isPublished),
      groupSlug,
    };
    // Draft varsa onu kullan, yoksa orijinal formu kullan
    setServiceForm(draft ? (draft.data as JobServiceFormState) : baseForm);
    setServiceError(null);
  };

  const handleServiceSubmit = async () => {
    if (!headers) {
      return;
    }
    if (!serviceForm.name.trim()) {
      setServiceError("Hizmet adı zorunludur.");
      return;
    }

    // Onay iste
    if (!window.confirm("Değişiklikleri kaydetmek istediğinize emin misiniz?")) {
      return;
    }
    const normalizedGroup = serviceForm.groupSlug || selectedServiceGroup;
    if (!normalizedGroup) {
      setServiceError("Lütfen bir kategori seçin.");
      return;
    }

    let parsedSchema: unknown[] = [];
    try {
      parsedSchema = parseFieldsSchemaInput(serviceForm.fieldsSchema);
    } catch (schemaError) {
      setServiceError((schemaError as Error).message);
      return;
    }

    const payload: Record<string, unknown> = {
      name: serviceForm.name.trim(),
      groupSlug: normalizedGroup,
      isPublished: serviceForm.isPublished,
      fieldsSchema: parsedSchema,
    };
    if (serviceForm.slug.trim().length) {
      payload.slug = slugify(serviceForm.slug);
    }
    if (!serviceForm.slug.trim().length && !serviceForm.id) {
      payload.slug = slugify(serviceForm.name);
    }
    if (serviceForm.description.trim().length) {
      payload.description = serviceForm.description.trim();
    } else if (serviceForm.id) {
      payload.description = "";
    }
    if (serviceForm.icon.trim().length) {
      payload.icon = serviceForm.icon.trim();
    } else if (serviceForm.id) {
      payload.icon = "";
    }
    if (serviceForm.templateKey.trim().length) {
      payload.templateKey = serviceForm.templateKey.trim();
    } else if (serviceForm.id) {
      payload.templateKey = "";
    }

    setServiceSaving(true);
    setServiceError(null);
    try {
      const method = serviceForm.id ? "PUT" : "POST";
      const url = serviceForm.id
        ? `${API_BASE}/admin/job-services/${serviceForm.id}`
        : `${API_BASE}/admin/job-services`;
      const response = await fetch(url, {
        method,
        headers,
            body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error("Hizmet kaydedilemedi");
      }
      await loadJobServices(normalizedGroup);
      // Draft'ı temizle
      clearDraft("service", serviceForm.id?.toString() || null);
      handleServiceReset();
    } catch (requestError) {
      console.error(requestError);
      setServiceError("Hizmet kaydedilemedi.");
    } finally {
      setServiceSaving(false);
    }
  };

  const handleServiceToggle = async (service: JobService) => {
    if (!headers) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/admin/job-services/${service.id}/toggle`, {
        method: "POST",
        headers,
      });
      if (!response.ok) {
        throw new Error("Durum güncellenemedi");
      }
      await loadJobServices(service.group.slug);
    } catch (requestError) {
      console.error(requestError);
      setServiceError("Durum değiştirilemedi.");
    }
  };

  const handleServiceDelete = async (service: JobService) => {
    if (!headers) {
      return;
    }
    if (!window.confirm(`"${service.name}" hizmetini silmek istediğinize emin misiniz?`)) {
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/admin/job-services/${service.id}`, {
          method: "DELETE",
        headers,
      });
      if (!response.ok) {
        throw new Error("Silme işlemi başarısız");
      }
      if (serviceForm.id === service.id) {
        handleServiceReset();
      }
      await loadJobServices(service.group.slug);
    } catch (requestError) {
      console.error(requestError);
      setServiceError("Hizmet silinemedi.");
    }
  };

  const handleSeedServices = useCallback(async () => {
    if (!headers) {
        return;
      }
    if (!selectedServiceGroup || !missingPresetNames.length) {
        return;
      }
    if (seededServiceGroupsRef.current.has(selectedServiceGroup)) {
        return;
      }
    setServiceSeederRunning(true);
    try {
      for (const name of missingPresetNames) {
        const response = await fetch(`${API_BASE}/admin/job-services`, {
            method: "POST",
          headers,
          body: JSON.stringify({
            name,
            slug: slugify(name),
            groupSlug: selectedServiceGroup,
            isPublished: true,
            fieldsSchema: [],
          }),
        });
          if (!response.ok) {
          throw new Error(`"${name}" hizmeti eklenemedi.`);
        }
      }
      seededServiceGroupsRef.current.add(selectedServiceGroup);
      await loadJobServices(selectedServiceGroup);
    } catch (requestError) {
      console.error(requestError);
      setServiceError("Hazır hizmetler eklenemedi.");
      } finally {
      setServiceSeederRunning(false);
    }
  }, [headers, loadJobServices, missingPresetNames, selectedServiceGroup]);

  useEffect(() => {
    if (!isAuthorized || activePage !== "services") {
      return;
    }
    if (!selectedServiceGroup || !servicePresets.length) {
      return;
    }
    if (!loadedServiceGroupsRef.current.has(selectedServiceGroup)) {
        return;
      }
    if (!missingPresetNames.length || isServiceSeederRunning) {
      return;
    }
    void handleSeedServices();
  }, [
    activePage,
    handleSeedServices,
    isAuthorized,
    isServiceSeederRunning,
    missingPresetNames,
    selectedServiceGroup,
    servicePresets,
  ]);

  // Dashboard istatistikleri için state
  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    totalProviders: 0,
    totalCustomers: 0,
    totalRequests: 0,
    totalOffers: 0,
    pendingOffers: 0,
    approvedOffers: 0,
    totalCategories: 0,
    totalServices: 0,
  });
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  // Dashboard verilerini yükle
  const loadDashboardStats = useCallback(async () => {
    if (!token) return;
    setDashboardLoading(true);
    setDashboardError(null);
    try {
      // Backend'den dashboard istatistiklerini al
      console.log("📊 Loading dashboard stats from:", `${API_BASE}/stats/dashboard`);
      const statsResponse = await fetch(`${API_BASE}/stats/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("📊 Dashboard stats response status:", statsResponse.status);
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        console.log("📊 Dashboard stats data received:", statsData);
        setDashboardStats({
          totalUsers: statsData.totalUsers || 0,
          totalProviders: statsData.totalProviders || 0,
          totalCustomers: statsData.totalCustomers || 0,
          totalCategories: statsData.totalCategories || 0,
          totalServices: statsData.totalServices || 0,
          totalRequests: statsData.totalRequests || 0,
          totalOffers: statsData.totalOffers || 0,
          pendingOffers: statsData.pendingOffers || 0,
          approvedOffers: 0, // Bu bilgi stats'da yok, gerekirse eklenebilir
        });
      } else {
        const errorText = await statsResponse.text();
        console.error("❌ Dashboard stats endpoint failed:", statsResponse.status, errorText);
        // Fallback: Eski yöntemle yükle
        console.warn("Dashboard stats endpoint failed, using fallback method");
        
        // Kullanıcı istatistikleri
        const usersResponse = await fetch(`${API_BASE}/admin/users?pageSize=1000`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          const totalUsers = usersData.total || 0;
          const usersList = Array.isArray(usersData.users) ? usersData.users : (usersData?.users || usersData?.data || []);
          const totalProviders = usersList.filter((u: AdminUser) => u.role === "PROVIDER").length;
          const totalCustomers = usersList.filter((u: AdminUser) => u.role === "CUSTOMER").length;
          
          // İlan istatistikleri
          try {
            const requestsResponse = await fetch(`${API_BASE}/quote-requests`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (requestsResponse.ok) {
              const requestsData = await requestsResponse.json();
              const requestsList = Array.isArray(requestsData) ? requestsData : (requestsData?.requests || requestsData?.data || requestsData?.quoteRequests || []);
              setDashboardStats((prev) => ({
                ...prev,
                totalRequests: requestsList.length,
              }));
            }
          } catch (error) {
            console.error("İlan istatistikleri yüklenemedi:", error);
          }
          
          // Teklif istatistikleri
          try {
            const offersResponse = await fetch(`${API_BASE}/offers`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (offersResponse.ok) {
              const offersData = await offersResponse.json();
              const offersList = Array.isArray(offersData) ? offersData : (offersData?.offers || offersData?.data || []);
              const pendingOffers = offersList.filter((o: any) => o.status === "PENDING" || o.status === "QUEUED" || o.status === "UNDER_REVIEW").length;
              const approvedOffers = offersList.filter((o: any) => o.status === "APPROVED").length;
              setDashboardStats((prev) => ({
                ...prev,
                totalOffers: offersList.length,
                pendingOffers,
                approvedOffers,
              }));
            }
          } catch (error) {
            console.error("Teklif istatistikleri yüklenemedi:", error);
          }
          
          setDashboardStats((prev) => ({
            ...prev,
            totalUsers,
            totalProviders,
            totalCustomers,
            totalCategories: groups.length,
            totalServices: jobServices.length,
          }));
        }
      }
    } catch (error) {
      console.error(error);
      setDashboardError("İstatistikler yüklenemedi");
    } finally {
      setDashboardLoading(false);
    }
  }, [token, groups.length, jobServices.length]);

  useEffect(() => {
    if (activePage === "dashboard" && isAuthorized) {
      void loadDashboardStats();
    }
  }, [activePage, isAuthorized, loadDashboardStats]);

  // Form Editor: Hizmet seçildiğinde fieldsSchema'yı yükle
  useEffect(() => {
    if (formEditorService) {
      const selectedServiceData = jobServices.find((service) => service.id === formEditorService);
      if (selectedServiceData?.fieldsSchema) {
        try {
          const schemaStr = typeof selectedServiceData.fieldsSchema === 'string'
            ? selectedServiceData.fieldsSchema
            : JSON.stringify(selectedServiceData.fieldsSchema, null, 2);
          setFormEditorFields(schemaStr);
        } catch (error) {
          console.error("Fields schema parse error:", error);
          setFormEditorFields("");
        }
      } else {
        setFormEditorFields("");
      }
    } else {
      setFormEditorFields("");
    }
  }, [formEditorService, jobServices]);

  const renderDashboardPage = () => (
    <div className="admin-section">
      <div className="admin-card-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "20px", marginBottom: "24px" }}>
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Toplam Kullanıcı</h3>
          </div>
          <div className="admin-card__content">
            <div style={{ fontSize: "32px", fontWeight: "bold", color: "#3b82f6" }}>
              {dashboardLoading ? "..." : dashboardStats.totalUsers}
            </div>
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Hizmet Sağlayıcı</h3>
          </div>
          <div className="admin-card__content">
            <div style={{ fontSize: "32px", fontWeight: "bold", color: "#10b981" }}>
              {dashboardLoading ? "..." : dashboardStats.totalProviders}
            </div>
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Müşteri</h3>
          </div>
          <div className="admin-card__content">
            <div style={{ fontSize: "32px", fontWeight: "bold", color: "#8b5cf6" }}>
              {dashboardLoading ? "..." : dashboardStats.totalCustomers}
            </div>
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Toplam Kategori</h3>
          </div>
          <div className="admin-card__content">
            <div style={{ fontSize: "32px", fontWeight: "bold", color: "#f59e0b" }}>
              {dashboardLoading ? "..." : dashboardStats.totalCategories}
            </div>
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Toplam Hizmet</h3>
          </div>
          <div className="admin-card__content">
            <div style={{ fontSize: "32px", fontWeight: "bold", color: "#ef4444" }}>
              {dashboardLoading ? "..." : dashboardStats.totalServices}
            </div>
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Toplam İlan</h3>
          </div>
          <div className="admin-card__content">
            <div style={{ fontSize: "32px", fontWeight: "bold", color: "#06b6d4" }}>
              {dashboardLoading ? "..." : dashboardStats.totalRequests}
            </div>
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Toplam Teklif</h3>
          </div>
          <div className="admin-card__content">
            <div style={{ fontSize: "32px", fontWeight: "bold", color: "#14b8a6" }}>
              {dashboardLoading ? "..." : dashboardStats.totalOffers}
            </div>
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Bekleyen Teklifler</h3>
          </div>
          <div className="admin-card__content">
            <div style={{ fontSize: "32px", fontWeight: "bold", color: "#f97316" }}>
              {dashboardLoading ? "..." : dashboardStats.pendingOffers}
            </div>
          </div>
        </div>
      </div>

      {dashboardError && (
        <div className="admin-card" style={{ background: "#fee2e2", color: "#dc2626", padding: "16px", borderRadius: "8px" }}>
          {dashboardError}
        </div>
      )}

      {dashboardLoading && (
        <div className="admin-card">
          <div className="admin-card__content">
            <p>İstatistikler yükleniyor...</p>
          </div>
        </div>
      )}
    </div>
  );

  // Teklif Yönetimi state'leri
  const [offers, setOffers] = useState<any[]>([]);
  const [offersLoading, setOffersLoading] = useState(false);
  const [offersError, setOffersError] = useState<string | null>(null);
  const [offersFilter, setOffersFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "DECLINED">("ALL");
  const [selectedOfferDetail, setSelectedOfferDetail] = useState<any | null>(null);
  const [offerDetailLoading, setOfferDetailLoading] = useState(false);
  const [requestOffers, setRequestOffers] = useState<any[]>([]);
  
  // Kullanıcı Profil Modal state'leri
  const [userProfileModal, setUserProfileModal] = useState<{
    userId: string;
    userName: string;
    userEmail: string;
  } | null>(null);
  const [userProfileData, setUserProfileData] = useState<any | null>(null);
  const [userProfileLoading, setUserProfileLoading] = useState(false);
  const [userProfileError, setUserProfileError] = useState<string | null>(null);
  const [avatarZoomOpen, setAvatarZoomOpen] = useState(false);

  const loadOffers = useCallback(async () => {
    if (!token) return;
    setOffersLoading(true);
    setOffersError(null);
    try {
      const response = await fetch(`${API_BASE}/offers`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error("Teklifler yüklenemedi");
      }
      const data = await response.json();
      const offersList = Array.isArray(data) ? data : (data?.offers || data?.data || []);
      setOffers(offersList);
    } catch (error) {
      console.error(error);
      setOffersError("Teklifler yüklenemedi");
    } finally {
      setOffersLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (activePage === "offers" && isAuthorized) {
      void loadOffers();
    }
  }, [activePage, isAuthorized, loadOffers]);

  const handleOfferApprove = useCallback(async (offerId: string) => {
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE}/offers/${offerId}/review`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "APPROVED" }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Teklif onaylanamadı");
      }
      setOffersError(null);
      await loadOffers();
    } catch (error) {
      console.error(error);
      setOffersError(error instanceof Error ? error.message : "Teklif onaylanamadı");
    }
  }, [token, loadOffers]);

  const handleOfferDecline = useCallback(async (offerId: string) => {
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE}/offers/${offerId}/review`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "DECLINED" }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || "Teklif reddedilemedi");
      }
      setOffersError(null);
      await loadOffers();
      // Eğer modal açıksa, teklifleri yeniden yükle
      if (selectedOfferDetail?.request?.id || selectedOfferDetail?.requestId) {
        await loadRequestOffers(selectedOfferDetail.request?.id || selectedOfferDetail.requestId);
      }
    } catch (error) {
      console.error(error);
      setOffersError(error instanceof Error ? error.message : "Teklif reddedilemedi");
    }
  }, [token, loadOffers, selectedOfferDetail]);

  const loadRequestOffers = useCallback(async (requestId: string) => {
    if (!token || !requestId) return;
    try {
      const response = await fetch(`${API_BASE}/offers/request/${requestId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        const offersList = Array.isArray(data) ? data : (data?.offers || data?.data || []);
        setRequestOffers(offersList);
      }
    } catch (error) {
      console.error("İlan teklifleri yüklenemedi:", error);
    }
  }, [token]);

  const handleOfferRowClick = useCallback(async (offer: any) => {
    const requestId = offer.request?.id || offer.requestId;
    if (!requestId) return;
    
    setOfferDetailLoading(true);
    setSelectedOfferDetail(offer);
    
    try {
      // İlana ait tüm teklifleri yükle
      await loadRequestOffers(requestId);
      
      // Eğer quoteRequest bilgileri yoksa, request'ten quoteRequest'i yükle
      if (offer.request && !offer.request.quoteRequests && offer.request.quoteRequests === undefined) {
        try {
          // ServiceRequest'ten quoteRequest'i bul
          const quoteRequestResponse = await fetch(`${API_BASE}/quote-requests?serviceRequestId=${requestId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (quoteRequestResponse.ok) {
            const quoteData = await quoteRequestResponse.json();
            const quoteRequests = Array.isArray(quoteData) ? quoteData : (quoteData?.quoteRequests || quoteData?.data || []);
            if (quoteRequests.length > 0) {
              setSelectedOfferDetail((prev: any) => ({
                ...prev,
                request: {
                  ...prev.request,
                  quoteRequests: quoteRequests,
                },
              }));
            }
          }
        } catch (quoteError) {
          console.error("QuoteRequest bilgileri yüklenemedi:", quoteError);
        }
      }
    } catch (error) {
      console.error("İlan detayları yüklenemedi:", error);
    } finally {
      setOfferDetailLoading(false);
    }
  }, [loadRequestOffers, token]);

  // Kullanıcı profil bilgilerini yükle
  const loadUserProfile = useCallback(async (userId: string) => {
    if (!token || !userId) return;
    setUserProfileLoading(true);
    setUserProfileError(null);
    try {
      const response = await fetch(`${API_BASE}/users/${userId}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error("Profil yüklenemedi");
      }
      const data = await response.json();
      setUserProfileData(data);
    } catch (error) {
      console.error("Profil yükleme hatası:", error);
      setUserProfileError(error instanceof Error ? error.message : "Profil yüklenemedi");
    } finally {
      setUserProfileLoading(false);
    }
  }, [token]);

  // Kullanıcı ismine tıklanınca profil modal'ını aç
  const handleUserNameClick = useCallback((userId: string, userName: string, userEmail: string) => {
    setUserProfileModal({ userId, userName, userEmail });
    setUserProfileData(null);
    setUserProfileError(null);
    loadUserProfile(userId);
  }, [loadUserProfile]);

  const renderOffersPage = () => {
    const filteredOffers = offersFilter === "ALL" 
      ? offers 
      : offers.filter((offer: any) => offer.status === offersFilter);

    return (
      <div className="admin-section">
        <div className="admin-section__filters">
          <label>
            <span>Durum</span>
            <select
              className="admin-select"
              value={offersFilter}
              onChange={(e) => setOffersFilter(e.target.value as typeof offersFilter)}
            >
              <option value="ALL">Tümü</option>
              <option value="PENDING">Bekleyen</option>
              <option value="APPROVED">Onaylanan</option>
              <option value="DECLINED">Reddedilen</option>
            </select>
          </label>
          <button
            type="button"
            className="admin-button"
            onClick={() => loadOffers()}
            disabled={offersLoading}
          >
            {offersLoading ? "Yükleniyor..." : "Yenile"}
          </button>
        </div>

        {offersLoading ? (
          <div className="admin-card">
            <p>Teklifler yükleniyor...</p>
          </div>
        ) : offersError ? (
          <div className="admin-card" style={{ background: "#fee2e2", color: "#dc2626", padding: "16px", borderRadius: "8px" }}>
            {offersError}
          </div>
        ) : filteredOffers.length === 0 ? (
          <div className="admin-card">
            <p>Henüz teklif bulunmuyor.</p>
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Hizmet Sağlayıcı</th>
                  <th>İlan Veren</th>
                  <th>İlan</th>
                  <th>İlan Fiyatı</th>
                  <th>Teklif Fiyatı</th>
                  <th>Durum</th>
                  <th>Tarih</th>
                  <th>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {filteredOffers.map((offer: any) => {
                  const providerName = offer.provider?.profile 
                    ? `${offer.provider.profile.firstName || ""} ${offer.provider.profile.lastName || ""}`.trim() || offer.provider.email
                    : offer.provider?.email || "-";
                  const customerName = offer.request?.customer?.profile 
                    ? `${offer.request.customer.profile.firstName || ""} ${offer.request.customer.profile.lastName || ""}`.trim() || offer.request.customer.email
                    : offer.request?.customer?.email || offer.customer?.email || "-";
                  const requestTitle = offer.request?.title || offer.requestDetails?.title || "-";
                  const requestPrice = offer.request?.offerPrice || offer.requestDetails?.offerPrice || null;
                  // amount Decimal tipinde olabilir, toNumber() ile dönüştür
                  let offerPrice = null;
                  if (offer.amount) {
                    if (typeof offer.amount === 'object' && offer.amount !== null && 'toNumber' in offer.amount) {
                      offerPrice = (offer.amount as any).toNumber();
                    } else if (typeof offer.amount === 'number') {
                      offerPrice = offer.amount;
                    } else if (typeof offer.amount === 'string') {
                      offerPrice = parseFloat(offer.amount);
                    }
                  } else if (offer.price) {
                    if (typeof offer.price === 'object' && offer.price !== null && 'toNumber' in offer.price) {
                      offerPrice = (offer.price as any).toNumber();
                    } else if (typeof offer.price === 'number') {
                      offerPrice = offer.price;
                    } else if (typeof offer.price === 'string') {
                      offerPrice = parseFloat(offer.price);
                    }
                  }
                  return (
                    <tr 
                      key={offer.id}
                      style={{ cursor: "pointer" }}
                      onClick={(e) => {
                        // Butonlara tıklama durumunda modal açılmasın
                        if ((e.target as HTMLElement).closest('button')) {
                          return;
                        }
                        handleOfferRowClick(offer);
                      }}
                    >
                      <td>{providerName}</td>
                      <td>{customerName}</td>
                      <td>{requestTitle}</td>
                      <td>{requestPrice ? `$${typeof requestPrice === 'object' && requestPrice !== null && 'toNumber' in requestPrice ? requestPrice.toNumber() : Number(requestPrice)}` : "-"}</td>
                      <td>{offerPrice !== null && !isNaN(offerPrice) ? `$${offerPrice.toFixed(2)}` : "-"}</td>
                      <td>
                        <span className={`badge badge--${offer.status === "APPROVED" ? "success" : offer.status === "DECLINED" ? "danger" : "warning"}`}>
                          {offer.status === "APPROVED" ? "Onaylandı" : offer.status === "DECLINED" ? "Reddedildi" : offer.status === "PENDING" ? "Bekliyor" : offer.status || "-"}
                        </span>
                      </td>
                      <td>{formatDate(offer.createdAt)}</td>
                      <td>
                        <div className="admin-button-group" onClick={(e) => e.stopPropagation()}>
                          {offer.status === "PENDING" && (
                            <>
                              <button
                                type="button"
                                className="admin-button success"
                                onClick={() => handleOfferApprove(offer.id)}
                              >
                                Onayla
                              </button>
                              <button
                                type="button"
                                className="admin-button danger"
                                onClick={() => handleOfferDecline(offer.id)}
                              >
                                Reddet
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      {/* İlan Detay Modal */}
      {selectedOfferDetail && (
        <div
          className="admin-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="offerDetailTitle"
          onClick={() => {
            setSelectedOfferDetail(null);
            setRequestOffers([]);
          }}
        >
          <div
            className="admin-modal-content"
            style={{
              background: "white",
              padding: "24px",
              borderRadius: "8px",
              maxWidth: "900px",
              width: "90%",
              maxHeight: "90vh",
              overflow: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
              <h2 id="offerDetailTitle" style={{ marginTop: 0 }}>İlan Detayları ve Teklifler</h2>
              <button
                type="button"
                className="admin-button tertiary"
                onClick={() => {
                  setSelectedOfferDetail(null);
                  setRequestOffers([]);
                }}
                style={{ padding: "8px 16px" }}
              >
                ✕
              </button>
            </div>

            {offerDetailLoading ? (
              <div style={{ padding: "20px", textAlign: "center" }}>
                <p>Yükleniyor...</p>
              </div>
            ) : (
              <>
                {/* İlan Bilgileri */}
                <div className="admin-card" style={{ marginBottom: "24px" }}>
                  <div className="admin-card__header">
                    <h3>İlan Bilgileri</h3>
                  </div>
                  <div className="admin-card__content">
                    <div style={{ display: "grid", gap: "16px" }}>
                <div>
                        <strong>İlan Başlığı:</strong> {selectedOfferDetail?.request?.title || selectedOfferDetail?.requestDetails?.title || "-"}
                </div>
                      {/* İlan Numarası (Tracking Code) */}
                      {(selectedOfferDetail?.request?.quoteRequests?.[0]?.trackingCode || 
                        selectedOfferDetail?.requestDetails?.trackingCode ||
                        selectedOfferDetail?.trackingCode) && (
                        <div>
                          <strong>İlan Numarası (Takip Kodu):</strong> {
                            selectedOfferDetail?.request?.quoteRequests?.[0]?.trackingCode || 
                            selectedOfferDetail?.requestDetails?.trackingCode ||
                            selectedOfferDetail?.trackingCode ||
                            "-"
                          }
                        </div>
                      )}
                      {/* İlan ID */}
                      {(selectedOfferDetail?.request?.id || selectedOfferDetail?.requestId) && (
                        <div>
                          <strong>İlan ID:</strong> {selectedOfferDetail?.request?.id || selectedOfferDetail?.requestId || "-"}
                        </div>
                      )}
                      {/* İlan Veren Bilgileri */}
                      {selectedOfferDetail?.request?.customer && (
                        <div style={{ padding: "12px", background: "#eff6ff", borderRadius: "6px", marginTop: "8px" }}>
                          <strong style={{ display: "block", marginBottom: "8px" }}>İlan Veren:</strong>
                          <div>
                            <strong>Ad Soyad:</strong> {
                              selectedOfferDetail.request.customer.id ? (
                                <span
                                  style={{ cursor: "pointer", color: "#3b82f6", textDecoration: "underline" }}
                                  onClick={() => {
                                    const customerName = selectedOfferDetail.request.customer.profile 
                                      ? `${selectedOfferDetail.request.customer.profile.firstName || ""} ${selectedOfferDetail.request.customer.profile.lastName || ""}`.trim() || "-"
                                      : "-";
                                    handleUserNameClick(
                                      selectedOfferDetail.request.customer.id,
                                      customerName,
                                      selectedOfferDetail.request.customer.email || ""
                                    );
                                  }}
                                >
                                  {selectedOfferDetail.request.customer.profile 
                                    ? `${selectedOfferDetail.request.customer.profile.firstName || ""} ${selectedOfferDetail.request.customer.profile.lastName || ""}`.trim() || "-"
                                    : "-"}
                                </span>
                              ) : (
                                selectedOfferDetail.request.customer.profile 
                                  ? `${selectedOfferDetail.request.customer.profile.firstName || ""} ${selectedOfferDetail.request.customer.profile.lastName || ""}`.trim() || "-"
                                  : "-"
                              )
                            }
                          </div>
                          <div>
                            <strong>E-posta:</strong> {selectedOfferDetail.request.customer.email || "-"}
                          </div>
                          {selectedOfferDetail.request.customer.profile?.phone && (
                            <div>
                              <strong>Telefon:</strong> {selectedOfferDetail.request.customer.profile.phone}
                            </div>
                          )}
                        </div>
                      )}
                      {/* İlan Fiyatı */}
                      {(selectedOfferDetail?.request?.offerPrice || selectedOfferDetail?.requestDetails?.offerPrice) && (
                        <div>
                          <strong>İlan Sahibinin Belirlediği Fiyat:</strong> {
                            (() => {
                              const price = selectedOfferDetail?.request?.offerPrice || selectedOfferDetail?.requestDetails?.offerPrice;
                              const numPrice = typeof price === 'object' && price !== null && 'toNumber' in price ? price.toNumber() : Number(price);
                              return `$${numPrice}`;
                            })()
                          }
                        </div>
                      )}
                      {selectedOfferDetail?.requestDetails?.note && (
                        <div>
                          <strong>Açıklama:</strong>
                          <div style={{ marginTop: "8px", padding: "12px", background: "#f3f4f6", borderRadius: "6px", whiteSpace: "pre-wrap" }}>
                            {selectedOfferDetail.requestDetails.note}
            </div>
                </div>
                      )}
                      {/* Details - İlan Detayları */}
                      {(selectedOfferDetail?.request?.details || selectedOfferDetail?.requestDetails?.details) && (
                        <div>
                          <strong>Details:</strong>
                          <div style={{ marginTop: "8px", padding: "12px", background: "#f3f4f6", borderRadius: "6px", whiteSpace: "pre-wrap" }}>
                            {selectedOfferDetail?.request?.details || selectedOfferDetail?.requestDetails?.details}
                          </div>
                        </div>
                      )}
                      {selectedOfferDetail?.request?.note && (
                        <div>
                          <strong>Not:</strong>
                          <div style={{ marginTop: "8px", padding: "12px", background: "#f3f4f6", borderRadius: "6px", whiteSpace: "pre-wrap" }}>
                            {selectedOfferDetail.request.note}
                          </div>
                        </div>
                      )}
                      {/* Fields - Form Alanları */}
                      {(selectedOfferDetail?.request?.quoteRequests?.[0]?.fieldsData || 
                        selectedOfferDetail?.request?.quoteRequests?.[0]?.fields ||
                        selectedOfferDetail?.requestDetails?.fields ||
                        selectedOfferDetail?.request?.fields) && (
                        <div>
                          <strong>Fields:</strong>
                          <div style={{ marginTop: "8px", padding: "12px", background: "#f9fafb", borderRadius: "6px" }}>
                            {(() => {
                              const fieldsData = selectedOfferDetail?.request?.quoteRequests?.[0]?.fieldsData;
                              const fields = selectedOfferDetail?.request?.quoteRequests?.[0]?.fields || 
                                            selectedOfferDetail?.requestDetails?.fields ||
                                            selectedOfferDetail?.request?.fields;
                              
                              // Önce fieldsData'yı parse et
                              let parsedFields: any = null;
                              if (fieldsData) {
                                try {
                                  if (typeof fieldsData === 'string') {
                                    parsedFields = JSON.parse(fieldsData);
                                  } else if (typeof fieldsData === 'object') {
                                    parsedFields = fieldsData;
                                  }
                                  // fieldsData içindeki fields objesini al
                                  if (parsedFields && typeof parsedFields === 'object' && parsedFields.fields) {
                                    parsedFields = parsedFields.fields;
                                  }
                                } catch (e) {
                                  console.error("Fields parse error:", e);
                                }
                              }
                              
                              const finalFields = parsedFields || fields;
                              
                              if (typeof finalFields === 'object' && finalFields !== null && !Array.isArray(finalFields)) {
                                return (
                                  <div style={{ display: "grid", gap: "8px" }}>
                                    {Object.entries(finalFields).map(([key, value]) => (
                                      <div key={key} style={{ display: "flex", gap: "8px" }}>
                                        <strong style={{ minWidth: "120px" }}>{key}:</strong>
                                        <span>{typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}</span>
                                      </div>
                                    ))}
                                  </div>
                                );
                              }
                              return String(finalFields || "-");
                            })()}
                          </div>
                        </div>
                      )}
                      {/* Related Services - Yapılacak İşlemler */}
                      {(selectedOfferDetail?.request?.service || selectedOfferDetail?.requestDetails?.service) && (
                        <div>
                          <strong>Related Services (Yapılacak İşlemler):</strong>
                          <div style={{ marginTop: "8px", padding: "12px", background: "#f0fdf4", borderRadius: "6px" }}>
                            <ul style={{ margin: 0, paddingLeft: "20px" }}>
                              {(() => {
                                const service = selectedOfferDetail?.request?.service || selectedOfferDetail?.requestDetails?.service;
                                const quoteRequest = selectedOfferDetail?.request?.quoteRequests?.[0];
                                const services: string[] = [];
                                
                                // Ana hizmet
                                if (service?.title || service?.name) {
                                  services.push(service.title || service.name);
                                }
                                
                                // QuoteRequest'ten hizmet bilgisi
                                if (quoteRequest?.serviceLabel) {
                                  services.push(quoteRequest.serviceLabel);
                                }
                                
                                // Fields'dan ilgili hizmetler
                                const fieldsData = quoteRequest?.fieldsData;
                                let parsedFields: any = null;
                                if (fieldsData) {
                                  try {
                                    if (typeof fieldsData === 'string') {
                                      parsedFields = JSON.parse(fieldsData);
                                    } else if (typeof fieldsData === 'object') {
                                      parsedFields = fieldsData;
                                    }
                                    if (parsedFields && typeof parsedFields === 'object' && parsedFields.fields) {
                                      parsedFields = parsedFields.fields;
                                    }
                                  } catch (e) {
                                    // Ignore
                                  }
                                }
                                
                                if (parsedFields && typeof parsedFields === 'object') {
                                  if (Array.isArray(parsedFields.relatedServices)) {
                                    parsedFields.relatedServices.forEach((s: any) => services.push(String(s)));
                                  }
                                  if (Array.isArray(parsedFields.services)) {
                                    parsedFields.services.forEach((s: any) => services.push(String(s)));
                                  }
                                }
                                
                                // Eğer hiç hizmet yoksa, varsayılan mesaj
                                if (services.length === 0) {
                                  return <li>Hizmet bilgisi bulunamadı</li>;
                                }
                                
                                // Tekrarları kaldır
                                const uniqueServices = Array.from(new Set(services));
                                
                                return uniqueServices.map((serviceName, index) => (
                                  <li key={index}>{serviceName}</li>
                                ));
                              })()}
                            </ul>
                          </div>
                        </div>
                      )}
                      {selectedOfferDetail?.requestDetails?.address && (
                        <div>
                          <strong>Adres:</strong> {[
                            selectedOfferDetail.requestDetails.address.addressLine1,
                            selectedOfferDetail.requestDetails.address.addressLine2,
                            selectedOfferDetail.requestDetails.address.city,
                            selectedOfferDetail.requestDetails.address.province,
                            selectedOfferDetail.requestDetails.address.postalCode,
                          ].filter(Boolean).join(", ")}
                        </div>
                      )}
                      {(selectedOfferDetail?.request?.address || selectedOfferDetail?.requestDetails?.address) && (
                        <div>
                          <strong>Adres:</strong> {(() => {
                            const addr = selectedOfferDetail?.request?.address || selectedOfferDetail?.requestDetails?.address;
                            if (typeof addr === 'object' && addr !== null) {
                              return [
                                addr.addressLine || addr.addressLine1,
                                addr.city,
                                addr.province,
                                addr.district,
                                addr.neighborhood,
                                addr.postalCode,
                              ].filter(Boolean).join(", ") || "-";
                            }
                            return "-";
                          })()}
                        </div>
                      )}
                      {selectedOfferDetail?.requestDetails?.scheduleStart && (
                        <div>
                          <strong>Başlangıç Tarihi:</strong> {formatDate(selectedOfferDetail.requestDetails.scheduleStart)}
                        </div>
                      )}
                      {selectedOfferDetail?.requestDetails?.scheduleEnd && (
                        <div>
                          <strong>Bitiş Tarihi:</strong> {formatDate(selectedOfferDetail.requestDetails.scheduleEnd)}
                        </div>
                      )}
                      {(selectedOfferDetail?.request?.scheduleStart || selectedOfferDetail?.request?.scheduleEnd) && (
                        <>
                          {selectedOfferDetail.request.scheduleStart && (
                            <div>
                              <strong>Başlangıç Tarihi:</strong> {formatDate(selectedOfferDetail.request.scheduleStart)}
                            </div>
                          )}
                          {selectedOfferDetail.request.scheduleEnd && (
                            <div>
                              <strong>Bitiş Tarihi:</strong> {formatDate(selectedOfferDetail.request.scheduleEnd)}
                            </div>
                          )}
                        </>
                      )}
                      {selectedOfferDetail?.request?.status && (
                        <div>
                          <strong>İlan Durumu:</strong> 
                          <span className={`badge badge--${selectedOfferDetail.request.status === "ACTIVE" ? "success" : "warning"}`} style={{ marginLeft: "8px" }}>
                            {selectedOfferDetail.request.status}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Teklifler */}
                <div className="admin-card">
                  <div className="admin-card__header">
                    <h3>Verilen Teklifler</h3>
                  </div>
                  <div className="admin-card__content">
                    {requestOffers.length === 0 ? (
                      <p>Bu ilana henüz teklif verilmemiş.</p>
                    ) : (
                      <>
                        {/* İstatistikler */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "12px", marginBottom: "20px" }}>
                          <div style={{ padding: "12px", background: "#fef3c7", borderRadius: "6px", textAlign: "center" }}>
                            <div style={{ fontSize: "24px", fontWeight: "bold", color: "#d97706" }}>
                              {requestOffers.filter((o: any) => o.status === "PENDING" || o.status === "QUEUED" || o.status === "UNDER_REVIEW").length}
                            </div>
                            <div style={{ fontSize: "14px", color: "#92400e" }}>Bekleyen</div>
                          </div>
                          <div style={{ padding: "12px", background: "#d1fae5", borderRadius: "6px", textAlign: "center" }}>
                            <div style={{ fontSize: "24px", fontWeight: "bold", color: "#059669" }}>
                              {requestOffers.filter((o: any) => o.status === "APPROVED").length}
                            </div>
                            <div style={{ fontSize: "14px", color: "#047857" }}>Onaylanan</div>
                          </div>
                          <div style={{ padding: "12px", background: "#fee2e2", borderRadius: "6px", textAlign: "center" }}>
                            <div style={{ fontSize: "24px", fontWeight: "bold", color: "#dc2626" }}>
                              {requestOffers.filter((o: any) => o.status === "DECLINED").length}
                            </div>
                            <div style={{ fontSize: "14px", color: "#991b1b" }}>Reddedilen</div>
                          </div>
                          <div style={{ padding: "12px", background: "#e0e7ff", borderRadius: "6px", textAlign: "center" }}>
                            <div style={{ fontSize: "24px", fontWeight: "bold", color: "#4338ca" }}>
                              {requestOffers.length}
                            </div>
                            <div style={{ fontSize: "14px", color: "#3730a3" }}>Toplam</div>
                          </div>
                        </div>

                        {/* Teklif Listesi */}
                        <div className="admin-table-container">
                          <table className="admin-table">
                            <thead>
                              <tr>
                                <th>Hizmet Sağlayıcı</th>
                                <th>Fiyat</th>
                                <th>Durum</th>
                                <th>Tarih</th>
                                <th>İşlemler</th>
                              </tr>
                            </thead>
                            <tbody>
                              {requestOffers.map((offerItem: any) => {
                                const itemProviderName = offerItem.provider?.profile 
                                  ? `${offerItem.provider.profile.firstName || ""} ${offerItem.provider.profile.lastName || ""}`.trim() || offerItem.provider.email
                                  : offerItem.provider?.email || "-";
                                const itemPrice = offerItem.price || offerItem.requestDetails?.offerPrice || null;
                                return (
                                  <tr key={offerItem.id}>
                                    <td>
                                      {offerItem.provider?.id ? (
                                        <span
                                          style={{ cursor: "pointer", color: "#3b82f6", textDecoration: "underline" }}
                                          onClick={() => {
                                            handleUserNameClick(
                                              offerItem.provider.id,
                                              itemProviderName,
                                              offerItem.provider.email || ""
                                            );
                                          }}
                                        >
                                          {itemProviderName}
                                        </span>
                                      ) : (
                                        itemProviderName
                                      )}
                                    </td>
                                    <td>{itemPrice ? `$${itemPrice}` : "-"}</td>
                                    <td>
                                      <span className={`badge badge--${offerItem.status === "APPROVED" ? "success" : offerItem.status === "DECLINED" ? "danger" : "warning"}`}>
                                        {offerItem.status === "APPROVED" ? "Onaylandı" : offerItem.status === "DECLINED" ? "Reddedildi" : offerItem.status === "PENDING" || offerItem.status === "QUEUED" || offerItem.status === "UNDER_REVIEW" ? "Bekliyor" : offerItem.status || "-"}
                                      </span>
                                    </td>
                                    <td>{formatDate(offerItem.createdAt || offerItem.submittedAt)}</td>
                                    <td>
                                      <div className="admin-button-group" onClick={(e) => e.stopPropagation()}>
                                        {(offerItem.status === "PENDING" || offerItem.status === "QUEUED" || offerItem.status === "UNDER_REVIEW") && (
                                          <>
                                            <button
                                              type="button"
                                              className="admin-button success"
                                              onClick={() => {
                                                handleOfferApprove(offerItem.id);
                                              }}
                                              style={{ padding: "6px 12px", fontSize: "12px" }}
                                            >
                                              Onayla
                                            </button>
                                            <button
                                              type="button"
                                              className="admin-button danger"
                                              onClick={() => {
                                                handleOfferDecline(offerItem.id);
                                              }}
                                              style={{ padding: "6px 12px", fontSize: "12px" }}
                                            >
                                              Reddet
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      </div>
    );
  };

  // Kullanıcı Profil Modal'ı
  const renderUserProfileModal = () => {
    if (!userProfileModal) return null;

    return (
      <div
        className="admin-modal-overlay"
        role="dialog"
        aria-modal="true"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setUserProfileModal(null);
            setUserProfileData(null);
            setAvatarZoomOpen(false);
          }
        }}
      >
        <div
          className="admin-modal-content"
          style={{
            background: "white",
            padding: "24px",
            borderRadius: "8px",
            maxWidth: "800px",
            width: "90%",
            maxHeight: "90vh",
            overflowY: "auto",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h2 id="userProfileTitle" style={{ margin: 0 }}>Kullanıcı Profili</h2>
            <button
              type="button"
              className="admin-button tertiary"
              onClick={() => {
                setUserProfileModal(null);
                setUserProfileData(null);
                setAvatarZoomOpen(false);
              }}
              style={{ padding: "8px 16px" }}
            >
              ✕
            </button>
          </div>

          {userProfileLoading ? (
            <div style={{ padding: "20px", textAlign: "center" }}>
              <p>Yükleniyor...</p>
            </div>
          ) : userProfileError ? (
            <div style={{ padding: "20px", textAlign: "center", color: "#ef4444" }}>
              <p>Hata: {userProfileError}</p>
            </div>
          ) : userProfileData ? (
            <>
              {/* Profil Başlık */}
              <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "24px", padding: "16px", background: "#f9fafb", borderRadius: "8px" }}>
                <div
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    cursor: userProfileData.avatarUrl ? "pointer" : "default",
                    border: "2px solid #e5e7eb",
                  }}
                  onClick={() => {
                    if (userProfileData.avatarUrl) {
                      setAvatarZoomOpen(true);
                    }
                  }}
                >
                  {userProfileData.avatarUrl ? (
                    <img
                      src={userProfileData.avatarUrl}
                      alt={`${userProfileData.firstName || ""} ${userProfileData.lastName || ""}`.trim() || "Kullanıcı"}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <div style={{ width: "100%", height: "100%", background: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "24px", fontWeight: "bold" }}>
                      {(userProfileData.firstName?.[0] || userProfileData.lastName?.[0] || userProfileModal.userName[0] || "?").toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <h3 style={{ margin: 0, marginBottom: "4px" }}>
                    {`${userProfileData.firstName || ""} ${userProfileData.lastName || ""}`.trim() || userProfileModal.userName}
                  </h3>
                  <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>{userProfileModal.userEmail}</p>
                  {userProfileData.averageRating !== null && (
                    <div style={{ marginTop: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "18px", fontWeight: "bold", color: "#f59e0b" }}>
                        ⭐ {userProfileData.averageRating.toFixed(1)}
                      </span>
                      <span style={{ color: "#64748b", fontSize: "14px" }}>
                        ({userProfileData.totalReviews} değerlendirme)
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Profil Bilgileri */}
              <div className="admin-card" style={{ marginBottom: "24px" }}>
                <div className="admin-card__header">
                  <h3>Profil Bilgileri</h3>
                </div>
                <div className="admin-card__content">
                  <div style={{ display: "grid", gap: "12px" }}>
                    {userProfileData.city && (
                      <div>
                        <strong>Şehir:</strong> {userProfileData.city}
                      </div>
                    )}
                    {userProfileData.province && (
                      <div>
                        <strong>İl:</strong> {userProfileData.province}
                      </div>
                    )}
                    {userProfileData.district && (
                      <div>
                        <strong>İlçe:</strong> {userProfileData.district}
                      </div>
                    )}
                    {userProfileData.neighborhood && (
                      <div>
                        <strong>Mahalle:</strong> {userProfileData.neighborhood}
                      </div>
                    )}
                    {userProfileData.addressLine && (
                      <div>
                        <strong>Adres:</strong> {userProfileData.addressLine}
                      </div>
                    )}
                    {userProfileData.postalCode && (
                      <div>
                        <strong>Posta Kodu:</strong> {userProfileData.postalCode}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Puanlar ve Yorumlar */}
              {userProfileData.reviews && userProfileData.reviews.length > 0 && (
                <div className="admin-card" style={{ marginBottom: "24px" }}>
                  <div className="admin-card__header">
                    <h3>Yorumlar ve Değerlendirmeler ({userProfileData.reviews.length})</h3>
                  </div>
                  <div className="admin-card__content">
                    <div style={{ display: "grid", gap: "16px" }}>
                      {userProfileData.reviews.map((review: any) => (
                        <div
                          key={review.id}
                          style={{
                            padding: "16px",
                            background: "#f9fafb",
                            borderRadius: "8px",
                            border: "1px solid #e5e7eb",
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "8px" }}>
                            <div>
                              <strong>{review.commenterName || "Anonim"}</strong>
                              <div style={{ marginTop: "4px", display: "flex", alignItems: "center", gap: "4px" }}>
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <span key={i} style={{ color: i < review.rating ? "#f59e0b" : "#d1d5db", fontSize: "16px" }}>
                                    ⭐
                                  </span>
                                ))}
                                <span style={{ marginLeft: "8px", fontSize: "14px", color: "#64748b" }}>
                                  {formatDate(review.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>
                          {review.comment && (
                            <p style={{ margin: 0, color: "#374151", lineHeight: "1.6" }}>{review.comment}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {(!userProfileData.reviews || userProfileData.reviews.length === 0) && (
                <div className="admin-card">
                  <div className="admin-card__content">
                    <p style={{ textAlign: "center", color: "#64748b" }}>Henüz yorum yapılmamış.</p>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    );
  };

  // Avatar Büyütme Modal'ı
  const renderAvatarZoomModal = () => {
    if (!avatarZoomOpen || !userProfileData?.avatarUrl) return null;

    return (
      <div
        className="admin-modal-overlay"
        role="dialog"
        aria-modal="true"
        style={{ background: "rgba(0, 0, 0, 0.9)", zIndex: 10000 }}
        onClick={() => setAvatarZoomOpen(false)}
      >
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            maxWidth: "90vw",
            maxHeight: "90vh",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={userProfileData.avatarUrl}
            alt={`${userProfileData.firstName || ""} ${userProfileData.lastName || ""}`.trim() || "Kullanıcı"}
            style={{
              maxWidth: "100%",
              maxHeight: "90vh",
              objectFit: "contain",
              borderRadius: "8px",
            }}
          />
          <button
            type="button"
            onClick={() => setAvatarZoomOpen(false)}
            style={{
              position: "absolute",
              top: "16px",
              right: "16px",
              background: "rgba(0, 0, 0, 0.7)",
              color: "white",
              border: "none",
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              fontSize: "20px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✕
          </button>
        </div>
      </div>
    );
  };

  // Sistem Ayarları state'leri
  const [settings, setSettings] = useState({
    siteName: "CanadaWork",
    siteDescription: "",
    contactEmail: "",
    contactPhone: "",
    maintenanceMode: false,
  });
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null);

  // Sistem ayarlarını yükle
  const loadSettings = useCallback(async () => {
    if (!token) return;
    setSettingsLoading(true);
    setSettingsError(null);
    try {
      // Backend'de sistem ayarları endpoint'i varsa buraya eklenebilir
      // Şimdilik localStorage'dan yükleyebiliriz
      const savedSettings = localStorage.getItem("admin.settings");
      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings);
          setSettings((prev) => ({ ...prev, ...parsed }));
        } catch {
          // Parse hatası göz ardı et
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSettingsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (activePage === "settings" && isAuthorized) {
      void loadSettings();
    }
  }, [activePage, isAuthorized, loadSettings]);

  const handleSettingsSave = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSettingsSaving(true);
    setSettingsError(null);
    setSettingsSuccess(null);
    try {
      // Backend'de sistem ayarları endpoint'i varsa buraya eklenebilir
      // Şimdilik localStorage'a kaydediyoruz
      localStorage.setItem("admin.settings", JSON.stringify(settings));
      setSettingsSuccess("Ayarlar başarıyla kaydedildi.");
      setTimeout(() => setSettingsSuccess(null), 3000);
    } catch (error) {
      console.error(error);
      setSettingsError("Ayarlar kaydedilemedi");
    } finally {
      setSettingsSaving(false);
    }
  }, [token, settings]);

  // Hizmet seçildiğinde fieldsSchema'yı yükle
  useEffect(() => {
    if (formEditorService) {
      const selectedServiceData = jobServices.find((service) => service.id === formEditorService);
      if (selectedServiceData?.fieldsSchema) {
        try {
          const schemaStr = typeof selectedServiceData.fieldsSchema === 'string'
            ? selectedServiceData.fieldsSchema
            : JSON.stringify(selectedServiceData.fieldsSchema, null, 2);
          setFormEditorFields(schemaStr);
        } catch (error) {
          console.error("Fields schema parse error:", error);
          setFormEditorFields("");
        }
      } else {
        setFormEditorFields("");
      }
    } else {
      setFormEditorFields("");
    }
  }, [formEditorService, jobServices]);

  const renderFormEditorPage = () => {
    // Seçilen kategoriye göre hizmetleri filtrele
    const filteredServices = formEditorCategory
      ? jobServices.filter((service) => service.group.slug === formEditorCategory)
      : [];
    
    // Seçilen hizmeti bul
    const selectedServiceData = formEditorService
      ? jobServices.find((service) => service.id === formEditorService)
      : null;
    
    // Form alanlarını kaydet
    const handleFormEditorSave = async (e: FormEvent) => {
      e.preventDefault();
      
      if (!formEditorService || !headers) {
        setFormEditorError("Lütfen bir hizmet seçin");
        return;
      }
      
      if (!formEditorFields.trim()) {
        setFormEditorError("Form alanları boş olamaz");
        return;
      }
      
      let parsedSchema;
      try {
        parsedSchema = JSON.parse(formEditorFields);
      } catch (error) {
        setFormEditorError("Geçersiz JSON formatı. Lütfen düzeltin.");
        return;
      }
      
      setFormEditorSaving(true);
      setFormEditorError(null);
      
      try {
        const response = await fetch(`${API_BASE}/admin/job-services/${formEditorService}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({
            fieldsSchema: parsedSchema,
          }),
        });
        
        if (!response.ok) {
          throw new Error("Form alanları kaydedilemedi");
        }
        
        // Hizmetleri yeniden yükle
        if (formEditorCategory) {
          await loadJobServices(formEditorCategory);
        }
        
        alert("Form alanları başarıyla kaydedildi!");
      } catch (error) {
        console.error(error);
        setFormEditorError("Form alanları kaydedilemedi. Lütfen tekrar deneyin.");
      } finally {
        setFormEditorSaving(false);
      }
    };
    
    return (
      <div className="admin-section">
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Form Düzenleyici</h3>
          </div>
          <div className="admin-card__content">
            <form onSubmit={handleFormEditorSave}>
              <div style={{ display: "grid", gap: "20px" }}>
                <label>
                  <span>Kategori Seçin</span>
                  <select
                    className="admin-input"
                    value={formEditorCategory}
                    onChange={(e) => {
                      setFormEditorCategory(e.target.value);
                      setFormEditorService("");
                      setFormEditorFields("");
                      if (e.target.value) {
                        loadJobServices(e.target.value);
                      }
                    }}
                    required
                  >
                    <option value="">-- Kategori Seçin --</option>
                    {groups
                      .filter((group) => group.isActive)
                      .map((group) => (
                        <option key={group.id} value={group.slug}>
                          {group.name}
                        </option>
                      ))}
                  </select>
                </label>
                
                {formEditorCategory && (
                  <label>
                    <span>Hizmet Seçin</span>
                    <select
                      className="admin-input"
                      value={formEditorService}
                      onChange={(e) => {
                        setFormEditorService(e.target.value);
                      }}
                      required
                      disabled={filteredServices.length === 0 || serviceLoading}
                    >
                      <option value="">-- Hizmet Seçin --</option>
                      {filteredServices.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name}
                        </option>
                      ))}
                    </select>
                    {filteredServices.length === 0 && !serviceLoading && (
                      <small style={{ color: "#dc2626", display: "block", marginTop: "4px" }}>
                        Bu kategoride henüz hizmet yok. Önce "Hizmetler" sayfasından hizmet ekleyin.
                      </small>
                    )}
                    {serviceLoading && (
                      <small style={{ color: "#64748b", display: "block", marginTop: "4px" }}>
                        Hizmetler yükleniyor...
                      </small>
                    )}
                  </label>
                )}
                
                {formEditorService && selectedServiceData && (
                  <>
                    <label>
                      <span>Form Alanları (JSON)</span>
                      <textarea
                        className="admin-input"
                        value={formEditorFields}
                        onChange={(e) => {
                          setFormEditorFields(e.target.value);
                          setFormEditorError(null);
                        }}
                        rows={20}
                        style={{ fontFamily: "monospace", fontSize: "14px" }}
                        placeholder='[{"key": "example", "label": "Example", "type": "text", "required": true}]'
                        required
                      />
                      <small style={{ color: "#64748b", display: "block", marginTop: "4px" }}>
                        Form alanlarını JSON formatında düzenleyebilirsiniz. Her alan için key, label, type ve diğer özellikler tanımlanmalıdır.
                      </small>
                    </label>
                    
                    {formEditorError && (
                      <div style={{ padding: "12px", background: "#fee2e2", borderRadius: "8px", color: "#dc2626", fontSize: "14px" }}>
                        {formEditorError}
                      </div>
                    )}
                    
                    <div className="admin-button-group" style={{ marginTop: "24px" }}>
                      <button
                        type="submit"
                        className="admin-button primary"
                        disabled={formEditorSaving || !formEditorFields.trim()}
                      >
                        {formEditorSaving ? "Kaydediliyor..." : "Form Alanlarını Kaydet"}
                      </button>
                      <button
                        type="button"
                        className="admin-button secondary"
                        onClick={() => {
                          if (selectedServiceData?.fieldsSchema) {
                            try {
                              const schemaStr = typeof selectedServiceData.fieldsSchema === 'string'
                                ? selectedServiceData.fieldsSchema
                                : JSON.stringify(selectedServiceData.fieldsSchema, null, 2);
                              setFormEditorFields(schemaStr);
                              setFormEditorError(null);
                            } catch (error) {
                              console.error("Reset error:", error);
                              setFormEditorError("Orijinal form yüklenemedi");
                            }
                          }
                        }}
                      >
                        Orijinal Haline Getir
                      </button>
                    </div>
                  </>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  const renderSettingsPage = () => (
    <div className="admin-section">
      <div className="admin-card">
        <div className="admin-card__header">
          <h3>Genel Ayarlar</h3>
        </div>
        <div className="admin-card__content">
          <form onSubmit={handleSettingsSave}>
            <div style={{ display: "grid", gap: "20px" }}>
              <label>
                <span>Site Adı</span>
                <input
                  className="admin-input"
                  type="text"
                  value={settings.siteName}
                  onChange={(e) => setSettings((prev) => ({ ...prev, siteName: e.target.value }))}
                  disabled={settingsSaving || settingsLoading}
                />
              </label>
              <label>
                <span>Site Açıklaması</span>
                <textarea
                  className="admin-input"
                  value={settings.siteDescription}
                  onChange={(e) => setSettings((prev) => ({ ...prev, siteDescription: e.target.value }))}
                  rows={4}
                  disabled={settingsSaving || settingsLoading}
                />
              </label>
              <label>
                <span>İletişim E-postası</span>
                <input
                  className="admin-input"
                  type="email"
                  value={settings.contactEmail}
                  onChange={(e) => setSettings((prev) => ({ ...prev, contactEmail: e.target.value }))}
                  disabled={settingsSaving || settingsLoading}
                />
              </label>
              <label>
                <span>İletişim Telefonu</span>
                <input
                  className="admin-input"
                  type="tel"
                  value={settings.contactPhone}
                  onChange={(e) => setSettings((prev) => ({ ...prev, contactPhone: e.target.value }))}
                  disabled={settingsSaving || settingsLoading}
                />
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => setSettings((prev) => ({ ...prev, maintenanceMode: e.target.checked }))}
                  disabled={settingsSaving || settingsLoading}
                />
                <span>Bakım Modu</span>
              </label>
            </div>
            {settingsError && (
              <div style={{ marginTop: "16px", padding: "12px", background: "#fee2e2", borderRadius: "8px", color: "#dc2626", fontSize: "14px" }}>
                {settingsError}
              </div>
            )}
            {settingsSuccess && (
              <div style={{ marginTop: "16px", padding: "12px", background: "#dcfce7", borderRadius: "8px", color: "#166534", fontSize: "14px" }}>
                {settingsSuccess}
              </div>
            )}
            <div className="admin-button-group" style={{ marginTop: "24px" }}>
              <button type="submit" className="admin-button primary" disabled={settingsSaving || settingsLoading}>
                {settingsSaving ? "Kaydediliyor..." : "Ayarları Kaydet"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {settingsLoading && (
        <div className="admin-card">
          <p>Ayarlar yükleniyor...</p>
        </div>
      )}
    </div>
  );

  const renderCategoriesPage = () => (
    <>
            <header className="admin-section__header">
        <div className="admin-section__actions">
          <button type="button" className="admin-button secondary" onClick={handleReset}>
            Yeni kategori
                  </button>
          <button type="button" className="admin-button" onClick={() => loadGroups()} disabled={loading}>
            {loading ? "Yükleniyor…" : "Listeyi yenile"}
                  </button>
              </div>
            </header>

      {error ? <div className="admin-error-banner">{error}</div> : null}

            <div className="admin-section__split">
              <div className="admin-section__split-main">
          {loading ? (
            <div className="admin-table__empty">Kategoriler yükleniyor…</div>
          ) : groups.length === 0 ? (
            <div className="admin-table__empty">Henüz kategori eklenmemiş.</div>
          ) : (
            <table className="admin-table">
                    <thead>
                      <tr>
                  <th>İkon</th>
                  <th>İsim</th>
                        <th>Slug</th>
                        <th>Sıra</th>
                  <th>Durum</th>
                  <th>Son Güncelleme</th>
                        <th>İşlemler</th>
                      </tr>
                    </thead>
                    <tbody>
                {groups.map((group) => {
                  const hasId = typeof group.id === "number" && Number.isFinite(group.id);
                  return (
                    <tr key={group.id ?? group.slug} className={form.id === group.id ? "is-selected" : undefined}>
                      <td className="admin-table__icon" aria-hidden>
                        {iconMap[group.slug] ?? DEFAULT_ICON}
                          </td>
                      <td>{group.name}</td>
                      <td>/{group.slug}</td>
                      <td>{group.orderNo}</td>
                      <td>
                        <span className={`badge ${group.isActive ? "badge--success" : "badge--muted"}`}>
                          {group.isActive ? "Yayında" : "Taslak"}
                                    </span>
                            </td>
                      <td>{formatDate(group.updatedAt)}</td>
                      <td>
                        <div className="admin-button-group inline">
                          <button type="button" className="admin-button tertiary" onClick={() => handleSelect(group)}>
                                  Düzenle
                                </button>
                                <button
                                  type="button"
                            className="admin-button tertiary"
                            onClick={() => handleToggle(group)}
                            disabled={!hasId}
                                >
                            {group.isActive ? "Taslak" : "Yayınla"}
                                </button>
                          <button
                            type="button"
                            className="admin-button danger"
                            onClick={() => handleDelete(group)}
                            disabled={!hasId}
                          >
                                  Sil
                                </button>
                              </div>
                            </td>
                          </tr>
                  );
                })}
                    </tbody>
                  </table>
          )}
                </div>

              <aside className="admin-section__split-side">
                <div className="admin-card admin-card--form">
                  <div className="admin-card__header">
              <h2>{form.id ? "Kategoriyi düzenle" : "Yeni kategori"}</h2>
              {form.id ? <p>Kayıt ID: {form.id}</p> : <p>Slug alanını manuel olarak düzenleyebilirsiniz.</p>}
                  </div>
            <JobGroupForm
              form={form}
              onChange={handleChange}
              onSubmit={handleSubmit}
              onReset={handleReset}
              saving={saving}
              onOpenIconPicker={() => setIconPickerOpen(true)}
              onSlugChange={handleSlugChange}
            />
                </div>
              </aside>
            </div>

      {isIconPickerOpen ? (
        <IconPickerModal
          selectedIcon={form.icon}
          onSelect={(icon) => {
            const currentSlug = form.slug.trim();
            setForm((prev) => ({ ...prev, icon }));
            if (currentSlug) {
              applyIconPreview(currentSlug, icon);
            }
            setIconPickerOpen(false);
          }}
          onClose={() => setIconPickerOpen(false)}
        />
            ) : null}
    </>
  );

  const renderUsersPage = () => (
    <>
      <div className="admin-section__split">
        <div className="admin-section__split-main">
          <header className="admin-section__header">
            <div className="admin-section__actions">
              <div className="admin-section__filters admin-section__filters--compact">
                <label>
                  <span>Üye ara</span>
                  <input
                    type="search"
                    placeholder="İsim, e-posta veya telefon"
                    value={userSearch}
                    onChange={handleUserSearchChange}
                  />
                </label>
              </div>
              <button
                type="button"
                className="admin-button secondary"
                onClick={() => setUserSearch("")}
                disabled={!userSearch}
              >
                Temizle
              </button>
              <button type="button" className="admin-button" onClick={() => loadUsers()} disabled={userLoading}>
                {userLoading ? "Yükleniyor…" : "Listeyi yenile"}
              </button>
            </div>
          </header>

          {userLoading ? (
            <div className="admin-table__empty">Üyeler yükleniyor…</div>
          ) : userError ? (
            <div className="admin-table__empty">Kullanıcılar yüklenirken hata oluştu.</div>
          ) : filteredUsers.length === 0 ? (
            <div className="admin-table__empty">Kayıtlı üye bulunamadı.</div>
          ) : (
            <table className="admin-table admin-table--users">
              <thead>
                <tr>
                  <th>Ad Soyad</th>
                  <th>E-posta</th>
                  <th>Rol</th>
                  <th>Kayıt Tarihi</th>
                  <th>Son Giriş</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const isCurrentlyOnline = deriveIsOnline(user);
                  const rowClasses = [
                    selectedUserId === user.id ? "is-selected" : "",
                    isCurrentlyOnline ? "is-online" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");
                  return (
                    <tr
                      key={user.id}
                      className={rowClasses || undefined}
                      onClick={() => handleUserSelect(user.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleUserSelect(user.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${getUserFullName(user)} kullanıcısını görüntüle`}
                    >
                      <td>{getUserFullName(user)}</td>
                      <td>{user.email}</td>
                      <td>{user.role ?? "-"}</td>
                      <td>{formatDate(user.createdAt)}</td>
                      <td>{formatLastSeen(user)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <aside className="admin-section__split-side">
          <div className="admin-card admin-card--user-detail">
            <div className="admin-card__header">
              <h2>Üye detayı</h2>
              {selectedUser ? <p>Kullanıcı ID: {selectedUser.id}</p> : <p>Detay görmek için listeden üye seçin.</p>}
            </div>
            {selectedUser ? (
              <div className="user-detail">
                {(() => {
                  const avatarUrl = resolveImageSource(
                    selectedUser.profile?.avatarUrl,
                    selectedUser.profile?.photoUrl,
                    selectedUser.profile?.photo,
                    selectedUser.profile?.imageUrl,
                    selectedUser.avatarUrl,
                    selectedUser.photoUrl,
                  );
                  const nameOrEmail = getUserFullName(selectedUser) !== "-" ? getUserFullName(selectedUser) : selectedUser.email;
                  return (
                    <div className="user-detail__avatar-block" style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
                      <div className={`user-detail__avatar${avatarUrl ? " has-image" : ""}`} aria-hidden={!avatarUrl}>
                        {avatarUrl ? (
                          <img src={avatarUrl} alt={`${nameOrEmail ?? "Kullanıcı"} profil fotoğrafı`} />
                        ) : (
                          getInitials(nameOrEmail || selectedUser.id)
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log("Mesaj Gönder butonu tıklandı, selectedUserId:", selectedUserId);
                          setUserMessageForm({
                            department: "YONETIM",
                            message: "",
                          });
                          setUserMessageError(null);
                          setUserMessageModalOpen(true);
                          console.log("userMessageModalOpen set edildi: true");
                        }}
                        style={{
                          padding: "10px 20px",
                          fontSize: "14px",
                          fontWeight: "600",
                          background: "#3b82f6",
                          color: "white",
                          border: "none",
                          borderRadius: "8px",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}
                      >
                        📨 Mesaj Gönder
                      </button>
                    </div>
                  );
                })()}
                <section className="user-detail__section">
                  <h3>Genel Bilgi</h3>
                  <dl className="user-detail__grid">
                    <div>
                      <dt>Ad Soyad</dt>
                      <dd>{getUserFullName(selectedUser)}</dd>
                    </div>
                    <div>
                      <dt>Rol</dt>
                      <dd>{selectedUser.role ?? "-"}</dd>
                    </div>
                    <div>
                      <dt>Kayıt Tarihi</dt>
                      <dd>{formatDate(selectedUser.createdAt)}</dd>
                    </div>
                    <div>
                      <dt>Son Giriş</dt>
                      <dd
                        className={
                          deriveIsOnline(selectedUser)
                            ? "user-detail__last-login user-detail__last-login--online"
                            : "user-detail__last-login"
                        }
                      >
                        {formatLastSeen(selectedUser)}
                      </dd>
                    </div>
                    <div>
                      <dt>E-posta Doğrulaması</dt>
                      <dd>{selectedUser.isEmailVerified ? "Doğrulandı" : "Bekliyor"}</dd>
                    </div>
                    <div>
                      <dt>Üyelik Tipi</dt>
                      <dd>
                        {selectedUser.role === "CUSTOMER"
                          ? "Müşteri"
                          : selectedUser.isEmployer
                          ? "İşveren"
                          : "Hizmet Sağlayıcı"}
                      </dd>
                    </div>
                    {selectedUser.offerStats && (
                      <div>
                        <dt>Teklif Durumu</dt>
                        <dd>
                          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                            {selectedUser.offerStats.approved > 0 && (
                              <span className="badge badge--success" title="Onaylanan teklifler">
                                ✅ Onaylanan: {selectedUser.offerStats.approved}
                              </span>
                            )}
                            {selectedUser.offerStats.declined > 0 && (
                              <span className="badge badge--danger" title="Reddedilen teklifler">
                                ❌ Reddedilen: {selectedUser.offerStats.declined}
                              </span>
                            )}
                            {selectedUser.offerStats.total === 0 && (
                              <span style={{ color: "#64748b", fontSize: "0.9rem" }}>Henüz teklif yok</span>
                            )}
                          </div>
                        </dd>
                      </div>
                    )}
                  </dl>
                </section>

                <section className="user-detail__section">
                  <h3>İletişim</h3>
                  <dl className="user-detail__grid">
                    <div>
                      <dt>E-posta</dt>
                      <dd>{selectedUser.email}</dd>
                    </div>
                    <div>
                      <dt>Telefon</dt>
                      <dd>{selectedUser.profile?.phone || selectedUser.phone || "-"}</dd>
                    </div>
                    <div>
                      <dt>İl</dt>
                      <dd>{selectedUser.profile?.province?.trim() || "-"}</dd>
                    </div>
                    <div>
                      <dt>İlçe</dt>
                      <dd>{selectedUser.profile?.city?.trim() || "-"}</dd>
                    </div>
                    <div>
                      <dt>Mahalle</dt>
                      <dd>{selectedUser.profile?.neighborhood?.trim() || "-"}</dd>
                    </div>
                    <div>
                      <dt>Adres</dt>
                      <dd>{selectedUser.profile?.addressLine?.trim() || "-"}</dd>
                    </div>
                  </dl>
                </section>

                <section className="user-detail__section">
                  <h3>Hizmet Alanları</h3>
                  <p className="user-detail__text">{formatExpertise(selectedUser.serviceExpertise)}</p>
                </section>
              </div>
            ) : (
              <p className="user-detail__placeholder">Üye seçildikten sonra detaylar burada görünecek.</p>
            )}
          </div>
        </aside>
      </div>
    </>
  );

  const renderServicesPage = () => (
    <>
            <header className="admin-section__header">
        <div className="admin-section__actions">
          {missingPresetNames.length > 0 ? (
                    <button
                      type="button"
                    className="admin-button secondary"
              onClick={handleSeedServices}
              disabled={isServiceSeederRunning}
                    >
              {isServiceSeederRunning ? "Ekleniyor…" : `Eksik ${missingPresetNames.length} hizmeti ekle`}
                    </button>
            ) : null}
                  <button
                    type="button"
                    className="admin-button"
            onClick={() => loadJobServices(selectedServiceGroup)}
            disabled={serviceLoading || !selectedServiceGroup}
                            >
            {serviceLoading ? "Yükleniyor…" : "Listeyi yenile"}
                  </button>
              </div>
            </header>

      {serviceError ? <div className="admin-error-banner">{serviceError}</div> : null}

      <div className="admin-section__split">
        <div className="admin-section__split-main">
          {groups.length === 0 ? (
                <div className="admin-service-card-empty">
              Önce hizmet kategorileri tanımlamalısınız. Soldaki panelden kategorileri ekleyin.
                    </div>
                  ) : (
                    <>
              <div className="admin-section__filters admin-section__filters--compact">
                <label>
                  <span>Kategori</span>
                  <select
                    className="admin-select"
                    value={selectedServiceGroup}
                    onChange={(event) => {
                      const nextSlug = event.target.value;
                      setSelectedServiceGroup(nextSlug);
                      setServiceForm((prev) =>
                        prev.id
                          ? prev
                          : {
                              ...prev,
                              groupSlug: nextSlug,
                            },
                      );
                      seededServiceGroupsRef.current.delete(nextSlug);
                    }}
                  >
                    {groups.map((group) => (
                      <option key={group.slug} value={group.slug}>
                        {group.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Ara</span>
                  <input
                    className="admin-input"
                    type="search"
                    placeholder="Hizmet adı veya slug…"
                    value={serviceSearch}
                    onChange={(event) => setServiceSearch(event.target.value)}
                  />
                </label>
                <label>
                  <span>Durum</span>
                          <select
                            className="admin-select"
                    value={serviceStatus}
                            onChange={(event) =>
                      setServiceStatus(event.target.value as typeof serviceStatus)
                    }
                  >
                    <option value="all">Tümü</option>
                    <option value="active">Yayında</option>
                    <option value="inactive">Taslak</option>
                          </select>
                          </label>
                        </div>

              {serviceLoading ? (
                <div className="admin-service-card-empty">Hizmetler yükleniyor…</div>
              ) : jobServices.length === 0 ? (
                <div className="admin-service-card-empty">
                  Bu kategoride henüz hizmet yok. Sağ taraftan yeni hizmet oluşturabilirsiniz.
            </div>
              ) : (
                <div className="admin-service-card-grid">
                  {jobServices.map((service) => {
                    const schemaLength = Array.isArray(service.fieldsSchema)
                      ? service.fieldsSchema.length
                      : 0;
                    return (
                      <article key={service.id ?? service.slug} className="admin-service-card">
                        <div className="admin-service-card__header">
                <div>
                            <div className="admin-service-card__header-main">
                              {service.icon ? <span aria-hidden>{service.icon}</span> : null}
                              <h2>{service.name}</h2>
                </div>
                            <small>/{service.slug}</small>
                </div>
                          <span className={`badge ${service.isPublished ? "badge--success" : "badge--muted"}`}>
                            {service.isPublished ? "Yayında" : "Taslak"}
                        </span>
                      </div>
                        {service.description ? (
                          <p className="admin-service-card__description">{service.description}</p>
                        ) : (
                          <p className="admin-service-card__description">Açıklama eklenmemiş.</p>
                        )}
                        <div className="admin-service-card__meta">
                          <span>Kategori: {service.group.name}</span>
                          <span>Alan sayısı: {schemaLength}</span>
                          <span>Son güncelleme: {formatDate(service.updatedAt)}</span>
                      </div>
                        <div className="admin-button-group">
                        <button
                          type="button"
                            className="admin-button tertiary"
                            onClick={() => handleServiceSelect(service)}
                        >
                            Düzenle
                        </button>
                          <button
                            type="button"
                            className="admin-button tertiary"
                            onClick={() => handleServiceToggle(service)}
                          >
                            {service.isPublished ? "Taslak Yap" : "Yayınla"}
                        </button>
                                <button
                                  type="button"
                            className="admin-button danger"
                            onClick={() => handleServiceDelete(service)}
                                >
                            Sil
                                </button>
                              </div>
                      </article>
                    );
                  })}
                  </div>
              )}
            </>
                )}
              </div>
        <aside className="admin-section__split-side">
          <div className="admin-card admin-card--form">
            <div className="admin-card__header">
              <h2>{serviceForm.id ? "Hizmeti düzenle" : "Yeni hizmet"}</h2>
              {serviceForm.id ? (
                <p>
                  <code>/{serviceForm.slug}</code> · Kategori {serviceForm.groupSlug}
                </p>
              ) : (
                <p>Alan şemasını JSON formatında tanımlayabilirsiniz.</p>
              )}
              </div>
            <JobServiceForm
              form={serviceForm}
              onChange={handleServiceChange}
              onSubmit={handleServiceSubmit}
              onReset={handleServiceReset}
              saving={serviceSaving}
              groups={groups}
            />
              </div>
        </aside>
            </div>
    </>
  );

  const filteredSupportMessages = useMemo(
    () =>
      supportFilter === "ALL"
        ? supportMessages
        : supportMessages.filter((message) => message.department === supportFilter),
    [supportFilter, supportMessages],
  );

  const activeSupportMessage = useMemo(() => {
    if (!filteredSupportMessages.length) {
      return null;
    }
    if (activeSupportMessageId) {
      const found = filteredSupportMessages.find((message) => message.id === activeSupportMessageId);
      if (found) {
        return found;
      }
    }
    return filteredSupportMessages[0];
  }, [activeSupportMessageId, filteredSupportMessages]);

  useEffect(() => {
    if (!filteredSupportMessages.length) {
      setActiveSupportMessageId(null);
      return;
    }
    if (!filteredSupportMessages.some((message) => message.id === activeSupportMessageId)) {
      setActiveSupportMessageId(filteredSupportMessages[0].id);
    }
  }, [activeSupportMessageId, filteredSupportMessages]);

  useEffect(() => {
    setSupportReplyMessage("");
    setSupportReplyError(null);
    setSupportReplySuccess(null);
    if (activeSupportMessageId && supportReplyDrafts[activeSupportMessageId]) {
      setSupportReplyMessage(supportReplyDrafts[activeSupportMessageId]);
    }
  }, [activeSupportMessageId, supportReplyDrafts]);

  const fetchSupportProfile = useCallback(
    async (userId: string | null | undefined) => {
    if (!userId || supportProfiles[userId] || !token || supportProfileLoading[userId]) {
      return;
    }
    setSupportProfileLoading((prev) => ({ ...prev, [userId]: true }));
      try {
        const response = await fetch(`${API_BASE}/admin/users/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
        });
          if (response.ok) {
            const body = (await response.json()) as { user?: AdminUser };
          if (body?.user) {
            setSupportProfiles((prev) => ({ ...prev, [userId]: body.user! }));
            }
        }
      } catch (error) {
        console.error(error);
      } finally {
        setSupportProfileLoading((prev) => {
          const next = { ...prev };
          delete next[userId];
          return next;
        });
      }
    },
    [supportProfiles, token, supportProfileLoading],
  );

  useEffect(() => {
    void fetchSupportProfile(activeSupportMessage?.from.id);
  }, [activeSupportMessage?.from.id, fetchSupportProfile]);

  useEffect(() => {
    if (!filteredSupportMessages.length) {
      return;
    }
    filteredSupportMessages.forEach((message) => {
      void fetchSupportProfile(message.from.id);
    });
  }, [fetchSupportProfile, filteredSupportMessages]);


  const supportUnreadTotal = useMemo(
    () =>
      Object.values(supportCounts.unread ?? {}).reduce(
        (sum, value) => sum + (typeof value === "number" ? value : 0),
        0,
      ),
    [supportCounts.unread],
  );

  const handleSupportFilterChange = useCallback(
    (value: "ALL" | "REKLAM" | "YONETIM" | "KATEGORI_TALEBI" | "SIKAYET") => {
      setSupportFilter(value);
    },
    [],
  );

  const handleSupportMessageSelect = useCallback(
    async (message: AdminSupportMessage) => {
      setActiveSupportMessageId(message.id);
      setSupportReplyMessage("");
      setSupportReplyError(null);
      setSupportReplySuccess(null);
      if (!token || message.status.toUpperCase() === "READ") {
        return;
      }
      try {
        await fetch(`/api/v1/support-messages/${message.id}/read`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        });
        setSupportMessages((prev) =>
          prev.map((item) => (item.id === message.id ? { ...item, status: "READ" } : item)),
        );
        setSupportCounts((prev) => {
          const nextUnread = { ...prev.unread };
          if (typeof nextUnread[message.department] === "number" && nextUnread[message.department] > 0) {
            nextUnread[message.department] -= 1;
          }
          return { total: prev.total, unread: nextUnread };
        });
      } catch (error) {
        console.error(error);
      }
    },
    [token],
  );

  const handleSupportReplyChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      if (supportReplyError) {
        setSupportReplyError(null);
      }
      if (supportReplySuccess) {
        setSupportReplySuccess(null);
      }
      const nextValue = event.target.value;
      setSupportReplyMessage(nextValue);
      if (activeSupportMessage?.id) {
        setSupportReplyDrafts((prev) => ({ ...prev, [activeSupportMessage.id]: nextValue }));
      }
    },
    [supportReplyError, supportReplySuccess, activeSupportMessage?.id],
  );

  const handleSupportReplySubmit = useCallback(async () => {
    if (!token || !activeSupportMessage) {
      setSupportReplyError("Yanıtlanacak bir mesaj bulunamadı.");
      return;
    }
    const trimmed = supportReplyMessage.trim();
    if (!trimmed) {
      setSupportReplyError("Yanıt metni boş olamaz.");
      return;
    }
    setSupportReplySending(true);
    setSupportReplyError(null);
    try {
      const response = await fetch(`/api/v1/support-messages/${activeSupportMessage.id}/reply`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: trimmed }),
      });
      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { message?: string } | null;
        throw new Error(result?.message ?? "Yanıt iletilemedi");
      }
      const result = (await response.json().catch(() => null)) as {
        payload?: {
          id?: string;
          message?: string;
          attachment?: string | null;
          attachmentName?: string | null;
          createdAt?: string;
          from?: { id?: string; name?: string; email?: string };
        };
      } | null;
      const fallbackId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `reply-${Date.now()}`;
      const replyRecord =
        result?.payload && activeSupportMessage
          ? {
              id: result.payload.id ?? fallbackId,
              message: result.payload.message ?? trimmed,
              attachment: result.payload.attachment ?? null,
              attachmentName: result.payload.attachmentName ?? null,
              createdAt: result.payload.createdAt ?? new Date().toISOString(),
              from: {
                id: result.payload.from?.id ?? "",
                name: result.payload.from?.name ?? "Destek Ekibi",
                email: result.payload.from?.email ?? "",
              },
            }
          : null;
      setSupportReplyMessage("");
      if (activeSupportMessage.id) {
        setSupportReplyDrafts((prev) => {
          const next = { ...prev };
          delete next[activeSupportMessage.id];
          return next;
        });
      }
      setSupportReplySuccess("Yanıt başarıyla gönderildi.");
      setSupportMessages((prev) =>
        prev.map((item) =>
          item.id === activeSupportMessage.id
            ? {
                ...item,
                status: "RESPONDED",
                replies: replyRecord ? [...item.replies, replyRecord] : item.replies,
              }
            : item,
        ),
      );
    } catch (error) {
      console.error(error);
      setSupportReplyError(error instanceof Error ? error.message : "Yanıt iletilemedi.");
    } finally {
      setSupportReplySending(false);
    }
  }, [activeSupportMessage, supportReplyMessage, token]);

  const activeSupportConversation = useMemo(() => {
    if (!activeSupportMessage) {
      return [];
    }
    const items = [
      {
        id: activeSupportMessage.id,
        role: "user" as const,
        message: activeSupportMessage.message,
        attachment: activeSupportMessage.attachment ?? null,
        attachmentName: activeSupportMessage.attachmentName ?? null,
        createdAt: activeSupportMessage.createdAt ?? null,
        author: activeSupportMessage.from.name || "Üye",
        email: activeSupportMessage.from.email,
        department: activeSupportMessage.departmentLabel,
      },
      ...activeSupportMessage.replies.map((reply) => ({
        id: reply.id,
        role: "admin" as const,
        message: reply.message,
        attachment: reply.attachment ?? null,
        attachmentName: reply.attachmentName ?? null,
        createdAt: reply.createdAt ?? null,
        author: reply.from.name || "Destek Ekibi",
        email: reply.from.email,
        department: activeSupportMessage.departmentLabel,
      })),
    ];
    return items.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeA - timeB;
    });
  }, [activeSupportMessage]);

  // Mesaj listesi için scroll - 8 mesaj sonrası
  useEffect(() => {
    if (!messageListRef.current || filteredSupportMessages.length <= 8) {
      return;
    }
    // DOM'un güncellenmesi için kısa bir gecikme
    const timer = setTimeout(() => {
      const container = messageListRef.current;
      if (!container) return;
      const messageButtons = container.querySelectorAll('button[type="button"]');
      if (messageButtons.length > 8) {
        const eighthMessage = messageButtons[7] as HTMLElement;
        if (eighthMessage) {
          const containerRect = container.getBoundingClientRect();
          const messageRect = eighthMessage.getBoundingClientRect();
          const scrollPosition = messageRect.top - containerRect.top + container.scrollTop - 20;
          container.scrollTo({ top: Math.max(0, scrollPosition), behavior: 'smooth' });
        }
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [filteredSupportMessages.length]);

  // Konuşma görünümü için scroll - 8 mesaj veya 4 satır sonrası
  useEffect(() => {
    if (!conversationRef.current || !activeSupportConversation.length) {
      return;
    }
    // DOM'un güncellenmesi için kısa bir gecikme
    const timer = setTimeout(() => {
      const container = conversationRef.current;
      if (!container) return;
      const messages = container.querySelectorAll('article');
      
      if (messages.length > 8) {
        // 8 mesaj sonrası scroll
        const eighthMessage = messages[7] as HTMLElement;
        if (eighthMessage) {
          const containerRect = container.getBoundingClientRect();
          const messageRect = eighthMessage.getBoundingClientRect();
          const scrollPosition = messageRect.top - containerRect.top + container.scrollTop - 20;
          container.scrollTo({ top: Math.max(0, scrollPosition), behavior: 'smooth' });
          return;
        }
      }
      
      // 4 satır kontrolü - mesajların toplam yüksekliği kontrol edilir
      let totalHeight = 0;
      let lineCount = 0;
      for (let i = 0; i < messages.length; i++) {
        const msg = messages[i] as HTMLElement;
        const msgHeight = msg.offsetHeight;
        const msgText = msg.querySelector('p');
        if (msgText) {
          const computedStyle = window.getComputedStyle(msgText);
          const lineHeight = parseFloat(computedStyle.lineHeight) || 20;
          const lines = Math.ceil(msgHeight / lineHeight);
          lineCount += lines;
          totalHeight += msgHeight;
        } else {
          totalHeight += msgHeight;
        }
        
        if (lineCount > 4 || totalHeight > container.clientHeight * 1.5) {
          const containerRect = container.getBoundingClientRect();
          const messageRect = msg.getBoundingClientRect();
          const scrollPosition = messageRect.top - containerRect.top + container.scrollTop - 20;
          container.scrollTo({ top: Math.max(0, scrollPosition), behavior: 'smooth' });
          break;
        }
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [activeSupportConversation.length]);

  const activeSupportProfile = useMemo(() => {
    if (!activeSupportMessage?.from.id) {
      return null;
    }
    return supportProfiles[activeSupportMessage.from.id] ?? null;
  }, [activeSupportMessage?.from.id, supportProfiles]);

  const activeSupportServiceList = useMemo(() => {
    const unique = new Set<string>();
    if (activeSupportProfile?.serviceExpertise) {
      Object.values(activeSupportProfile.serviceExpertise).forEach((list) => {
        if (Array.isArray(list)) {
          list.forEach((item) => {
            const trimmed = typeof item === "string" ? item.trim() : "";
            if (trimmed) {
              unique.add(trimmed);
            }
          });
        }
      });
    }
    if (activeSupportProfile?.serviceAreas) {
      activeSupportProfile.serviceAreas.forEach((item) => {
        const trimmed = typeof item === "string" ? item.trim() : "";
        if (trimmed) {
          unique.add(trimmed);
        }
      });
    }
    if (!unique.size && activeSupportMessage?.departmentLabel) {
      unique.add(activeSupportMessage.departmentLabel);
    }
    return Array.from(unique);
  }, [activeSupportProfile, activeSupportMessage?.departmentLabel]);

  const activeSupportAvatarUrl = resolveImageSource(
    activeSupportProfile?.profile?.avatarUrl,
    activeSupportProfile?.profile?.photoUrl,
    activeSupportProfile?.profile?.photo,
    activeSupportProfile?.profile?.imageUrl,
    activeSupportProfile?.avatarUrl,
    activeSupportProfile?.photoUrl,
  );

  const activeContactName = useMemo(() => {
    if (activeSupportProfile?.profile?.firstName || activeSupportProfile?.profile?.lastName) {
      return `${activeSupportProfile?.profile?.firstName ?? ""} ${activeSupportProfile?.profile?.lastName ?? ""}`.trim();
    }
    if (activeSupportMessage?.from.name) {
      return activeSupportMessage.from.name;
    }
    return activeSupportMessage?.from.email ?? "Bilinmeyen Üye";
  }, [activeSupportMessage?.from.email, activeSupportMessage?.from.name, activeSupportProfile]);

  const activeContactEmail = activeSupportMessage?.from.email ?? activeSupportProfile?.email ?? "-";
  const activeContactPhone = activeSupportProfile?.phone ?? "-";
  const activeContactRole = activeSupportProfile?.role
    ? getRoleLabel(activeSupportProfile.role)
    : activeSupportMessage?.departmentLabel ?? "Destek";

  const activeContactLocation = useMemo(() => {
    if (!activeSupportProfile?.profile) {
      return "-";
    }
    const { province, city, district, neighborhood } = activeSupportProfile.profile;
    const parts = [province, city, district, neighborhood].map((part) => part?.trim()).filter((part) => !!part);
    return parts.length ? parts.join(" / ") : "-";
  }, [activeSupportProfile]);

  const renderMessagesPage = () => (
    <div className="admin-chat">
      <aside className="admin-chat__sidebar">
        <div className="admin-chat__sidebar-top">
          <div className="admin-chat__profile">
            <div className="admin-chat__profile-image" aria-hidden="true">
              {getInitials(
                `${user?.profile?.firstName ?? ""} ${user?.profile?.lastName ?? ""}`.trim() || user?.email || "Admin",
              )}
            </div>
            <div>
              <strong>
                {user?.profile?.firstName || user?.profile?.lastName
                  ? `${user?.profile?.firstName ?? ""} ${user?.profile?.lastName ?? ""}`.trim()
                  : user?.email ?? "Admin Paneli"}
              </strong>
              <span>Proje Yöneticisi</span>
            </div>
          </div>
          <nav className="admin-chat__menu">
            <button
              type="button"
              className={supportFilter === "ALL" ? "is-active" : undefined}
              onClick={() => handleSupportFilterChange("ALL")}
            >
              <span>Tüm Mesajlar</span>
              <small>{supportMessages.length}</small>
            </button>
            {SUPPORT_MESSAGE_DEPARTMENTS.map((department) => {
              const total = supportCounts.total?.[department.id] ?? 0;
              const unread = supportCounts.unread?.[department.id] ?? 0;
              return (
                <button
                  key={department.id}
                  type="button"
                  className={supportFilter === department.id ? "is-active" : undefined}
                  onClick={() => handleSupportFilterChange(department.id)}
                >
                  <span>{department.label}</span>
                  <small>{total}</small>
                  {unread > 0 ? <span className="admin-chat__badge">{unread}</span> : null}
                </button>
              );
            })}
          </nav>
        </div>
        <div className="admin-chat__sidebar-scroll">
          {activeSupportMessage ? (
            <div className="admin-chat__contact-card">
              <div className="admin-chat__contact-header">
                <button
                  type="button"
                  className={`admin-chat__contact-avatar${
                    activeSupportAvatarUrl ? " has-image is-clickable" : ""
                  }`}
                  onClick={() => {
                    if (activeSupportAvatarUrl) {
                      setAvatarPreviewUrl(activeSupportAvatarUrl);
                    }
                  }}
                  aria-label={activeSupportAvatarUrl ? "Profil fotoğrafını büyüt" : "Kullanıcı avatarı"}
                >
                  {activeSupportAvatarUrl ? (
                    <img src={activeSupportAvatarUrl} alt="Kullanıcı profil fotoğrafı" />
                  ) : (
                    getInitials(activeContactName || activeContactEmail)
                  )}
                </button>
                <div>
                  <strong>{activeContactName}</strong>
                  <span>{activeContactRole}</span>
                </div>
              </div>
              <div className="admin-chat__contact-info">
                <div>
                  <span>E-posta</span>
                  <strong>{activeContactEmail}</strong>
                </div>
                <div>
                  <span>Telefon</span>
                  <strong>{activeContactPhone}</strong>
                </div>
                <div>
                  <span>Adres</span>
                  <strong>{activeContactLocation}</strong>
                </div>
                <div>
                  <span>Kayıt Tarihi</span>
                  <strong>{formatDate(activeSupportProfile?.createdAt)}</strong>
                </div>
                <div>
                  <span>Son Giriş</span>
                  <strong>{formatDate(activeSupportProfile?.lastLoginAt)}</strong>
                </div>
              </div>
              <div className="admin-chat__services">
                <h4>Hizmet Alanları</h4>
                {activeSupportServiceList.length ? (
                  <ul>
                    {activeSupportServiceList.map((service) => (
                      <li key={service}>{service}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Hizmet bilgisi bulunamadı.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="admin-chat__placeholder">
              <p>Soldaki listeden bir mesaj seçtiğinizde kullanıcının detayları burada görünecek.</p>
            </div>
          )}
        </div>
      </aside>
      <div className="admin-chat__main">
        <section className="admin-chat__list">
          <div ref={messageListRef} className="admin-chat__list-body" style={{ overflowY: "auto", maxHeight: "calc(100vh - 200px)" }}>
            {supportError ? (
              <div className="admin-chat__empty admin-chat__empty--error">{supportError}</div>
            ) : supportLoading ? (
              <div className="admin-chat__empty">Mesajlar yükleniyor…</div>
            ) : filteredSupportMessages.length === 0 ? (
              <div className="admin-chat__empty">Son seçiminize uygun mesaj bulunamadı.</div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  padding: "16px",
                }}
              >
                {filteredSupportMessages.map((message) => {
                  const isActive = activeSupportMessageId === message.id;
                  const isUnread = message.status.toUpperCase() !== "READ";
                  const profile = supportProfiles[message.from.id];
                  const avatarUrl = resolveImageSource(
                    profile?.profile?.avatarUrl,
                    profile?.profile?.photoUrl,
                    profile?.profile?.photo,
                    profile?.profile?.imageUrl,
                    profile?.avatarUrl,
                    profile?.photoUrl,
                  );
                  const messagePreview = message.message.length > 150 
                    ? message.message.substring(0, 150) + "..." 
                    : message.message;
                  return (
                    <button
                      key={message.id}
                      type="button"
                      onClick={() => handleSupportMessageSelect(message)}
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "flex-start",
                        justifyContent: "flex-start",
                        padding: "12px",
                        border: isActive ? "2px solid #3b82f6" : "1px solid #e2e8f0",
                        borderRadius: "8px",
                        background: isActive ? "#eff6ff" : "white",
                        cursor: "pointer",
                        transition: "all 0.2s",
                        position: "relative",
                        textAlign: "left",
                        boxShadow: isActive ? "0 4px 12px rgba(59, 130, 246, 0.15)" : "0 2px 4px rgba(0,0,0,0.05)",
                        width: "100%",
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.background = "#f8fafc";
                          e.currentTarget.style.borderColor = "#cbd5e1";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.background = "white";
                          e.currentTarget.style.borderColor = "#e2e8f0";
                        }
                      }}
                    >
                      {isUnread && (
                        <span
                          style={{
                            position: "absolute",
                            top: "8px",
                            right: "8px",
                            background: "#ef4444",
                            color: "white",
                            borderRadius: "50%",
                            width: "20px",
                            height: "20px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "11px",
                            fontWeight: "600",
                          }}
                        >
                          !
                        </span>
                      )}
                      <div
                        style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "50%",
                          background: avatarUrl ? "transparent" : "#e2e8f0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          marginRight: "12px",
                          overflow: "hidden",
                          flexShrink: 0,
                        }}
                      >
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt={`${message.from.name || "Kullanıcı"} profil fotoğrafı`}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        ) : (
                          <span style={{ fontSize: "18px", color: "#64748b" }}>
                            {getInitials(message.from.name || message.from.email)}
                          </span>
                        )}
                      </div>
                      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px", minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                          <div style={{ display: "flex", flexDirection: "column", gap: "2px", flex: 1, minWidth: 0 }}>
                            <span
                              style={{
                                fontSize: "10px",
                                color: "#64748b",
                                fontWeight: "600",
                                textTransform: "uppercase",
                              }}
                            >
                              {message.departmentLabel}
                            </span>
                            <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: "400" }}>
                              {message.from.name || "İsimsiz"}
                            </span>
                          </div>
                          {message.createdAt && (
                            <time style={{ fontSize: "10px", color: "#94a3b8", whiteSpace: "nowrap", marginLeft: "8px" }}>
                              {formatDate(message.createdAt)}
                            </time>
                          )}
                        </div>
                        <span style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>
                          {message.from.email || "E-posta yok"}
                        </span>
                        <p
                          style={{
                            fontSize: "13px",
                            color: "#4b5563",
                            margin: 0,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            lineHeight: "1.4",
                          }}
                        >
                          {messagePreview}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
        <section className="admin-chat__conversation">
          {activeSupportMessage ? (
            <div className="admin-support__conversation-wrapper">
              <div className="admin-support__conversation-header">
                <div className="admin-support__conversation-user">
                  <button
                    type="button"
                    className={`admin-support__conversation-avatar${
                      activeSupportAvatarUrl ? " has-image is-clickable" : ""
                    }`}
                    onClick={() => {
                      if (activeSupportAvatarUrl) {
                        setAvatarPreviewUrl(activeSupportAvatarUrl);
                      }
                    }}
                    aria-label={activeSupportAvatarUrl ? "Profil fotoğrafını büyüt" : "Kullanıcı avatarı"}
                  >
                    {activeSupportAvatarUrl ? (
                      <img src={activeSupportAvatarUrl} alt="Kullanıcı profil fotoğrafı" />
                    ) : (
                      getInitials(activeContactName || activeContactEmail)
                    )}
                  </button>
                  <div>
                    <h3>{activeContactName}</h3>
                    <span>{activeContactRole}</span>
                  </div>
                </div>
                <div className="admin-support__conversation-meta">
                  <span>{activeContactEmail}</span>
                  {activeSupportProfile?.lastLoginAt ? (
                    <time>{formatDate(activeSupportProfile.lastLoginAt)}</time>
                  ) : null}
                </div>
              </div>
              <div ref={conversationRef} className="admin-support__conversation" style={{ overflowY: "auto", maxHeight: "calc(100vh - 400px)" }}>
                  {activeSupportConversation.map((item) => (
                    <article key={item.id} className={`admin-support__bubble admin-support__bubble--${item.role}`}>
                      <p>{item.message}</p>
                      {item.attachment ? (
                        <a
                          href={item.attachment}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-support__detail-attachment"
                          download={item.attachmentName || undefined}
                        >
                          {item.attachmentName ? `${item.attachmentName} dosyasını görüntüle` : "Ek dosyayı görüntüle"}
                        </a>
                      ) : null}
                    </article>
                  ))}
                </div>
              <div className="admin-support__reply">
                <label htmlFor="adminSupportReply">
                  <span>Yanıtınız</span>
                  <textarea
                    id="adminSupportReply"
                    rows={4}
                    placeholder="Bu talebe yanıtınızı yazın…"
                    value={supportReplyMessage}
                    onChange={handleSupportReplyChange}
                  />
                </label>
                {supportReplyError ? <p className="admin-support__reply-error">{supportReplyError}</p> : null}
                {supportReplySuccess ? (
                  <p className="admin-support__reply-success" role="status">
                    {supportReplySuccess}
                  </p>
                ) : null}
                <div className="admin-support__reply-actions">
                  <button
                    type="button"
                    className="admin-button"
                    onClick={handleSupportReplySubmit}
                    disabled={supportReplySending}
                  >
                    {supportReplySending ? "Gönderiliyor…" : "Yanıtı Gönder"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="admin-chat__empty">Detay görüntülemek için listeden bir mesaj seçin.</div>
          )}
        </section>
      </div>
    </div>
  );

  const handleMoveCard = useCallback((cardId: string, direction: "up" | "down") => {
    const currentIndex = featureCards.findIndex((c) => c.id === cardId);
    if (currentIndex === -1) return;
    if (direction === "up" && currentIndex === 0) return;
    if (direction === "down" && currentIndex === featureCards.length - 1) return;
    
    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    const newCards = [...featureCards];
    [newCards[currentIndex], newCards[newIndex]] = [newCards[newIndex], newCards[currentIndex]];
    
    // Update orders
    const updates = newCards.map((card, index) => ({
      id: card.id,
      order: index,
    }));
    
    setCardSaving(true);
    fetch("/api/v1/category-feature-cards/update-orders", {
      method: "POST",
      headers: headers ?? {},
      body: JSON.stringify({ updates }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Sıralama güncellenemedi");
        setFeatureCards(newCards);
      })
      .catch((err) => {
        console.error(err);
        setCardError("Sıralama güncellenirken hata oluştu");
      })
      .finally(() => setCardSaving(false));
  }, [featureCards, headers]);

  const loadHomePageCards = useCallback(async () => {
    if (!token || !headers) {
      console.warn("⚠️ loadHomePageCards: token veya headers yok");
      return;
    }
    console.log("🔄 Ana sayfa kartları yükleniyor...");
    setHomePageCardLoading(true);
    setHomePageCardError(null);
    try {
      // Ana sayfada gösterilecek 7 kart (resimdeki sırayla):
      // 1. Ev Temizliği (TEMIZLIK)
      // 2. Tadilat & Tamirat (TADILAT)
      // 3. Nakliye (NAKLIYAT)
      // 4. Özel Ders (OZEL_DERS)
      // 5. Etkinlik & Organizasyon (ORGANIZASYON)
      // 6. Tamirat & Teknik Servis (TAMIR)
      // 7. İş İlanları (DIGER)
      // Not: Transfer ayrı bir kategori sayfasıdır, ana sayfada gösterilmez
      
      const homepageCardSpecs: Array<{ group: CategoryGroup; cardIndex?: number; title?: string }> = [
        { group: "TEMIZLIK", cardIndex: 0 }, // Ev Temizliği
        { group: "TADILAT", cardIndex: 0 }, // Tadilat & Tamirat
        { group: "NAKLIYAT", cardIndex: 0 }, // Nakliye
        { group: "OZEL_DERS", cardIndex: 0 }, // Özel Ders
        { group: "ORGANIZASYON", cardIndex: 0 }, // Etkinlik & Organizasyon
        { group: "TAMIR", cardIndex: 0 }, // Tamirat & Teknik Servis
        { group: "DIGER", cardIndex: 0 }, // İş İlanları
      ];
      
      console.log("📋 Ana sayfa kart spesifikasyonları:", homepageCardSpecs.length);
      
      const cardPromises = homepageCardSpecs.map(async (spec, index) => {
        try {
          const url = `/api/v1/category-feature-cards/?group=${spec.group}&cardType=POPULAR`;
          console.log(`  → [${index + 1}/7] ${spec.group} için API çağrısı (cardIndex: ${spec.cardIndex}):`, url);
          const response = await fetch(url, {
            headers,
          });
          console.log(`  ← [${index + 1}/7] ${spec.group} yanıt durumu:`, response.status, response.ok);
          if (!response.ok) {
            console.warn(`  ⚠️ [${index + 1}/7] ${spec.group} için kart bulunamadı (${response.status})`);
            return null;
          }
          const payload = (await response.json()) as { cards?: Array<{
            id: string;
            title: string;
            description: string | null;
            imageUrl: string | null;
            order: number;
            categoryGroup: string;
          }> };
          console.log(`  📦 [${index + 1}/7] ${spec.group} API yanıtı:`, payload);
          console.log(`  📋 [${index + 1}/7] ${spec.group} cards array:`, payload.cards);
          console.log(`  🔢 [${index + 1}/7] ${spec.group} cards length:`, payload.cards?.length ?? 0);
          
          if (!payload.cards || payload.cards.length === 0) {
            console.log(`  ⚠️ [${index + 1}/7] ${spec.group} için kart bulunamadı (boş liste)`);
            return null;
          }
          
          // Eğer title belirtilmişse o başlıklı kartı bul, yoksa cardIndex'e göre seç
          let selectedCard = null;
          if (spec.title) {
            selectedCard = payload.cards.find(c => c.title.toLowerCase().includes(spec.title!.toLowerCase()));
            if (!selectedCard && payload.cards.length > spec.cardIndex!) {
              selectedCard = payload.cards[spec.cardIndex!];
            }
          } else {
            selectedCard = payload.cards[spec.cardIndex ?? 0];
          }
          
          if (selectedCard) {
            console.log(`  ✅ [${index + 1}/7] ${spec.group} için kart bulundu:`, selectedCard.title);
            return { ...selectedCard, categoryGroup: spec.group as CategoryGroup };
          } else {
            console.log(`  ⚠️ [${index + 1}/7] ${spec.group} için belirtilen kart bulunamadı`);
            return null;
          }
        } catch (error) {
          console.error(`  ❌ [${index + 1}/7] ${spec.group} için hata:`, error);
          return null;
        }
      });
      
      const allCards = await Promise.all(cardPromises);
      const cards = allCards.filter((card): card is {
        id: string;
        title: string;
        description: string | null;
        imageUrl: string | null;
        order: number;
        categoryGroup: CategoryGroup;
      } => card !== null && typeof card.categoryGroup === "string");
      
      console.log(`📊 Toplam ${cards.length} kart bulundu (hedef: 7)`);
      
      // Önce localStorage'dan kaydedilmiş sıralamayı kontrol et
      const homepageCardOrderKey = "homepageCardOrder";
      let savedOrder: Array<{ id: string; categoryGroup: string }> | null = null;
      try {
        const savedOrderRaw = localStorage.getItem(homepageCardOrderKey);
        if (savedOrderRaw) {
          savedOrder = JSON.parse(savedOrderRaw) as Array<{ id: string; categoryGroup: string }>;
        }
      } catch (err) {
        console.warn("localStorage'dan sıralama bilgisi okunamadı:", err);
      }
      
      // Sıralama: Önce kaydedilmiş sıralama varsa onu kullan, yoksa homepageCardSpecs sırasına göre
      let sortedCards: typeof cards;
      if (savedOrder && savedOrder.length === cards.length) {
        // Kaydedilmiş sıralama ile kartları eşleştir
        sortedCards = savedOrder
          .map((orderItem) => cards.find((card) => card.id === orderItem.id && card.categoryGroup === orderItem.categoryGroup))
          .filter((card): card is typeof cards[number] => card !== undefined);
        
        // Eğer tüm kartlar eşleşmediyse, eksik kartları ekle
        const missingCards = cards.filter((card) => !sortedCards.some((c) => c.id === card.id));
        sortedCards = [...sortedCards, ...missingCards];
      } else {
        // Varsayılan sıralama: homepageCardSpecs sırasına göre
        sortedCards = cards.sort((a, b) => {
          const indexA = homepageCardSpecs.findIndex(spec => 
            spec.group === a.categoryGroup && 
            (spec.title ? a.title.toLowerCase().includes(spec.title.toLowerCase()) : true)
          );
          const indexB = homepageCardSpecs.findIndex(spec => 
            spec.group === b.categoryGroup && 
            (spec.title ? b.title.toLowerCase().includes(spec.title.toLowerCase()) : true)
          );
          return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
        });
      }
      
      console.log("✅ Ana sayfa kartları başarıyla yüklendi:", sortedCards.map((c, i) => `${i + 1}. ${c.title} (${c.categoryGroup})`));
      setHomePageCards(sortedCards.map(card => ({
        ...card,
        categoryGroup: card.categoryGroup as string,
      })));
    } catch (requestError) {
      console.error("❌ Ana sayfa kartları yüklenirken hata:", requestError);
      setHomePageCardError("Ana sayfa kartları yüklenirken bir sorun oluştu.");
      setHomePageCards([]);
    } finally {
      setHomePageCardLoading(false);
      console.log("🏁 Ana sayfa kartları yükleme tamamlandı");
    }
  }, [token, headers]);

  const handleMoveHomePageCard = useCallback((cardId: string, direction: "up" | "down") => {
    const currentIndex = homePageCards.findIndex((c) => c.id === cardId);
    if (currentIndex === -1) return;
    if (direction === "up" && currentIndex === 0) return;
    if (direction === "down" && currentIndex === homePageCards.length - 1) return;
    
    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    const newCards = [...homePageCards];
    [newCards[currentIndex], newCards[newIndex]] = [newCards[newIndex], newCards[currentIndex]];
    
    // Ana sayfa kartlarının sırasını localStorage'da sakla
    // Ana sayfa kartları her kategoriden bir kart gösterdiği için,
    // sıralama bilgisini localStorage'da saklayıp yüklerken kullanıyoruz
    const homepageCardOrderKey = "homepageCardOrder";
    
    // Yeni sıralamayı localStorage'a kaydet
    const orderData = newCards.map((card) => ({
      id: card.id,
      categoryGroup: card.categoryGroup,
    }));
    try {
      localStorage.setItem(homepageCardOrderKey, JSON.stringify(orderData));
    } catch (err) {
      console.error("localStorage'a kaydedilemedi:", err);
    }
    
    // UI'yi güncelle
    setHomePageCards(newCards);
  }, [homePageCards]);

  const handleSaveCard = useCallback(async () => {
    if (!editingCard || !headers) return;

    // Onay iste
    if (!window.confirm("Değişiklikleri kaydetmek istediğinize emin misiniz?")) {
      return;
    }
    
    // Determine which group to use
    let groupToUse: CategoryGroup;
    if (editingCard.id) {
      // For updates, find the card's group from existing cards
      const allCards = selectedPage === "HOME" ? homePageCards : featureCards;
      const existingCard = allCards.find(c => c.id === editingCard.id);
      groupToUse = (existingCard?.categoryGroup as CategoryGroup) || selectedCardGroup || (selectedPage !== "HOME" ? selectedPage as CategoryGroup : "TEMIZLIK");
    } else {
        // For new cards
      if (selectedPage === "HOME") {
        // If on homepage, use selectedCardGroup or default to TEMIZLIK
        groupToUse = (selectedCardGroup as CategoryGroup) || "TEMIZLIK";
      } else {
        // If on category page, use selectedPage
        groupToUse = selectedPage as CategoryGroup;
      }
    }
    
    setCardSaving(true);
    setCardError(null);
    try {
      if (editingCard.id) {
        // Update
        const response = await fetch(`/api/v1/category-feature-cards/${editingCard.id}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({
            title: editingCard.title,
            description: editingCard.description || null,
            imageUrl: editingCard.imageUrl || null,
            order: editingCard.order,
            cardType: editingCard.cardType || "POPULAR",
          }),
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.error("API Error Response:", errorText);
          throw new Error(`Kart güncellenemedi: ${response.status} ${errorText}`);
        }
      } else {
        // Create
        // Ana sayfada kart ekleniyorsa, order'ı 0 yap ki ilk sırada görünsün
        const orderValue = selectedPage === "HOME" ? 0 : editingCard.order;
        console.log("Kart ekleniyor:", {
          selectedPage,
          groupToUse,
          orderValue,
          cardType: editingCard.cardType || "POPULAR",
          title: editingCard.title,
        });
        const response = await fetch("/api/v1/category-feature-cards/", {
          method: "POST",
          headers,
          body: JSON.stringify({
            categoryGroup: groupToUse,
            title: editingCard.title,
            description: editingCard.description || null,
            imageUrl: editingCard.imageUrl || null,
            order: orderValue,
            cardType: editingCard.cardType || "POPULAR",
          }),
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.error("API Error Response:", errorText);
          throw new Error(`Kart oluşturulamadı: ${response.status} ${errorText}`);
        }
      }
      setEditingCard(null);
      
      // Reload cards based on current view
      if (selectedPage === "HOME") {
        void loadHomePageCards();
        // Also reload the category's cards if we know the group
        if (groupToUse) {
          void loadFeatureCards(groupToUse, false);
        }
      } else {
        // Seçilen kategoriye göre tüm kartları getir (hem POPULAR hem LIST)
        void loadFeatureCards(groupToUse, true);
      }
    } catch (err) {
      console.error("Kart kaydetme hatası:", err);
      const errorMessage = err instanceof Error ? err.message : "Kart kaydedilirken hata oluştu";
      setCardError(errorMessage);
    } finally {
      setCardSaving(false);
    }
  }, [editingCard, headers, selectedCardGroup, selectedPage, loadFeatureCards, loadHomePageCards, homePageCards, featureCards]);

  const handleDeleteCard = useCallback(async (cardId: string) => {
    if (!headers || !confirm("Bu kartı silmek istediğinizden emin misiniz?")) return;
    const groupToUse = selectedCardGroup || (selectedPage !== "HOME" ? selectedPage : "TEMIZLIK");
    try {
      const response = await fetch(`/api/v1/category-feature-cards/${cardId}`, {
        method: "DELETE",
        headers,
      });
      if (!response.ok) throw new Error("Kart silinemedi");
      void loadFeatureCards(groupToUse);
    } catch (err) {
      console.error(err);
      setCardError("Kart silinirken hata oluştu");
    }
  }, [headers, selectedCardGroup, selectedPage, loadFeatureCards]);

  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>, cardId: string | null) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (cardId) {
        setEditingCard((prev) => (prev ? { ...prev, imageUrl: dataUrl } : null));
      } else {
        setEditingCard((prev) => (prev ? { ...prev, imageUrl: dataUrl } : {
          id: null,
          title: "",
          description: "",
          imageUrl: dataUrl,
          order: featureCards.length,
          cardType: "POPULAR",
        }));
      }
    };
    reader.readAsDataURL(file);
  }, [featureCards.length]);
  
  const handleLoadCards = useCallback(() => {
    if (selectedPage === "HOME") {
      void loadHomePageCards();
    } else {
      // Seçilen kategoriye göre tüm kartları getir (düzenleme ve sıralama için)
      void loadFeatureCards(selectedPage, true);
    }
  }, [selectedPage, loadHomePageCards, loadFeatureCards]);

  // İlan Yönetimi fonksiyonları
  const loadManagementData = useCallback(async (userId: string, category: "ilanlar" | "mesajlar" | "teklifler") => {
    if (!token) {
      return;
    }
    setManagementLoading(true);
    setManagementError(null);
    try {
      let endpoint = "";
      let response: Response;
      
      // Mevcut backend endpoint'lerini kullan
      if (category === "ilanlar") {
        // Önce kullanıcıya özel endpoint'i dene
        endpoint = `/api/v1/admin/users/${userId}/quote-requests`;
        response = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        // Eğer yoksa, feed endpoint'ini kullan (ama bu sadece IN_PROGRESS ilanları getirir)
        // Artık backend'de admin endpoint'i var, bu yüzden bu durum çok nadir olmalı
        if (!response.ok && response.status === 404) {
          endpoint = "/api/v1/quote-requests/feed";
          response = await fetch(endpoint, {
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      } else if (category === "mesajlar") {
        // Önce kullanıcıya özel endpoint'i dene
        endpoint = `/api/v1/admin/users/${userId}/notifications`;
        response = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        // Eğer yoksa, tüm mesajları çekip filtrele
        if (!response.ok && response.status === 404) {
          endpoint = "/api/v1/notifications/";
          response = await fetch(endpoint, {
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      } else if (category === "teklifler") {
        // Önce kullanıcıya özel endpoint'i dene
        endpoint = `/api/v1/admin/users/${userId}/offers`;
        response = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        // Eğer yoksa, tüm teklifleri çekip filtrele
        if (!response.ok && response.status === 404) {
          endpoint = "/api/v1/offers/";
          response = await fetch(endpoint, {
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      } else {
        throw new Error("Geçersiz kategori");
      }
      
      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `${category} yüklenemedi`;
        try {
          const errorData = JSON.parse(errorText) as { message?: string };
          errorMessage = errorData.message || errorMessage;
        } catch {
          // HTML error sayfası gelmiş olabilir
          if (errorText.includes("Cannot GET")) {
            errorMessage = `Backend'de ${endpoint} endpoint'i bulunamadı. Backend'de bu endpoint'in eklenmesi gerekiyor.`;
          } else if (errorText) {
            errorMessage = errorText.substring(0, 200); // İlk 200 karakteri al
          }
        }
        throw new Error(errorMessage);
      }
      
      const data = (await response.json()) as unknown;
      let list: any[] = [];
      if (Array.isArray(data)) {
        list = data;
      } else if (data && typeof data === "object") {
        const payload = data as { requests?: unknown[]; notifications?: unknown[]; offers?: unknown[]; data?: unknown[] };
        if (category === "ilanlar" && Array.isArray(payload.requests)) {
          list = payload.requests;
        } else if (category === "mesajlar" && Array.isArray(payload.notifications)) {
          list = payload.notifications;
        } else if (category === "teklifler" && Array.isArray(payload.offers)) {
          list = payload.offers;
        } else if (Array.isArray(payload.data)) {
          list = payload.data;
        }
      }
      
      // userId'ye göre filtrele (eğer tüm veriler çekildiyse)
      if (list.length > 0) {
        if (category === "mesajlar") {
          // Mesajlar için her zaman userId'ye göre filtrele
          list = list.filter((item: any) => {
            const itemUserId = item.userId;
            return itemUserId === userId;
          });
        } else if (category === "ilanlar") {
          // İlanlar için userId'ye göre filtrele ve beklemede olanları da göster
          list = list.filter((item: any) => {
            const itemUserId = item.customerId || item.customer?.id || item.userId || item.user?.id;
            return itemUserId === userId;
          });
        } else if (category === "teklifler") {
          // Teklifler için userId'ye göre filtrele
          list = list.filter((item: any) => {
            const itemUserId = item.providerId || item.provider?.id || item.customerId || item.customer?.id || item.userId || item.user?.id;
            return itemUserId === userId;
          });
        }
      }
      
      setManagementData(list);
    } catch (error) {
      console.error(`${category} yüklenirken hata:`, error);
      const errorMessage = error instanceof Error ? error.message : `${category} yüklenemedi`;
      setManagementError(errorMessage);
      setManagementData([]);
    } finally {
      setManagementLoading(false);
    }
  }, [token]);

  const handleDeleteItem = useCallback(async (itemId: string, category: "ilanlar" | "mesajlar" | "teklifler") => {
    if (!token || !selectedManagementUserId) {
      return;
    }
    
    if (!confirm(`Bu ${category === "ilanlar" ? "ilanı" : category === "mesajlar" ? "mesajı" : "teklifi"} silmek istediğinizden emin misiniz?`)) {
      return;
    }
    
    setDeletingItemId(itemId);
    try {
      let endpoint = "";
      
      // Backend'de mevcut endpoint'leri kullan
      if (category === "ilanlar") {
        // Normal quote-requests endpoint'i kullan (admin endpoint'i yok)
        endpoint = `/api/v1/quote-requests/${itemId}`;
      } else if (category === "mesajlar") {
        // Mesaj silme endpoint'i
        endpoint = `/api/v1/notifications/${itemId}`;
      } else if (category === "teklifler") {
        // Teklif silme endpoint'i
        endpoint = `/api/v1/offers/${itemId}`;
      }
      
      const response = await fetch(endpoint, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = "Silme işlemi başarısız";
        try {
          const errorData = JSON.parse(errorText) as { message?: string };
          errorMessage = errorData.message || errorMessage;
          
          // Backend'den gelen hata mesajına göre daha açıklayıcı mesaj ekle
          if (errorMessage.includes("bulunamadı") || errorMessage.includes("not found")) {
            errorMessage = "İlan bulunamadı veya silme yetkiniz yok. Backend'de admin için silme yetkisi eklenmesi gerekiyor.";
          } else if (response.status === 403 || response.status === 401) {
            errorMessage = "Bu işlem için yetkiniz yok. Backend'de admin için silme yetkisi eklenmesi gerekiyor.";
          }
        } catch {
          // HTML error sayfası gelmiş olabilir
          if (errorText.includes("Cannot")) {
            errorMessage = `Backend'de ${endpoint} endpoint'i bulunamadı. Backend'de bu endpoint'in eklenmesi gerekiyor.`;
          } else if (errorText) {
            errorMessage = errorText.substring(0, 200);
          }
        }
        throw new Error(errorMessage);
      }
      
      // Listeden kaldır
      setManagementData((prev) => prev.filter((item) => item.id !== itemId));
      alert(`${category === "ilanlar" ? "İlan" : category === "mesajlar" ? "Mesaj" : "Teklif"} başarıyla silindi.`);
    } catch (error) {
      console.error("Silme hatası:", error);
      const errorMessage = error instanceof Error ? error.message : "Silme işlemi başarısız oldu";
      alert(errorMessage);
    } finally {
      setDeletingItemId(null);
    }
  }, [token, selectedManagementUserId]);

  useEffect(() => {
    if (selectedManagementUserId && managementCategory) {
      void loadManagementData(selectedManagementUserId, managementCategory);
    } else {
      setManagementData([]);
    }
  }, [selectedManagementUserId, managementCategory, loadManagementData]);

  const filteredManagementUsers = useMemo(() => {
    if (!userSearch.trim()) {
      return users;
    }
    const query = userSearch.trim().toLowerCase();
    return users.filter((user) => {
      const fullName = getUserFullName(user).toLowerCase();
      const email = (user.email ?? "").toLowerCase();
      const phone = (user.profile?.phone ?? "").toLowerCase();
      return fullName.includes(query) || email.includes(query) || phone.includes(query);
    });
  }, [users, userSearch, getUserFullName]);

  const renderRequestManagementPage = () => {
    const selectedUser = users.find((u) => u.id === selectedManagementUserId);

    return (
      <>
        <header className="admin-section__header">
          <div className="admin-section__actions">
            <div className="admin-section__filters admin-section__filters--compact">
              <label>
                <span>Kullanıcı ara</span>
                <input
                  type="search"
                  placeholder="İsim, e-posta veya telefon"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </label>
            </div>
            <button
              type="button"
              className="admin-button secondary"
              onClick={() => {
                setUserSearch("");
                setSelectedManagementUserId(null);
                setManagementCategory(null);
                setManagementData([]);
              }}
            >
              Temizle
            </button>
            <button type="button" className="admin-button" onClick={() => loadUsers()} disabled={userLoading}>
              {userLoading ? "Yükleniyor…" : "Listeyi yenile"}
            </button>
          </div>
        </header>

        <div className="admin-section__split">
          <div className="admin-section__split-main">
            {userLoading ? (
              <div className="admin-table__empty">Kullanıcılar yükleniyor…</div>
            ) : userError ? (
              <div className="admin-table__empty">Kullanıcılar yüklenirken hata oluştu.</div>
            ) : filteredManagementUsers.length === 0 ? (
              <div className="admin-table__empty">Kayıtlı kullanıcı bulunamadı.</div>
            ) : (
              <table className="admin-table admin-table--users">
                <thead>
                  <tr>
                    <th>Ad Soyad</th>
                    <th>E-posta</th>
                    <th>Rol</th>
                    <th>Kayıt Tarihi</th>
                    <th>İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredManagementUsers.map((user) => {
                    const isSelected = selectedManagementUserId === user.id;
                    return (
                      <tr
                        key={user.id}
                        className={isSelected ? "is-selected" : undefined}
                      >
                        <td>{getUserFullName(user)}</td>
                        <td>{user.email}</td>
                        <td>{user.role ?? "-"}</td>
                        <td>{formatDate(user.createdAt)}</td>
                        <td>
                          <button
                            type="button"
                            className={`admin-button ${isSelected ? "primary" : "secondary"}`}
                            onClick={() => {
                              if (isSelected) {
                                setSelectedManagementUserId(null);
                                setManagementCategory(null);
                              } else {
                                setSelectedManagementUserId(user.id);
                              }
                            }}
                          >
                            {isSelected ? "Seçimi Kaldır" : "Seç"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {selectedUser && (
            <aside className="admin-section__split-side">
              <div className="admin-card">
                <div className="admin-card__header">
                  <h2>{getUserFullName(selectedUser)}</h2>
                  <p>Kullanıcı ID: {selectedUser.id}</p>
                </div>
                
                <div style={{ marginBottom: "24px" }}>
                  <h3 style={{ marginBottom: "12px", fontSize: "16px", fontWeight: "600" }}>Kategori Seç</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <button
                      type="button"
                      className={`admin-button ${managementCategory === "ilanlar" ? "primary" : "secondary"}`}
                      onClick={() => setManagementCategory("ilanlar")}
                      style={{ width: "100%" }}
                    >
                      İlanlar
                    </button>
                    <button
                      type="button"
                      className={`admin-button ${managementCategory === "mesajlar" ? "primary" : "secondary"}`}
                      onClick={() => setManagementCategory("mesajlar")}
                      style={{ width: "100%" }}
                    >
                      Mesajlar
                    </button>
                    <button
                      type="button"
                      className={`admin-button ${managementCategory === "teklifler" ? "primary" : "secondary"}`}
                      onClick={() => setManagementCategory("teklifler")}
                      style={{ width: "100%" }}
                    >
                      Teklifler
                    </button>
                  </div>
                </div>

                {managementCategory && (
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                      <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600" }}>
                        {managementCategory === "ilanlar" ? "İlanlar" : managementCategory === "mesajlar" ? "Mesajlar" : "Teklifler"}
                      </h3>
                      <span style={{ fontSize: "14px", color: "#64748b" }}>
                        {managementData.length} adet
                      </span>
                    </div>

                    {managementLoading ? (
                      <div style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>
                        Yükleniyor…
                      </div>
                    ) : managementError ? (
                      <div style={{ padding: "24px", textAlign: "center", color: "#ef4444" }}>
                        {managementError}
                      </div>
                    ) : managementData.length === 0 ? (
                      <div style={{ padding: "24px", textAlign: "center", color: "#64748b" }}>
                        {managementCategory === "ilanlar" ? "İlan" : managementCategory === "mesajlar" ? "Mesaj" : "Teklif"} bulunamadı.
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxHeight: "600px", overflowY: "auto" }}>
                        {managementData.map((item) => (
                          <div
                            key={item.id}
                            style={{
                              padding: "16px",
                              border: "1px solid #e2e8f0",
                              borderRadius: "8px",
                              background: "white",
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                              <div style={{ flex: 1 }}>
                                {managementCategory === "ilanlar" && (
                                  <>
                                    <h4 style={{ margin: "0 0 8px 0", fontSize: "14px", fontWeight: "600" }}>
                                      {item.serviceRequest?.title || item.serviceLabel || item.categoryLabel || "İlan"}
                                    </h4>
                                    <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#64748b" }}>
                                      Durum: {item.status || "Bilinmiyor"}
                                    </p>
                                    {item.trackingCode && (
                                      <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#64748b" }}>
                                        Takip Kodu: {item.trackingCode}
                                      </p>
                                    )}
                                    {item.createdAt && (
                                      <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                                        Oluşturulma: {formatDate(item.createdAt)}
                                      </p>
                                    )}
                                  </>
                                )}
                                {managementCategory === "mesajlar" && (
                                  <>
                                    <h4 style={{ margin: "0 0 8px 0", fontSize: "14px", fontWeight: "600" }}>
                                      {item.title || item.template || "Mesaj"}
                                    </h4>
                                    <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#64748b" }}>
                                      {typeof item.body === "string" ? item.body.substring(0, 100) + (item.body.length > 100 ? "..." : "") : "İçerik yok"}
                                    </p>
                                    {item.createdAt && (
                                      <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                                        Gönderim: {formatDate(item.createdAt)}
                                      </p>
                                    )}
                                  </>
                                )}
                                {managementCategory === "teklifler" && (
                                  <>
                                    <h4 style={{ margin: "0 0 8px 0", fontSize: "14px", fontWeight: "600" }}>
                                      {item.requestTitle || "Teklif"}
                                    </h4>
                                    <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#64748b" }}>
                                      Tutar: {item.amount ? `${item.amount} ${item.currency || "CAD"}` : "Belirtilmemiş"}
                                    </p>
                                    <p style={{ margin: "0 0 4px 0", fontSize: "12px", color: "#64748b" }}>
                                      Durum: {item.status || "Bilinmiyor"}
                                    </p>
                                    {item.submittedAt && (
                                      <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                                        Gönderim: {formatDate(item.submittedAt)}
                                      </p>
                                    )}
                                  </>
                                )}
                              </div>
                              <button
                                type="button"
                                className="admin-button"
                                style={{ 
                                  background: "#ef4444", 
                                  color: "white",
                                  padding: "8px 16px",
                                  fontSize: "12px",
                                  whiteSpace: "nowrap"
                                }}
                                onClick={() => handleDeleteItem(item.id, managementCategory)}
                                disabled={deletingItemId === item.id}
                              >
                                {deletingItemId === item.id ? "Siliniyor..." : "Sil"}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      </>
    );
  };

  const renderCardsPage = () => {
    const isLoading = selectedPage === "HOME" ? homePageCardLoading : cardLoading;
    const error = selectedPage === "HOME" ? homePageCardError : cardError;
    const cards = selectedPage === "HOME" ? homePageCards : featureCards;
    const isHomePage = selectedPage === "HOME";
    const pageLabel = isHomePage ? "Ana Sayfa" : (CATEGORY_GROUP_LABEL_MAP[selectedPage as CategoryGroup] || selectedPage);
    
    // Debug log - daha okunabilir format
    if (selectedPage === "HOME") {
      console.log("🔵 Ana Sayfa Kartları:", {
        isLoading,
        kartSayisi: homePageCards.length,
        kartlar: homePageCards.map(c => ({ id: c.id, title: c.title, group: c.categoryGroup })),
      });
    } else {
      console.log("🟢 Kategori Kartları:", {
        kategori: selectedPage,
        isLoading,
        kartSayisi: featureCards.length,
        kartlar: featureCards.map(c => ({ id: c.id, title: c.title, order: c.order })),
      });
    }
    
    return (
    <>
      <header className="admin-section__header" style={{ display: "none" }}>
      </header>
      
      {/* Sayfa Seçimi ve Kart Getirme Paneli */}
      <div style={{ marginBottom: "32px", padding: "24px", background: "white", borderRadius: "8px", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
        <div style={{ display: "flex", gap: "16px", alignItems: "flex-end" }}>
          <label style={{ flex: 1 }}>
            <span style={{ display: "block", marginBottom: "8px", fontSize: "14px", fontWeight: "600", color: "#1f2937" }}>
              Sayfa Seç
            </span>
            <select
              value={selectedPage}
              onChange={(e) => setSelectedPage(e.target.value)}
              className="admin-input"
              style={{ width: "100%", fontSize: "15px", padding: "10px 12px" }}
            >
              <option value="HOME">Ana Sayfa</option>
              {CATEGORY_GROUP_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="admin-button"
            onClick={handleLoadCards}
            disabled={isLoading}
            style={{ minWidth: "160px", fontSize: "15px", padding: "10px 20px" }}
          >
            {isLoading ? "Yükleniyor…" : "Kartları Getir"}
          </button>
        </div>
      </div>
      
      {/* Kartların Gösterildiği Bölüm */}
      {isLoading ? (
        <div className="admin-section__panel">
          <div className="admin-table__empty">Kartlar yükleniyor…</div>
        </div>
      ) : error ? (
        <div className="admin-section__panel">
          <div className="admin-table__empty" style={{ color: "#dc2626" }}>
            {error}
          </div>
        </div>
      ) : isHomePage && cards.length > 0 ? (
        <div>
          <div className="admin-section__header" style={{ marginBottom: "16px" }}>
            <div className="admin-section__title-block">
              <div>
                <h2>Ana Sayfa Kartları</h2>
                <p>Ana sayfada gösterilen 4 kart: Temizlik, Tadilat, Nakliyat, Tamirat (her kategoriden en düşük sıra numarasına sahip popüler kart gösterilir)</p>
          </div>
          <div className="admin-summary">
                <span>Aktif Kartlar: {cards.length}</span>
          </div>
        </div>
        <div className="admin-section__actions">
              <button
                type="button"
                className="admin-button"
                onClick={() => setEditingCard({
                  id: null,
                  title: "",
                  description: "",
                  imageUrl: "",
                  order: 0,
                  cardType: "POPULAR",
                })}
              >
                Yeni Kart Ekle
              </button>
              <button type="button" className="admin-button secondary" onClick={() => handleLoadCards()} disabled={isLoading}>
                {isLoading ? "Yükleniyor…" : "Yenile"}
          </button>
        </div>
          </div>
      <div className="admin-section__panel">
            <div style={{ display: "grid", gap: "16px" }}>
              {(cards as typeof homePageCards).map((card) => (
                <div
                  key={card.id}
                  style={{
                    display: "flex",
                    gap: "16px",
                    padding: "16px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    background: "white",
                    alignItems: "center",
                  }}
                >
                  <div style={{ flex: 1, minWidth: "120px" }}>
                    <span style={{ fontSize: "12px", color: "#64748b", fontWeight: "600", display: "block" }}>
                      {CATEGORY_GROUP_LABEL_MAP[card.categoryGroup as CategoryGroup] || card.categoryGroup}
                    </span>
                    {card.imageUrl ? (
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        style={{ width: "120px", height: "80px", objectFit: "cover", borderRadius: "4px", marginTop: "8px" }}
                      />
                    ) : (
                      <div style={{ width: "120px", height: "80px", background: "#f1f5f9", borderRadius: "4px", display: "flex", alignItems: "center", justifyContent: "center", marginTop: "8px", fontSize: "12px", color: "#94a3b8" }}>
                        Resim Yok
                </div>
                    )}
                  </div>
                  <div style={{ flex: 2 }}>
                    <h3 style={{ margin: "0 0 4px 0", fontSize: "16px", fontWeight: "600" }}>{card.title}</h3>
                    <p style={{ margin: "0 0 4px 0", fontSize: "14px", color: "#64748b" }}>{card.description || "Açıklama yok"}</p>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>Sıra: {card.order}</span>
                  </div>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <button
                        type="button"
                        className="admin-button secondary"
                        onClick={() => handleMoveHomePageCard(card.id, "up")}
                        disabled={cards.findIndex((c) => c.id === card.id) === 0 || cardSaving}
                        style={{ padding: "4px 8px", fontSize: "12px" }}
                        title="Yukarı taşı"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="admin-button secondary"
                        onClick={() => handleMoveHomePageCard(card.id, "down")}
                        disabled={cards.findIndex((c) => c.id === card.id) === cards.length - 1 || cardSaving}
                        style={{ padding: "4px 8px", fontSize: "12px" }}
                        title="Aşağı taşı"
                      >
                        ↓
                      </button>
                    </div>
                    <button
                      type="button"
                      className="admin-button secondary"
                      onClick={() => {
                        setEditingCard({
                          id: card.id,
                          title: card.title,
                          description: card.description || "",
                          imageUrl: card.imageUrl || "",
                          order: card.order,
                          cardType: (card as { cardType?: "POPULAR" | "LIST" }).cardType || "POPULAR",
                        });
                      }}
                    >
                      Düzenle
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : !isHomePage && cards.length > 0 ? (
        <div>
          <div className="admin-section__header" style={{ marginBottom: "16px" }}>
            <div className="admin-section__title-block">
              <div>
                <h2>{pageLabel} Sayfası Kartları</h2>
                <p>Seçili kategorideki kartları düzenleyin, sıralayın ve yönetin.</p>
              </div>
              <div className="admin-summary">
                <span>Kart Sayısı: {cards.length}</span>
          </div>
        </div>
        <div className="admin-section__actions">
              <button
                type="button"
                className="admin-button"
                onClick={() => setEditingCard({
                  id: null,
                  title: "",
                  description: "",
                  imageUrl: "",
                  order: (cards as typeof featureCards).length,
                  cardType: "POPULAR",
                })}
              >
                Yeni Kart Ekle
              </button>
              <button type="button" className="admin-button secondary" onClick={() => handleLoadCards()} disabled={isLoading}>
                {isLoading ? "Yükleniyor…" : "Yenile"}
          </button>
        </div>
          </div>
      <div className="admin-section__panel">
            <div style={{ display: "grid", gap: "16px" }}>
              {(cards as typeof featureCards).map((card, index) => (
                <div
                  key={card.id}
                  style={{
                    display: "flex",
                    gap: "16px",
                    padding: "16px",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    background: "white",
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <button
                      type="button"
                      className="admin-button secondary"
                      onClick={() => handleMoveCard(card.id, "up")}
                      disabled={index === 0 || cardSaving}
                      style={{ padding: "4px 8px", fontSize: "12px" }}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="admin-button secondary"
                      onClick={() => handleMoveCard(card.id, "down")}
                      disabled={index === (cards as typeof featureCards).length - 1 || cardSaving}
                      style={{ padding: "4px 8px", fontSize: "12px" }}
                    >
                      ↓
                    </button>
                  </div>
                  <div style={{ flex: 1 }}>
                    {card.imageUrl ? (
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        style={{ width: "120px", height: "80px", objectFit: "cover", borderRadius: "4px" }}
                      />
                    ) : (
                      <div style={{ width: "120px", height: "80px", background: "#f1f5f9", borderRadius: "4px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        Resim Yok
                </div>
        )}
      </div>
                  <div style={{ flex: 2 }}>
                    <h3 style={{ margin: "0 0 4px 0", fontSize: "16px", fontWeight: "600" }}>{card.title}</h3>
                    <p style={{ margin: 0, fontSize: "14px", color: "#64748b" }}>{card.description || "Açıklama yok"}</p>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>Sıra: {card.order}</span>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="admin-button secondary"
                      onClick={() => {
                        console.log("Düzenle butonuna tıklandı, kart:", card);
                        setEditingCard({
                          id: card.id,
                          title: card.title,
                          description: card.description || "",
                          imageUrl: card.imageUrl || "",
                          order: card.order,
                          cardType: (card as { cardType?: "POPULAR" | "LIST" }).cardType || "POPULAR",
                        });
                        console.log("editingCard set edildi");
                      }}
                    >
                      Düzenle
                    </button>
                    <button
                      type="button"
                      className="admin-button danger"
                      onClick={() => handleDeleteCard(card.id)}
                    >
                      Sil
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : !isHomePage && cards.length === 0 ? (
        <div>
          <div className="admin-section__header" style={{ marginBottom: "16px" }}>
            <div className="admin-section__title-block">
              <div>
                <h2>{pageLabel} Sayfası Kartları</h2>
                <p>Seçili kategorideki kartları düzenleyin, sıralayın ve yönetin.</p>
              </div>
              <div className="admin-summary">
                <span>Kart Sayısı: 0</span>
              </div>
            </div>
            <div className="admin-section__actions">
              <button
                type="button"
                className="admin-button"
                onClick={() => setEditingCard({
                  id: null,
                  title: "",
                  description: "",
                  imageUrl: "",
                  order: 0,
                  cardType: "POPULAR",
                })}
              >
                Yeni Kart Ekle
              </button>
              <button type="button" className="admin-button secondary" onClick={() => handleLoadCards()} disabled={isLoading}>
                {isLoading ? "Yükleniyor…" : "Yenile"}
              </button>
            </div>
          </div>
          {(() => {
            const fallback = CATEGORY_SERVICE_LISTS[selectedPage as keyof typeof CATEGORY_SERVICE_LISTS];
            const fallbackPopular = (fallback?.popularFallback ?? []).map((item, index) => ({
              id: `fallback-${String(selectedPage)}-${index}`,
              title: item.title,
              description: item.description,
              imageUrl: item.imageUrl,
              order: index,
            }));
            const hasFallback = fallbackPopular.length > 0;
            return hasFallback ? (
              <div className="admin-section__panel">
                <div style={{ marginBottom: "8px", color: "#64748b", fontSize: "13px" }}>
                  Bu kategori için henüz kayıtlı kart bulunmuyor. Aşağıda örnek (fallback) kartlar gösteriliyor.
                </div>
                <div style={{ display: "grid", gap: "16px" }}>
                  {fallbackPopular.map((card, index) => (
                    <div
                      key={card.id}
                      style={{
                        display: "flex",
                        gap: "16px",
                        padding: "16px",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        background: "white",
                        alignItems: "center",
                      }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        <button
                          type="button"
                          className="admin-button secondary"
                          disabled
                          style={{ padding: "4px 8px", fontSize: "12px" }}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="admin-button secondary"
                          disabled
                          style={{ padding: "4px 8px", fontSize: "12px" }}
                        >
                          ↓
                        </button>
                      </div>
                      <div style={{ flex: 1 }}>
                        {card.imageUrl ? (
                          <img
                            src={card.imageUrl}
                            alt={card.title}
                            style={{ width: "120px", height: "80px", objectFit: "cover", borderRadius: "4px" }}
                          />
                        ) : (
                          <div style={{ width: "120px", height: "80px", background: "#f1f5f9", borderRadius: "4px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            Resim Yok
                          </div>
                        )}
                      </div>
                      <div style={{ flex: 2 }}>
                        <h3 style={{ margin: "0 0 4px 0", fontSize: "16px", fontWeight: "600" }}>{card.title}</h3>
                        <p style={{ margin: 0, fontSize: "14px", color: "#64748b" }}>{card.description || "Açıklama yok"}</p>
                        <span style={{ fontSize: "12px", color: "#94a3b8" }}>Sıra: {index}</span>
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button type="button" className="admin-button secondary" disabled>
                          Düzenle
                        </button>
                        <button type="button" className="admin-button danger" disabled>
                          Sil
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="admin-section__panel">
                <div className="admin-table__empty">
                  Bu kategori için henüz kart bulunmuyor. Yukarıdan 'Yeni Kart Ekle' butonuna tıklayarak kart ekleyebilirsiniz.
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        <div className="admin-section__panel">
          <div className="admin-table__empty">
            {cards.length === 0 
              ? isHomePage 
                ? "Ana sayfa için henüz kart bulunmuyor. Her kategoriden en az bir kart oluşturulması gerekiyor. Kategori sayfalarından kart ekleyebilirsiniz."
                : "Sayfa seçin ve 'Kartları Getir' butonuna tıklayın."
              : "Sayfa seçin ve 'Kartları Getir' butonuna tıklayın."
            }
          </div>
        </div>
      )}
      {editingCard !== null && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => {
            console.log("Modal backdrop'a tıklandı, editingCard kapatılıyor");
            setEditingCard(null);
          }}
        >
          <div
            style={{
              background: "white",
              padding: "24px",
              borderRadius: "8px",
              maxWidth: "600px",
              width: "90%",
              maxHeight: "90vh",
              overflow: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ marginTop: 0 }}>{editingCard.id ? "Kartı Düzenle" : "Yeni Kart Ekle"}</h2>
            <div style={{ display: "grid", gap: "16px" }}>
              {!editingCard.id && selectedPage === "HOME" && (
                <label>
                  <span>Kategori *</span>
                  <select
                    className="admin-input"
                    value={selectedCardGroup || "TEMIZLIK"}
                    onChange={(e) => setSelectedCardGroup(e.target.value as CategoryGroup)}
                    required
                  >
                    {CATEGORY_GROUP_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <small style={{ display: "block", marginTop: "4px", color: "#64748b", fontSize: "12px" }}>
                    Yeni kart hangi kategoride oluşturulacak?
                  </small>
                </label>
              )}
              <label>
                <span>Başlık *</span>
                <input
                  className="admin-input"
                  type="text"
                  value={editingCard.title}
                  onChange={(e) => setEditingCard((prev) => prev ? { ...prev, title: e.target.value } : null)}
                  required
                />
              </label>
              <label>
                <span>Açıklama</span>
                <textarea
                  className="admin-input"
                  value={editingCard.description}
                  onChange={(e) => setEditingCard((prev) => prev ? { ...prev, description: e.target.value } : null)}
                  rows={3}
                />
              </label>
              <label>
                <span>Resim URL veya Yükle</span>
                <input
                  className="admin-input"
                  type="text"
                  value={editingCard.imageUrl}
                  onChange={(e) => setEditingCard((prev) => prev ? { ...prev, imageUrl: e.target.value } : null)}
                  placeholder="https://..."
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, editingCard.id)}
                  style={{ marginTop: "8px" }}
                />
                {editingCard.imageUrl && (
                  <img
                    src={editingCard.imageUrl}
                    alt="Önizleme"
                    style={{ marginTop: "8px", maxWidth: "200px", maxHeight: "150px", objectFit: "cover", borderRadius: "4px" }}
                  />
                )}
              </label>
              <label>
                <span>Sıra</span>
                <input
                  className="admin-input"
                  type="number"
                  min={0}
                  value={editingCard.order}
                  onChange={(e) => setEditingCard((prev) => prev ? { ...prev, order: parseInt(e.target.value, 10) || 0 } : null)}
                />
              </label>
              <label>
                <span>Kart Tipi *</span>
                <select
                  className="admin-input"
                  value={editingCard.cardType || "POPULAR"}
                  onChange={(e) => setEditingCard((prev) => prev ? { ...prev, cardType: e.target.value as "POPULAR" | "LIST" } : null)}
                  required
                >
                  <option value="POPULAR">Popüler (Ana sayfa ve kategori sayfalarında gösterilir)</option>
                  <option value="LIST">Liste (Sadece kategori sayfalarında gösterilir)</option>
                </select>
                <small style={{ display: "block", marginTop: "4px", color: "#64748b", fontSize: "12px" }}>
                  Popüler kartlar ana sayfada ve kategori sayfalarında gösterilir. Liste kartları sadece kategori sayfalarında görünür.
                </small>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <input
                  type="checkbox"
                  checked={(editingCard.cardType || "POPULAR") === "POPULAR"}
                  onChange={(e) =>
                    setEditingCard((prev) =>
                      prev
                        ? { ...prev, cardType: e.target.checked ? "POPULAR" : "LIST" }
                        : null,
                    )
                  }
                />
                <span>Ana sayfada popüler kart olarak göster</span>
              </label>
      </div>
            <div style={{ display: "flex", gap: "8px", marginTop: "16px" }}>
              <button
                type="button"
                className="admin-button"
                onClick={handleSaveCard}
                disabled={cardSaving || !editingCard.title.trim()}
                style={{ fontWeight: "600", fontSize: "15px" }}
              >
                {cardSaving ? "Kaydediliyor…" : editingCard.id ? "💾 Güncelle" : "💾 Oluştur"}
              </button>
              <button
                type="button"
                className="admin-button secondary"
                onClick={() => setEditingCard(null)}
                disabled={cardSaving}
              >
                İptal
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
  };

  if (isLoading) {
    return (
      <div className="admin-empty-state">
        <p>Yükleniyor…</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="admin-empty-state">
        <p>Bu sayfaya erişmek için yönetici olarak giriş yapın.</p>
        <button type="button" className="admin-button" onClick={() => openAuthModal("login")}>
          Giriş yap
        </button>
      </div>
    );
  }

  // Aktif sayfaya göre başlık bloğu içeriğini al
  const getTitleBlockContent = () => {
    switch (activePage) {
      case "dashboard":
        return {
          title: "Dashboard",
          description: "Genel bakış ve sistem istatistikleri",
          summaryData: null,
          error: dashboardError,
        };
      case "categories":
        return {
          title: "Hizmet Kategorileri",
          description: "Kategorilerin slug alanını el ile düzenleyebilir, sıralama ve yayın durumunu yönetebilirsiniz.",
          summaryData: { total: groups.length, active: activeCount },
          error: error,
        };
      case "users":
        return {
          title: "Üye Yönetimi",
          description: null,
          summaryData: { total: users.length, filtered: filteredUsers.length },
          error: userError,
        };
      case "services":
        return {
          title: "Hizmetler",
          description: "Seçili kategoriye ait hizmetleri yönetin, yayın durumunu düzenleyin.",
          summaryData: { total: jobServices.length, active: servicePublishedCount },
          error: serviceError,
        };
      case "request-management": {
        const selectedUser = users.find((u) => u.id === selectedManagementUserId);
        return {
          title: "İlan Yönetimi",
          description: "Kullanıcıların ilanlarını, mesajlarını ve tekliflerini manuel olarak yönetin",
          summaryData: { totalUsers: users.length, selectedUser: selectedUser ? getUserFullName(selectedUser) : null },
          error: managementError,
        };
      }
      case "cards":
        return {
          title: "Kart Yönetimi",
          description: "Ana sayfada gösterilen 4 kartı (Temizlik, Tadilat, Nakliyat, Tamirat) veya kategori sayfalarındaki kartları düzenleyin, sıralayın ve yönetin.",
          summaryData: null,
          error: cardError,
        };
      case "footer":
        return {
          title: "Footer Yönetimi",
          description: "Footer linklerini düzenleyin, ekleyin veya silebilirsiniz.",
          summaryData: null,
          error: null,
        };
      case "messages":
        return {
          title: "Mesaj Yönetimi",
          description: "Kullanıcılardan gelen mesajları görüntüleyin ve yanıtlayın.",
          summaryData: null,
          error: supportError,
        };
      case "offers":
        return {
          title: "Teklif Yönetimi",
          description: "Tüm teklifleri görüntüleyin, onaylayın veya reddedin.",
          summaryData: null,
          error: null,
        };
      case "settings":
        return {
          title: "Sistem Ayarları",
          description: "Genel sistem ayarlarını yapılandırın.",
          summaryData: null,
          error: null,
        };
      case "form-editor":
        return {
          title: "Form Düzenleyici",
          description: "Hizmet form alanlarını manuel olarak düzenleyin.",
          summaryData: null,
          error: null,
        };
      default:
        return null;
    }
  };

  const titleBlockContent = getTitleBlockContent();

  return (
    <div className="admin-shell">
      <header className="admin-topbar" style={{ position: "relative", display: "flex", alignItems: "center", gap: "16px", padding: "12px 16px" }}>
        <div className="admin-topbar__brand" style={{ flexShrink: 0 }}>
          <span className="admin-topbar__logo">CW</span>
        <div>
            <strong>CanadaWork Admin</strong>
            <small>Hizmet yönetim paneli</small>
        </div>
                      </div>
        
        {/* Başlık Bloğu - Dil Barının Solunda */}
        {titleBlockContent && (
          <div className="admin-section__title-block" style={{ flex: 1, padding: "0", width: "auto", margin: "0" }}>
            <div>
              <h1 style={{ margin: 0, fontSize: "18px", fontWeight: "600" }}>{titleBlockContent.title}</h1>
              {titleBlockContent.description && (
                <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#64748b" }}>{titleBlockContent.description}</p>
              )}
              {titleBlockContent.error && (
                <span className="badge badge--warning" style={{ marginTop: "4px", display: "inline-block" }}>{titleBlockContent.error}</span>
              )}
            </div>
            {titleBlockContent.summaryData && (
              <div className="admin-summary" style={{ marginLeft: "auto" }}>
                {activePage === "categories" && titleBlockContent.summaryData && (
                  <>
                    <span>Toplam: {titleBlockContent.summaryData.total}</span>
                    <span>Yayında: {titleBlockContent.summaryData.active}</span>
                  </>
                )}
                {activePage === "users" && titleBlockContent.summaryData && (
                  <>
                    <span>Toplam: {titleBlockContent.summaryData.total}</span>
                    <span>Filtre: {titleBlockContent.summaryData.filtered}</span>
                  </>
                )}
                {activePage === "services" && titleBlockContent.summaryData && (
                  <>
                    <span>Toplam: {titleBlockContent.summaryData.total}</span>
                    <span>Yayında: {titleBlockContent.summaryData.active}</span>
                  </>
                )}
                {activePage === "request-management" && titleBlockContent.summaryData && (
                  <>
                    <span>Toplam Kullanıcı: {titleBlockContent.summaryData.totalUsers}</span>
                    {titleBlockContent.summaryData.selectedUser && <span>Seçili: {titleBlockContent.summaryData.selectedUser}</span>}
                  </>
                )}
              </div>
            )}
          </div>
        )}
        
        <div style={{ position: "absolute", top: "8px", right: "16px", zIndex: 1000 }}>
          <LanguageSelector />
        </div>
        <div className="admin-topbar__actions" style={{ marginLeft: "auto" }}>
          {(() => {
            const drafts = listDrafts();
            if (drafts.length > 0) {
              return (
                <span style={{ marginRight: "16px", color: "#f59e0b", fontSize: "13px", fontWeight: "500" }}>
                  📝 {drafts.length} taslak kayıt
                </span>
              );
            }
            return null;
          })()}
          <span>{user?.email}</span>
                    </div>
      </header>

      <aside className="admin-sidebar">
        <nav className="admin-sidebar__nav">
          <span className="admin-sidebar__nav-label">{t("admin.nav.panel")}</span>
          {getNavItems(t).map((item) => {
            const showIndicator = item.key === "messages" ? supportUnreadTotal > 0 : false;
            return (
              <button
                key={item.key}
                type="button"
                className={activePage === item.key ? "active" : undefined}
                onClick={() => setActivePage(item.key)}
              >
                <strong>
                  {item.label}
                  {showIndicator ? (
                    <span className="admin-sidebar__indicator-dot" aria-hidden="true">
                      📩
                    </span>
                  ) : null}
                </strong>
                <small>{item.description}</small>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar__footer">
          <button type="button" className="admin-button secondary" onClick={logout}>
            Çıkış yap
                      </button>
        </div>
      </aside>

      <main className="admin-main">
        {activePage === "dashboard" ? renderDashboardPage() : null}
        {activePage === "categories" ? renderCategoriesPage() : null}
        {activePage === "services" ? renderServicesPage() : null}
        {activePage === "users" ? renderUsersPage() : null}
        {activePage === "footer" ? renderFooterPage() : null}
        {activePage === "messages" ? renderMessagesPage() : null}
        {activePage === "cards" ? renderCardsPage() : null}
        {activePage === "request-management" ? renderRequestManagementPage() : null}
        {activePage === "offers" ? renderOffersPage() : null}
        {activePage === "settings" ? renderSettingsPage() : null}
        {activePage === "form-editor" ? renderFormEditorPage() : null}
      </main>

      {/* Kullanıcı Profil Modal'ı */}
      {renderUserProfileModal()}
      
      {/* Avatar Büyütme Modal'ı */}
      {renderAvatarZoomModal()}

      {/* Kullanıcıya Mesaj Gönderme Modal'ı */}
      {userMessageModalOpen && selectedUserId ? (
        <div
          key={`user-message-modal-${selectedUserId}`}
          onClick={() => {
            if (!userMessageSending) {
              setUserMessageModalOpen(false);
            }
          }}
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
            zIndex: 99999,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "white",
              borderRadius: "16px",
              padding: "32px",
              maxWidth: "600px",
              width: "90%",
              maxHeight: "80vh",
              overflow: "auto",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <h2 style={{ margin: 0, fontSize: "24px", fontWeight: "600", color: "#1f2937" }}>
                Mesaj Gönder
              </h2>
              <button
                type="button"
                onClick={() => {
                  if (!userMessageSending) {
                    setUserMessageModalOpen(false);
                  }
                }}
                disabled={userMessageSending}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "28px",
                  cursor: userMessageSending ? "not-allowed" : "pointer",
                  color: "#64748b",
                  width: "32px",
                  height: "32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: userMessageSending ? 0.5 : 1,
                }}
                aria-label="Kapat"
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: "20px" }}>
              {(() => {
                const targetUser = users.find((u) => u.id === selectedUserId);
                const userName = targetUser ? (getUserFullName(targetUser) !== "-" ? getUserFullName(targetUser) : targetUser.email) : "Kullanıcı";
                return (
                  <p style={{ margin: "0 0 16px 0", fontSize: "14px", color: "#64748b" }}>
                    <strong>{userName}</strong> kullanıcısına mesaj gönderiyorsunuz.
                  </p>
                );
              })()}
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", fontSize: "14px", color: "#1f2937" }}>
                Departman
              </label>
              <select
                value={userMessageForm.department}
                onChange={(e) => {
                  setUserMessageForm((prev) => ({
                    ...prev,
                    department: e.target.value as typeof userMessageForm.department,
                  }));
                  setUserMessageError(null);
                }}
                disabled={userMessageSending}
                style={{
                  width: "100%",
                  padding: "10px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                  cursor: userMessageSending ? "not-allowed" : "pointer",
                  opacity: userMessageSending ? 0.6 : 1,
                }}
              >
                {SUPPORT_MESSAGE_DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", fontWeight: "600", fontSize: "14px", color: "#1f2937" }}>
                Mesaj
              </label>
              <textarea
                value={userMessageForm.message}
                onChange={(e) => {
                  setUserMessageForm((prev) => ({
                    ...prev,
                    message: e.target.value,
                  }));
                  setUserMessageError(null);
                }}
                disabled={userMessageSending}
                placeholder="Mesajınızı buraya yazın..."
                style={{
                  width: "100%",
                  minHeight: "150px",
                  padding: "12px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontFamily: "inherit",
                  resize: "vertical",
                  boxSizing: "border-box",
                  cursor: userMessageSending ? "not-allowed" : "text",
                  opacity: userMessageSending ? 0.6 : 1,
                }}
              />
            </div>

            {userMessageError && (
              <div style={{ marginBottom: "20px", padding: "12px", background: "#fee2e2", borderRadius: "8px", color: "#dc2626", fontSize: "14px" }}>
                {userMessageError}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
              <button
                type="button"
                onClick={() => {
                  if (!userMessageSending) {
                    setUserMessageModalOpen(false);
                  }
                }}
                disabled={userMessageSending}
                style={{
                  padding: "10px 20px",
                  fontSize: "14px",
                  fontWeight: "600",
                  background: "#f3f4f6",
                  color: "#374151",
                  border: "none",
                  borderRadius: "8px",
                  cursor: userMessageSending ? "not-allowed" : "pointer",
                  opacity: userMessageSending ? 0.6 : 1,
                }}
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleUserMessageSubmit}
                disabled={userMessageSending || !userMessageForm.message.trim()}
                style={{
                  padding: "10px 20px",
                  fontSize: "14px",
                  fontWeight: "600",
                  background: userMessageSending || !userMessageForm.message.trim() ? "#9ca3af" : "#3b82f6",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: userMessageSending || !userMessageForm.message.trim() ? "not-allowed" : "pointer",
                  opacity: userMessageSending ? 0.7 : 1,
                }}
              >
                {userMessageSending ? "Gönderiliyor..." : "Mesajı Gönder"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {avatarPreviewUrl ? (
        <div
          className="admin-avatar-preview"
          role="dialog"
          aria-modal="true"
          aria-label="Profil fotoğrafı önizleme"
          onClick={() => setAvatarPreviewUrl(null)}
        >
          <div className="admin-avatar-preview__content" onClick={(event) => event.stopPropagation()}>
            <img
              src={avatarPreviewUrl ?? undefined}
              alt="Kullanıcı profil fotoğrafı"
              className="admin-avatar-preview__image"
            />
            <button
              type="button"
              className="admin-avatar-preview__close"
              onClick={() => setAvatarPreviewUrl(null)}
              aria-label="Önizlemeyi kapat"
            >
              ×
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
  
  function renderFooterPage() {
    const handleSaveFooter = () => {
      // Onay iste
      if (!window.confirm("Footer değişikliklerini kaydetmek istediğinize emin misiniz?")) {
        return;
      }
      saveFooterSections(footerSections);
      // Draft'ı temizle
      clearDraft("footer", null);
      setEditingLink(null);
      alert("Footer başarıyla kaydedildi!");
    };
    
    const handleAddLink = (sectionId: string) => {
      const section = footerSections.find(s => s.id === sectionId);
      if (!section) return;
      const newLink: FooterLink = {
        id: `link-${Date.now()}`,
        label: "Yeni Link",
        href: "#",
        order: section.links.length,
      };
      setFooterSections(sections => sections.map(s => 
        s.id === sectionId 
          ? { ...s, links: [...s.links, newLink] }
          : s
      ));
      setEditingLink({ sectionId, linkId: newLink.id });
    };
    
    const handleDeleteLink = (sectionId: string, linkId: string) => {
      if (!confirm("Bu linki silmek istediğinizden emin misiniz?")) return;
      setFooterSections(sections => sections.map(s => 
        s.id === sectionId 
          ? { ...s, links: s.links.filter(l => l.id !== linkId).map((l, i) => ({ ...l, order: i })) }
          : s
      ));
    };
    
    const handleMoveLink = (sectionId: string, linkId: string, direction: "up" | "down") => {
      setFooterSections(sections => sections.map(s => {
        if (s.id !== sectionId) return s;
        const links = [...s.links];
        const index = links.findIndex(l => l.id === linkId);
        if (index === -1) return s;
        if (direction === "up" && index === 0) return s;
        if (direction === "down" && index === links.length - 1) return s;
        const newIndex = direction === "up" ? index - 1 : index + 1;
        [links[index], links[newIndex]] = [links[newIndex], links[index]];
        return { ...s, links: links.map((l, i) => ({ ...l, order: i })) };
      }));
    };
    
    const handleUpdateLink = (sectionId: string, linkId: string, updates: Partial<FooterLink>) => {
      setFooterSections(sections => sections.map(s => 
        s.id === sectionId 
          ? { ...s, links: s.links.map(l => l.id === linkId ? { ...l, ...updates } : l) }
          : s
      ));
    };
    
    return (
      <div className="admin-section">
        <header className="admin-section__header">
          <div className="admin-section__actions">
            <button type="button" className="admin-button" onClick={handleSaveFooter} style={{ fontWeight: "600", fontSize: "15px" }}>
              💾 Kaydet
            </button>
          </div>
        </header>
        
        <div className="admin-section__panel">
          <div style={{ display: "grid", gap: "24px" }}>
            {footerSections
              .sort((a, b) => a.order - b.order)
              .map((section) => (
                <div key={section.id} style={{ padding: "20px", border: "1px solid #e2e8f0", borderRadius: "8px", background: "white" }}>
                  <h2 style={{ margin: "0 0 16px 0", fontSize: "18px", fontWeight: "600" }}>{section.title}</h2>
                  <div style={{ display: "grid", gap: "12px" }}>
                    {section.links
                      .sort((a, b) => a.order - b.order)
                      .map((link) => (
                        <div key={link.id} style={{ display: "flex", gap: "8px", alignItems: "center", padding: "12px", background: "#f8fafc", borderRadius: "6px" }}>
                          <div style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1 }}>
                            {editingLink?.sectionId === section.id && editingLink?.linkId === link.id ? (
                              <>
                                <input
                                  type="text"
                                  className="admin-input"
                                  value={link.label}
                                  onChange={(e) => handleUpdateLink(section.id, link.id, { label: e.target.value })}
                                  placeholder="Link Etiketi"
                                  style={{ marginBottom: "8px" }}
                                />
                                <input
                                  type="text"
                                  className="admin-input"
                                  value={link.href}
                                  onChange={(e) => handleUpdateLink(section.id, link.id, { href: e.target.value })}
                                  placeholder="Link URL (# ise popup açılır)"
                                  style={{ marginBottom: "8px" }}
                                />
                                {link.href === "#" && (
                                  <div style={{ marginTop: "8px" }}>
                                    <label style={{ 
                                      display: "block", 
                                      fontSize: "13px", 
                                      fontWeight: "600", 
                                      color: "#374151",
                                      marginBottom: "6px"
                                    }}>
                                      Popup İçeriği
                                    </label>
                                    <textarea
                                      className="admin-input"
                                      value={link.content || ""}
                                      onChange={(e) => handleUpdateLink(section.id, link.id, { content: e.target.value })}
                                      placeholder="Popup açıldığında gösterilecek içerik..."
                                      rows={6}
                                      style={{ 
                                        resize: "vertical", 
                                        minHeight: "120px",
                                        fontFamily: "inherit",
                                        lineHeight: "1.5"
                                      }}
                                    />
                                    <div style={{ 
                                      fontSize: "12px", 
                                      color: "#6b7280", 
                                      marginTop: "4px",
                                      fontStyle: "italic"
                                    }}>
                                      {link.content ? `${link.content.length} karakter` : "İçerik boş - popup açılmayacak"}
                                    </div>
                                  </div>
                                )}
                              </>
                            ) : (
                              <>
                                <div style={{ fontWeight: "600", color: "#1f2937" }}>{link.label}</div>
                                <div style={{ fontSize: "14px", color: "#6b7280" }}>
                                  {link.href === "#" ? (
                                    <span style={{ color: "#10b981", fontWeight: "500" }}>Popup Link</span>
                                  ) : (
                                    <a href={link.href} target="_blank" rel="noopener noreferrer" style={{ color: "#3b82f6" }}>
                                      {link.href}
                                    </a>
                                  )}
                                </div>
                                {link.href === "#" && link.content && (
                                  <div style={{ marginTop: "8px" }}>
                                    <div style={{ 
                                      fontSize: "13px", 
                                      color: "#4b5563", 
                                      padding: "8px",
                                      background: "#f1f5f9",
                                      borderRadius: "4px",
                                      maxHeight: "100px",
                                      overflow: "auto",
                                      whiteSpace: "pre-wrap",
                                      marginBottom: "8px"
                                    }}>
                                      <strong style={{ color: "#1f2937" }}>Popup İçeriği:</strong>
                                      <div style={{ marginTop: "4px" }}>{link.content}</div>
                                    </div>
                                    <button
                                      type="button"
                                      className="admin-button secondary"
                                      onClick={() => setPreviewPopup({ title: link.label, content: link.content || "" })}
                                      style={{ 
                                        padding: "4px 8px", 
                                        fontSize: "12px",
                                        width: "100%"
                                      }}
                                    >
                                      👁️ Popup Önizleme
                                    </button>
                                  </div>
                                )}
                                {link.href === "#" && !link.content && (
                                  <div style={{ 
                                    fontSize: "12px", 
                                    color: "#ef4444", 
                                    marginTop: "8px",
                                    padding: "6px",
                                    background: "#fef2f2",
                                    borderRadius: "4px"
                                  }}>
                                    ⚠️ Popup içeriği boş - popup açılmayacak
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                          <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                            {section.id === "social" && (
                              <span style={{ fontSize: "20px" }}>
                                {link.label === "Facebook" && "📘"}
                                {link.label === "Instagram" && "📷"}
                                {link.label === "Twitter" && "🐦"}
                              </span>
                            )}
                            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                              <button
                                type="button"
                                className="admin-button secondary"
                                onClick={() => handleMoveLink(section.id, link.id, "up")}
                                disabled={link.order === 0}
                                style={{ padding: "2px 6px", fontSize: "12px" }}
                                title="Yukarı taşı"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="admin-button secondary"
                                onClick={() => handleMoveLink(section.id, link.id, "down")}
                                disabled={link.order === section.links.length - 1}
                                style={{ padding: "2px 6px", fontSize: "12px" }}
                                title="Aşağı taşı"
                              >
                                ↓
                              </button>
                            </div>
                            <button
                              type="button"
                              className="admin-button secondary"
                              onClick={() => setEditingLink(
                                editingLink?.sectionId === section.id && editingLink?.linkId === link.id 
                                  ? null 
                                  : { sectionId: section.id, linkId: link.id }
                              )}
                              style={{ padding: "6px 12px", fontSize: "13px" }}
                            >
                              {editingLink?.sectionId === section.id && editingLink?.linkId === link.id ? "İptal" : "Düzenle"}
                            </button>
                            <button
                              type="button"
                              className="admin-button secondary"
                              onClick={() => handleDeleteLink(section.id, link.id)}
                              style={{ padding: "6px 12px", fontSize: "13px", color: "#dc2626" }}
                            >
                              Sil
                            </button>
                          </div>
                        </div>
                      ))}
                    <button
                      type="button"
                      className="admin-button secondary"
                      onClick={() => handleAddLink(section.id)}
                      style={{ marginTop: "8px", padding: "8px 16px" }}
                    >
                      + Link Ekle
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
        
        {/* Popup Önizleme */}
        {previewPopup && (
          <div 
            className="modal active" 
            role="dialog" 
            aria-modal="true" 
            onClick={() => setPreviewPopup(null)}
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
                onClick={() => setPreviewPopup(null)}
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
                {previewPopup.title}
              </h2>
              <div style={{ fontSize: "16px", lineHeight: "1.6", color: "#4b5563", whiteSpace: "pre-wrap" }}>
                {previewPopup.content}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
}

export default AdminPanel;


