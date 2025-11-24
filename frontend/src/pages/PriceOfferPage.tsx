import { useEffect, useMemo, useRef, useState } from "react";
import "./PriceOfferPage.css";
import "./LandingPageClassic.css";
import type { CategoryGroup } from "./categoryGroups";
import { CATEGORY_GROUP_LABEL_MAP, getServiceIcons, getCategoryLabel } from "./categoryGroups";
import { CATEGORY_SERVICE_LISTS } from "./categoryServiceData";
import { slugify } from "../utils/slugify";
import { CATEGORY_ICONS } from "./priceOfferData";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useCommonTranslations } from "../hooks/useCommonTranslations";
import { SERVICE_TRANSLATIONS } from "./serviceTranslations";
import LanguageSelector from "../components/LanguageSelector";

function classNames(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

type CategoryKey = string;

type ServiceDefinition = {
  name: string;
  slug: string;
  memberCount?: number;
  fieldsSchema?: FieldDefinition[] | string;
};

type CategoryDefinition = {
  key: CategoryKey;
  label: string;
  icon: string;
  order: number;
  id?: number;
};

type FieldDefinition = {
  key: string;
  label: string;
  type: "text" | "number" | "select" | "checkbox" | "chips" | "date" | "time" | "textarea";
  required?: boolean;
  options?: string[];
  min?: number;
  max?: number;
  showIf?: Record<string, string>;
  defaultValue?: string | number | boolean | string[];
};

type DynamicValues = Record<string, string | number | boolean | string[]>;

type OfferType = "get" | "give";

type JobGroupApi = {
  id: number;
  slug: string;
  name: string;
  orderNo?: number | null;
};

type JobServiceApi = {
  id: number;
  slug: string;
  name: string;
  memberCount?: number;
};

const GROUP_SLUG_MAP: Record<CategoryGroup, string> = {
  TEMIZLIK: "temizlik",
  TADILAT: "tadilat",
  NAKLIYAT: "nakliyat",
  TRANSFER: "transfer",
  TAMIR: "tamirat",
  OZEL_DERS: "ozel-ders",
  ORGANIZASYON: "organizasyon",
  DIGER: "is-ilanlari",
};

const DEFAULT_ORDER_MAP: Record<CategoryGroup, number> = {
  TEMIZLIK: 1,
  TADILAT: 2,
  NAKLIYAT: 3,
  TRANSFER: 3,
  TAMIR: 4,
  OZEL_DERS: 5,
  ORGANIZASYON: 6,
  DIGER: 7,
};

const ICON_STORAGE_KEY = "admin.job-group-icons";
const DEFAULT_ICON = "🧩";

const FALLBACK_DATA = buildFallbackCategoryData();
const INITIAL_CATEGORY = FALLBACK_DATA.categories[0]?.key ?? "";
const INITIAL_SERVICE = INITIAL_CATEGORY ? FALLBACK_DATA.services[INITIAL_CATEGORY]?.[0]?.slug ?? "" : "";

// Helper function to get default template with translations
const getDefaultTemplate = (lang: string): FieldDefinition[] => [
  { 
    key: "details", 
    label: lang === "tr" ? "İş Detayı" : lang === "en" ? "Work Details" : lang === "fr" ? "Détails du Travail" : lang === "it" ? "Dettagli del Lavoro" : lang === "es" ? "Detalles del Trabajo" : lang === "ar" ? "تفاصيل العمل" : lang === "fa" ? "جزئیات کار" : lang === "zh" ? "工作详情" : lang === "ja" ? "作業詳細" : lang === "hi" ? "काम का विवरण" : lang === "he" ? "פרטי העבודה" : "Work Details", 
    type: "text", 
    required: true 
  }
];

// Helper function to get reklam dağıtım template with translations
const getReklamDagitimTemplate = (lang: string): FieldDefinition[] => {
  const translations: Record<string, Record<string, string>> = {
    "campaignTitle": {
      "tr": "Kampanya Başlığı", "en": "Campaign Title", "fr": "Titre de la Campagne", "it": "Titolo della Campagna", "es": "Título de la Campaña",
      "ar": "عنوان الحملة", "fa": "عنوان کمپین", "zh": "活动标题", "ja": "キャンペーンタイトル", "hi": "अभियान शीर्षक", "he": "כותרת הקמפיין",
    },
    "targetAudience": {
      "tr": "Hedef Kitle / Sektör", "en": "Target Audience / Sector", "fr": "Public Cible / Secteur", "it": "Pubblico di Riferimento / Settore", "es": "Audiencia Objetivo / Sector",
      "ar": "الجمهور المستهدف / القطاع", "fa": "مخاطب هدف / بخش", "zh": "目标受众/行业", "ja": "ターゲットオーディエンス/セクター", "hi": "लक्षित दर्शक/क्षेत्र", "he": "קהל יעד / מגזר",
    },
    "channels": {
      "tr": "Reklam Kanalı", "en": "Advertising Channel", "fr": "Canal Publicitaire", "it": "Canale Pubblicitario", "es": "Canal Publicitario",
      "ar": "قناة الإعلان", "fa": "کانال تبلیغاتی", "zh": "广告渠道", "ja": "広告チャネル", "hi": "विज्ञापन चैनल", "he": "ערוץ פרסום",
    },
    "goal": {
      "tr": "Kampanya Hedefi", "en": "Campaign Goal", "fr": "Objectif de la Campagne", "it": "Obiettivo della Campagna", "es": "Objetivo de la Campaña",
      "ar": "هدف الحملة", "fa": "هدف کمپین", "zh": "活动目标", "ja": "キャンペーン目標", "hi": "अभियान लक्ष्य", "he": "מטרת הקמפיין",
    },
    "distributionArea": {
      "tr": "Dağıtım Alanı", "en": "Distribution Area", "fr": "Zone de Distribution", "it": "Area di Distribuzione", "es": "Área de Distribución",
      "ar": "منطقة التوزيع", "fa": "منطقه توزیع", "zh": "分发区域", "ja": "配布エリア", "hi": "वितरण क्षेत्र", "he": "אזור הפצה",
    },
    "quantity": {
      "tr": "Dağıtılacak Broşür Adedi", "en": "Number of Brochures to Distribute", "fr": "Nombre de Brochures à Distribuer", "it": "Numero di Brochure da Distribuire", "es": "Número de Folletos a Distribuir",
      "ar": "عدد النشرات الموزعة", "fa": "تعداد بروشور توزیع‌شده", "zh": "要分发的宣传册数量", "ja": "配布するパンフレット数", "hi": "वितरित करने के लिए पुस्तिकाओं की संख्या", "he": "מספר עלונים להפצה",
    },
    "budget": {
      "tr": "Toplam Bütçe (CAD)", "en": "Total Budget (CAD)", "fr": "Budget Total (CAD)", "it": "Budget Totale (CAD)", "es": "Presupuesto Total (CAD)",
      "ar": "الميزانية الإجمالية (CAD)", "fa": "بودجه کل (CAD)", "zh": "总预算 (CAD)", "ja": "総予算 (CAD)", "hi": "कुल बजट (CAD)", "he": "תקציב כולל (CAD)",
    },
    "duration": {
      "tr": "Kampanya Süresi / Tarih Aralığı", "en": "Campaign Duration / Date Range", "fr": "Durée de la Campagne / Plage de Dates", "it": "Durata della Campagna / Intervallo di Date", "es": "Duración de la Campaña / Rango de Fechas",
      "ar": "مدة الحملة / النطاق الزمني", "fa": "مدت کمپین / بازه زمانی", "zh": "活动持续时间/日期范围", "ja": "キャンペーン期間/日付範囲", "hi": "अभियान अवधि/तिथि सीमा", "he": "משך הקמפיין / טווח תאריכים",
    },
    "notes": {
      "tr": "Ek Notlar", "en": "Additional Notes", "fr": "Notes Supplémentaires", "it": "Note Aggiuntive", "es": "Notas Adicionales",
      "ar": "ملاحظات إضافية", "fa": "یادداشت‌های اضافی", "zh": "附加说明", "ja": "追加メモ", "hi": "अतिरिक्त नोट्स", "he": "הערות נוספות",
    },
  };
  
  const goalOptions: Record<string, string[]> = {
    "tr": ["Marka Bilinirliği", "Web Site Trafiği", "Satış / Teklif", "Uygulama İndirme", "Other"],
    "en": ["Brand Awareness", "Website Traffic", "Sales / Offers", "App Downloads", "Other"],
    "fr": ["Notoriété de la Marque", "Trafic du Site Web", "Ventes / Offres", "Téléchargements d'Applications", "Autre"],
    "it": ["Notorietà del Marchio", "Traffico del Sito Web", "Vendite / Offerte", "Download di App", "Altro"],
    "es": ["Conciencia de Marca", "Tráfico del Sitio Web", "Ventas / Ofertas", "Descargas de Aplicaciones", "Otro"],
    "ar": ["الوعي بالعلامة التجارية", "حركة مرور الموقع", "المبيعات / العروض", "تنزيلات التطبيقات", "أخرى"],
    "fa": ["آگاهی از برند", "ترافیک وب‌سایت", "فروش / پیشنهادات", "دانلود اپلیکیشن", "سایر"],
    "zh": ["品牌知名度", "网站流量", "销售/报价", "应用下载", "其他"],
    "ja": ["ブランド認知度", "ウェブサイトトラフィック", "販売/オファー", "アプリダウンロード", "その他"],
    "hi": ["ब्रांड जागरूकता", "वेबसाइट ट्रैफ़िक", "बिक्री/ऑफ़र", "ऐप डाउनलोड", "अन्य"],
    "he": ["מודעות למותג", "תנועת אתר", "מכירות / הצעות", "הורדות אפליקציות", "אחר"],
  };
  
  const distributionAreaOptions: Record<string, string[]> = {
    "tr": ["El Afişi (kapı önü)", "Posta Kutusu", "AVM İçinde", "Mahalle / Sokak", "Toplu Konut / Site"],
    "en": ["Hand Flyer (door-to-door)", "Mailbox", "Inside Shopping Mall", "Neighborhood / Street", "Residential Complex / Site"],
    "fr": ["Flyer Manuel (porte-à-porte)", "Boîte aux Lettres", "Dans le Centre Commercial", "Quartier / Rue", "Complexe Résidentiel / Site"],
    "it": ["Volantino Manuale (porta a porta)", "Cassetta Postale", "All'interno del Centro Commerciale", "Quartiere / Strada", "Complesso Residenziale / Sito"],
    "es": ["Folleto Manual (puerta a puerta)", "Buzón", "Dentro del Centro Comercial", "Vecindario / Calle", "Complejo Residencial / Sitio"],
    "ar": ["منشور يدوي (من باب إلى باب)", "صندوق البريد", "داخل المركز التجاري", "الحي / الشارع", "المجمع السكني / الموقع"],
    "fa": ["بروشور دستی (در به در)", "صندوق پست", "داخل مرکز خرید", "محله / خیابان", "مجتمع مسکونی / سایت"],
    "zh": ["手发传单（挨家挨户）", "邮箱", "购物中心内", "社区/街道", "住宅区/场地"],
    "ja": ["ハンドフライヤー（戸別訪問）", "メールボックス", "ショッピングモール内", "近隣/通り", "住宅団地/サイト"],
    "hi": ["हैंड फ्लायर (दरवाजे से दरवाजे)", "मेलबॉक्स", "शॉपिंग मॉल के अंदर", "पड़ोस/सड़क", "आवासीय परिसर/साइट"],
    "he": ["עלון ידני (דלת לדלת)", "תיבת דואר", "בתוך קניון", "שכונה / רחוב", "מתחם מגורים / אתר"],
  };
  
  return [
    { key: "campaignTitle", label: translations["campaignTitle"][lang] || "Campaign Title", type: "text" as const, required: true },
    { key: "targetAudience", label: translations["targetAudience"][lang] || "Target Audience / Sector", type: "text" as const },
  {
    key: "channels",
      label: translations["channels"][lang] || "Advertising Channel",
      type: "chips" as const,
      options: ["Google Ads", "Facebook", "Instagram", "TikTok", "YouTube", lang === "tr" ? "E-posta" : lang === "en" ? "Email" : lang === "fr" ? "E-mail" : lang === "it" ? "E-mail" : lang === "es" ? "Correo Electrónico" : lang === "ar" ? "البريد الإلكتروني" : lang === "fa" ? "ایمیل" : lang === "zh" ? "电子邮件" : lang === "ja" ? "メール" : lang === "hi" ? "ईमेल" : lang === "he" ? "אימייל" : "Email", "SMS"],
  },
  {
    key: "goal",
      label: translations["goal"][lang] || "Campaign Goal",
      type: "select" as const,
      options: goalOptions[lang] || goalOptions["en"],
  },
  {
    key: "distributionArea",
      label: translations["distributionArea"][lang] || "Distribution Area",
      type: "select" as const,
      options: distributionAreaOptions[lang] || distributionAreaOptions["en"],
  },
  {
    key: "quantity",
      label: translations["quantity"][lang] || "Number of Brochures to Distribute",
      type: "number" as const,
    min: 100,
  },
    { key: "budget", label: translations["budget"][lang] || "Total Budget (CAD)", type: "number" as const, min: 0 },
    { key: "duration", label: translations["duration"][lang] || "Campaign Duration / Date Range", type: "text" as const },
    { key: "notes", label: translations["notes"][lang] || "Additional Notes", type: "text" as const },
  ];
};


const PROVINCES = [
  "Ontario",
  "Quebec",
  "British Columbia",
  "Alberta",
  "Manitoba",
  "Saskatchewan",
  "Nova Scotia",
  "New Brunswick",
  "Prince Edward Island",
  "Newfoundland and Labrador",
  "Yukon",
  "Northwest Territories",
  "Nunavut",
];
const CITY_MAP: Record<string, string[]> = {
  Ontario: ["Toronto", "Ottawa", "Hamilton", "London"],
  Quebec: ["Montreal", "Quebec City", "Laval", "Longueuil", "Trois-Rivières", "Gatineau", "Sherbrooke", "Drummondville", "Saguenay", "Rimouski"],
  "British Columbia": ["Vancouver", "Victoria", "Kelowna"],
  Alberta: ["Calgary", "Edmonton", "Red Deer"],
  Manitoba: ["Winnipeg", "Brandon", "Steinbach"],
  Saskatchewan: ["Regina", "Saskatoon", "Prince Albert"],
  "Nova Scotia": ["Halifax", "Sydney", "Dartmouth"],
  "New Brunswick": ["Fredericton", "Moncton", "Saint John"],
  "Prince Edward Island": ["Charlottetown", "Summerside"],
  "Newfoundland and Labrador": ["St. John's", "Corner Brook"],
  Yukon: ["Whitehorse"],
  "Northwest Territories": ["Yellowknife", "Inuvik"],
  Nunavut: ["Iqaluit"],
};
const NEIGHBORHOOD_MAP: Record<string, string[]> = {
  Toronto: ["Downtown", "North York", "Scarborough", "Etobicoke"],
  Ottawa: ["Centretown", "Kanata", "Orleans"],
  Hamilton: ["Durand", "Westdale", "Stoney Creek"],
  London: ["Downtown", "Masonville", "Byron"],
  Montreal: ["Ville-Marie", "Plateau", "Rosemont", "Outremont"],
  "Quebec City": ["Sainte-Foy", "Charlesbourg", "Beauport"],
  Laval: ["Chomedey", "Laval-des-Rapides", "Sainte-Dorothée"],
  Longueuil: ["Vieux-Longueuil", "Greenfield Park", "Saint-Hubert"],
  "Trois-Rivières": ["Cap-de-la-Madeleine", "Pointe-du-Lac", "Trois-Rivières-Ouest", "Saint-Louis-de-France", "Centre-Ville"],
  Gatineau: ["Hull", "Aylmer", "Gatineau"],
  Sherbrooke: ["Mont-Bellevue", "Fleurimont", "Rock Forest"],
  Drummondville: ["Saint-Nicéphore", "Saint-Charles", "Sainte-Thérèse"],
  Saguenay: ["Chicoutimi", "Jonquière", "La Baie"],
  Rimouski: ["Nazareth", "Sainte-Odile", "Sainte-Thérèse"],
  Vancouver: ["Downtown", "Kitsilano", "Burnaby"],
  Victoria: ["Downtown", "Fernwood", "Oak Bay"],
  Kelowna: ["Downtown", "Rutland", "Pandosy"],
  Calgary: ["Downtown", "Brentwood", "Signal Hill"],
  Edmonton: ["Downtown", "Strathcona", "Windermere"],
  "Red Deer": ["Downtown", "Clearview", "Vanier"] ,
  Winnipeg: ["Downtown", "Fort Rouge", "St. James"],
  Brandon: ["Downtown", "Green Acres", "Riverheights"],
  Steinbach: ["Downtown", "Parkhill", "Southland"],
  Regina: ["Downtown", "Lakeview", "Harbour Landing"],
  Saskatoon: ["Nutana", "Riversdale", "Stonebridge"],
  "Prince Albert": ["Crescent Heights", "West Flat", "East Flat"],
  Halifax: ["Downtown", "North End", "Clayton Park"],
  Sydney: ["Downtown", "Ashby", "Whitney Pier"],
  Dartmouth: ["Downtown", "Woodlawn", "Cole Harbour"],
  Fredericton: ["Downtown", "Silverwood", "Nashwaaksis"],
  Moncton: ["Downtown", "Dieppe", "Riverview"],
  "Saint John": ["Uptown", "West Side", "East Side"],
  Charlottetown: ["Downtown", "Brighton", "Sherwood"],
  Summerside: ["Downtown", "Wilmot", "St. Eleanors"],
  "St. John's": ["Downtown", "Mount Pearl", "Airport Heights"],
  "Corner Brook": ["Townsite", "Curling", "Humber Heights"],
  Whitehorse: ["Downtown", "Riverdale", "Copper Ridge"],
  Yellowknife: ["Downtown", "Frame Lake", "Old Town"],
  Inuvik: ["Downtown", "Airport Area"],
  Iqaluit: ["Downtown", "Tundra Valley", "Road to Nowhere"],
};

const createInitialAddress = () => ({
  province: "Ontario",
  city: "Toronto",
  neighborhood: "",
  street: "",
  postalCode: "",
});

type ContactPreference = "phone" | "email";

const createInitialForm = () => ({
  title: "",
  description: "",
  dateStart: getTomorrow(),
  dateEnd: getTomorrow(),
  timeStart: "09:00",
  timeEnd: "17:00",
  address: createInitialAddress(),
  fullName: "",
  phone: "",
  email: "",
  contactPreference: "phone" as ContactPreference,
});

type FormState = ReturnType<typeof createInitialForm>;

type SummaryPayload = {
  categoryId: string;
  categoryLabel: string | null;
  groupSlug: string;
  serviceId: string;
  serviceName: string;
  serviceLabel: string | null;
  adTitle: string;
  adDescription: string;
  offer: { type: OfferType; price: number | null };
  schedule: { dateStart: string; dateEnd: string; timeStart: string; timeEnd: string };
  address: ReturnType<typeof createInitialAddress>;
  fields: DynamicValues;
  contact: { fullName: string; phone: string; email: string; preference: ContactPreference; preferredValue: string };
  source: string;
};

export function PriceOfferPage() {
  const { isAuthenticated, tokens, openAuthModal, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { language: languageFromContext } = useLanguage();
  const language = languageFromContext || "en"; // Fallback to English if undefined
  const t = useCommonTranslations();
  const serviceIcons = getServiceIcons(t);
  
  // Seçili metin çevirme özelliği
  const [translationPopup, setTranslationPopup] = useState<{ text: string; x: number; y: number } | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  // Metin seçildiğinde açılan popup (yeni)
  const [textSelectionPopup, setTextSelectionPopup] = useState<{ text: string; x: number; y: number; range: Range | null } | null>(null);
  const [editableSelectedText, setEditableSelectedText] = useState<string>("");
  const [spellingSuggestion, setSpellingSuggestion] = useState<{ original: string; corrected: string; hasChanges: boolean } | null>(null);
  const [translationOptions, setTranslationOptions] = useState<Array<{ service: string; translation: string }>>([]);
  const [selectedTranslation, setSelectedTranslation] = useState<string>("");
  // Manuel düzeltme popup'ı
  const [showManualFix, setShowManualFix] = useState(false);
  const [manualFixText, setManualFixText] = useState<string>("");
  const [failedOriginalText, setFailedOriginalText] = useState<string>("");
  
  // Load and cache translations from backend (permanent translations translated by bot)
  // localStorage'dan önce yükle (sayfa yenilendiğinde hemen göster)
  const [backendTranslations, setBackendTranslations] = useState<Record<string, Record<string, string>>>(() => {
    try {
      const cached = localStorage.getItem('backend_translations');
      if (cached) {
        const parsed = JSON.parse(cached);
        console.log("📦 Translations loaded from localStorage:", Object.keys(parsed).length, "texts");
        return parsed;
      }
    } catch (error) {
      console.warn("Error loading translations from localStorage:", error);
    }
    return {};
  });
  
  // Debug: Ensure t function is available
  if (!t || typeof t !== "function") {
    console.error("Translation function (t) is not available");
  }
  
  // ARKA PLAN ÇEVİRİ BOTU - Otomatik tarama ve çeviri
  useEffect(() => {
    // Background translation botunu başlat
    if (language === 'en') {
      console.log("🤖 Starting background translation bot...");
      
      // Translation applied event'ini dinle
      const handleTranslationApplied = (e: CustomEvent) => {
        const { original, translated } = e.detail;
        if (original && translated) {
          // Backend translations state'ini güncelle
          setBackendTranslations((prev: Record<string, Record<string, string>>) => {
            const updated = { ...prev };
            if (!updated[original]) {
              updated[original] = {};
            }
            updated[original]['en'] = translated;
            return updated;
          });
          
          // localStorage'a kaydet
          const translations = JSON.parse(localStorage.getItem('manualTranslations') || '{}');
          translations[original] = translated;
          localStorage.setItem('manualTranslations', JSON.stringify(translations));
        }
      };
      
      window.addEventListener('translation-applied', handleTranslationApplied as EventListener);
      
      return () => {
        window.removeEventListener('translation-applied', handleTranslationApplied as EventListener);
      };
    }
  }, [language, setBackendTranslations]);
  
  // Çeviri yapma fonksiyonu (translationPopup için)
  const handleTranslate = async () => {
    if (!translationPopup?.text || translating) return;
    
    const textToTranslate = translationPopup.text.trim();
    setTranslating(true);
    try {
      const response = await fetch("/api/v1/translations/auto-translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          language: "en",
          missingTranslations: [
            {
              turkishText: textToTranslate,
              key: textToTranslate,
            },
          ],
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.translations && Object.keys(data.translations).length > 0) {
          const translated = data.translations[textToTranslate] || Object.values(data.translations)[0];
          setTranslatedText(translated as string);
        }
      }
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setTranslating(false);
    }
  };
  

  // Metin seçildiğinde açılan popup'tan çeviri yapma fonksiyonu - BASİT VE ÇALIŞAN VERSİYON
  const handleTranslateFromPopup = async () => {
    if (!editableSelectedText || editableSelectedText.trim().length === 0) {
      alert("Please enter text!");
      return;
    }
    
    if (!textSelectionPopup || !textSelectionPopup.range) {
      alert("Text selection not found!");
      return;
    }
    
    const textToTranslate = editableSelectedText.trim();
    setTranslating(true);
    
    try {
      console.log("🔄 Starting translation:", textToTranslate);
      
      // Direkt API'ye gönder - BASİT VE ÇALIŞAN
      const response = await fetch("/api/v1/translations/translate-and-save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: textToTranslate,
          language: "en",
        }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      console.log("📥 API response:", data);
      
      if (!data.success || !data.translatedText) {
        throw new Error(data.message || "Translation could not be retrieved");
      }
      
      const translatedText = data.translatedText;
      console.log("✅ Translation received:", translatedText);
      
      // Sayfadaki metni çeviri ile değiştir
      try {
        // Range'i kullanarak metni değiştir
        const range = textSelectionPopup.range!;
        range.deleteContents();
        range.insertNode(document.createTextNode(translatedText));
        window.getSelection()?.removeAllRanges();
        
        // Parent element'i bul ve data attribute ekle
        const parentElement = range.commonAncestorContainer;
        let element: HTMLElement | null = null;
        
        if (parentElement.nodeType === Node.TEXT_NODE) {
          element = parentElement.parentElement;
        } else if (parentElement.nodeType === Node.ELEMENT_NODE) {
          element = parentElement as HTMLElement;
        }
        
        if (element) {
          element.setAttribute('data-translated', 'true');
          element.setAttribute('data-original-text', textToTranslate);
          element.setAttribute('data-translated-text', translatedText);
        }
        
        // localStorage'a kaydet
        const translations = JSON.parse(localStorage.getItem('manualTranslations') || '{}');
        translations[textToTranslate] = translatedText;
        localStorage.setItem('manualTranslations', JSON.stringify(translations));
        
        // Backend translations'a ekle
        setBackendTranslations((prev: Record<string, Record<string, string>>) => {
          const updated = { ...prev };
          if (!updated[textToTranslate]) {
            updated[textToTranslate] = {};
          }
          updated[textToTranslate]['en'] = translatedText;
          return updated;
        });
        
        console.log("✅ Page text updated:", translatedText);
        
      } catch (domError) {
        console.error("❌ DOM update error:", domError);
        // DOM hatası olsa bile çeviri başarılı, devam et
      }
      
      // Popup'ı kapat
      setTextSelectionPopup(null);
      setEditableSelectedText("");
      setSpellingSuggestion(null);
      setTranslationOptions([]);
      setSelectedTranslation("");
      
      // Başarı mesajı
      alert(`✅ Translated!\n\nOriginal: "${textToTranslate}"\n\nTranslation: "${translatedText}"`);
      
    } catch (error: any) {
      console.error("❌ Translation error:", error);
      alert(`❌ Translation error: ${error.message || "Unknown error"}\n\nPlease try again.`);
    } finally {
      setTranslating(false);
    }
  };

  // Manuel düzeltme ile çeviri yapma fonksiyonu
  const handleManualFixTranslate = async () => {
    if (!manualFixText || manualFixText.trim().length === 0) {
      alert("Please enter the corrected text!");
      return;
    }
    
    setTranslating(true);
    setShowManualFix(false);
    
    try {
      const response = await fetch("/api/v1/translations/translate-and-save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: manualFixText.trim(),
          language: "en",
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.success && data.translatedText) {
          // Çevrilmiş metni clipboard'a kopyala
          await navigator.clipboard.writeText(data.translatedText);
          
          // İşlem sonuçlarını göster
          const resultMessage = [
            "═══════════════════════════════════════════",
            "✅ TRANSLATION COMPLETED (MANUAL FIX)",
            "═══════════════════════════════════════════",
            `📝 Original Text: "${failedOriginalText}"`,
            `🔧 Fixed Text: "${manualFixText.trim()}"`,
            `🌐 Translation: "${data.translatedText}"`,
            `💾 Status: Saved permanently to database`,
            "═══════════════════════════════════════════"
          ].join("\n");
          
          console.log(resultMessage);
          
          // Kullanıcıya bildir
          const alertMessage = `✅ Translated and saved!\n\nOriginal: "${failedOriginalText}"\n\nFixed: "${manualFixText.trim()}"\n\nTranslation: "${data.translatedText}"\n\n💾 Saved permanently to database.`;
          alert(alertMessage);
          
          // State'leri temizle
          setManualFixText("");
          setFailedOriginalText("");
        } else {
          alert(`❌ Translation failed: ${data.message || "Unknown error"}\n\nManual fix popup reopening...`);
          setShowManualFix(true);
        }
      } else {
        const errorData = await response.json().catch(() => ({ message: "Bilinmeyen hata" }));
        alert(`❌ Translation failed: ${errorData.message || "Unknown error"}\n\nManual fix popup reopening...`);
        setShowManualFix(true);
      }
    } catch (error: any) {
      console.error("❌ Manual fix translation error:", error);
      alert(`❌ Translation error: ${error.message || "Unknown error"}\n\nManual fix popup reopening...`);
      setShowManualFix(true);
    } finally {
      setTranslating(false);
    }
  };
  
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
  
  const topCategoryLinks = [
    { label: t("categories.cleaning"), href: "/temizlik" },
    { label: t("categories.renovation"), href: "/tadilat" },
    { label: t("categories.moving"), href: "/nakliyat" },
    { label: t("categories.transfer"), href: "/transfer" },
    { label: t("categories.repair"), href: "/tamirat" },
    { label: t("categories.privateLessons"), href: "/ozel-ders" },
    { label: t("categories.organization"), href: "/organizasyon" },
    { label: t("categories.jobListings"), href: "/is-ilanlari" },
  ];
  const [categories, setCategories] = useState<CategoryDefinition[]>(FALLBACK_DATA.categories);
  const [servicesByGroup, setServicesByGroup] = useState<Record<string, ServiceDefinition[]>>({ ...FALLBACK_DATA.services });
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>(INITIAL_CATEGORY);
  const servicesForCategory = useMemo(
    () => servicesByGroup[selectedCategory] ?? [],
    [selectedCategory, servicesByGroup],
  );
  
  // Helper function to translate category labels
  const translateCategoryLabel = (label: string, lang: string): string => {
    // Fix typos: "ansfer" -> "Transfer", "zmetleri" -> "Service", "Hizmetleri" -> "Service"
    let normalizedLabel: string = label;
    if (label === "ansfer" || label.toLowerCase() === "ansfer") {
      normalizedLabel = "Transfer";
    } else if (label === "zmetleri" || label.toLowerCase() === "zmetleri" || label === "Hizmetleri" || label.toLowerCase() === "hizmetleri") {
      normalizedLabel = lang === "tr" ? "Hizmet" : "Service";
    } else {
      normalizedLabel = label;
    }
    
    const translations: Record<string, Record<string, string>> = {
      "Cleaning": {
        "en": "Cleaning", "fr": "Nettoyage", "it": "Pulizia", "es": "Limpieza",
        "ar": "التنظيف", "fa": "نظافت", "zh": "清洁", "ja": "クリーニング",
        "hi": "सफाई", "he": "ניקיון",
      },
      "Temizlik": {
        "en": "Cleaning", "fr": "Nettoyage", "it": "Pulizia", "es": "Limpieza",
        "ar": "التنظيف", "fa": "نظافت", "zh": "清洁", "ja": "クリーニング",
        "hi": "सफाई", "he": "ניקיון", "tr": "Temizlik",
      },
      "Tadilat": {
        "en": "Renovation", "fr": "Rénovation", "it": "Ristrutturazione", "es": "Renovación",
        "ar": "التجديد", "fa": "نوسازی", "zh": "翻新", "ja": "リフォーム",
        "hi": "नवीनीकरण", "he": "שיפוץ",
      },
      "Nakliyat": {
        "en": "Moving", "fr": "Déménagement", "it": "Traslochi", "es": "Mudanzas",
        "ar": "النقل", "fa": "انتقال", "zh": "搬家", "ja": "引越し",
        "hi": "स्थानांतरण", "he": "הובלה",
      },
      "Transfer": {
        "en": "Transfer", "fr": "Transfert", "it": "Trasferimento", "es": "Traslado",
        "ar": "النقل", "fa": "انتقال", "zh": "接送", "ja": "転送",
        "hi": "स्थानांतरण", "he": "העברה",
      },
      "Tamirat": {
        "en": "Repair", "fr": "Réparation", "it": "Riparazione", "es": "Reparación",
        "ar": "الإصلاح", "fa": "تعمیر", "zh": "维修", "ja": "修理",
        "hi": "मरम्मत", "he": "תיקון",
      },
      "Özel Ders": {
        "en": "Private Lessons", "fr": "Cours Particuliers", "it": "Lezioni Private", "es": "Clases Particulares",
        "ar": "الدروس الخاصة", "fa": "درس خصوصی", "zh": "私人课程", "ja": "プライベートレッスン",
        "hi": "निजी पाठ", "he": "שיעורים פרטיים",
      },
      "Organizasyon": {
        "en": "Organization", "fr": "Organisation", "it": "Organizzazione", "es": "Organización",
        "ar": "التنظيم", "fa": "سازماندهی", "zh": "组织", "ja": "組織",
        "hi": "संगठन", "he": "ארגון",
      },
      "İş İlanları": {
        "en": "Job Listings", "fr": "Offres d'Emploi", "it": "Annunci di Lavoro", "es": "Ofertas de Trabajo",
        "ar": "إعلانات الوظائف", "fa": "آگهی‌های شغلی", "zh": "工作列表", "ja": "求人情報",
        "hi": "नौकरी सूची", "he": "רשימות עבודה",
      },
      "Reklam Dağıtım": {
        "en": "Brochure", "fr": "Brochure", "it": "Brochure", "es": "Folleto",
        "ar": "كتيب", "fa": "بروشور", "zh": "宣传册", "ja": "パンフレット",
        "hi": "ब्रोशर", "he": "עלון",
      },
      "From Inside": {
        "en": "From Inside", "fr": "De l'Intérieur", "it": "Dall'Interno", "es": "Desde el Interior",
        "ar": "من الداخل", "fa": "از داخل", "zh": "从内部", "ja": "内側から", "hi": "अंदर से", "he": "מבפנים",
      },
      "Ladder": {
        "en": "Ladder", "fr": "Échelle", "it": "Scala", "es": "Escalera",
        "ar": "سلم", "fa": "نردبان", "zh": "梯子", "ja": "はしご", "hi": "सीढ़ी", "he": "סולם",
      },
      "Scaffold": {
        "en": "Scaffold", "fr": "Échafaudage", "it": "Ponteggio", "es": "Andamio",
        "ar": "سقالة", "fa": "داربست", "zh": "脚手架", "ja": "足場", "hi": "मचान", "he": "פיגום",
      },
      "Crane / Basket": {
        "en": "Crane / Basket", "fr": "Grue / Panier", "it": "Gru / Cestello", "es": "Grúa / Cesta",
        "ar": "رافعة / سلة", "fa": "جرثقیل / سبد", "zh": "起重机/吊篮", "ja": "クレーン/バスケット", "hi": "क्रेन/टोकरी", "he": "מנוף / סל",
      },
      "Balcony": {
        "en": "Balcony", "fr": "Balcon", "it": "Balcone", "es": "Balcón",
        "ar": "شرفة", "fa": "بالکن", "zh": "阳台", "ja": "バルコニー", "hi": "बालकनी", "he": "מרפסת",
      },
      "I Packed": {
        "en": "I Packed", "fr": "J'ai Emballé", "it": "Ho Imballato", "es": "Yo Empaqueté",
        "ar": "قمت بالتعبئة", "fa": "خودم بسته‌بندی کردم", "zh": "我已打包", "ja": "自分で梱包", "hi": "मैंने पैक किया", "he": "ארזתי",
      },
      "Expert Packs": {
        "en": "Expert Should Pack", "fr": "L'Expert Doit Emballer", "it": "L'Esperto Deve Imballare", "es": "El Experto Debe Empaquetar",
        "ar": "يجب على الخبير التعبئة", "fa": "متخصص بسته‌بندی کند", "zh": "专家应打包", "ja": "専門家が梱包", "hi": "विशेषज्ञ पैक करे", "he": "מומחה צריך לארוז",
      },
      "Refrigerator": {
        "en": "Refrigerator", "fr": "Réfrigérateur", "it": "Frigorifero", "es": "Refrigerador",
        "ar": "ثلاجة", "fa": "یخچال", "zh": "冰箱", "ja": "冷蔵庫", "hi": "रेफ्रिजरेटर", "he": "מקרר",
      },
      "Washing Machine": {
        "en": "Washing Machine", "fr": "Machine à Laver", "it": "Lavatrice", "es": "Lavadora",
        "ar": "غسالة", "fa": "ماشین لباسشویی", "zh": "洗衣机", "ja": "洗濯機", "hi": "वॉशिंग मशीन", "he": "מכונת כביסה",
      },
      "Wardrobe": {
        "en": "Wardrobe", "fr": "Garde-robe", "it": "Guardaroba", "es": "Armario",
        "ar": "خزانة", "fa": "کمد", "zh": "衣柜", "ja": "ワードローブ", "hi": "अलमारी", "he": "ארון",
      },
      "Piano": {
        "en": "Piano", "fr": "Piano", "it": "Pianoforte", "es": "Piano",
        "ar": "بيانو", "fa": "پیانو", "zh": "钢琴", "ja": "ピアノ", "hi": "पियानो", "he": "פסנתר",
      },
      "Safe": {
        "en": "Safe", "fr": "Coffre-fort", "it": "Cassaforte", "es": "Caja Fuerte",
        "ar": "خزنة", "fa": "گاوصندوق", "zh": "保险柜", "ja": "金庫", "hi": "सेफ", "he": "כספת",
      },
      "Antique": {
        "en": "Antique", "fr": "Antiquité", "it": "Antiquariato", "es": "Antigüedad",
        "ar": "تحفة", "fa": "عتیقه", "zh": "古董", "ja": "アンティーク", "hi": "विला", "he": "עתיק",
      },
      "Furniture Assembly": {
        "en": "Furniture Assembly", "fr": "Assemblage de Mobilier", "it": "Montaggio Mobili", "es": "Ensamblaje de Muebles",
        "ar": "تركيب الأثاث", "fa": "مونتاژ مبلمان", "zh": "家具组装", "ja": "家具組み立て", "hi": "फर्नीचर असेंबली", "he": "הרכבת ריהוט",
      },
      "Storage": {
        "en": "Storage", "fr": "Stockage", "it": "Deposito", "es": "Almacenamiento",
        "ar": "التخزين", "fa": "نگهداری", "zh": "存储", "ja": "保管", "hi": "भंडारण", "he": "אחסון",
      },
      "Fuse": {
        "en": "Insurance", "fr": "Assurance", "it": "Assicurazione", "es": "Seguro",
        "ar": "تأمين", "fa": "بیمه", "zh": "保险", "ja": "保険", "hi": "बीमा", "he": "ביטוח",
      },
      "Elevator at Both": {
        "en": "Elevator at Both Locations", "fr": "Ascenseur aux Deux Endroits", "it": "Ascensore in Entrambe le Posizioni", "es": "Ascensor en Ambos Lugares",
        "ar": "المصعد في كلا المكانين", "fa": "آسانسور در هر دو محل", "zh": "两地都有电梯", "ja": "両方にエレベーター", "hi": "दोनों स्थानों पर लिफ्ट", "he": "מעלית בשני המיקומים",
      },
      "Elevator at Origin Only": {
        "en": "Only at Origin", "fr": "Seulement au Départ", "it": "Solo alla Partenza", "es": "Solo en Origen",
        "ar": "فقط في المغادرة", "fa": "فقط در مبدا", "zh": "仅在出发地", "ja": "出発地のみ", "hi": "केवल प्रस्थान पर", "he": "רק במוצא",
      },
      "Elevator at Destination Only": {
        "en": "Only at Destination", "fr": "Seulement à la Destination", "it": "Solo alla Destinazione", "es": "Solo en Destino",
        "ar": "فقط في الوصول", "fa": "فقط در مقصد", "zh": "仅在目的地", "ja": "到着地のみ", "hi": "केवल गंतव्य पर", "he": "רק ביעד",
      },
      "No Elevator": {
        "en": "No Elevator", "fr": "Pas d'Ascenseur", "it": "Nessun Ascensore", "es": "Sin Ascensor",
        "ar": "لا يوجد مصعد", "fa": "آسانسور نیست", "zh": "无电梯", "ja": "エレベーターなし", "hi": "कोई लिफ्ट नहीं", "he": "אין מעלית",
      },
      "Small": {
        "en": "Small", "fr": "Petit", "it": "Piccolo", "es": "Pequeño",
        "ar": "صغير", "fa": "کوچک", "zh": "小", "ja": "小", "hi": "छोटा", "he": "קטן",
      },
      "Large": {
        "en": "Large", "fr": "Grand", "it": "Grande", "es": "Grande",
        "ar": "كبير", "fa": "بزرگ", "zh": "大", "ja": "大", "hi": "बड़ा", "he": "גדול",
      },
      "Mixed": {
        "en": "Mixed", "fr": "Mixte", "it": "Misto", "es": "Mixto",
        "ar": "مختلط", "fa": "مختلط", "zh": "混合", "ja": "混合", "hi": "मिश्रित", "he": "מעורב",
      },
      "1 Month": {
        "en": "1 Month", "fr": "1 Mois", "it": "1 Mese", "es": "1 Mes",
        "ar": "شهر واحد", "fa": "1 ماه", "zh": "1个月", "ja": "1ヶ月", "hi": "1 महीना", "he": "חודש אחד",
      },
      "3 Months": {
        "en": "3 Months", "fr": "3 Mois", "it": "3 Mesi", "es": "3 Meses",
        "ar": "3 أشهر", "fa": "3 ماه", "zh": "3个月", "ja": "3ヶ月", "hi": "3 महीने", "he": "3 חודשים",
      },
      "6 Months": {
        "en": "6 Months", "fr": "6 Mois", "it": "6 Mesi", "es": "6 Meses",
        "ar": "6 أشهر", "fa": "6 ماه", "zh": "6个月", "ja": "6ヶ月", "hi": "6 महीने", "he": "6 חודשים",
      },
      "12 Months": {
        "en": "12 Months", "fr": "12 Mois", "it": "12 Mesi", "es": "12 Meses",
        "ar": "12 شهر", "fa": "12 ماه", "zh": "12个月", "ja": "12ヶ月", "hi": "12 महीने", "he": "12 חודשים",
      },
      "Unspecified": {
        "en": "Indefinite", "fr": "Indéfini", "it": "Indefinito", "es": "Indefinido",
        "ar": "غير محدد", "fa": "نامشخص", "zh": "不确定", "ja": "未定", "hi": "अनिश्चित", "he": "לא מוגדר",
      },
      "Rare": {
        "en": "Rarely", "fr": "Rarement", "it": "Raramente", "es": "Raramente",
        "ar": "نادراً", "fa": "به ندرت", "zh": "很少", "ja": "まれに", "hi": "शायद ही कभी", "he": "לעיתים רחוקות",
      },
      "Monthly": {
        "en": "Once a Month", "fr": "Une Fois par Mois", "it": "Una Volta al Mese", "es": "Una Vez al Mes",
        "ar": "مرة في الشهر", "fa": "ماهانه یک بار", "zh": "每月一次", "ja": "月1回", "hi": "महीने में एक बार", "he": "פעם בחודש",
      },
      "Weekly": {
        "en": "Once a Week", "fr": "Une Fois par Semaine", "it": "Una Volta a Settimana", "es": "Una Vez a la Semana",
        "ar": "مرة في الأسبوع", "fa": "هفتگی یک بار", "zh": "每周一次", "ja": "週1回", "hi": "सप्ताह में एक बार", "he": "פעם בשבוע",
      },
      "Optional": {
        "en": "On Demand", "fr": "Sur Demande", "it": "Su Richiesta", "es": "Bajo Demanda",
        "ar": "حسب الطلب", "fa": "بر اساس تقاضا", "zh": "按需", "ja": "オンデマンド", "hi": "मांग पर", "he": "לפי דרישה",
      },
      "Furniture": {
        "en": "Furniture", "fr": "Mobilier", "it": "Mobili", "es": "Muebles",
        "ar": "أثاث", "fa": "مبلمان", "zh": "家具", "ja": "家具", "hi": "फर्नीचर", "he": "ריהוט",
      },
      "Appliances": {
        "en": "White Goods", "fr": "Électroménager", "it": "Elettrodomestici", "es": "Electrodomésticos",
        "ar": "الأجهزة البيضاء", "fa": "لوازم خانگی", "zh": "白色家电", "ja": "白物家電", "hi": "व्हाइट गुड्स", "he": "מוצרי חשמל",
      },
      "Construction Waste": {
        "en": "Construction Waste", "fr": "Déchets de Construction", "it": "Rifiuti Edili", "es": "Residuos de Construcción",
        "ar": "نفايات البناء", "fa": "ضایعات ساختمانی", "zh": "建筑垃圾", "ja": "建設廃棄物", "hi": "निर्माण अपशिष्ट", "he": "פסולת בנייה",
      },
      "Garden Waste": {
        "en": "Garden Waste", "fr": "Déchets de Jardin", "it": "Rifiuti da Giardino", "es": "Residuos de Jardín",
        "ar": "نفايات الحديقة", "fa": "ضایعات باغ", "zh": "花园垃圾", "ja": "庭の廃棄物", "hi": "बगीचे का कचरा", "he": "פסולת גינה",
      },
      "1 Day": {
        "en": "1 Day", "fr": "1 Jour", "it": "1 Giorno", "es": "1 Día",
        "ar": "يوم واحد", "fa": "1 روز", "zh": "1天", "ja": "1日", "hi": "1 दिन", "he": "יום אחד",
      },
      "3 Days": {
        "en": "3 Days", "fr": "3 Jours", "it": "3 Giorni", "es": "3 Días",
        "ar": "3 أيام", "fa": "3 روز", "zh": "3天", "ja": "3日", "hi": "3 दिन", "he": "3 ימים",
      },
      "1 Week": {
        "en": "1 Week", "fr": "1 Semaine", "it": "1 Settimana", "es": "1 Semana",
        "ar": "أسبوع واحد", "fa": "1 هفته", "zh": "1周", "ja": "1週間", "hi": "1 सप्ताह", "he": "שבוע אחד",
      },
      "Longer": {
        "en": "Longer", "fr": "Plus Long", "it": "Più Lungo", "es": "Más Largo",
        "ar": "أطول", "fa": "طولانی‌تر", "zh": "更长", "ja": "それ以上", "hi": "अधिक लंबा", "he": "ארוך יותר",
      },
      "Home Delivery": {
        "en": "Home Delivery", "fr": "Livraison à Domicile", "it": "Consegna a Domicilio", "es": "Entrega a Domicilio",
        "ar": "تسليم منزلي", "fa": "تحویل درب منزل", "zh": "送货上门", "ja": "宅配", "hi": "घर पर डिलीवरी", "he": "משלוח ביתי",
      },
      "Pickup from Branch": {
        "en": "Branch Pickup", "fr": "Retrait en Agence", "it": "Ritiro in Filiale", "es": "Recogida en Sucursal",
        "ar": "استلام من الفرع", "fa": "تحویل از شعبه", "zh": "门店取货", "ja": "店舗受取", "hi": "शाखा से पिकअप", "he": "איסוף מסניף",
      },
      "Carpet": {
        "en": "Carpet", "fr": "Tapis", "it": "Tappeto", "es": "Alfombra",
        "ar": "سجادة", "fa": "فرش", "zh": "地毯", "ja": "カーペット", "hi": "कार्पेट", "he": "שטיח",
      },
      "Sofa": {
        "en": "Sofa", "fr": "Canapé", "it": "Divano", "es": "Sofá",
        "ar": "أريكة", "fa": "مبل", "zh": "沙发", "ja": "ソファ", "hi": "सोफा", "he": "ספה",
      },
      "Vehicle": {
        "en": "Vehicle", "fr": "Véhicule", "it": "Veicolo", "es": "Vehículo",
        "ar": "مركبة", "fa": "وسیله نقلیه", "zh": "车辆", "ja": "車両", "hi": "वाहन", "he": "רכב",
      },
      "Suit": {
        "en": "Suit", "fr": "Costume", "it": "Completo", "es": "Traje",
        "ar": "بدلة", "fa": "کت و شلوار", "zh": "西装", "ja": "スーツ", "hi": "सूट", "he": "חליפה",
      },
      "Wedding Dress": {
        "en": "Wedding Dress", "fr": "Robe de Mariée", "it": "Abito da Sposa", "es": "Vestido de Novia",
        "ar": "فستان زفاف", "fa": "لباس عروس", "zh": "婚纱", "ja": "ウェディングドレス", "hi": "शादी की पोशाक", "he": "שמלת כלה",
      },
      "Curtain": {
        "en": "Curtain", "fr": "Rideau", "it": "Tenda", "es": "Cortina",
        "ar": "ستارة", "fa": "پرده", "zh": "窗帘", "ja": "カーテン", "hi": "पर्दा", "he": "וילון",
      },
      "Coat": {
        "en": "Coat", "fr": "Manteau", "it": "Cappotto", "es": "Abrigo",
        "ar": "معطف", "fa": "کت", "zh": "外套", "ja": "コート", "hi": "कोट", "he": "מעיל",
      },
      "Delivery to Branch": {
        "en": "Deliver to Branch", "fr": "Livrer à l'Agence", "it": "Consegnare alla Filiale", "es": "Entregar a Sucursal",
        "ar": "تسليم للفرع", "fa": "تحویل به شعبه", "zh": "送至门店", "ja": "店舗へ配送", "hi": "शाखा को डिलीवर", "he": "מסירה לסניף",
      },
      "Pickup from Address": {
        "en": "Pickup from Address", "fr": "Ramassage à l'Adresse", "it": "Ritiro dall'Indirizzo", "es": "Recogida en Dirección",
        "ar": "استلام من العنوان", "fa": "تحویل از آدرس", "zh": "从地址取件", "ja": "住所から回収", "hi": "पते से पिकअप", "he": "איסוף מכתובת",
      },
      "Airport": {
        "en": "Airport", "fr": "Aéroport", "it": "Aeroporto", "es": "Aeropuerto",
        "ar": "مطار", "fa": "فرودگاه", "zh": "机场", "ja": "空港", "hi": "हवाई अड्डा", "he": "שדה תעופה",
      },
      "Within City": {
        "en": "City Center", "fr": "Centre-Ville", "it": "Centro Città", "es": "Centro de la Ciudad",
        "ar": "وسط المدينة", "fa": "مرکز شهر", "zh": "市中心", "ja": "都心", "hi": "शहर का केंद्र", "he": "מרכז העיר",
      },
      "Long Distance": {
        "en": "Long Distance", "fr": "Longue Distance", "it": "Lunga Distanza", "es": "Larga Distancia",
        "ar": "مسافة طويلة", "fa": "مسافت طولانی", "zh": "长途", "ja": "長距離", "hi": "लंबी दूरी", "he": "מרחק ארוך",
      },
      "Event": {
        "en": "Event", "fr": "Événement", "it": "Evento", "es": "Evento",
        "ar": "فعالية", "fa": "رویداد", "zh": "活动", "ja": "イベント", "hi": "कार्यक्रम", "he": "אירוע",
      },
      "Wood": {
        "en": "Wood", "fr": "Bois", "it": "Legno", "es": "Madera",
        "ar": "خشب", "fa": "چوب", "zh": "木材", "ja": "木材", "hi": "लकड़ी", "he": "עץ",
      },
      "Steel": {
        "en": "Steel", "fr": "Acier", "it": "Acciaio", "es": "Acero",
        "ar": "صلب", "fa": "فولاد", "zh": "钢材", "ja": "鋼", "hi": "स्टील", "he": "פלדה",
      },
      "PVC": {
        "en": "PVC", "fr": "PVC", "it": "PVC", "es": "PVC",
        "ar": "PVC", "fa": "PVC", "zh": "PVC", "ja": "PVC", "hi": "PVC", "he": "PVC",
      },
      "Glass": {
        "en": "Glass", "fr": "Verre", "it": "Vetro", "es": "Vidrio",
        "ar": "زجاج", "fa": "شیشه", "zh": "玻璃", "ja": "ガラス", "hi": "कांच", "he": "זכוכית",
      },
      "Installation": {
        "en": "Installation", "fr": "Installation", "it": "Installazione", "es": "Instalación",
        "ar": "تركيب", "fa": "نصب", "zh": "安装", "ja": "設置", "hi": "इंस्टॉलेशन", "he": "התקנה",
      },
      "Repair": {
        "en": "Repair", "fr": "Réparation", "it": "Riparazione", "es": "Reparación",
        "ar": "إصلاح", "fa": "تعمیر", "zh": "维修", "ja": "修理", "hi": "मरम्मत", "he": "תיקון",
      },
      "Lock": {
        "en": "Lock", "fr": "Serrure", "it": "Serratura", "es": "Cerradura",
        "ar": "قفل", "fa": "قفل", "zh": "锁", "ja": "錠", "hi": "ताला", "he": "מנעול",
      },
      "Adjustment": {
        "en": "Adjustment", "fr": "Réglage", "it": "Regolazione", "es": "Ajuste",
        "ar": "ضبط", "fa": "تنظیم", "zh": "调整", "ja": "調整", "hi": "समायोजन", "he": "כיוון",
      },
      "Acil": {
        "en": "Urgent", "fr": "Urgent", "it": "Urgente", "es": "Urgente",
        "ar": "عاجل", "fa": "فوری", "zh": "紧急", "ja": "緊急", "hi": "जरूरी", "he": "דחוף",
      },
      "48 Saat": {
        "en": "48 Hours", "fr": "48 Heures", "it": "48 Ore", "es": "48 Horas",
        "ar": "48 ساعة", "fa": "48 ساعت", "zh": "48小时", "ja": "48時間", "hi": "48 घंटे", "he": "48 שעות",
      },
      "Glossy": {
        "en": "Shiny", "fr": "Brillant", "it": "Lucido", "es": "Brillante",
        "ar": "لامع", "fa": "براق", "zh": "光亮", "ja": "光沢", "hi": "चमकदार", "he": "מבריק",
      },
      "Portable Elevator": {
        "en": "Portable Elevator", "fr": "Ascenseur Portable", "it": "Ascensore Portatile", "es": "Ascensor Portátil",
        "ar": "مصعد محمول", "fa": "آسانسور قابل حمل", "zh": "便携式电梯", "ja": "ポータブルエレベーター", "hi": "पोर्टेबल लिफ्ट", "he": "מעלית ניידת",
      },
      "Düz": {
        "en": "Flat", "fr": "Plat", "it": "Piatto", "es": "Plano",
        "ar": "مسطح", "fa": "صاف", "zh": "平的", "ja": "フラット", "hi": "सपाट", "he": "שטוח",
      },
      "Kademeli": {
        "en": "Tiered", "fr": "Échelonné", "it": "A Gradoni", "es": "Escalonado",
        "ar": "متدرج", "fa": "پلکانی", "zh": "分层", "ja": "段階的", "hi": "सीढ़ीदार", "he": "מדורג",
      },
      "Spotlu": {
        "en": "Spotlit", "fr": "Avec Spots", "it": "Con Spot", "es": "Con Focos",
        "ar": "بأضواء موضعية", "fa": "با نورافکن", "zh": "聚光灯", "ja": "スポットライト付き", "hi": "स्पॉटलाइट", "he": "עם תאורה נקודתית",
      },
      "LED Şerit": {
        "en": "LED Strip", "fr": "Bande LED", "it": "Fascia LED", "es": "Tira LED",
        "ar": "شريط LED", "fa": "نوار LED", "zh": "LED灯带", "ja": "LEDストリップ", "hi": "LED स्ट्रिप", "he": "פס LED",
      },
      "Özel": {
        "en": "Custom", "fr": "Personnalisé", "it": "Personalizzato", "es": "Personalizado",
        "ar": "مخصص", "fa": "سفارشی", "zh": "定制", "ja": "カスタム", "hi": "कस्टम", "he": "מותאם אישית",
      },
      "Salon": {
        "en": "Living Room", "fr": "Salon", "it": "Soggiorno", "es": "Salón",
        "ar": "غرفة المعيشة", "fa": "سالن", "zh": "客厅", "ja": "リビングルーム", "hi": "लिविंग रूम", "he": "סלון",
      },
      "Açık Alan": {
        "en": "Open Area", "fr": "Espace Ouvert", "it": "Area Aperta", "es": "Área Abierta",
        "ar": "منطقة مفتوحة", "fa": "فضای باز", "zh": "开放区域", "ja": "オープンエリア", "hi": "खुला क्षेत्र", "he": "אזור פתוח",
      },
      "Spor Merkezi": {
        "en": "Sports Center", "fr": "Centre Sportif", "it": "Centro Sportivo", "es": "Centro Deportivo",
        "ar": "مركز رياضي", "fa": "مرکز ورزشی", "zh": "体育中心", "ja": "スポーツセンター", "hi": "खेल केंद्र", "he": "מרכז ספורט",
      },
      "Evde": {
        "en": "At Home", "fr": "À Domicile", "it": "A Casa", "es": "En Casa",
        "ar": "في المنزل", "fa": "در منزل", "zh": "在家", "ja": "自宅で", "hi": "घर पर", "he": "בבית",
      },
      "Aydınlatma Planı Var": {
        "en": "Lighting Plan Available", "fr": "Plan d'Éclairage Disponible", "it": "Piano di Illuminazione Disponibile", "es": "Plan de Iluminación Disponible",
        "ar": "خطة الإضاءة متاحة", "fa": "طرح روشنایی موجود است", "zh": "照明计划可用", "ja": "照明計画あり", "hi": "प्रकाश योजना उपलब्ध", "he": "תוכנית תאורה זמינה",
      },
      "Raflı": {
        "en": "With Shelves", "fr": "Avec Étagères", "it": "Con Scaffali", "es": "Con Estantes",
        "ar": "مع رفوف", "fa": "با قفسه", "zh": "带搁板", "ja": "棚付き", "hi": "शेल्फ के साथ", "he": "עם מדפים",
      },
      "Nişli": {
        "en": "With Niche", "fr": "Avec Niche", "it": "Con Nicchia", "es": "Con Nicho",
        "ar": "مع مكان", "fa": "با طاقچه", "zh": "带壁龛", "ja": "ニッチ付き", "hi": "आला के साथ", "he": "עם נישה",
      },
      "LED Aydınlatmalı": {
        "en": "LED Lit", "fr": "Éclairé LED", "it": "Illuminato LED", "es": "Iluminado LED",
        "ar": "مضاء بـ LED", "fa": "روشن LED", "zh": "LED照明", "ja": "LED照明", "hi": "LED प्रकाशित", "he": "מואר ב-LED",
      },
      "Alt Dolap": {
        "en": "Base Cabinet", "fr": "Meuble Bas", "it": "Mobile Basso", "es": "Mueble Inferior",
        "ar": "خزانة سفلية", "fa": "کابینت پایین", "zh": "底柜", "ja": "ベースキャビネット", "hi": "आधार अलमारी", "he": "ארון תחתון",
      },
      "Kapaklı Raf": {
        "en": "Closed Shelf", "fr": "Étagère Fermée", "it": "Scaffale Chiuso", "es": "Estante Cerrado",
        "ar": "رف مغلق", "fa": "قفسه بسته", "zh": "封闭搁板", "ja": "閉じた棚", "hi": "बंद शेल्फ", "he": "מדף סגור",
      },
      "Açık Raf": {
        "en": "Open Shelf", "fr": "Étagère Ouverte", "it": "Scaffale Aperto", "es": "Estante Abierto",
        "ar": "رف مفتوح", "fa": "قفسه باز", "zh": "开放搁板", "ja": "開いた棚", "hi": "खुली शेल्फ", "he": "מדף פתוח",
      },
      "Camlı": {
        "en": "Glazed", "fr": "Vitré", "it": "Vetrato", "es": "Vidriado",
        "ar": "مزجج", "fa": "شیشه‌ای", "zh": "玻璃", "ja": "ガラス張り", "hi": "शीशे का", "he": "מזוגג",
      },
      "Profil": {
        "en": "Profile", "fr": "Profil", "it": "Profilo", "es": "Perfil",
        "ar": "ملف", "fa": "پروفیل", "zh": "型材", "ja": "プロファイル", "hi": "प्रोफाइल", "he": "פרופיל",
      },
      "Ferforje": {
        "en": "Wrought Iron", "fr": "Fer Forgé", "it": "Ferro Battuto", "es": "Hierro Forjado",
        "ar": "حديد مطاوع", "fa": "آهن فرفورژه", "zh": "锻铁", "ja": "鍛造鉄", "hi": "लोहा", "he": "ברזל מעובד",
      },
      "Kablolu": {
        "en": "Wired", "fr": "Filaire", "it": "Cablato", "es": "Con Cable",
        "ar": "مربوط بالسلك", "fa": "سیمی", "zh": "有线", "ja": "有線", "hi": "तार वाला", "he": "חוטי",
      },
      "Statik Boya": {
        "en": "Static Paint", "fr": "Peinture Statique", "it": "Vernice Statica", "es": "Pintura Estática",
        "ar": "طلاء ثابت", "fa": "رنگ استاتیک", "zh": "静态涂料", "ja": "静的ペイント", "hi": "स्थैतिक पेंट", "he": "צבע סטטי",
      },
      "Eloxe": {
        "en": "Anodized", "fr": "Anodisé", "it": "Anodizzato", "es": "Anodizado",
        "ar": "مكسو بأكسيد", "fa": "آندایز شده", "zh": "阳极氧化", "ja": "陽極酸化", "hi": "एनोडाइज्ड", "he": "אנודי",
      },
      "Ahşap Görünümlü": {
        "en": "Wood Look", "fr": "Aspect Bois", "it": "Aspetto Legno", "es": "Aspecto Madera",
        "ar": "مظهر خشبي", "fa": "ظاهر چوبی", "zh": "木质外观", "ja": "木目調", "hi": "लकड़ी जैसा", "he": "מראה עץ",
      },
      "Paslanmaz": {
        "en": "Stainless", "fr": "Inoxydable", "it": "Inossidabile", "es": "Inoxidable",
        "ar": "غير قابل للصدأ", "fa": "ضد زنگ", "zh": "不锈钢", "ja": "ステンレス", "hi": "स्टेनलेस", "he": "נירוסטה",
      },
    };
    
    // Önce direkt olarak normalizedLabel'ı key olarak kontrol et (Türkçe label için)
    if (translations[normalizedLabel]?.[lang]) {
      return translations[normalizedLabel][lang];
    }
    
    // Eğer bulunamadıysa, İngilizce label olabilir - translations objesinde "en" değeri eşleşen entry'yi bul
    for (const [, translationsObj] of Object.entries(translations)) {
      if (translationsObj["en"] === normalizedLabel) {
        // İngilizce label bulundu, şimdi istenen dildeki çevirisini döndür
        if (translationsObj[lang]) {
          return translationsObj[lang];
        }
        // Eğer istenen dilde çeviri yoksa, İngilizce versiyonunu döndür
        return normalizedLabel;
      }
    }
    
    // Hiçbir şey bulunamadıysa, normalizedLabel'ı döndür
    return normalizedLabel;
  };
  
  // Tüm kategorilerdeki tüm servisleri birleştir (arama motoru için)
  const allServices = useMemo(() => {
    const all: Array<{ name: string; slug: string; category: string; categoryKey: string }> = [];
    Object.entries(servicesByGroup).forEach(([categoryKey, services]) => {
      const category = categories.find((cat) => cat.key === categoryKey);
      services.forEach((service) => {
        all.push({
          name: service.name,
          slug: service.slug,
          category: category ? translateCategoryLabel(category.label, language) : categoryKey,
          categoryKey,
        });
      });
    });
    return all.sort((a, b) => a.name.localeCompare(b.name, "tr"));
  }, [servicesByGroup, categories, language]);
  
  const [serviceSearchValue, setServiceSearchValue] = useState<string>("");
  const [showServiceSearch, setShowServiceSearch] = useState<boolean>(false);
  
  const filteredServices = useMemo(() => {
    if (!serviceSearchValue.trim()) {
      return allServices;
    }
    
    try {
      const search = serviceSearchValue.toLowerCase().trim();
      return allServices.filter((service) => {
        try {
          // Service ve name kontrolü
          if (!service || !service.name) return false;
          
          // Orijinal isimde ara
          const originalNameMatch = service.name.toLowerCase().includes(search);
          
          // Çevrilmiş isimde ara
          let translatedNameMatch = false;
          try {
            const translatedName = translateServiceName(service.name, language);
            if (translatedName && typeof translatedName === "string") {
              translatedNameMatch = translatedName.toLowerCase().includes(search);
            }
          } catch (e) {
            console.warn("translateServiceName error:", e);
          }
          
          // Orijinal kategoride ara
          let originalCategoryMatch = false;
          if (service.category && typeof service.category === "string") {
            originalCategoryMatch = service.category.toLowerCase().includes(search);
          }
          
          // Çevrilmiş kategoride ara
          let translatedCategoryMatch = false;
          try {
            if (service.category && typeof service.category === "string") {
              const translatedCategory = translateCategoryLabel(service.category, language);
              if (translatedCategory && typeof translatedCategory === "string") {
                translatedCategoryMatch = translatedCategory.toLowerCase().includes(search);
              }
            }
          } catch (e) {
            console.warn("translateCategoryLabel error:", e);
          }
          
          return originalNameMatch || translatedNameMatch || originalCategoryMatch || translatedCategoryMatch;
        } catch (e) {
          console.error(t("admin.priceOffer.warnings.serviceFilterError"), e, service);
          return false;
        }
      });
    } catch (e) {
      console.error("filteredServices useMemo error:", e);
      // Hata durumunda boş array döndür (sayfa kırılmasın)
      return [];
    }
  }, [allServices, serviceSearchValue, language]);
  const selectedCategoryDefinition = useMemo(
    () => categories.find((category) => category.key === selectedCategory) ?? null,
    [categories, selectedCategory],
  );
  const [selectedServiceSlug, setSelectedServiceSlug] = useState<string>(INITIAL_SERVICE);
  
  // Seçilen hizmet tanımını bul (fieldDefinitions'tan önce)
  const selectedServiceDefinition = useMemo(() => {
    try {
      if (!selectedServiceSlug || !servicesForCategory || !Array.isArray(servicesForCategory) || servicesForCategory.length === 0) {
        return undefined;
      }
      const found = servicesForCategory.find((service) => service && service.slug === selectedServiceSlug);
      return found || undefined;
    } catch (error) {
      console.error("❌ selectedServiceDefinition error:", error);
      return undefined;
    }
  }, [selectedServiceSlug, servicesForCategory]);

  const [formState, setFormState] = useState<FormState>(() => createInitialForm());
  const [offerType, setOfferType] = useState<OfferType>("get");
  const [offerPrice, setOfferPrice] = useState<string>("150");
  const [dynamicValues, setDynamicValues] = useState<DynamicValues>({});
  const [toastMessage, setToastMessage] = useState<string>("");
  const [pendingPayload, setPendingPayload] = useState<SummaryPayload | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shareReady, setShareReady] = useState(false);
  const [showShareButton, setShowShareButton] = useState(false);
  const [lastSubmittedPayload, setLastSubmittedPayload] = useState<SummaryPayload | null>(null);
  const [submittedRequestId, setSubmittedRequestId] = useState<string | null>(null);
  const fetchedGroupsRef = useRef<Set<string>>(new Set());
  const [estimatedPrice, setEstimatedPrice] = useState<{ min?: number; max?: number; base?: number } | null>(null);
  const [isLoadingPrice, setIsLoadingPrice] = useState(false);
  const [contactVisibility, setContactVisibility] = useState<"show" | "hide">("show");
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactVisibilityTemp, setContactVisibilityTemp] = useState<"show" | "hide">("show");

  // Basit fiyat önerisi geri dönüşü (backend boş dönerse)
  const FALLBACK_BASE_PRICE: Record<string, number> = useMemo(
    () => ({
      "ev-temizligi": 150,
      "boya-badana": 500,
      "evden-eve-nakliyat": 1200,
    }),
    [],
  );

  // Para birimi kuru (exchangerate.host)
  const [fxLoading, setFxLoading] = useState<boolean>(false);
  const [fxText, setFxText] = useState<string>("");

  useEffect(() => {
    const controller = new AbortController();
    async function loadJobGroups() {
      try {
        const url = `/api/v1/job-groups${language && language !== "tr" ? `?lang=${language}` : ""}`;
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(t("admin.priceOffer.errors.jobGroupsNotLoaded"));
        }
        const data: { groups?: JobGroupApi[] } = await response.json();
        const mapped = (data.groups ?? [])
          .map(mapJobGroupToCategory)
          .map((g) => ({
            ...g,
            label: translateCategoryLabel(g.label, language),
          }))
          .filter((g) => g && g.key)
          .sort((a, b) => (a.order - b.order) || a.label.localeCompare(b.label, "tr"));

        // API'den en az bir grup geldiyse, bunları doğrudan kullan
        // Böylece yeni eklenen kategoriler (örn. Reklam Dağıtım) de listede görünür
        if (mapped.length > 0) {
          setCategories(mapped);
          return;
        }

        // Hiç grup gelmezse fallback kategorileri kullan
        setCategories(FALLBACK_DATA.categories);
        setServicesByGroup({ ...FALLBACK_DATA.services });
      } catch (error) {
        if (error instanceof Error && (error as any).name === "AbortError") {
          return;
        }
        console.warn(t("admin.priceOffer.warnings.jobGroupsFallback"), error);
        setCategories(FALLBACK_DATA.categories);
        setServicesByGroup({ ...FALLBACK_DATA.services });
      }
    }
    void loadJobGroups();
    return () => {
      try {
        (controller as any).abort?.();
      } catch {
        /* noop */
      }
    };
  }, [language]);

  // URL query parametrelerinden category ve service değerlerini oku
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const categoryParam = searchParams.get("category");
    const serviceParam = searchParams.get("service");
    
    if (categoryParam) {
      // Category slug'ını category key'e çevir
      // Önce slug'ı key'e çevir (temizlik -> TEMIZLIK, tadilat -> TADILAT, etc.)
      const slugToKeyMap: Record<string, string> = {
        temizlik: "TEMIZLIK",
        tadilat: "TADILAT",
        nakliyat: "NAKLIYAT",
        transfer: "TRANSFER",
        tamirat: "TAMIR",
        "ozel-ders": "OZEL_DERS",
        organizasyon: "ORGANIZASYON",
        diger: "DIGER",
        "is-ilanlari": "DIGER",
      };
      const categoryKeyFromSlug = slugToKeyMap[categoryParam.toLowerCase()] || categoryParam.toUpperCase();
      // Kategoriler henüz gelmemiş olsa bile seçimi kilitle
      setSelectedCategory((prev) => (prev && prev === categoryKeyFromSlug ? prev : categoryKeyFromSlug));

      // Eğer service parametresi de varsa, servisleri yükledikten sonra seç
      if (serviceParam) {
        const timeoutId = setTimeout(() => {
          const services = servicesByGroup[categoryKeyFromSlug] ?? [];
          const service = services.find((s) => s.slug === serviceParam);
          if (service) {
            setSelectedServiceSlug((prev) => (prev && prev === service.slug ? prev : service.slug));
          }
        }, 100);
        return () => clearTimeout(timeoutId);
      }
    } else if (categories.length) {
      // URL paramı yoksa ve kategoriler yüklüyse, ilk kategoriyi seç (mevcut yoksa)
      setSelectedCategory((prev) =>
        prev && categories.some((category) => category.key === prev) ? prev : categories[0].key,
      );
    }
  }, [categories, servicesByGroup]);
 
  useEffect(() => {
    if (servicesForCategory.length) {
      // URL'de service parametresi varsa onu kullan, yoksa mevcut değer korunur, yoksa ilk servis seçilir
      const searchParams = new URLSearchParams(window.location.search);
      const serviceParam = searchParams.get("service");
      
      if (serviceParam) {
        const service = servicesForCategory.find((s) => s.slug === serviceParam);
        if (service) {
          setSelectedServiceSlug((prev) => (prev && prev === service.slug ? prev : service.slug));
          return;
        }
      }
      
      setSelectedServiceSlug((prev) =>
        prev && servicesForCategory.some((service) => service.slug === prev) ? prev : servicesForCategory[0].slug,
      );
    } else {
      // Boş liste geldiğinde mevcut seçimi koru; boşaltma
      // setSelectedServiceSlug("");
    }
  }, [servicesForCategory]);
 
  // Eğer hizmet seçili ama kategori boşsa, hizmetin ait olduğu kategoriyi otomatik ata
  useEffect(() => {
    if (!selectedCategory && selectedServiceSlug) {
      const entry = Object.entries(servicesByGroup).find(([, list]) =>
        (list ?? []).some((s) => s.slug === selectedServiceSlug),
      );
      if (entry) {
        const inferredCategory = entry[0];
        setSelectedCategory((prev) => (prev ? prev : inferredCategory));
      }
    }
  }, [selectedCategory, selectedServiceSlug, servicesByGroup]);

  // Helper function to translate service names
  const translateServiceName = (name: string, lang: string): string => {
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
  };

  // Helper function to translate field labels and options
  const translateFieldLabel = (label: string, lang: string): string => {
    // ÖNCE backend'den gelen çeviriyi kontrol et (botun çevirdiği kalıcı çeviriler)
    if (backendTranslations[label]?.[lang]) {
      return backendTranslations[label][lang];
    }
    
    // İngilizce hardcoded label'ları Türkçe'ye çevir (ters çeviri desteği)
    const reverseMap: Record<string, string> = {
      "Additional Notes": "Ek Notlar",
      "Notes": "Notlar",
      "Exam Goal": "Sınav Hedefi",
      "Lesson Frequency": "Ders Sıklığı",
      "Session Duration": "Seans Süresi",
      "Lesson Location": "Ders Lokasyonu",
      "Focus Area": "Odak Alanı",
    };
    
    // Eğer İngilizce hardcoded label varsa, Türkçe'ye çevir
    if (reverseMap[label]) {
      const turkishLabel = reverseMap[label];
      // Türkçe versiyonunu backend'den kontrol et
      if (backendTranslations[turkishLabel]?.[lang]) {
        return backendTranslations[turkishLabel][lang];
      }
      label = turkishLabel;
    }
    // Eğer label bir translation key ise (örn: "forms.serviceSpecificInformation"), önce t() ile çevir
    if (label && typeof label === "string" && label.match(/^[a-zA-Z]+\.[a-zA-Z]+(\.[a-zA-Z]+)*$/)) {
      const translatedKey = t(label);
      // Eğer çeviri başarılıysa (key'den farklıysa), onu kullan
      if (translatedKey && translatedKey !== label) {
        label = translatedKey;
      }
    }
    
    const translations: Record<string, Record<string, string>> = {
      "Tasarım": {
        "en": "Design", "fr": "Design", "it": "Design", "es": "Diseño",
        "ar": "تصميم", "fa": "طراحی", "zh": "设计", "ja": "デザイン", "hi": "डिज़ाइन", "he": "עיצוב",
      },
      "Property Type": {
        "en": "Place Type", "fr": "Type de Lieu", "it": "Tipo di Luogo", "es": "Tipo de Lugar",
        "ar": "نوع المكان", "fa": "نوع مکان", "zh": "地点类型", "ja": "場所の種類", "hi": "स्थान का प्रकार", "he": "סוג מקום",
      },
      "Aydınlatma Planı Var": {
        "en": "Lighting Plan Available", "fr": "Plan d'Éclairage Disponible", "it": "Piano di Illuminazione Disponibile", "es": "Plan de Iluminación Disponible",
        "ar": "خطة الإضاءة متاحة", "fa": "طرح روشنایی موجود است", "zh": "照明计划可用", "ja": "照明計画あり", "hi": "प्रकाश योजना उपलब्ध", "he": "תוכנית תאורה זמינה",
      },
      "Area (m²)": {
        "en": "Area (m²)", "fr": "Superficie (m²)", "it": "Area (m²)", "es": "Área (m²)",
        "ar": "المساحة (م²)", "fa": "مساحت (م²)", "zh": "面积 (m²)", "ja": "面積 (m²)", "hi": "क्षेत्र (m²)", "he": "שטח (m²)",
      },
      "Number of Rooms": {
        "en": "Number of Rooms", "fr": "Nombre de Pièces", "it": "Numero di Stanze", "es": "Número de Habitaciones",
        "ar": "عدد الغرف", "fa": "تعداد اتاق", "zh": "房间数", "ja": "部屋数", "hi": "कमरों की संख्या", "he": "מספר חדרים",
      },
      "Number of Bathrooms / WC": {
        "en": "Number of Bathrooms / WCs", "fr": "Nombre de Salles de Bain / WC", "it": "Numero di Bagni / WC", "es": "Número de Baños / WC",
        "ar": "عدد الحمامات / المراحيض", "fa": "تعداد حمام / سرویس بهداشتی", "zh": "浴室/卫生间数量", "ja": "バスルーム/トイレの数", "hi": "बाथरूम/शौचालय की संख्या", "he": "מספר חדרי רחצה / שירותים",
      },
      "Protected Area (m²)": {
        "en": "Area to Protect (m²)", "fr": "Superficie à Protéger (m²)", "it": "Area da Proteggere (m²)", "es": "Área a Proteger (m²)",
        "ar": "المساحة المراد حمايتها (م²)", "fa": "مساحت قابل محافظت (م²)", "zh": "需要保护的面积 (m²)", "ja": "保護する面積 (m²)", "hi": "सुरक्षा क्षेत्र (m²)", "he": "שטח להגנה (m²)",
      },
      "Number of Floors / Rooms": {
        "en": "Floor / Room Count", "fr": "Nombre d'Étages / Pièces", "it": "Numero di Piani / Stanze", "es": "Número de Pisos / Habitaciones",
        "ar": "عدد الطوابق / الغرف", "fa": "تعداد طبقه / اتاق", "zh": "楼层/房间数", "ja": "階数/部屋数", "hi": "मंजिल/कमरों की संख्या", "he": "מספר קומות / חדרים",
      },
      "Problem Type": {
        "en": "Problem Type", "fr": "Type de Problème", "it": "Tipo di Problema", "es": "Tipo de Problema",
        "ar": "نوع المشكلة", "fa": "نوع مشکل", "zh": "问题类型", "ja": "問題の種類", "hi": "समस्या का प्रकार", "he": "סוג בעיה",
      },
      "Intensity": {
        "en": "Intensity", "fr": "Intensité", "it": "Intensità", "es": "Intensidad",
        "ar": "الكثافة", "fa": "شدت", "zh": "强度", "ja": "強度", "hi": "तीव्रता", "he": "עוצמה",
      },
      "Has Pets": {
        "en": "Pet Present", "fr": "Animal de Compagnie Présent", "it": "Animale Domestico Presente", "es": "Mascota Presente",
        "ar": "حيوان أليف موجود", "fa": "حیوان خانگی موجود", "zh": "有宠物", "ja": "ペット有り", "hi": "पालतू जानवर मौजूद", "he": "חיית מחמד נוכחת",
      },
      "Preferred Date": {
        "en": "Preferred Date", "fr": "Date Préférée", "it": "Data Preferita", "es": "Fecha Preferida",
        "ar": "التاريخ المفضل", "fa": "تاریخ ترجیحی", "zh": "首选日期", "ja": "希望日", "hi": "पसंदीदा तिथि", "he": "תאריך מועדף",
      },
      "Additional Notes": {
        "en": "Special Notes", "fr": "Notes Spéciales", "it": "Note Speciali", "es": "Notas Especiales",
        "ar": "ملاحظات خاصة", "fa": "یادداشت‌های ویژه", "zh": "特殊说明", "ja": "特別な注意事項", "hi": "विशेष नोट्स", "he": "הערות מיוחדות",
      },
      "Cleaning Details": {
        "en": "Cleaning Detail", "fr": "Détail de Nettoyage", "it": "Dettaglio Pulizia", "es": "Detalle de Limpieza",
        "ar": "تفاصيل التنظيف", "fa": "جزئیات نظافت", "zh": "清洁详情", "ja": "清掃詳細", "hi": "सफाई विवरण", "he": "פרטי ניקיון",
      },
      "Frequency": {
        "en": "Frequency", "fr": "Fréquence", "it": "Frequenza", "es": "Frecuencia",
        "ar": "التكرار", "fa": "فراوانی", "zh": "频率", "ja": "頻度", "hi": "आवृत्ति", "he": "תדירות",
      },
      "Number of Sofas / Couches": {
        "en": "Number of Armchairs / Sofas", "fr": "Nombre de Fauteuils / Canapés", "it": "Numero di Poltrone / Divani", "es": "Número de Sillones / Sofás",
        "ar": "عدد الكراسي / الأرائك", "fa": "تعداد صندلی / مبل", "zh": "扶手椅/沙发数量", "ja": "アームチェア/ソファの数", "hi": "कुर्सियाँ/सोफे की संख्या", "he": "מספר כורסאות/ספות",
      },
      "Fabric Type": {
        "en": "Fabric Type", "fr": "Type de Tissu", "it": "Tipo di Tessuto", "es": "Tipo de Tela",
        "ar": "نوع القماش", "fa": "نوع پارچه", "zh": "面料类型", "ja": "生地の種類", "hi": "कपड़े का प्रकार", "he": "סוג בד",
      },
      "Stain Level": {
        "en": "Stain Status", "fr": "État des Taches", "it": "Stato delle Macchie", "es": "Estado de las Manchas",
        "ar": "حالة البقع", "fa": "وضعیت لکه", "zh": "污渍状况", "ja": "汚れの状態", "hi": "दाग की स्थिति", "he": "מצב כתמים",
      },
      "Armchair / Chair Included": {
        "en": "Includes Armchair / Chair", "fr": "Inclut Fauteuil / Chaise", "it": "Include Poltrona / Sedia", "es": "Incluye Sillón / Silla",
        "ar": "يشمل كرسي بذراعين / كرسي", "fa": "شامل صندلی راحتی / صندلی", "zh": "包括扶手椅/椅子", "ja": "アームチェア/椅子を含む", "hi": "कुर्सी/चेयर शामिल", "he": "כולל כורסה/כיסא",
      },
      "I Want Service at Home": {
        "en": "I want home service", "fr": "Je veux un service à domicile", "it": "Voglio servizio a domicilio", "es": "Quiero servicio a domicilio",
        "ar": "أريد خدمة منزلية", "fa": "خدمات در منزل می‌خواهم", "zh": "我需要上门服务", "ja": "在宅サービス希望", "hi": "मुझे घर पर सेवा चाहिए", "he": "אני רוצה שירות ביתי",
      },
      "Number of Carpets": {
        "en": "Number of Carpets", "fr": "Nombre de Tapis", "it": "Numero di Tappeti", "es": "Número de Alfombras",
        "ar": "عدد السجاد", "fa": "تعداد فرش", "zh": "地毯数量", "ja": "カーペットの数", "hi": "कार्पेट की संख्या", "he": "מספר שטיחים",
      },
      "Carpet Type": {
        "en": "Carpet Type", "fr": "Type de Tapis", "it": "Tipo di Tappeto", "es": "Tipo de Alfombra",
        "ar": "نوع السجاد", "fa": "نوع فرش", "zh": "地毯类型", "ja": "カーペットの種類", "hi": "कार्पेट का प्रकार", "he": "סוג שטיח",
      },
      "Service Mode": {
        "en": "Service Mode", "fr": "Mode de Service", "it": "Modalità di Servizio", "es": "Modo de Servicio",
        "ar": "طريقة الخدمة", "fa": "نوع خدمات", "zh": "服务方式", "ja": "サービス方式", "hi": "सेवा मोड", "he": "מצב שירות",
      },
      "Number of Beds": {
        "en": "Number of Beds", "fr": "Nombre de Lits", "it": "Numero di Letti", "es": "Número de Camas",
        "ar": "عدد الأسرة", "fa": "تعداد تخت", "zh": "床的数量", "ja": "ベッドの数", "hi": "बिस्तरों की संख्या", "he": "מספר מיטות",
      },
      "Bed Size": {
        "en": "Bed Size", "fr": "Taille du Lit", "it": "Dimensione del Letto", "es": "Tamaño de la Cama",
        "ar": "حجم السرير", "fa": "اندازه تخت", "zh": "床的尺寸", "ja": "ベッドサイズ", "hi": "बिस्तर का आकार", "he": "גודל מיטה",
      },
      "I Want Odor Removal": {
        "en": "I want odor removal", "fr": "Je veux l'élimination des odeurs", "it": "Voglio rimozione odori", "es": "Quiero eliminación de olores",
        "ar": "أريد إزالة الرائحة", "fa": "حذف بو می‌خواهم", "zh": "我需要除臭", "ja": "消臭希望", "hi": "मुझे गंध हटाना चाहिए", "he": "אני רוצה הסרת ריח",
      },
      "Number of Windows / Panels": {
        "en": "Number of Windows / Panes", "fr": "Nombre de Fenêtres / Vitres", "it": "Numero di Finestre / Vetri", "es": "Número de Ventanas / Cristales",
        "ar": "عدد النوافذ / الألواح", "fa": "تعداد پنجره / شیشه", "zh": "窗户/窗格数量", "ja": "窓/ガラス枚数", "hi": "खिड़कियों/पैनलों की संख्या", "he": "מספר חלונות/זגוגיות",
      },
      "Floor Level": {
        "en": "Floor Level", "fr": "Niveau d'Étage", "it": "Piano", "es": "Nivel de Piso",
        "ar": "الطابق", "fa": "طبقه", "zh": "楼层", "ja": "階数", "hi": "मंजिल स्तर", "he": "קומה",
      },
      "Access Method": {
        "en": "Access Method", "fr": "Méthode d'Accès", "it": "Metodo di Accesso", "es": "Método de Acceso",
        "ar": "طريقة الوصول", "fa": "روش دسترسی", "zh": "进入方式", "ja": "アクセス方法", "hi": "पहुंच विधि", "he": "שיטת גישה",
      },
      "Debris Status": {
        "en": "Construction Debris Status", "fr": "État des Débris de Construction", "it": "Stato dei Detriti di Costruzione", "es": "Estado de los Escombros de Construcción",
        "ar": "حالة بقايا البناء", "fa": "وضعیت نخاله‌های ساختمانی", "zh": "建筑垃圾状况", "ja": "建設残材の状態", "hi": "निर्माण मलबे की स्थिति", "he": "מצב פסולת בנייה",
      },
      "Window Cleaning Included": {
        "en": "Glass Cleaning Included", "fr": "Nettoyage des Vitres Inclus", "it": "Pulizia Vetri Inclusa", "es": "Limpieza de Cristales Incluida",
        "ar": "يشمل تنظيف الزجاج", "fa": "شامل تمیزکاری شیشه", "zh": "包括玻璃清洁", "ja": "ガラス清掃含む", "hi": "कांच की सफाई शामिल", "he": "ניקיון זכוכית כלול",
      },
      "Stone Type": {
        "en": "Stone Type", "fr": "Type de Pierre", "it": "Tipo di Pietra", "es": "Tipo de Piedra",
        "ar": "نوع الحجر", "fa": "نوع سنگ", "zh": "石材类型", "ja": "石材の種類", "hi": "पत्थर का प्रकार", "he": "סוג אבן",
      },
      "Process": {
        "en": "Process", "fr": "Processus", "it": "Processo", "es": "Proceso",
        "ar": "العملية", "fa": "فرآیند", "zh": "处理", "ja": "処理", "hi": "प्रक्रिया", "he": "תהליך",
      },
      "Work Type": {
        "en": "Operation Type", "fr": "Type d'Opération", "it": "Tipo di Operazione", "es": "Tipo de Operación",
        "ar": "نوع العملية", "fa": "نوع فرآیند", "zh": "操作类型", "ja": "操作タイプ", "hi": "संचालन प्रकार", "he": "סוג פעולה",
      },
      "Urgency": {
        "en": "Urgency", "fr": "Urgence", "it": "Urgenza", "es": "Urgencia",
        "ar": "الاستعجال", "fa": "فوریت", "zh": "紧急程度", "ja": "緊急度", "hi": "तात्कालिकता", "he": "דחיפות",
      },
      "Ek Notlar": {
        "en": "Additional Notes", "fr": "Notes Supplémentaires", "it": "Note Aggiuntive", "es": "Notas Adicionales",
        "ar": "ملاحظات إضافية", "fa": "یادداشت‌های اضافی", "zh": "附加说明", "ja": "追加メモ", "hi": "अतिरिक्त नोट्स", "he": "הערות נוספות",
      },
      "Finish Preference": {
        "en": "Brightness Preference", "fr": "Préférence de Brillance", "it": "Preferenza di Lucentezza", "es": "Preferencia de Brillo",
        "ar": "تفضيل اللمعان", "fa": "ترجیح درخشندگی", "zh": "亮度偏好", "ja": "光沢の好み", "hi": "चमक वरीयता", "he": "העדפת ברק",
      },
      "Tank Material": {
        "en": "Tank Material", "fr": "Matériau du Réservoir", "it": "Materiale del Serbatoio", "es": "Material del Tanque",
        "ar": "مادة الخزان", "fa": "جنس مخزن", "zh": "水箱材质", "ja": "タンク材質", "hi": "टैंक सामग्री", "he": "חומר מיכל",
      },
      "Tank Volume (m³)": {
        "en": "Tank Volume (m³)", "fr": "Volume du Réservoir (m³)", "it": "Volume del Serbatoio (m³)", "es": "Volumen del Tanque (m³)",
        "ar": "حجم الخزان (م³)", "fa": "حجم مخزن (م³)", "zh": "水箱容量 (m³)", "ja": "タンク容量 (m³)", "hi": "टैंक मात्रा (m³)", "he": "נפח מיכל (m³)",
      },
      "Access / Work Details": {
        "en": "Access / Work Detail", "fr": "Détail d'Accès / Travail", "it": "Dettaglio Accesso / Lavoro", "es": "Detalle de Acceso / Trabajo",
        "ar": "تفاصيل الوصول / العمل", "fa": "جزئیات دسترسی / کار", "zh": "进入/工作详情", "ja": "アクセス/作業詳細", "hi": "पहुंच/काम विवरण", "he": "פרטי גישה/עבודה",
      },
      "Disinfection Request": {
        "en": "Disinfection Request", "fr": "Demande de Désinfection", "it": "Richiesta di Disinfezione", "es": "Solicitud de Desinfección",
        "ar": "طلب التعقيم", "fa": "درخواست ضدعفونی", "zh": "消毒要求", "ja": "消毒リクエスト", "hi": "कीटाणुशोधन अनुरोध", "he": "בקשת חיטוי",
      },
      "Service Content": {
        "en": "Service Content", "fr": "Contenu du Service", "it": "Contenuto del Servizio", "es": "Contenido del Servicio",
        "ar": "محتوى الخدمة", "fa": "محتوای خدمات", "zh": "服务内容", "ja": "サービス内容", "hi": "सेवा सामग्री", "he": "תוכן שירות",
      },
      "Vehicle Type": {
        "en": "Vehicle Type", "fr": "Type de Véhicule", "it": "Tipo di Veicolo", "es": "Tipo de Vehículo",
        "ar": "نوع المركبة", "fa": "نوع وسیله نقلیه", "zh": "车辆类型", "ja": "車両タイプ", "hi": "वाहन प्रकार", "he": "סוג רכב",
      },
      "Service Address": {
        "en": "Service Address", "fr": "Adresse du Service", "it": "Indirizzo del Servizio", "es": "Dirección del Servicio",
        "ar": "عنوان الخدمة", "fa": "آدرس خدمات", "zh": "服务地址", "ja": "サービス住所", "hi": "सेवा पता", "he": "כתובת שירות",
      },
      "Rental Duration": {
        "en": "Rental Duration", "fr": "Durée de Location", "it": "Durata del Noleggio", "es": "Duración del Alquiler",
        "ar": "مدة الإيجار", "fa": "مدت اجاره", "zh": "租赁期限", "ja": "レンタル期間", "hi": "किराये की अवधि", "he": "משך השכרה",
      },
      "Delivery Preference": {
        "en": "Delivery Preference", "fr": "Préférence de Livraison", "it": "Preferenza di Consegna", "es": "Preferencia de Entrega",
        "ar": "تفضيل التسليم", "fa": "ترجیح تحویل", "zh": "交付偏好", "ja": "配送希望", "hi": "डिलीवरी वरीयता", "he": "העדפת משלוח",
      },
      "Usage Area": {
        "en": "Usage Area", "fr": "Zone d'Utilisation", "it": "Area di Utilizzo", "es": "Área de Uso",
        "ar": "منطقة الاستخدام", "fa": "منطقه استفاده", "zh": "使用区域", "ja": "使用エリア", "hi": "उपयोग क्षेत्र", "he": "אזור שימוש",
      },
      "Deposit Information": {
        "en": "Deposit Information", "fr": "Informations sur le Dépôt", "it": "Informazioni sul Deposito", "es": "Información del Depósito",
        "ar": "معلومات الوديعة", "fa": "اطلاعات ودیعه", "zh": "押金信息", "ja": "保証金情報", "hi": "जमा जानकारी", "he": "מידע על פיקדון",
      },
      "Start Date": {
        "en": "Start Date", "fr": "Date de Début", "it": "Data di Inizio", "es": "Fecha de Inicio",
        "ar": "تاريخ البدء", "fa": "تاریخ شروع", "zh": "开始日期", "ja": "開始日", "hi": "शुरुआती तिथि", "he": "תאריך התחלה",
      },
      "Item Type": {
        "en": "Product Type", "fr": "Type de Produit", "it": "Tipo di Prodotto", "es": "Tipo de Producto",
        "ar": "نوع المنتج", "fa": "نوع محصول", "zh": "产品类型", "ja": "製品タイプ", "hi": "उत्पाद प्रकार", "he": "סוג מוצר",
      },
      "Stain / Special Note": {
        "en": "Stain / Special Note", "fr": "Tache / Note Spéciale", "it": "Macchia / Nota Speciale", "es": "Mancha / Nota Especial",
        "ar": "بقعة / ملاحظة خاصة", "fa": "لکه / یادداشت ویژه", "zh": "污渍/特殊说明", "ja": "汚れ/特記事項", "hi": "दाग/विशेष नोट", "he": "כתם/הערה מיוחדת",
      },
      "Delivery Date": {
        "en": "Delivery Date", "fr": "Date de Livraison", "it": "Data di Consegna", "es": "Fecha de Entrega",
        "ar": "تاريخ التسليم", "fa": "تاریخ تحویل", "zh": "交付日期", "ja": "配送日", "hi": "डिलीवरी तिथि", "he": "תאריך משלוח",
      },
      "Delivery / Service Date": {
        "en": "Delivery / Service Date", "fr": "Date de Livraison / Service", "it": "Data di Consegna / Servizio", "es": "Fecha de Entrega / Servicio",
        "ar": "تاريخ التسليم / الخدمة", "fa": "تاریخ تحویل / خدمات", "zh": "交付/服务日期", "ja": "配送/サービス日", "hi": "डिलीवरी/सेवा तिथि", "he": "תאריך משלוח/שירות",
      },
      "Size / m²": {
        "en": "Size / m²", "fr": "Taille / m²", "it": "Dimensione / m²", "es": "Tamaño / m²",
        "ar": "الحجم / م²", "fa": "اندازه / م²", "zh": "尺寸 / m²", "ja": "サイズ / m²", "hi": "आकार / m²", "he": "גודל / m²",
      },
      "Pozisyon Sayısı": {
        "en": "Number of Positions", "fr": "Nombre de Postes", "it": "Numero di Posizioni", "es": "Número de Posiciones",
        "ar": "عدد المناصب", "fa": "تعداد موقعیت", "zh": "职位数量", "ja": "ポジション数", "hi": "पदों की संख्या", "he": "מספר משרות",
      },
      "Çalışma Şekli": {
        "en": "Working Style", "fr": "Mode de Travail", "it": "Modalità di Lavoro", "es": "Modalidad de Trabajo",
        "ar": "أسلوب العمل", "fa": "نوع کار", "zh": "工作方式", "ja": "勤務形態", "hi": "काम का तरीका", "he": "אופן עבודה",
      },
      "Deneyim Seviyesi": {
        "en": "Experience Level", "fr": "Niveau d'Expérience", "it": "Livello di Esperienza", "es": "Nivel de Experiencia",
        "ar": "مستوى الخبرة", "fa": "سطح تجربه", "zh": "经验水平", "ja": "経験レベル", "hi": "अनुभव स्तर", "he": "רמת ניסיון",
      },
      "Çalışma Düzeni": {
        "en": "Working Arrangement", "fr": "Organisation du Travail", "it": "Organizzazione del Lavoro", "es": "Organización del Trabajo",
        "ar": "ترتيب العمل", "fa": "نظم کاری", "zh": "工作安排", "ja": "勤務体制", "hi": "काम की व्यवस्था", "he": "סידור עבודה",
      },
      "Proje Ölçeği": {
        "en": "Project Scale", "fr": "Échelle du Projet", "it": "Scala del Progetto", "es": "Escala del Proyecto",
        "ar": "نطاق المشروع", "fa": "مقیاس پروژه", "zh": "项目规模", "ja": "プロジェクト規模", "hi": "परियोजना पैमाना", "he": "היקף פרויקט",
      },
      "İskele Deneyimi": {
        "en": "Scaffolding Experience", "fr": "Expérience en Échafaudage", "it": "Esperienza con Impalcature", "es": "Experiencia con Andamios",
        "ar": "خبرة في السقالات", "fa": "تجربه داربست", "zh": "脚手架经验", "ja": "足場経験", "hi": "मचान अनुभव", "he": "ניסיון בפיגומים",
      },
      "İlan Notları": {
        "en": "Ad Notes", "fr": "Notes de l'Annonce", "it": "Note dell'Annuncio", "es": "Notas del Anuncio",
        "ar": "ملاحظات الإعلان", "fa": "یادداشت آگهی", "zh": "广告备注", "ja": "広告メモ", "hi": "विज्ञापन नोट्स", "he": "הערות מודעה",
      },
      "Service Scope": {
        "en": "Service Scope", "fr": "Portée du Service", "it": "Ambito del Servizio", "es": "Alcance del Servicio",
        "ar": "نطاق الخدمة", "fa": "محدوده خدمات", "zh": "服务范围", "ja": "サービス範囲", "hi": "सेवा दायरा", "he": "היקף שירות",
      },
      "Araç Durumu": {
        "en": "Vehicle Status", "fr": "État du Véhicule", "it": "Stato del Veicolo", "es": "Estado del Vehículo",
        "ar": "حالة المركبة", "fa": "وضعیت وسیله نقلیه", "zh": "车辆状态", "ja": "車両状態", "hi": "वाहन स्थिति", "he": "מצב רכב",
      },
      "Müsait Saatler": {
        "en": "Available Hours", "fr": "Heures Disponibles", "it": "Ore Disponibili", "es": "Horas Disponibles",
        "ar": "الساعات المتاحة", "fa": "ساعات در دسترس", "zh": "可用时间", "ja": "利用可能時間", "hi": "उपलब्ध घंटे", "he": "שעות זמינות",
      },
      "Hizmet Alanı": {
        "en": "Service Area", "fr": "Zone de Service", "it": "Area di Servizio", "es": "Área de Servicio",
        "ar": "منطقة الخدمة", "fa": "منطقه خدمات", "zh": "服务区域", "ja": "サービスエリア", "hi": "सेवा क्षेत्र", "he": "אזור שירות",
      },
      "Kaplama Türü": {
        "en": "Coating Type", "fr": "Type de Revêtement", "it": "Tipo di Rivestimento", "es": "Tipo de Revestimiento",
        "ar": "نوع الطلاء", "fa": "نوع پوشش", "zh": "涂层类型", "ja": "コーティングタイプ", "hi": "कोटिंग प्रकार", "he": "סוג ציפוי",
      },
      "İskele Kullanımı": {
        "en": "Scaffolding Usage", "fr": "Utilisation d'Échafaudage", "it": "Uso di Impalcature", "es": "Uso de Andamios",
        "ar": "استخدام السقالات", "fa": "استفاده از داربست", "zh": "脚手架使用", "ja": "足場使用", "hi": "मचान उपयोग", "he": "שימוש בפיגומים",
      },
      "Moving Date": {
        "en": "Moving Date", "fr": "Date de Déménagement", "it": "Data di Trasloco", "es": "Fecha de Mudanza",
        "ar": "تاريخ الانتقال", "fa": "تاریخ نقل مکان", "zh": "搬家日期", "ja": "引越し日", "hi": "स्थानांतरण तिथि", "he": "תאריך מעבר",
      },
      "Origin Address": {
        "en": "Origin Address", "fr": "Adresse de Départ", "it": "Indirizzo di Origine", "es": "Dirección de Origen",
        "ar": "عنوان المغادرة", "fa": "آدرس مبدا", "zh": "出发地址", "ja": "出発住所", "hi": "प्रस्थान पता", "he": "כתובת מוצא",
      },
      "Origin Floor": {
        "en": "Origin Floor", "fr": "Étage de Départ", "it": "Piano di Origine", "es": "Piso de Origen",
        "ar": "طابق المغادرة", "fa": "طبقه مبدا", "zh": "出发楼层", "ja": "出発階", "hi": "प्रस्थान मंजिल", "he": "קומת מוצא",
      },
      "Elevator at Origin": {
        "en": "Elevator at Origin", "fr": "Ascenseur au Départ", "it": "Ascensore all'Origine", "es": "Ascensor en Origen",
        "ar": "المصعد في المغادرة", "fa": "آسانسور در مبدا", "zh": "出发地电梯", "ja": "出発地のエレベーター", "hi": "प्रस्थान पर लिफ्ट", "he": "מעלית במוצא",
      },
      "Destination Address": {
        "en": "Destination Address", "fr": "Adresse de Destination", "it": "Indirizzo di Destinazione", "es": "Dirección de Destino",
        "ar": "عنوان الوصول", "fa": "آدرس مقصد", "zh": "目的地地址", "ja": "到着住所", "hi": "गंतव्य पता", "he": "כתובת יעד",
      },
      "Destination Floor": {
        "en": "Destination Floor", "fr": "Étage de Destination", "it": "Piano di Destinazione", "es": "Piso de Destino",
        "ar": "طابق الوصول", "fa": "طبقه مقصد", "zh": "目的地楼层", "ja": "到着階", "hi": "गंतव्य मंजिल", "he": "קומת יעד",
      },
      "Elevator at Destination": {
        "en": "Elevator at Destination", "fr": "Ascenseur à la Destination", "it": "Ascensore alla Destinazione", "es": "Ascensor en Destino",
        "ar": "المصعد في الوصول", "fa": "آسانسور در مقصد", "zh": "目的地电梯", "ja": "到着地のエレベーター", "hi": "गंतव्य पर लिफ्ट", "he": "מעלית ביעד",
      },
      "Packing Preference": {
        "en": "Packing Preference", "fr": "Préférence d'Emballage", "it": "Preferenza di Imballaggio", "es": "Preferencia de Embalaje",
        "ar": "تفضيل التعبئة", "fa": "ترجیح بسته‌بندی", "zh": "包装偏好", "ja": "梱包希望", "hi": "पैकिंग वरीयता", "he": "העדפת אריזה",
      },
      "Large Items": {
        "en": "Large Items", "fr": "Gros Articles", "it": "Articoli Grandi", "es": "Artículos Grandes",
        "ar": "الأشياء الكبيرة", "fa": "وسایل بزرگ", "zh": "大件物品", "ja": "大型アイテム", "hi": "बड़े सामान", "he": "פריטים גדולים",
      },
      "Additional Services": {
        "en": "Additional Services", "fr": "Services Supplémentaires", "it": "Servizi Aggiuntivi", "es": "Servicios Adicionales",
        "ar": "خدمات إضافية", "fa": "خدمات اضافی", "zh": "附加服务", "ja": "追加サービス", "hi": "अतिरिक्त सेवाएं", "he": "שירותים נוספים",
      },
      "Rent External Elevator": {
        "en": "External Lift Rental Required", "fr": "Location d'Ascenseur Externe Requise", "it": "Noleggio Ascensore Esterno Richiesto", "es": "Se Requiere Alquiler de Ascensor Externo",
        "ar": "مطلوب استئجار مصعد خارجي", "fa": "اجاره آسانسور خارجی لازم", "zh": "需要租用外部升降机", "ja": "外部リフトレンタル必要", "hi": "बाहरी लिफ्ट किराया आवश्यक", "he": "נדרש השכרת מעלית חיצונית",
      },
      "Facade / Balcony Access": {
        "en": "Facade / Balcony Access", "fr": "Accès Façade / Balcon", "it": "Accesso Facciata / Balcone", "es": "Acceso Fachada / Balcón",
        "ar": "الوصول إلى الواجهة / الشرفة", "fa": "دسترسی نما / بالکن", "zh": "外墙/阳台通道", "ja": "外壁/バルコニーアクセス", "hi": "मुखौटा/बालकनी पहुंच", "he": "גישה לחזית/מרפסת",
      },
      "Distance (km)": {
        "en": "Distance (km)", "fr": "Distance (km)", "it": "Distanza (km)", "es": "Distancia (km)",
        "ar": "المسافة (كم)", "fa": "فاصله (کیلومتر)", "zh": "距离 (公里)", "ja": "距離 (km)", "hi": "दूरी (किमी)", "he": "מרחק (ק\"מ)",
      },
      "Has Stopover": {
        "en": "Has Intermediate Stops", "fr": "A des Arrêts Intermédiaires", "it": "Ha Fermate Intermedie", "es": "Tiene Paradas Intermedias",
        "ar": "يوجد نقاط توقف وسيطة", "fa": "ایستگاه میانی دارد", "zh": "有中途停靠点", "ja": "中間停留所あり", "hi": "मध्यवर्ती स्टॉप हैं", "he": "יש תחנות ביניים",
      },
      "Insurance Request": {
        "en": "Insurance Request", "fr": "Demande d'Assurance", "it": "Richiesta di Assicurazione", "es": "Solicitud de Seguro",
        "ar": "طلب التأمين", "fa": "درخواست بیمه", "zh": "保险要求", "ja": "保険リクエスト", "hi": "बीमा अनुरोध", "he": "בקשת ביטוח",
      },
      "Destination Country": {
        "en": "Destination Country", "fr": "Pays de Destination", "it": "Paese di Destinazione", "es": "País de Destino",
        "ar": "بلد الوصول", "fa": "کشور مقصد", "zh": "目的地国家", "ja": "到着国", "hi": "गंतव्य देश", "he": "מדינת יעד",
      },
      "Customs Documents Ready": {
        "en": "Customs Documents Ready", "fr": "Documents Douaniers Prêts", "it": "Documenti Doganali Pronti", "es": "Documentos Aduaneros Listos",
        "ar": "مستندات الجمارك جاهزة", "fa": "اسناد گمرکی آماده", "zh": "海关文件已准备", "ja": "通関書類準備済み", "hi": "सीमा शुल्क दस्तावेज तैयार", "he": "מסמכי מכס מוכנים",
      },
      "Item to Move": {
        "en": "Item to Move", "fr": "Article à Déménager", "it": "Articolo da Traslocare", "es": "Artículo a Mover",
        "ar": "العنصر المراد نقله", "fa": "وسیله قابل حمل", "zh": "待搬运物品", "ja": "移動するアイテム", "hi": "स्थानांतरित करने वाला सामान", "he": "פריט להעברה",
      },
      "Quantity": {
        "en": "Quantity", "fr": "Quantité", "it": "Quantità", "es": "Cantidad",
        "ar": "الكمية", "fa": "تعداد", "zh": "数量", "ja": "数量", "hi": "मात्रा", "he": "כמות",
      },
      "Pickup Address": {
        "en": "Pickup Address", "fr": "Adresse de Ramassage", "it": "Indirizzo di Ritiro", "es": "Dirección de Recogida",
        "ar": "عنوان الاستلام", "fa": "آدرس تحویل", "zh": "取件地址", "ja": "回収住所", "hi": "पिकअप पता", "he": "כתובת איסוף",
      },
      "Delivery Address": {
        "en": "Delivery Address", "fr": "Adresse de Livraison", "it": "Indirizzo di Consegna", "es": "Dirección de Entrega",
        "ar": "عنوان التسليم", "fa": "آدرس تحویل", "zh": "交付地址", "ja": "配送住所", "hi": "डिलीवरी पता", "he": "כתובת משלוח",
      },
      "Elevator / Moving Details": {
        "en": "Elevator / Transport Detail", "fr": "Détail Ascenseur / Transport", "it": "Dettaglio Ascensore / Trasporto", "es": "Detalle Ascensor / Transporte",
        "ar": "تفاصيل المصعد / النقل", "fa": "جزئیات آسانسور / حمل", "zh": "电梯/运输详情", "ja": "エレベーター/輸送詳細", "hi": "लिफ्ट/परिवहन विवरण", "he": "פרטי מעלית/הובלה",
      },
      "Packing Required": {
        "en": "Packaging Required", "fr": "Emballage Requis", "it": "Imballaggio Richiesto", "es": "Embalaje Requerido",
        "ar": "التعبئة مطلوبة", "fa": "بسته‌بندی لازم", "zh": "需要包装", "ja": "梱包必要", "hi": "पैकिंग आवश्यक", "he": "אריזה נדרשת",
      },
      "Number of Boxes": {
        "en": "Number of Boxes", "fr": "Nombre de Cartons", "it": "Numero di Scatole", "es": "Número de Cajas",
        "ar": "عدد الصناديق", "fa": "تعداد کارتن", "zh": "箱子数量", "ja": "箱数", "hi": "बॉक्स की संख्या", "he": "מספר קופסאות",
      },
      "Box Size": {
        "en": "Box Size", "fr": "Taille du Carton", "it": "Dimensione della Scatola", "es": "Tamaño de la Caja",
        "ar": "حجم الصندوق", "fa": "اندازه کارتن", "zh": "箱子尺寸", "ja": "箱のサイズ", "hi": "बॉक्स का आकार", "he": "גודל קופסה",
      },
      "Stairs / Elevator Information": {
        "en": "Stairs / Elevator Information", "fr": "Informations Escalier / Ascenseur", "it": "Informazioni Scale / Ascensore", "es": "Información Escalera / Ascensor",
        "ar": "معلومات السلالم / المصعد", "fa": "اطلاعات پله / آسانسور", "zh": "楼梯/电梯信息", "ja": "階段/エレベーター情報", "hi": "सीढ़ियां/लिफ्ट जानकारी", "he": "מידע על מדרגות/מעלית",
      },
      "Storage Duration": {
        "en": "Storage Duration", "fr": "Durée de Stockage", "it": "Durata dello Stoccaggio", "es": "Duración del Almacenamiento",
        "ar": "مدة التخزين", "fa": "مدت نگهداری", "zh": "存储期限", "ja": "保管期間", "hi": "भंडारण अवधि", "he": "משך אחסון",
      },
      "Space Needed (m²)": {
        "en": "Space Required (m²)", "fr": "Espace Requis (m²)", "it": "Spazio Richiesto (m²)", "es": "Espacio Requerido (m²)",
        "ar": "المساحة المطلوبة (م²)", "fa": "فضای مورد نیاز (م²)", "zh": "所需空间 (m²)", "ja": "必要面積 (m²)", "hi": "आवश्यक स्थान (m²)", "he": "שטח נדרש (m²)",
      },
      "Climate Control Required": {
        "en": "Climate Control Required", "fr": "Climatisation Requise", "it": "Controllo Clima Richiesto", "es": "Control Climático Requerido",
        "ar": "التحكم في المناخ مطلوب", "fa": "کنترل دما لازم", "zh": "需要气候控制", "ja": "空調管理必要", "hi": "जलवायु नियंत्रण आवश्यक", "he": "בקרת אקלים נדרשת",
      },
      "Storage Access Frequency": {
        "en": "Storage Access Frequency", "fr": "Fréquence d'Accès au Stockage", "it": "Frequenza di Accesso allo Stoccaggio", "es": "Frecuencia de Acceso al Almacén",
        "ar": "تكرار الوصول إلى التخزين", "fa": "فراوانی دسترسی به انبار", "zh": "存储访问频率", "ja": "保管庫アクセス頻度", "hi": "भंडारण पहुंच आवृत्ति", "he": "תדירות גישה למחסן",
      },
      "Items to Storage": {
        "en": "Items to be Moved to Storage", "fr": "Articles à Déplacer vers le Stockage", "it": "Articoli da Spostare nello Stoccaggio", "es": "Artículos a Mover al Almacén",
        "ar": "العناصر المراد نقلها إلى التخزين", "fa": "وسایل به انبار منتقل شود", "zh": "物品需移至仓库", "ja": "保管庫へ移動するアイテム", "hi": "भंडारण में स्थानांतरित करने वाले सामान", "he": "פריטים להעברה למחסן",
      },
      "Waste Type": {
        "en": "Waste Type", "fr": "Type de Déchet", "it": "Tipo di Rifiuto", "es": "Tipo de Residuo",
        "ar": "نوع النفايات", "fa": "نوع زباله", "zh": "废物类型", "ja": "廃棄物タイプ", "hi": "अपशिष्ट प्रकार", "he": "סוג פסולת",
      },
      "Estimated Volume (m³)": {
        "en": "Estimated Volume (m³)", "fr": "Volume Estimé (m³)", "it": "Volume Stimato (m³)", "es": "Volumen Estimado (m³)",
        "ar": "الحجم المقدر (م³)", "fa": "حجم تخمینی (م³)", "zh": "估计体积 (m³)", "ja": "推定容量 (m³)", "hi": "अनुमानित मात्रा (m³)", "he": "נפח משוער (m³)",
      },
      "Delivery / Disposal Point": {
        "en": "Delivery / Disposal Point", "fr": "Point de Livraison / Élimination", "it": "Punto di Consegna / Smaltimento", "es": "Punto de Entrega / Eliminación",
        "ar": "نقطة التسليم / التخلص", "fa": "نقطه تحویل / دفع", "zh": "交付/处理点", "ja": "配送/処分ポイント", "hi": "डिलीवरी/निपटान बिंदु", "he": "נקודת משלוח/פינוי",
      },
      "Disassembly Required": {
        "en": "Disassembly Required", "fr": "Démontage Requis", "it": "Smontaggio Richiesto", "es": "Desmontaje Requerido",
        "ar": "التفكيك مطلوب", "fa": "باز کردن لازم", "zh": "需要拆卸", "ja": "分解必要", "hi": "विघटन आवश्यक", "he": "פירוק נדרש",
      },
      "Pickup Date": {
        "en": "Pickup Date", "fr": "Date de Ramassage", "it": "Data di Ritiro", "es": "Fecha de Recogida",
        "ar": "تاريخ الاستلام", "fa": "تاریخ تحویل", "zh": "取件日期", "ja": "回収日", "hi": "पिकअप तिथि", "he": "תאריך איסוף",
      },
      "Freight Type": {
        "en": "Cargo Type", "fr": "Type de Cargaison", "it": "Tipo di Carico", "es": "Tipo de Carga",
        "ar": "نوع الشحنة", "fa": "نوع بار", "zh": "货物类型", "ja": "貨物タイプ", "hi": "कार्गो प्रकार", "he": "סוג מטען",
      },
      "Total Weight (kg)": {
        "en": "Total Weight (kg)", "fr": "Poids Total (kg)", "it": "Peso Totale (kg)", "es": "Peso Total (kg)",
        "ar": "الوزن الإجمالي (كجم)", "fa": "وزن کل (کیلوگرم)", "zh": "总重量 (kg)", "ja": "総重量 (kg)", "hi": "कुल वजन (kg)", "he": "משקל כולל (ק\"ג)",
      },
      "Pickup Point": {
        "en": "Pickup Point", "fr": "Point de Ramassage", "it": "Punto di Ritiro", "es": "Punto de Recogida",
        "ar": "نقطة الاستلام", "fa": "نقطه تحویل", "zh": "取件点", "ja": "回収ポイント", "hi": "पिकअप बिंदु", "he": "נקודת איסוף",
      },
      "Materyal Temini": {
        "en": "Material Supply", "fr": "Fourniture de Matériel", "it": "Fornitura di Materiale", "es": "Suministro de Material",
        "ar": "توفير المواد", "fa": "تامین مواد", "zh": "材料供应", "ja": "材料供給", "hi": "सामग्री आपूर्ति", "he": "אספקת חומרים",
      },
      "Broşür/Afiş Hazır": {
        "en": "Brochure/Poster Ready", "fr": "Brochure/Affiche Prête", "it": "Brochure/Poster Pronto", "es": "Folleto/Póster Listo",
        "ar": "الكتيبات/الملصقات جاهزة", "fa": "بروشور/پوستر آماده", "zh": "宣传册/海报已准备好", "ja": "パンフレット/ポスター準備済み", "hi": "ब्रोशर/पोस्टर तैयार", "he": "עלון/פוסטר מוכן",
      },
      "Baskı Hizmeti Talep": {
        "en": "Printing Service Requested", "fr": "Service d'Impression Demandé", "it": "Servizio di Stampa Richiesto", "es": "Servicio de Impresión Solicitado",
        "ar": "طلب خدمة الطباعة", "fa": "درخواست خدمات چاپ", "zh": "需要印刷服务", "ja": "印刷サービス要請", "hi": "मुद्रण सेवा अनुरोधित", "he": "שירות הדפסה מבוקש",
      },
      "Kararsız": {
        "en": "Undecided", "fr": "Indécis", "it": "Indeciso", "es": "Indeciso",
        "ar": "غير محدد", "fa": "نامشخص", "zh": "未定", "ja": "未決定", "hi": "अनिर्णीत", "he": "לא מוחלט",
      },
      "Dağıtım Bölgesi / İlçe": {
        "en": "Distribution Region / District", "fr": "Région de Distribution / District", "it": "Regione di Distribuzione / Distretto", "es": "Región de Distribución / Distrito",
        "ar": "منطقة التوزيع / المنطقة", "fa": "منطقه توزیع / ناحیه", "zh": "配送区域/地区", "ja": "配布地域/地区", "hi": "वितरण क्षेत्र/जिला", "he": "אזור הפצה/מחוז",
      },
      "Dağıtım Adedi": {
        "en": "Distribution Quantity", "fr": "Quantité de Distribution", "it": "Quantità di Distribuzione", "es": "Cantidad de Distribución",
        "ar": "كمية التوزيع", "fa": "تعداد توزیع", "zh": "配送数量", "ja": "配布数量", "hi": "वितरण मात्रा", "he": "כמות הפצה",
      },
      "Dağıtım Yöntemi": {
        "en": "Distribution Method", "fr": "Méthode de Distribution", "it": "Metodo di Distribuzione", "es": "Método de Distribución",
        "ar": "طريقة التوزيع", "fa": "روش توزیع", "zh": "配送方式", "ja": "配布方法", "hi": "वितरण विधि", "he": "שיטת הפצה",
      },
      "Elden": {
        "en": "By Hand", "fr": "À la Main", "it": "A Mano", "es": "A Mano",
        "ar": "يدوياً", "fa": "دستی", "zh": "手工", "ja": "手配り", "hi": "हाथ से", "he": "ביד",
      },
      "Posta Kutusu": {
        "en": "Mailbox", "fr": "Boîte aux Lettres", "it": "Cassetta Postale", "es": "Buzón",
        "ar": "صندوق البريد", "fa": "صندوق پست", "zh": "信箱", "ja": "メールボックス", "hi": "मेलबॉक्स", "he": "תיבת דואר",
      },
      "Event": {
        "en": "Event", "fr": "Événement", "it": "Evento", "es": "Evento",
        "ar": "فعالية", "fa": "رویداد", "zh": "活动", "ja": "イベント", "hi": "कार्यक्रम", "he": "אירוע",
      },
      "Mağaza / AVM": {
        "en": "Store / Shopping Mall", "fr": "Magasin / Centre Commercial", "it": "Negozio / Centro Commerciale", "es": "Tienda / Centro Comercial",
        "ar": "متجر / مركز تسوق", "fa": "فروشگاه / مرکز خرید", "zh": "商店/购物中心", "ja": "店舗/ショッピングモール", "hi": "स्टोर/शॉपिंग मॉल", "he": "חנות/קניון",
      },
      "Kampanya Tarihleri": {
        "en": "Campaign Dates", "fr": "Dates de la Campagne", "it": "Date della Campagna", "es": "Fechas de la Campaña",
        "ar": "تواريخ الحملة", "fa": "تاریخ‌های کمپین", "zh": "活动日期", "ja": "キャンペーン日付", "hi": "अभियान तिथियां", "he": "תאריכי קמפיין",
      },
      "Delivery Point": {
        "en": "Delivery Point", "fr": "Point de Livraison", "it": "Punto di Consegna", "es": "Punto de Entrega",
        "ar": "نقطة التسليم", "fa": "نقطه تحویل", "zh": "交付点", "ja": "配送ポイント", "hi": "डिलीवरी बिंदु", "he": "נקודת משלוח",
      },
      "Loading / Unloading": {
        "en": "Loading / Unloading", "fr": "Chargement / Déchargement", "it": "Caricamento / Scarico", "es": "Carga / Descarga",
        "ar": "التحميل / التفريغ", "fa": "بارگیری / تخلیه", "zh": "装卸", "ja": "積み込み/積み降ろし", "hi": "लोडिंग/अनलोडिंग", "he": "טעינה/פריקה",
      },
      "Delivery Time": {
        "en": "Delivery Time", "fr": "Délai de Livraison", "it": "Tempo di Consegna", "es": "Tiempo de Entrega",
        "ar": "وقت التسليم", "fa": "زمان تحویل", "zh": "交付时间", "ja": "配送時間", "hi": "डिलीवरी समय", "he": "זמן משלוח",
      },
      "Incoterm / Delivery Terms": {
        "en": "Incoterm / Delivery Terms", "fr": "Incoterm / Conditions de Livraison", "it": "Incoterm / Termini di Consegna", "es": "Incoterm / Términos de Entrega",
        "ar": "إنكوترم / شروط التسليم", "fa": "اینکوترم / شرایط تحویل", "zh": "国际贸易术语/交付条款", "ja": "インコタームズ/配送条件", "hi": "इंकोटर्म/डिलीवरी शर्तें", "he": "אינקוטרם/תנאי משלוח",
      },
      "Vehicle to Transport": {
        "en": "Vehicle to Transport", "fr": "Véhicule à Transporter", "it": "Veicolo da Trasportare", "es": "Vehículo a Transportar",
        "ar": "المركبة المراد نقلها", "fa": "وسیله نقلیه قابل حمل", "zh": "待运输车辆", "ja": "輸送する車両", "hi": "परिवहन करने वाला वाहन", "he": "רכב להעברה",
      },
      "Vehicle is Operational": {
        "en": "Vehicle is Operational", "fr": "Véhicule en État de Fonctionnement", "it": "Veicolo Funzionante", "es": "Vehículo Operativo",
        "ar": "المركبة قيد التشغيل", "fa": "وسیله نقلیه کار می‌کند", "zh": "车辆可运行", "ja": "車両稼働中", "hi": "वाहन चालू स्थिति में", "he": "רכב פעיל",
      },
      "Pickup Location": {
        "en": "Pickup Location", "fr": "Lieu de Ramassage", "it": "Posizione di Ritiro", "es": "Ubicación de Recogida",
        "ar": "موقع الاستلام", "fa": "موقعیت تحویل", "zh": "取车地点", "ja": "回収場所", "hi": "पिकअप स्थान", "he": "מיקום איסוף",
      },
      "Delivery Location": {
        "en": "Delivery Location", "fr": "Lieu de Livraison", "it": "Posizione di Consegna", "es": "Ubicación de Entrega",
        "ar": "موقع التسليم", "fa": "موقعیت تحویل", "zh": "交付地点", "ja": "配送場所", "hi": "डिलीवरी स्थान", "he": "מיקום משלוח",
      },
      "Problem / Condition": {
        "en": "Problem / Status", "fr": "Problème / État", "it": "Problema / Stato", "es": "Problema / Estado",
        "ar": "المشكلة / الحالة", "fa": "مشکل / وضعیت", "zh": "问题/状态", "ja": "問題/状態", "hi": "समस्या/स्थिति", "he": "בעיה/סטטוס",
      },
      "Current Location": {
        "en": "Current Location", "fr": "Emplacement Actuel", "it": "Posizione Attuale", "es": "Ubicación Actual",
        "ar": "الموقع الحالي", "fa": "موقعیت فعلی", "zh": "当前位置", "ja": "現在地", "hi": "वर्तमान स्थान", "he": "מיקום נוכחי",
      },
      "Destination Location": {
        "en": "Destination Location", "fr": "Lieu de Destination", "it": "Posizione di Destinazione", "es": "Ubicación de Destino",
        "ar": "موقع الوجهة", "fa": "موقعیت مقصد", "zh": "目的地位置", "ja": "目的地", "hi": "गंतव्य स्थान", "he": "מיקום יעד",
      },
      "Number of Passengers": {
        "en": "Number of Passengers", "fr": "Nombre de Passagers", "it": "Numero di Passeggeri", "es": "Número de Pasajeros",
        "ar": "عدد الركاب", "fa": "تعداد مسافر", "zh": "乘客数量", "ja": "乗客数", "hi": "यात्रियों की संख्या", "he": "מספר נוסעים",
      },
      "Route / Locations": {
        "en": "Route / Locations", "fr": "Itinéraire / Lieux", "it": "Percorso / Località", "es": "Ruta / Ubicaciones",
        "ar": "المسار / المواقع", "fa": "مسیر / موقعیت‌ها", "zh": "路线/地点", "ja": "ルート/場所", "hi": "मार्ग/स्थान", "he": "מסלול/מיקומים",
      },
      "Start Date & Time": {
        "en": "Start Date & Time", "fr": "Date et Heure de Début", "it": "Data e Ora di Inizio", "es": "Fecha y Hora de Inicio",
        "ar": "تاريخ ووقت البدء", "fa": "تاریخ و ساعت شروع", "zh": "开始日期和时间", "ja": "開始日時", "hi": "शुरुआती तिथि और समय", "he": "תאריך ושעה התחלה",
      },
      "Return Service Required": {
        "en": "Return Service Required", "fr": "Service de Retour Requis", "it": "Servizio di Ritorno Richiesto", "es": "Servicio de Regreso Requerido",
        "ar": "خدمة العودة مطلوبة", "fa": "خدمات بازگشت لازم", "zh": "需要返程服务", "ja": "復路サービス必要", "hi": "वापसी सेवा आवश्यक", "he": "שירות חזרה נדרש",
      },
      "Vehicle Class": {
        "en": "Vehicle Class", "fr": "Classe de Véhicule", "it": "Classe di Veicolo", "es": "Clase de Vehículo",
        "ar": "فئة المركبة", "fa": "کلاس وسیله نقلیه", "zh": "车辆等级", "ja": "車両クラス", "hi": "वाहन वर्ग", "he": "סוג רכב",
      },
      "Special Requests": {
        "en": "Special Requests", "fr": "Demandes Spéciales", "it": "Richieste Speciali", "es": "Solicitudes Especiales",
        "ar": "طلبات خاصة", "fa": "درخواست‌های ویژه", "zh": "特殊要求", "ja": "特別なリクエスト", "hi": "विशेष अनुरोध", "he": "בקשות מיוחדות",
      },
      "Usage Purpose": {
        "en": "Usage Purpose", "fr": "Objectif d'Utilisation", "it": "Scopo di Utilizzo", "es": "Propósito de Uso",
        "ar": "الغرض من الاستخدام", "fa": "هدف استفاده", "zh": "使用目的", "ja": "使用目的", "hi": "उपयोग उद्देश्य", "he": "מטרת שימוש",
      },
      "I Need Driver": {
        "en": "I Need a Driver", "fr": "J'ai Besoin d'un Chauffeur", "it": "Ho Bisogno di un Autista", "es": "Necesito un Conductor",
        "ar": "أحتاج سائق", "fa": "نیاز به راننده دارم", "zh": "我需要司机", "ja": "ドライバー必要", "hi": "मुझे ड्राइवर चाहिए", "he": "אני צריך נהג",
      },
      "Load Capacity (kg)": {
        "en": "Load Capacity (kg)", "fr": "Capacité de Charge (kg)", "it": "Capacità di Carico (kg)", "es": "Capacidad de Carga (kg)",
        "ar": "قدرة التحميل (كجم)", "fa": "ظرفیت بار (کیلوگرم)", "zh": "载重能力 (kg)", "ja": "積載容量 (kg)", "hi": "लोड क्षमता (kg)", "he": "כושר נשיאה (ק\"ג)",
      },
      "Shipment Type": {
        "en": "Package Type", "fr": "Type de Colis", "it": "Tipo di Pacco", "es": "Tipo de Paquete",
        "ar": "نوع الطرد", "fa": "نوع بسته", "zh": "包裹类型", "ja": "荷物タイプ", "hi": "पैकेज प्रकार", "he": "סוג חבילה",
      },
      "Size / Weight": {
        "en": "Size / Weight", "fr": "Taille / Poids", "it": "Dimensione / Peso", "es": "Tamaño / Peso",
        "ar": "الحجم / الوزن", "fa": "اندازه / وزن", "zh": "尺寸/重量", "ja": "サイズ/重量", "hi": "आकार/वजन", "he": "גודל/משקל",
      },
      "Pickup Time": {
        "en": "Pickup Time", "fr": "Heure de Ramassage", "it": "Ora di Ritiro", "es": "Hora de Recogida",
        "ar": "وقت الاستلام", "fa": "زمان تحویل", "zh": "取件时间", "ja": "回収時間", "hi": "पिकअप समय", "he": "שעת איסוף",
      },
      "Delivery Urgency": {
        "en": "Delivery Urgency", "fr": "Urgence de Livraison", "it": "Urgenza di Consegna", "es": "Urgencia de Entrega",
        "ar": "استعجال التسليم", "fa": "فوریت تحویل", "zh": "交付紧急程度", "ja": "配送緊急度", "hi": "डिलीवरी तात्कालिकता", "he": "דחיפות משלוח",
      },
      "Document/Signature Return": {
        "en": "Return Document/Signature", "fr": "Retour Document/Signature", "it": "Ritorno Documento/Firma", "es": "Retorno Documento/Firma",
        "ar": "إرجاع المستند/التوقيع", "fa": "بازگشت سند/امضا", "zh": "返回文件/签名", "ja": "書類/署名返却", "hi": "दस्तावेज/हस्ताक्षर वापसी", "he": "החזרת מסמך/חתימה",
      },
      "Transfer Type": {
        "en": "Transfer Type", "fr": "Type de Transfert", "it": "Tipo di Trasferimento", "es": "Tipo de Transferencia",
        "ar": "نوع النقل", "fa": "نوع انتقال", "zh": "接送类型", "ja": "送迎タイプ", "hi": "स्थानांतरण प्रकार", "he": "סוג העברה",
      },
      "Vehicle Preference": {
        "en": "Vehicle Preference", "fr": "Préférence de Véhicule", "it": "Preferenza di Veicolo", "es": "Preferencia de Vehículo",
        "ar": "تفضيل المركبة", "fa": "ترجیح وسیله نقلیه", "zh": "车辆偏好", "ja": "車両希望", "hi": "वाहन वरीयता", "he": "העדפת רכב",
      },
      "Pickup Address / Terminal": {
        "en": "Pickup Address / Terminal", "fr": "Adresse de Ramassage / Terminal", "it": "Indirizzo di Ritiro / Terminal", "es": "Dirección de Recogida / Terminal",
        "ar": "عنوان الاستلام / المحطة", "fa": "آدرس تحویل / ترمینال", "zh": "取车地址/航站楼", "ja": "回収住所/ターミナル", "hi": "पिकअप पता/टर्मिनल", "he": "כתובת איסוף/טרמינל",
      },
      "Pickup Date & Time": {
        "en": "Pickup Date & Time", "fr": "Date et Heure de Ramassage", "it": "Data e Ora di Ritiro", "es": "Fecha y Hora de Recogida",
        "ar": "تاريخ ووقت الاستلام", "fa": "تاریخ و ساعت تحویل", "zh": "取车日期和时间", "ja": "回収日時", "hi": "पिकअप तिथि और समय", "he": "תאריך ושעה איסוף",
      },
      "Patient Condition": {
        "en": "Patient Condition", "fr": "État du Patient", "it": "Condizione del Paziente", "es": "Estado del Paciente",
        "ar": "حالة المريض", "fa": "وضعیت بیمار", "zh": "患者状况", "ja": "患者状態", "hi": "रोगी की स्थिति", "he": "מצב חולה",
      },
      "Medical Support": {
        "en": "Medical Support", "fr": "Support Médical", "it": "Supporto Medico", "es": "Apoyo Médico",
        "ar": "الدعم الطبي", "fa": "پشتیبانی پزشکی", "zh": "医疗支持", "ja": "医療サポート", "hi": "चिकित्सा सहायता", "he": "תמיכה רפואית",
      },
      "Equipment Needs": {
        "en": "Equipment Needs", "fr": "Besoins en Équipement", "it": "Necessità di Attrezzatura", "es": "Necesidades de Equipamiento",
        "ar": "احتياجات المعدات", "fa": "نیاز به تجهیزات", "zh": "设备需求", "ja": "機器ニーズ", "hi": "उपकरण आवश्यकताएं", "he": "צרכי ציוד",
      },
      "Transfer Date & Time": {
        "en": "Transfer Date & Time", "fr": "Date et Heure de Transfert", "it": "Data e Ora di Trasferimento", "es": "Fecha y Hora de Transferencia",
        "ar": "تاريخ ووقت النقل", "fa": "تاریخ و ساعت انتقال", "zh": "转运日期和时间", "ja": "移送日時", "hi": "स्थानांतरण तिथि और समय", "he": "תאריך ושעה העברה",
      },
      "Pet Type": {
        "en": "Pet Type", "fr": "Type d'Animal", "it": "Tipo di Animale", "es": "Tipo de Mascota",
        "ar": "نوع الحيوان الأليف", "fa": "نوع حیوان خانگی", "zh": "宠物类型", "ja": "ペットタイプ", "hi": "पालतू प्रकार", "he": "סוג חיית מחמד",
      },
      "Number of Pets": {
        "en": "Number of Pets", "fr": "Nombre d'Animaux", "it": "Numero di Animali", "es": "Número de Mascotas",
        "ar": "عدد الحيوانات الأليفة", "fa": "تعداد حیوان خانگی", "zh": "宠物数量", "ja": "ペット数", "hi": "पालतू जानवरों की संख्या", "he": "מספר חיות מחמד",
      },
      "Walking Included": {
        "en": "Walking / Exercise Included", "fr": "Promenade / Exercice Inclus", "it": "Passeggiata / Esercizio Incluso", "es": "Paseo / Ejercicio Incluido",
        "ar": "يشمل المشي / التمرين", "fa": "شامل پیاده‌روی / گردش", "zh": "包括散步/运动", "ja": "散歩/運動含む", "hi": "चलना/व्यायाम शामिल", "he": "כולל הליכה/פעילות",
      },
      "Crate / Carrier": {
        "en": "Crate / Transport Box", "fr": "Caisse / Boîte de Transport", "it": "Gabbia / Scatola di Trasporto", "es": "Jaula / Caja de Transporte",
        "ar": "القفص / صندوق النقل", "fa": "قفس / جعبه حمل", "zh": "笼子/运输箱", "ja": "ケージ/輸送箱", "hi": "क्रेट/परिवहन बॉक्स", "he": "כלוב/קופסת הובלה",
      },
      "Service Date": {
        "en": "Service Date", "fr": "Date du Service", "it": "Data del Servizio", "es": "Fecha del Servicio",
        "ar": "تاريخ الخدمة", "fa": "تاریخ خدمات", "zh": "服务日期", "ja": "サービス日", "hi": "सेवा तिथि", "he": "תאריך שירות",
      },
      "Special Requirements": {
        "en": "Special Requirements", "fr": "Exigences Spéciales", "it": "Requisiti Speciali", "es": "Requisitos Especiales",
        "ar": "متطلبات خاصة", "fa": "نیازهای ویژه", "zh": "特殊要求", "ja": "特別な要件", "hi": "विशेष आवश्यकताएं", "he": "דרישות מיוחדות",
      },
      "Amount": {
        "en": "Amount", "fr": "Montant", "it": "Importo", "es": "Cantidad",
        "ar": "المبلغ", "fa": "مبلغ", "zh": "金额", "ja": "金額", "hi": "राशि", "he": "סכום",
      },
      "Currency": {
        "en": "Currency", "fr": "Devise", "it": "Valuta", "es": "Moneda",
        "ar": "العملة", "fa": "ارز", "zh": "货币", "ja": "通貨", "hi": "मुद्रा", "he": "מטבע",
      },
      "Sender Country": {
        "en": "Sender Country", "fr": "Pays Expéditeur", "it": "Paese Mittente", "es": "País Remitente",
        "ar": "بلد المرسل", "fa": "کشور فرستنده", "zh": "发送国", "ja": "送信国", "hi": "प्रेषक देश", "he": "מדינת שולח",
      },
      "Receiver Country": {
        "en": "Recipient Country", "fr": "Pays Destinataire", "it": "Paese Destinatario", "es": "País Destinatario",
        "ar": "بلد المستلم", "fa": "کشور گیرنده", "zh": "接收国", "ja": "受信国", "hi": "प्राप्तकर्ता देश", "he": "מדינת נמען",
      },
      "Delivery Method": {
        "en": "Delivery Method", "fr": "Méthode de Livraison", "it": "Metodo di Consegna", "es": "Método de Entrega",
        "ar": "طريقة التسليم", "fa": "روش تحویل", "zh": "交付方式", "ja": "配送方法", "hi": "डिलीवरी विधि", "he": "שיטת משלוח",
      },
      "Transfer Purpose": {
        "en": "Transfer Purpose", "fr": "Objectif du Transfert", "it": "Scopo del Trasferimento", "es": "Propósito de la Transferencia",
        "ar": "الغرض من النقل", "fa": "هدف انتقال", "zh": "转账目的", "ja": "送金目的", "hi": "स्थानांतरण उद्देश्य", "he": "מטרת העברה",
      },
      "Alış Adresi": {
        "en": "Pickup Address", "fr": "Adresse de Ramassage", "it": "Indirizzo di Ritiro", "es": "Dirección de Recogida",
        "ar": "عنوان الاستلام", "fa": "آدرس تحویل", "zh": "取件地址", "ja": "回収住所", "hi": "पिकअप पता", "he": "כתובת איסוף",
      },
      "Bırakış Adresi": {
        "en": "Drop-off Address", "fr": "Adresse de Dépose", "it": "Indirizzo di Consegna", "es": "Dirección de Entrega",
        "ar": "عنوان التسليم", "fa": "آدرس تحویل", "zh": "送达地址", "ja": "配送住所", "hi": "ड्रॉप-ऑफ पता", "he": "כתובת הורדה",
      },
      "Bagaj": {
        "en": "Luggage", "fr": "Bagages", "it": "Bagaglio", "es": "Equipaje",
        "ar": "الأمتعة", "fa": "چمدان", "zh": "行李", "ja": "荷物", "hi": "सामान", "he": "מזוודות",
      },
      "Kişi Sayısı": {
        "en": "Number of People", "fr": "Nombre de Personnes", "it": "Numero di Persone", "es": "Número de Personas",
        "ar": "عدد الأشخاص", "fa": "تعداد نفر", "zh": "人数", "ja": "人数", "hi": "लोगों की संख्या", "he": "מספר אנשים",
      },
      "Portable Elevator": {
        "en": "Portable Elevator", "fr": "Ascenseur Portable", "it": "Ascensore Portatile", "es": "Ascensor Portátil",
        "ar": "مصعد محمول", "fa": "آسانسور قابل حمل", "zh": "便携式升降机", "ja": "可搬式リフト", "hi": "पोर्टेबल लिफ्ट", "he": "מעלית ניידת",
      },
      "I Packed": {
        "en": "I Packed", "fr": "J'ai Emballé", "it": "Ho Imballato", "es": "Yo Empaqueté",
        "ar": "قمت بالتغليف", "fa": "خودم بسته‌بندی کردم", "zh": "我已打包", "ja": "自分で梱包", "hi": "मैंने पैक किया", "he": "ארזתי בעצמי",
      },
      "Expert Packs": {
        "en": "Expert Should Pack", "fr": "L'Expert Doit Emballer", "it": "L'Esperto Deve Imballare", "es": "El Experto Debe Empaquetar",
        "ar": "يجب على الخبير التغليف", "fa": "متخصص بسته‌بندی کند", "zh": "专家应打包", "ja": "専門家が梱包", "hi": "विशेषज्ञ पैक करे", "he": "מומחה צריך לארוז",
      },
      "Refrigerator": {
        "en": "Refrigerator", "fr": "Réfrigérateur", "it": "Frigorifero", "es": "Refrigerador",
        "ar": "ثلاجة", "fa": "یخچال", "zh": "冰箱", "ja": "冷蔵庫", "hi": "रेफ्रिजरेटर", "he": "מקרר",
      },
      "Washing Machine": {
        "en": "Washing Machine", "fr": "Machine à Laver", "it": "Lavatrice", "es": "Lavadora",
        "ar": "غسالة", "fa": "ماشین لباسشویی", "zh": "洗衣机", "ja": "洗濯機", "hi": "वॉशिंग मशीन", "he": "מכונת כביסה",
      },
      "Wardrobe": {
        "en": "Wardrobe", "fr": "Garde-robe", "it": "Guardaroba", "es": "Armario",
        "ar": "خزانة", "fa": "کمد", "zh": "衣柜", "ja": "ワードローブ", "hi": "अलमारी", "he": "ארון",
      },
      "Piano": {
        "en": "Piano", "fr": "Piano", "it": "Pianoforte", "es": "Piano",
        "ar": "بيانو", "fa": "پیانو", "zh": "钢琴", "ja": "ピアノ", "hi": "पियानो", "he": "פסנתר",
      },
      "Safe": {
        "en": "Safe", "fr": "Coffre-fort", "it": "Cassaforte", "es": "Caja Fuerte",
        "ar": "خزنة", "fa": "گاوصندوق", "zh": "保险柜", "ja": "金庫", "hi": "सेफ", "he": "כספת",
      },
      "Antique": {
        "en": "Antique", "fr": "Antiquité", "it": "Antiquariato", "es": "Antigüedad",
        "ar": "تحفة", "fa": "عتیقه", "zh": "古董", "ja": "アンティーク", "hi": "पुरानी वस्तु", "he": "עתיקות",
      },
      "Furniture Assembly": {
        "en": "Furniture Assembly", "fr": "Assemblage de Mobilier", "it": "Montaggio Mobili", "es": "Ensamblaje de Muebles",
        "ar": "تركيب الأثاث", "fa": "مونتاژ مبلمان", "zh": "家具组装", "ja": "家具組み立て", "hi": "फर्नीचर असेंबली", "he": "הרכבת ריהוט",
      },
      "Storage": {
        "en": "Storage", "fr": "Stockage", "it": "Deposito", "es": "Almacenamiento",
        "ar": "التخزين", "fa": "نگهداری", "zh": "存储", "ja": "保管", "hi": "भंडारण", "he": "אחסון",
      },
      "Elevator at Both": {
        "en": "Elevator at Both Locations", "fr": "Ascenseur aux Deux Endroits", "it": "Ascensore in Entrambe le Posizioni", "es": "Ascensor en Ambos Lugares",
        "ar": "المصعد في كلا المكانين", "fa": "آسانسور در هر دو محل", "zh": "两地都有电梯", "ja": "両方にエレベーター", "hi": "दोनों स्थानों पर लिफ्ट", "he": "מעלית בשני המיקומים",
      },
      "Elevator at Origin Only": {
        "en": "Only at Origin", "fr": "Seulement au Départ", "it": "Solo alla Partenza", "es": "Solo en Origen",
        "ar": "فقط في المغادرة", "fa": "فقط در مبدا", "zh": "仅在出发地", "ja": "出発地のみ", "hi": "केवल प्रस्थान पर", "he": "רק במוצא",
      },
      "Elevator at Destination Only": {
        "en": "Only at Destination", "fr": "Seulement à la Destination", "it": "Solo alla Destinazione", "es": "Solo en Destino",
        "ar": "فقط في الوصول", "fa": "فقط در مقصد", "zh": "仅在目的地", "ja": "到着地のみ", "hi": "केवल गंतव्य पर", "he": "רק ביעד",
      },
      "No Elevator": {
        "en": "No Elevator", "fr": "Pas d'Ascenseur", "it": "Nessun Ascensore", "es": "Sin Ascensor",
        "ar": "لا يوجد مصعد", "fa": "آسانسور نیست", "zh": "无电梯", "ja": "エレベーターなし", "hi": "कोई लिफ्ट नहीं", "he": "אין מעלית",
      },
      "Small": {
        "en": "Small", "fr": "Petit", "it": "Piccolo", "es": "Pequeño",
        "ar": "صغير", "fa": "کوچک", "zh": "小", "ja": "小", "hi": "छोटा", "he": "קטן",
      },
      "Large": {
        "en": "Large", "fr": "Grand", "it": "Grande", "es": "Grande",
        "ar": "كبير", "fa": "بزرگ", "zh": "大", "ja": "大", "hi": "बड़ा", "he": "גדול",
      },
      "Mixed": {
        "en": "Mixed", "fr": "Mixte", "it": "Misto", "es": "Mixto",
        "ar": "مختلط", "fa": "مختلط", "zh": "混合", "ja": "混合", "hi": "मिश्रित", "he": "מעורב",
      },
      "1 Month": {
        "en": "1 Month", "fr": "1 Mois", "it": "1 Mese", "es": "1 Mes",
        "ar": "شهر واحد", "fa": "1 ماه", "zh": "1个月", "ja": "1ヶ月", "hi": "1 महीना", "he": "חודש אחד",
      },
      "3 Months": {
        "en": "3 Months", "fr": "3 Mois", "it": "3 Mesi", "es": "3 Meses",
        "ar": "3 أشهر", "fa": "3 ماه", "zh": "3个月", "ja": "3ヶ月", "hi": "3 महीने", "he": "3 חודשים",
      },
      "6 Months": {
        "en": "6 Months", "fr": "6 Mois", "it": "6 Mesi", "es": "6 Meses",
        "ar": "6 أشهر", "fa": "6 ماه", "zh": "6个月", "ja": "6ヶ月", "hi": "6 महीने", "he": "6 חודשים",
      },
      "12 Months": {
        "en": "12 Months", "fr": "12 Mois", "it": "12 Mesi", "es": "12 Meses",
        "ar": "12 شهر", "fa": "12 ماه", "zh": "12个月", "ja": "12ヶ月", "hi": "12 महीने", "he": "12 חודשים",
      },
      "Unspecified": {
        "en": "Indefinite", "fr": "Indéfini", "it": "Indefinito", "es": "Indefinido",
        "ar": "غير محدد", "fa": "نامشخص", "zh": "不确定", "ja": "未定", "hi": "अनिश्चित", "he": "לא מוגדר",
      },
      "Rare": {
        "en": "Rarely", "fr": "Rarement", "it": "Raramente", "es": "Raramente",
        "ar": "نادراً", "fa": "به ندرت", "zh": "很少", "ja": "まれに", "hi": "शायद ही कभी", "he": "לעיתים רחוקות",
      },
      "Monthly": {
        "en": "Once a Month", "fr": "Une Fois par Mois", "it": "Una Volta al Mese", "es": "Una Vez al Mes",
        "ar": "مرة في الشهر", "fa": "ماهانه یک بار", "zh": "每月一次", "ja": "月1回", "hi": "महीने में एक बार", "he": "פעם בחודש",
      },
      "Weekly": {
        "en": "Once a Week", "fr": "Une Fois par Semaine", "it": "Una Volta a Settimana", "es": "Una Vez a la Semana",
        "ar": "مرة في الأسبوع", "fa": "هفتگی یک بار", "zh": "每周一次", "ja": "週1回", "hi": "सप्ताह में एक बार", "he": "פעם בשבוע",
      },
      "Optional": {
        "en": "On Demand", "fr": "Sur Demande", "it": "Su Richiesta", "es": "Bajo Demanda",
        "ar": "حسب الطلب", "fa": "بر اساس تقاضا", "zh": "按需", "ja": "オンデマンド", "hi": "मांग पर", "he": "לפי דרישה",
      },
      "Appliances": {
        "en": "White Goods", "fr": "Électroménager", "it": "Elettrodomestici", "es": "Electrodomésticos",
        "ar": "الأجهزة البيضاء", "fa": "لوازم خانگی", "zh": "白色家电", "ja": "白物家電", "hi": "व्हाइट गुड्स", "he": "מוצרי חשמל",
      },
      "Construction Waste": {
        "en": "Construction Waste", "fr": "Déchets de Construction", "it": "Rifiuti Edili", "es": "Residuos de Construcción",
        "ar": "نفايات البناء", "fa": "ضایعات ساختمانی", "zh": "建筑垃圾", "ja": "建設廃棄物", "hi": "निर्माण अपशिष्ट", "he": "פסולת בנייה",
      },
      "Garden Waste": {
        "en": "Garden Waste", "fr": "Déchets de Jardin", "it": "Rifiuti da Giardino", "es": "Residuos de Jardín",
        "ar": "نفايات الحديقة", "fa": "ضایعات باغ", "zh": "花园垃圾", "ja": "庭の廃棄物", "hi": "बगीचे का कचरा", "he": "פסולת גינה",
      },
      "Sender Provides": {
        "en": "Sender Provides", "fr": "L'Expéditeur Fournit", "it": "Il Mittente Fornisce", "es": "El Remitente Proporciona",
        "ar": "المرسل يوفر", "fa": "فرستنده فراهم می‌کند", "zh": "发送方提供", "ja": "送信者が提供", "hi": "प्रेषक प्रदान करता है", "he": "השולח מספק",
      },
      "Apartment": {
        "en": "Apartment", "fr": "Appartement", "it": "Appartamento", "es": "Apartamento",
        "ar": "شقة", "fa": "آپارتمان", "zh": "公寓", "ja": "アパート", "hi": "अपार्टमेंट", "he": "דירה",
      },
      "One-time": {
        "en": "One Time", "fr": "Une Fois", "it": "Una Volta", "es": "Una Vez",
        "ar": "مرة واحدة", "fa": "یک بار", "zh": "一次", "ja": "一回", "hi": "एक बार", "he": "פעם אחת",
      },
      "Tek Seferlik": {
        "en": "One Time", "fr": "Une Fois", "it": "Una Volta", "es": "Una Vez",
        "ar": "مرة واحدة", "fa": "یک بار", "zh": "一次", "ja": "一回", "hi": "एक बार", "he": "פעם אחת",
      },
      "Haftalik": {
        "en": "Weekly", "fr": "Hebdomadaire", "it": "Settimanale", "es": "Semanal",
        "ar": "أسبوعي", "fa": "هفتگی", "zh": "每周", "ja": "週次", "hi": "साप्ताहिक", "he": "שבועי",
      },
      "Villa": {
        "en": "Villa", "fr": "Villa", "it": "Villa", "es": "Villa",
        "ar": "فيلا", "fa": "ویلا", "zh": "别墅", "ja": "ヴィラ", "hi": "विला", "he": "וילה",
      },
      "Detached House": {
        "en": "Detached House", "fr": "Maison Individuelle", "it": "Casa Indipendente", "es": "Casa Independiente",
        "ar": "منزل منفصل", "fa": "خانه مستقل", "zh": "独立屋", "ja": "一戸建て", "hi": "स्वतंत्र घर", "he": "בית פרטי",
      },
      "Bi-weekly": {
        "en": "Every 15 Days", "fr": "Tous les 15 Jours", "it": "Ogni 15 Giorni", "es": "Cada 15 Días",
        "ar": "كل 15 يوم", "fa": "هر 15 روز", "zh": "每15天", "ja": "15日ごと", "hi": "हर 15 दिन", "he": "כל 15 יום",
      },
      "Aylik": {
        "en": "Monthly", "fr": "Mensuel", "it": "Mensile", "es": "Mensual",
        "ar": "شهري", "fa": "ماهانه", "zh": "每月", "ja": "月次", "hi": "मासिक", "he": "חודשי",
      },
      "Daily": {
        "en": "Daily", "fr": "Quotidien", "it": "Giornaliero", "es": "Diario",
        "ar": "يومي", "fa": "روزانه", "zh": "按天", "ja": "日単位", "hi": "दैनिक", "he": "יומי",
      },
      "Office": {
        "en": "Office", "fr": "Bureau", "it": "Ufficio", "es": "Oficina",
        "ar": "مكتب", "fa": "دفتر", "zh": "办公室", "ja": "オフィス", "hi": "कार्यालय", "he": "משרד",
      },
      "Shop": {
        "en": "Shop", "fr": "Magasin", "it": "Negozio", "es": "Tienda",
        "ar": "متجر", "fa": "فروشگاه", "zh": "商店", "ja": "店", "hi": "दुकान", "he": "חנות",
      },
      "Store": {
        "en": "Store", "fr": "Magasin", "it": "Negozio", "es": "Tienda",
        "ar": "متجر", "fa": "فروشگاه", "zh": "商店", "ja": "店", "hi": "दुकान", "he": "חנות",
      },
      "Mevsimsel": {
        "en": "Seasonal", "fr": "Saisonnier", "it": "Stagionale", "es": "Estacional",
        "ar": "موسمي", "fa": "فصلی", "zh": "季节性", "ja": "季節的", "hi": "मौसमी", "he": "עונתי",
      },
      "Hourly": {
        "en": "Hourly", "fr": "Horaire", "it": "Orario", "es": "Por Hora",
        "ar": "ساعي", "fa": "ساعتی", "zh": "按小时", "ja": "時給", "hi": "घंटे के हिसाब से", "he": "שעתי",
      },
      "Receiver Provides": {
        "en": "Recipient Provides", "fr": "Le Destinataire Fournit", "it": "Il Destinatario Fornisce", "es": "El Destinatario Proporciona",
        "ar": "المستلم يوفر", "fa": "گیرنده فراهم می‌کند", "zh": "接收方提供", "ja": "受信者が提供", "hi": "प्राप्तकर्ता प्रदान करता है", "he": "הנמען מספק",
      },
      "Expert Brings": {
        "en": "Expert Should Bring", "fr": "L'Expert Doit Apporter", "it": "L'Esperto Deve Portare", "es": "El Experto Debe Traer",
        "ar": "يجب على الخبير إحضار", "fa": "متخصص بیاورد", "zh": "专家应带来", "ja": "専門家が持参", "hi": "विशेषज्ञ लाए", "he": "מומחה צריך להביא",
      },
      "1-2 Days": {
        "en": "1-2 Days", "fr": "1-2 Jours", "it": "1-2 Giorni", "es": "1-2 Días",
        "ar": "1-2 يوم", "fa": "1-2 روز", "zh": "1-2天", "ja": "1-2日", "hi": "1-2 दिन", "he": "1-2 ימים",
      },
      "3-5 Days": {
        "en": "3-5 Days", "fr": "3-5 Jours", "it": "3-5 Giorni", "es": "3-5 Días",
        "ar": "3-5 أيام", "fa": "3-5 روز", "zh": "3-5天", "ja": "3-5日", "hi": "3-5 दिन", "he": "3-5 ימים",
      },
      "Car": {
        "en": "Car", "fr": "Voiture", "it": "Automobile", "es": "Automóvil",
        "ar": "سيارة", "fa": "خودرو", "zh": "汽车", "ja": "自動車", "hi": "कार", "he": "מכונית",
      },
      "RV": {
        "en": "RV / Camper", "fr": "Camping-car", "it": "Camper", "es": "Autocaravana",
        "ar": "عربة سكنية", "fa": "کاروان", "zh": "房车", "ja": "キャンピングカー", "hi": "RV/कैंपर", "he": "קרוואן",
      },
      "Boat": {
        "en": "Boat", "fr": "Bateau", "it": "Barca", "es": "Barco",
        "ar": "قارب", "fa": "قایق", "zh": "船", "ja": "ボート", "hi": "नाव", "he": "סירה",
      },
      "Immediately": {
        "en": "Immediately", "fr": "Immédiatement", "it": "Immediatamente", "es": "Inmediatamente",
        "ar": "فوراً", "fa": "فوراً", "zh": "立即", "ja": "即座", "hi": "तुरंत", "he": "מיד",
      },
      "Same Day": {
        "en": "Same Day", "fr": "Le Même Jour", "it": "Lo Stesso Giorno", "es": "El Mismo Día",
        "ar": "نفس اليوم", "fa": "همان روز", "zh": "当天", "ja": "当日", "hi": "उसी दिन", "he": "אותו יום",
      },
      "Schedulable": {
        "en": "Schedulable", "fr": "Planifiable", "it": "Programmabile", "es": "Programable",
        "ar": "قابل للجدولة", "fa": "قابل برنامه‌ریزی", "zh": "可安排", "ja": "スケジュール可能", "hi": "शेड्यूल करने योग्य", "he": "ניתן לתזמון",
      },
      "Economy": {
        "en": "Economy", "fr": "Économique", "it": "Economico", "es": "Económico",
        "ar": "اقتصادي", "fa": "اقتصادی", "zh": "经济型", "ja": "エコノミー", "hi": "इकोनॉमी", "he": "כלכלי",
      },
      "Comfort": {
        "en": "Comfort", "fr": "Confort", "it": "Comfort", "es": "Confort",
        "ar": "راحة", "fa": "راحتی", "zh": "舒适型", "ja": "コンフォート", "hi": "कम्फर्ट", "he": "נוחות",
      },
      "Luxury": {
        "en": "Luxury", "fr": "Luxe", "it": "Lusso", "es": "Lujo",
        "ar": "فاخر", "fa": "لوکس", "zh": "豪华型", "ja": "ラグジュアリー", "hi": "लक्जरी", "he": "יוקרה",
      },
      "VIP": {
        "en": "VIP", "fr": "VIP", "it": "VIP", "es": "VIP",
        "ar": "VIP", "fa": "VIP", "zh": "VIP", "ja": "VIP", "hi": "VIP", "he": "VIP",
      },
      "Documents": {
        "en": "Document", "fr": "Document", "it": "Documento", "es": "Documento",
        "ar": "مستند", "fa": "سند", "zh": "文件", "ja": "書類", "hi": "दस्तावेज", "he": "מסמך",
      },
      "Small Package": {
        "en": "Small Package", "fr": "Petit Colis", "it": "Piccolo Pacco", "es": "Paquete Pequeño",
        "ar": "طرد صغير", "fa": "بسته کوچک", "zh": "小包裹", "ja": "小包", "hi": "छोटा पैकेज", "he": "חבילה קטנה",
      },
      "Medium Box": {
        "en": "Medium Box", "fr": "Boîte Moyenne", "it": "Scatola Media", "es": "Caja Mediana",
        "ar": "صندوق متوسط", "fa": "جعبه متوسط", "zh": "中等箱子", "ja": "中サイズ箱", "hi": "मध्यम बॉक्स", "he": "קופסה בינונית",
      },
      "Large Box": {
        "en": "Large Box", "fr": "Grande Boîte", "it": "Scatola Grande", "es": "Caja Grande",
        "ar": "صندوق كبير", "fa": "جعبه بزرگ", "zh": "大箱子", "ja": "大サイズ箱", "hi": "बड़ा बॉक्स", "he": "קופסה גדולה",
      },
      "Special / Fragile": {
        "en": "Special / Fragile", "fr": "Spécial / Fragile", "it": "Speciale / Fragile", "es": "Especial / Frágil",
        "ar": "خاص / هش", "fa": "ویژه / شکننده", "zh": "特殊/易碎", "ja": "特別/壊れやすい", "hi": "विशेष/नाजुक", "he": "מיוחד/שביר",
      },
      "Envelope": {
        "en": "Envelope", "fr": "Enveloppe", "it": "Busta", "es": "Sobre",
        "ar": "ظرف", "fa": "پاکت", "zh": "信封", "ja": "封筒", "hi": "लिफाफा", "he": "מעטפה",
      },
      "Up to 5 kg": {
        "en": "Up to 5 kg", "fr": "Jusqu'à 5 kg", "it": "Fino a 5 kg", "es": "Hasta 5 kg",
        "ar": "حتى 5 كجم", "fa": "تا 5 کیلوگرم", "zh": "最多5公斤", "ja": "5kgまで", "hi": "5 किलो तक", "he": "עד 5 ק\"ג",
      },
      "Up to 15 kg": {
        "en": "Up to 15 kg", "fr": "Jusqu'à 15 kg", "it": "Fino a 15 kg", "es": "Hasta 15 kg",
        "ar": "حتى 15 كجم", "fa": "تا 15 کیلوگرم", "zh": "最多15公斤", "ja": "15kgまで", "hi": "15 किलो तक", "he": "עד 15 ק\"ג",
      },
      "Up to 30 kg": {
        "en": "Up to 30 kg", "fr": "Jusqu'à 30 kg", "it": "Fino a 30 kg", "es": "Hasta 30 kg",
        "ar": "حتى 30 كجم", "fa": "تا 30 کیلوگرم", "zh": "最多30公斤", "ja": "30kgまで", "hi": "30 किलो तक", "he": "עד 30 ק\"ג",
      },
      "Heavier": {
        "en": "Heavier", "fr": "Plus Lourd", "it": "Più Pesante", "es": "Más Pesado",
        "ar": "أثقل", "fa": "سنگین‌تر", "zh": "更重", "ja": "それ以上", "hi": "अधिक भारी", "he": "כבד יותר",
      },
      "Next Day": {
        "en": "Next Day", "fr": "Jour Suivant", "it": "Giorno Successivo", "es": "Día Siguiente",
        "ar": "اليوم التالي", "fa": "روز بعد", "zh": "次日", "ja": "翌日", "hi": "अगले दिन", "he": "יום למחרת",
      },
      "Planned": {
        "en": "Scheduled", "fr": "Planifié", "it": "Programmato", "es": "Programado",
        "ar": "مجدول", "fa": "برنامه‌ریزی شده", "zh": "已安排", "ja": "予定済み", "hi": "निर्धारित", "he": "מתוזמן",
      },
      "Sedan": {
        "en": "Sedan", "fr": "Berline", "it": "Berlina", "es": "Sedán",
        "ar": "سيدان", "fa": "سدان", "zh": "轿车", "ja": "セダン", "hi": "सेडान", "he": "סדאן",
      },
      "Limousine": {
        "en": "Limousine", "fr": "Limousine", "it": "Limousine", "es": "Limusina",
        "ar": "ليموزين", "fa": "لیموزین", "zh": "豪华轿车", "ja": "リムジン", "hi": "लिमोजिन", "he": "לימוזינה",
      },
      "Welcome Board": {
        "en": "Welcome Board", "fr": "Panneau d'Accueil", "it": "Cartello di Benvenuto", "es": "Panel de Bienvenida",
        "ar": "لوحة ترحيب", "fa": "تابلو خوش‌آمدگویی", "zh": "欢迎牌", "ja": "ウェルカムボード", "hi": "वेलकम बोर्ड", "he": "לוח ברכה",
      },
      "Beverages": {
        "en": "Beverages", "fr": "Boissons", "it": "Bevande", "es": "Bebidas",
        "ar": "مشروبات", "fa": "نوشیدنی", "zh": "饮料", "ja": "飲み物", "hi": "पेय", "he": "משקאות",
      },
      "WiFi": {
        "en": "WiFi", "fr": "WiFi", "it": "WiFi", "es": "WiFi",
        "ar": "واي فاي", "fa": "وای‌فای", "zh": "WiFi", "ja": "WiFi", "hi": "WiFi", "he": "WiFi",
      },
      "Large Trunk": {
        "en": "Large Trunk", "fr": "Grand Coffre", "it": "Bagagliaio Grande", "es": "Maletero Grande",
        "ar": "صندوق كبير", "fa": "صندوق بزرگ", "zh": "大行李箱", "ja": "大型トランク", "hi": "बड़ा ट्रंक", "he": "תא מטען גדול",
      },
      "Lying Down": {
        "en": "Bedridden", "fr": "Alité", "it": "Allettato", "es": "Encamado",
        "ar": "طريح الفراش", "fa": "بستری", "zh": "卧床", "ja": "寝たきり", "hi": "बिस्तर पर", "he": "מרותק למיטה",
      },
      "Standing": {
        "en": "Ambulatory", "fr": "Ambulatoire", "it": "Ambulatorio", "es": "Ambulatorio",
        "ar": "متنقل", "fa": "سرپایی", "zh": "可走动", "ja": "歩行可能", "hi": "चलने योग्य", "he": "אמבולטורי",
      },
      "Wheelchair": {
        "en": "Wheelchair", "fr": "Fauteuil Roulant", "it": "Sedia a Rotelle", "es": "Silla de Ruedas",
        "ar": "كرسي متحرك", "fa": "صندلی چرخدار", "zh": "轮椅", "ja": "車椅子", "hi": "व्हीलचेयर", "he": "כיסא גלגלים",
      },
      "Intensive Care": {
        "en": "Intensive Care", "fr": "Soins Intensifs", "it": "Terapia Intensiva", "es": "Cuidados Intensivos",
        "ar": "العناية المركزة", "fa": "مراقبت‌های ویژه", "zh": "重症监护", "ja": "集中治療", "hi": "गहन देखभाल", "he": "טיפול נמרץ",
      },
      "Paramedic": {
        "en": "Paramedic", "fr": "Ambulancier", "it": "Paramedico", "es": "Paramédico",
        "ar": "مسعف", "fa": "پارامدیک", "zh": "护理人员", "ja": "救急救命士", "hi": "पैरामेडिक", "he": "פרמדיק",
      },
      "Nurse": {
        "en": "Nurse", "fr": "Infirmière", "it": "Infermiere", "es": "Enfermera",
        "ar": "ممرضة", "fa": "پرستار", "zh": "护士", "ja": "看護師", "hi": "नर्स", "he": "אחות",
      },
      "Doctor": {
        "en": "Doctor", "fr": "Médecin", "it": "Medico", "es": "Médico",
        "ar": "طبيب", "fa": "پزشک", "zh": "医生", "ja": "医師", "hi": "डॉक्टर", "he": "רופא",
      },
      "Oxygen": {
        "en": "Oxygen", "fr": "Oxygène", "it": "Ossigeno", "es": "Oxígeno",
        "ar": "أكسجين", "fa": "اکسیژن", "zh": "氧气", "ja": "酸素", "hi": "ऑक्सीजन", "he": "חמצן",
      },
      "Monitor": {
        "en": "Monitor", "fr": "Moniteur", "it": "Monitor", "es": "Monitor",
        "ar": "مراقب", "fa": "مانیتور", "zh": "监护仪", "ja": "モニター", "hi": "मॉनिटर", "he": "מוניטור",
      },
      "Stretcher": {
        "en": "Stretcher", "fr": "Brancard", "it": "Barella", "es": "Camilla",
        "ar": "نقالة", "fa": "برانکارد", "zh": "担架", "ja": "ストレッチャー", "hi": "स्ट्रेचर", "he": "אלונקה",
      },
      "Lift": {
        "en": "Lift", "fr": "Ascenseur", "it": "Ascensore", "es": "Ascensor",
        "ar": "مصعد", "fa": "آسانسور", "zh": "升降机", "ja": "リフト", "hi": "लिफ्ट", "he": "מעלית",
      },
      "Dog": {
        "en": "Dog", "fr": "Chien", "it": "Cane", "es": "Perro",
        "ar": "كلب", "fa": "سگ", "zh": "狗", "ja": "犬", "hi": "कुत्ता", "he": "כלב",
      },
      "Cat": {
        "en": "Cat", "fr": "Chat", "it": "Gatto", "es": "Gato",
        "ar": "قط", "fa": "گربه", "zh": "猫", "ja": "猫", "hi": "बिल्ली", "he": "חתול",
      },
      "Bird": {
        "en": "Bird", "fr": "Oiseau", "it": "Uccello", "es": "Pájaro",
        "ar": "طائر", "fa": "پرنده", "zh": "鸟", "ja": "鳥", "hi": "पक्षी", "he": "ציפור",
      },
      "Small Breed": {
        "en": "Small Breed", "fr": "Petite Race", "it": "Razza Piccola", "es": "Raza Pequeña",
        "ar": "سلالة صغيرة", "fa": "نژاد کوچک", "zh": "小型品种", "ja": "小型種", "hi": "छोटी नस्ल", "he": "גזע קטן",
      },
      "Exotic": {
        "en": "Exotic", "fr": "Exotique", "it": "Esotico", "es": "Exótico",
        "ar": "غريب", "fa": "عجیب", "zh": "异国", "ja": "エキゾチック", "hi": "विदेशी", "he": "אקזוטי",
      },
      "I Provide": {
        "en": "I Provide", "fr": "Je Fournis", "it": "Fornisco", "es": "Yo Proporciono",
        "ar": "أوفر", "fa": "خودم فراهم می‌کنم", "zh": "我提供", "ja": "自分で用意", "hi": "मैं प्रदान करता हूं", "he": "אני מספק",
      },
      "Expert Provides": {
        "en": "Expert Should Provide", "fr": "L'Expert Doit Fournir", "it": "L'Esperto Deve Fornire", "es": "El Experto Debe Proporcionar",
        "ar": "يجب على الخبير توفير", "fa": "متخصص فراهم کند", "zh": "专家应提供", "ja": "専門家が用意", "hi": "विशेषज्ञ प्रदान करे", "he": "מומחה צריך לספק",
      },
      "Not Needed": {
        "en": "Not Needed", "fr": "Pas Nécessaire", "it": "Non Necessario", "es": "No Necesario",
        "ar": "غير مطلوب", "fa": "نیاز نیست", "zh": "不需要", "ja": "不要", "hi": "आवश्यक नहीं", "he": "לא נדרש",
      },
      "Bank Transfer": {
        "en": "Bank Transfer", "fr": "Virement Bancaire", "it": "Bonifico Bancario", "es": "Transferencia Bancaria",
        "ar": "تحويل بنكي", "fa": "انتقال بانکی", "zh": "银行转账", "ja": "銀行振込", "hi": "बैंक ट्रांसफर", "he": "העברה בנקאית",
      },
      "Cash Delivery": {
        "en": "Cash Delivery", "fr": "Livraison en Espèces", "it": "Consegna Contanti", "es": "Entrega en Efectivo",
        "ar": "تسليم نقدي", "fa": "تحویل نقدی", "zh": "现金交付", "ja": "現金配送", "hi": "नकद डिलीवरी", "he": "משלוח מזומן",
      },
      "Mobile Wallet": {
        "en": "Mobile Wallet", "fr": "Portefeuille Mobile", "it": "Portafoglio Mobile", "es": "Billetera Móvil",
        "ar": "محفظة محمولة", "fa": "کیف پول موبایل", "zh": "移动钱包", "ja": "モバイルウォレット", "hi": "मोबाइल वॉलेट", "he": "ארנק נייד",
      },
      "Door Delivery": {
        "en": "Doorstep Delivery", "fr": "Livraison au Pas de la Porte", "it": "Consegna a Domicilio", "es": "Entrega a Domicilio",
        "ar": "تسليم عند الباب", "fa": "تحویل درب منزل", "zh": "上门交付", "ja": "玄関先配送", "hi": "दरवाजे पर डिलीवरी", "he": "משלוח לפתח הבית",
      },
      "Individual": {
        "en": "Personal", "fr": "Personnel", "it": "Personale", "es": "Personal",
        "ar": "شخصي", "fa": "شخصی", "zh": "个人", "ja": "個人", "hi": "व्यक्तिगत", "he": "אישי",
      },
      "Family Support": {
        "en": "Family Support", "fr": "Soutien Familial", "it": "Supporto Familiare", "es": "Apoyo Familiar",
        "ar": "دعم الأسرة", "fa": "حمایت خانواده", "zh": "家庭支持", "ja": "家族支援", "hi": "परिवार सहायता", "he": "תמיכה משפחתית",
      },
      "Education": {
        "en": "Education", "fr": "Éducation", "it": "Istruzione", "es": "Educación",
        "ar": "التعليم", "fa": "آموزش", "zh": "教育", "ja": "教育", "hi": "शिक्षा", "he": "חינוך",
      },
      "Health": {
        "en": "Health", "fr": "Santé", "it": "Salute", "es": "Salud",
        "ar": "الصحة", "fa": "سلامت", "zh": "健康", "ja": "健康", "hi": "स्वास्थ्य", "he": "בריאות",
      },
      "Standard": {
        "en": "Standard", "fr": "Standard", "it": "Standard", "es": "Estándar",
        "ar": "قياسي", "fa": "استاندارد", "zh": "标准", "ja": "標準", "hi": "मानक", "he": "סטנדרטי",
      },
      "Fast": {
        "en": "Fast", "fr": "Rapide", "it": "Veloce", "es": "Rápido",
        "ar": "سريع", "fa": "سریع", "zh": "快速", "ja": "速達", "hi": "तेज़", "he": "מהיר",
      },
    };
    
    // Önce çeviri sözlüğünden dene
    if (translations[label]?.[lang]) {
      return translations[label][lang];
    }
    
    // Çeviri yoksa, label'ı olduğu gibi döndür (zaten t() ile çevrildiyse çevrilmiş hali, değilse orijinali)
    return label;
  };
  
  // ❌ DEVRE DIŞI BIRAKILDI - Arka plan çeviri botu durduruldu
  // useEffect(() => {
  //   // Backend'den tüm diller için çevirileri yükle
  //   const loadTranslations = async () => {
  //     try {
  //       // Tüm diller için çevirileri çek
  //       const languages = ["tr", "en", "fr", "it", "es", "ar", "fa", "zh", "ja", "hi", "he"];
  //       const allTranslations: Record<string, Record<string, string>> = {};
  //       
  //       for (const lang of languages) {
  //         try {
  //           const response = await fetch(`/api/v1/translations/get?language=${lang}`);
  //           if (response.ok) {
  //             const data = await response.json() as { translations?: Array<{ key: string; value: string; language: string }> };
  //             if (data.translations && Array.isArray(data.translations)) {
  //               // Backend formatı: [{ key: "One Time", value: "One-time", language: "tr" }, ...]
  //               data.translations.forEach((item) => {
  //                 if (item.key && item.value) {
  //                   // key = orijinal metin (Türkçe veya İngilizce), value = çevrilmiş metin
  //                   if (!allTranslations[item.key]) {
  //                     allTranslations[item.key] = {};
  //                   }
  //                   allTranslations[item.key][lang] = item.value;
  //                 }
  //               });
  //             }
  //           }
  //         } catch (err) {
  //           // Bir dil başarısız olsa bile diğerlerini yüklemeye devam et
  //           console.warn(`Translations could not be loaded (${lang}):`, err);
  //         }
  //       }
  //       
  //       // State'i güncelle ve localStorage'a kaydet
  //       setBackendTranslations((prev) => {
  //         // Önceki çevirilerle birleştir (cache'den gelenler + yeni gelenler)
  //         const merged = { ...prev };
  //         for (const [key, translations] of Object.entries(allTranslations)) {
  //           if (!merged[key]) {
  //             merged[key] = {};
  //           }
  //           merged[key] = { ...merged[key], ...translations };
  //         }
  //         
  //         // localStorage'a kaydet (kalıcılık için)
  //         try {
  //           localStorage.setItem('backend_translations', JSON.stringify(merged));
  //           console.log("💾 Translations saved to localStorage:", Object.keys(merged).length, "texts");
  //         } catch (error) {
  //           console.warn("Error saving translations to localStorage:", error);
  //         }
  //         
  //         return merged;
  //       });
  //       
  //       console.log("✅ Backend translations loaded:", Object.keys(allTranslations).length, "new texts");
  //     } catch (error) {
  //       console.error("❌ Translations could not be loaded:", error);
  //     }
  //   };
  //   
  //   // İlk yükleme: localStorage'dan geldiği için hemen gösterilir, sonra backend'den güncelle
  //   void loadTranslations();
  //   
  //   // Çeviri uygulandığında backend'den yeniden yükle
  //   let translationDebounceTimer: ReturnType<typeof setTimeout> | null = null;
  //   const handleTranslationApplied = (event: Event) => {
  //     const customEvent = event as CustomEvent;
  //     const { original, translated } = customEvent.detail || {};
  //     
  //     // Eğer event detail'de çeviri varsa, direkt state'e ekle (hızlı güncelleme)
  //     if (original && translated) {
  //       setBackendTranslations((prev) => {
  //         const updated = { ...prev };
  //         if (!updated[original]) {
  //           updated[original] = {};
  //         }
  //         updated[original][language] = translated;
  //         
  //         // localStorage'a da kaydet (kalıcılık için)
  //         try {
  //           localStorage.setItem('backend_translations', JSON.stringify(updated));
  //         } catch (error) {
  //           console.warn("Error saving translations to localStorage:", error);
  //         }
  //         
  //         return updated;
  //       });
  //       console.log(`✅ Translation added to state and saved: "${original}" → "${translated}"`);
  //     }
  //     
  //     // Debounce: Birden fazla event geldiğinde sadece sonuncusunu işle
  //     if (translationDebounceTimer) {
  //       clearTimeout(translationDebounceTimer);
  //     }
  //     translationDebounceTimer = setTimeout(() => {
  //       console.log("🔄 Translation-applied event received, reloading translations from backend...");
  //       void loadTranslations();
  //     }, 1000); // 1 saniye bekle, sonra backend'den yükle
  //   };
  //   
  //   window.addEventListener('translation-applied', handleTranslationApplied);
  //   
  //   // Her 10 saniyede bir güncelle (bot yeni çeviriler eklediğinde) - Daha sık kontrol
  //   const interval = setInterval(() => {
  //     void loadTranslations();
  //   }, 10000); // 30 saniye yerine 10 saniye
  //   
  //   return () => {
  //     clearInterval(interval);
  //     window.removeEventListener('translation-applied', handleTranslationApplied);
  //     if (translationDebounceTimer) {
  //       clearTimeout(translationDebounceTimer);
  //     }
  //   };
  // }, [language]); // language değiştiğinde de yeniden yükle

  // ❌ DEVRE DIŞI BIRAKILDI - DOM'a çeviri uygulama botu durduruldu
  // // Sayfa yüklendiğinde ve çeviriler yüklendiğinde DOM'a uygula
  // useEffect(() => {
  //   const applySavedTranslations = () => {
  //     try {
  //       // localStorage'dan kaydedilmiş çevirileri yükle
  //       const savedTranslations = JSON.parse(localStorage.getItem('manualTranslations') || '{}');
  //       
  //       if (Object.keys(savedTranslations).length === 0 && Object.keys(backendTranslations).length === 0) {
  //         return;
  //       }
  //
  //       console.log(`🔄 Checking ${Object.keys(savedTranslations).length} saved translations and ${Object.keys(backendTranslations).length} backend translations...`);
  //
  //       // DOM'daki tüm text node'ları bul ve çevir
  //       const walker = document.createTreeWalker(
  //         document.body,
  //         NodeFilter.SHOW_TEXT,
  //         {
  //           acceptNode: (node) => {
  //             // Script ve style tag'lerini atla
  //             const parent = node.parentElement;
  //             if (!parent || parent.tagName === 'SCRIPT' || parent.tagName === 'STYLE') {
  //               return NodeFilter.FILTER_REJECT;
  //             }
  //             // Boş text node'ları atla
  //             if (!node.textContent || node.textContent.trim().length === 0) {
  //               return NodeFilter.FILTER_REJECT;
  //             }
  //             // Zaten çevrilmiş olanları atla
  //             if (parent && parent.hasAttribute('data-translated')) {
  //               return NodeFilter.FILTER_REJECT;
  //             }
  //             return NodeFilter.FILTER_ACCEPT;
  //           }
  //         }
  //       );
  //
  //       let node: Node | null;
  //       let appliedCount = 0;
  //
  //       while ((node = walker.nextNode())) {
  //         const text = node.textContent?.trim();
  //         if (!text || text.length === 0) continue;
  //
  //         // Önce localStorage'dan kontrol et
  //         let translation = savedTranslations[text];
  //         
  //         // Eğer localStorage'da yoksa, backend'den kontrol et
  //         if (!translation && backendTranslations[text]?.[language]) {
  //           translation = backendTranslations[text][language];
  //         }
  //
  //         // Çeviri bulunduysa ve orijinal metinden farklıysa uygula
  //         if (translation && translation !== text) {
  //           const parent = node.parentElement;
  //           if (parent && !parent.hasAttribute('data-translated')) {
  //             // Text node'u değiştir
  //             node.textContent = translation;
  //             
  //             // Data attribute ekle
  //             parent.setAttribute('data-translated', 'true');
  //             parent.setAttribute('data-original-text', text);
  //             parent.setAttribute('data-translated-text', translation);
  //             
  //             appliedCount++;
  //           }
  //         }
  //       }
  //
  //       if (appliedCount > 0) {
  //         console.log(`✅ ${appliedCount} translations applied to DOM`);
  //       }
  //     } catch (error) {
  //       console.error("❌ Error applying translations:", error);
  //     }
  //   };
  //
  //   // Sayfa yüklendiğinde bir kez uygula
  //   const timeout = setTimeout(() => {
  //     applySavedTranslations();
  //   }, 1500); // 1.5 saniye bekle (DOM tam yüklensin)
  //
  //   // MutationObserver ile yeni elementler eklendiğinde de uygula
  //   const observer = new MutationObserver(() => {
  //     applySavedTranslations();
  //   });
  //
  //   if (document.body) {
  //     observer.observe(document.body, {
  //       childList: true,
  //       subtree: true,
  //     });
  //   }
  //
  //   return () => {
  //     clearTimeout(timeout);
  //     observer.disconnect();
  //   };
  // }, [backendTranslations, language]); // backendTranslations veya language değiştiğinde tekrar uygula

  const translateFieldOption = (option: string, lang: string): string => {
    // ÖNCE backend'den gelen çeviriyi kontrol et (botun çevirdiği kalıcı çeviriler)
    if (backendTranslations[option]?.[lang]) {
      return backendTranslations[option][lang];
    }
    
    // İngilizce hardcoded değerleri Türkçe'ye çevir (ters çeviri desteği)
    const reverseMap: Record<string, string> = {
      "One Time": "One-time",
      "No": "None",
      "Yes": "Yes",
      "Additional Notes": "Ek Notlar",
      "Notes": "Notlar",
    };
    
    // Eğer İngilizce hardcoded değer varsa, Türkçe'ye çevir
    if (reverseMap[option]) {
      option = reverseMap[option];
      // Türkçe versiyonunu backend'den kontrol et
      if (backendTranslations[option]?.[lang]) {
        return backendTranslations[option][lang];
      }
    }
    
    // Eğer dil Türkçe ise, Türkçe değeri olduğu gibi döndür
    if (lang === "tr") {
      return option;
    }
    
    const translations: Record<string, Record<string, string>> = {
      "Apartment": {
        "en": "Apartment", "fr": "Appartement", "it": "Appartamento", "es": "Apartamento",
        "ar": "شقة", "fa": "آپارتمان", "zh": "公寓", "ja": "アパート", "hi": "अपार्टमेंट", "he": "דירה",
      },
      "Detached House": {
        "en": "Detached House", "fr": "Maison Individuelle", "it": "Casa Indipendente", "es": "Casa Independiente",
        "ar": "منزل منفصل", "fa": "خانه مستقل", "zh": "独立屋", "ja": "一戸建て", "hi": "स्वतंत्र घर", "he": "בית פרטי",
      },
      "Detached": {
        "en": "Detached", "fr": "Individuel", "it": "Indipendente", "es": "Independiente",
        "ar": "منفصل", "fa": "مستقل", "zh": "独立", "ja": "一戸建て", "hi": "स्वतंत्र", "he": "פרטי",
      },
      "Office": {
        "en": "Office", "fr": "Bureau", "it": "Ufficio", "es": "Oficina",
        "ar": "مكتب", "fa": "دفتر", "zh": "办公室", "ja": "オフィス", "hi": "कार्यालय", "he": "משרד",
      },
      "Shop": {
        "en": "Shop", "fr": "Magasin", "it": "Negozio", "es": "Tienda",
        "ar": "متجر", "fa": "فروشگاه", "zh": "商店", "ja": "店", "hi": "दुकान", "he": "חנות",
      },
      "Villa": {
        "en": "Villa", "fr": "Villa", "it": "Villa", "es": "Villa",
        "ar": "فيلا", "fa": "ویلا", "zh": "别墅", "ja": "ヴィラ", "hi": "विला", "he": "וילה",
      },
      "Store": {
        "en": "Store", "fr": "Magasin", "it": "Negozio", "es": "Tienda",
        "ar": "متجر", "fa": "فروشگاه", "zh": "商店", "ja": "店", "hi": "दुकान", "he": "חנות",
      },
      "Warehouse": {
        "en": "Warehouse", "fr": "Entrepôt", "it": "Magazzino", "es": "Almacén",
        "ar": "مستودع", "fa": "انبار", "zh": "仓库", "ja": "倉庫", "hi": "गोदाम", "he": "מחסן",
      },
      "Restaurant": {
        "en": "Restaurant", "fr": "Restaurant", "it": "Ristorante", "es": "Restaurante",
        "ar": "مطعم", "fa": "رستوران", "zh": "餐厅", "ja": "レストラン", "hi": "रेस्तरां", "he": "מסעדה",
      },
      "Site": {
        "en": "Complex", "fr": "Complexe", "it": "Complesso", "es": "Complejo",
        "ar": "مجمع", "fa": "مجتمع", "zh": "综合体", "ja": "複合施設", "hi": "परिसर", "he": "מתחם",
      },
      "Commercial": {
        "en": "Commercial", "fr": "Commercial", "it": "Commerciale", "es": "Comercial",
        "ar": "تجاري", "fa": "تجاری", "zh": "商业", "ja": "商業", "hi": "व्यावसायिक", "he": "מסחרי",
      },
      "Facility": {
        "en": "Facility", "fr": "Installation", "it": "Struttura", "es": "Instalación",
        "ar": "منشأة", "fa": "تسهیلات", "zh": "设施", "ja": "施設", "hi": "सुविधा", "he": "מתקן",
      },
      "Other": {
        "en": "Other", "fr": "Autre", "it": "Altro", "es": "Otro",
        "ar": "أخرى", "fa": "سایر", "zh": "其他", "ja": "その他", "hi": "अन्य", "he": "אחר",
      },
      "Cockroach": {
        "en": "Cockroach", "fr": "Cafard", "it": "Scarafaggio", "es": "Cucaracha",
        "ar": "صرصور", "fa": "سوسک", "zh": "蟑螂", "ja": "ゴキブリ", "hi": "तिलचट्टा", "he": "תיקן",
      },
      "Ant": {
        "en": "Ant", "fr": "Fourmi", "it": "Formica", "es": "Hormiga",
        "ar": "نملة", "fa": "مورچه", "zh": "蚂蚁", "ja": "アリ", "hi": "चींटी", "he": "נמלה",
      },
      "Bedbug": {
        "en": "Bed Bug", "fr": "Punaise de Lit", "it": "Cimice dei Letti", "es": "Chinche",
        "ar": "بق الفراش", "fa": "ساس", "zh": "臭虫", "ja": "トコジラミ", "hi": "बेड बग", "he": "פשפש המיטה",
      },
      "Mouse / Rodent": {
        "en": "Mouse / Rodent", "fr": "Souris / Rongeur", "it": "Topo / Roditore", "es": "Ratón / Roedor",
        "ar": "فأر / قارض", "fa": "موش / جوندگان", "zh": "老鼠/啮齿动物", "ja": "ネズミ/げっ歯類", "hi": "चूहा/कृंतक", "he": "עכבר / מכרסם",
      },
      "Low": {
        "en": "Low", "fr": "Faible", "it": "Basso", "es": "Bajo",
        "ar": "قليل", "fa": "کم", "zh": "低", "ja": "低い", "hi": "कम", "he": "נמוך",
      },
      "Medium": {
        "en": "Medium", "fr": "Moyen", "it": "Medio", "es": "Medio",
        "ar": "متوسط", "fa": "متوسط", "zh": "中等", "ja": "中程度", "hi": "मध्यम", "he": "בינוני",
      },
      "Yüksek": {
        "en": "High", "fr": "Élevé", "it": "Alto", "es": "Alto",
        "ar": "عالي", "fa": "زیاد", "zh": "高", "ja": "高い", "hi": "उच्च", "he": "גבוה",
      },
      "High": {
        "en": "Dense", "fr": "Dense", "it": "Denso", "es": "Denso",
        "ar": "كثيف", "fa": "چگال", "zh": "密集", "ja": "密集", "hi": "घना", "he": "צפוף",
      },
      "General": {
        "en": "General", "fr": "Général", "it": "Generale", "es": "General",
        "ar": "عام", "fa": "عمومی", "zh": "一般", "ja": "一般", "hi": "सामान्य", "he": "כללי",
      },
      "Deep Cleaning": {
        "en": "Deep Cleaning", "fr": "Nettoyage en Profondeur", "it": "Pulizia Profonda", "es": "Limpieza Profunda",
        "ar": "تنظيف عميق", "fa": "نظافت عمیق", "zh": "深度清洁", "ja": "深層清掃", "hi": "गहरी सफाई", "he": "ניקיון עמוק",
      },
      "Pre-Move": {
        "en": "Pre-Move", "fr": "Avant Déménagement", "it": "Pre-Trasloco", "es": "Pre-Mudanza",
        "ar": "قبل الانتقال", "fa": "قبل از نقل مکان", "zh": "搬家前", "ja": "引越し前", "hi": "स्थानांतरण से पहले", "he": "לפני מעבר",
      },
      "Post-Move": {
        "en": "Post-Move", "fr": "Après Déménagement", "it": "Post-Trasloco", "es": "Post-Mudanza",
        "ar": "بعد الانتقال", "fa": "بعد از نقل مکان", "zh": "搬家后", "ja": "引越し後", "hi": "स्थानांतरण के बाद", "he": "אחרי מעבר",
      },
      "Disinfection": {
        "en": "Disinfection", "fr": "Désinfection", "it": "Disinfezione", "es": "Desinfección",
        "ar": "التعقيم", "fa": "ضدعفونی", "zh": "消毒", "ja": "消毒", "hi": "कीटाणुशोधन", "he": "חיטוי",
      },
      "One-time": {
        "en": "One Time", "fr": "Une Fois", "it": "Una Volta", "es": "Una Vez",
        "ar": "مرة واحدة", "fa": "یک بار", "zh": "一次性", "ja": "一回", "hi": "एक बार", "he": "פעם אחת",
      },
      "Weekly": {
        "en": "Weekly", "fr": "Hebdomadaire", "it": "Settimanale", "es": "Semanal",
        "ar": "أسبوعي", "fa": "هفتگی", "zh": "每周", "ja": "週次", "hi": "साप्ताहिक", "he": "שבועי",
      },
      "Bi-weekly": {
        "en": "Every 15 Days", "fr": "Tous les 15 Jours", "it": "Ogni 15 Giorni", "es": "Cada 15 Días",
        "ar": "كل 15 يوم", "fa": "هر 15 روز", "zh": "每15天", "ja": "15日ごと", "hi": "हर 15 दिन", "he": "כל 15 יום",
      },
      "Monthly": {
        "en": "Monthly", "fr": "Mensuel", "it": "Mensile", "es": "Mensual",
        "ar": "شهري", "fa": "ماهانه", "zh": "每月", "ja": "月次", "hi": "मासिक", "he": "חודשי",
      },
      "Yes": {
        "en": "Yes", "fr": "Oui", "it": "Sì", "es": "Sí",
        "ar": "نعم", "fa": "بله", "zh": "有", "ja": "あり", "hi": "हाँ", "he": "כן",
      },
      "Partial": {
        "en": "Partially", "fr": "Partiellement", "it": "Parzialmente", "es": "Parcialmente",
        "ar": "جزئياً", "fa": "تا حدودی", "zh": "部分", "ja": "部分的", "hi": "आंशिक रूप से", "he": "חלקית",
      },
      "None": {
        "en": "No", "fr": "Non", "it": "No", "es": "No",
        "ar": "لا", "fa": "خیر", "zh": "无", "ja": "なし", "hi": "नहीं", "he": "לא",
      },
      "Plaza": {
        "en": "Plaza", "fr": "Place", "it": "Piazza", "es": "Plaza",
        "ar": "ساحة", "fa": "پلازا", "zh": "广场", "ja": "プラザ", "hi": "प्लाजा", "he": "כיכר",
      },
      "Fabric": {
        "en": "Fabric", "fr": "Tissu", "it": "Tessuto", "es": "Tela",
        "ar": "قماش", "fa": "پارچه", "zh": "面料", "ja": "生地", "hi": "कपड़ा", "he": "בד",
      },
      "Leather": {
        "en": "Leather", "fr": "Cuir", "it": "Pelle", "es": "Cuero",
        "ar": "جلد", "fa": "چرم", "zh": "皮革", "ja": "レザー", "hi": "चमड़ा", "he": "עור",
      },
      "Suede": {
        "en": "Suede", "fr": "Daim", "it": "Camoscio", "es": "Ante",
        "ar": "جلد ناعم", "fa": "چرم ناپ", "zh": "麂皮", "ja": "スエード", "hi": "सुएड", "he": "סואד",
      },
      "Velvet": {
        "en": "Velvet", "fr": "Velours", "it": "Velluto", "es": "Terciopelo",
        "ar": "مخمل", "fa": "مخمل", "zh": "天鹅绒", "ja": "ベルベット", "hi": "मखमल", "he": "קטיפה",
      },
      "Microfiber": {
        "en": "Microfiber", "fr": "Microfibre", "it": "Microfibra", "es": "Microfibra",
        "ar": "ألياف دقيقة", "fa": "میکروفایبر", "zh": "超细纤维", "ja": "マイクロファイバー", "hi": "माइक्रोफाइबर", "he": "מיקרו-סיב",
      },
      "Machine": {
        "en": "Machine", "fr": "Machine", "it": "Macchina", "es": "Máquina",
        "ar": "آلة", "fa": "ماشین", "zh": "机器", "ja": "機械", "hi": "मशीन", "he": "מכונה",
      },
      "Hand-woven": {
        "en": "Handwoven", "fr": "Tissé à la Main", "it": "Tessuto a Mano", "es": "Tejido a Mano",
        "ar": "منسوج يدوياً", "fa": "دست‌باف", "zh": "手工编织", "ja": "手織り", "hi": "हाथ से बुना", "he": "ארוג ביד",
      },
      "Shaggy": {
        "en": "Shaggy", "fr": "Épais", "it": "Peloso", "es": "Peludo",
        "ar": "شاغي", "fa": "شگی", "zh": "长毛", "ja": "シャギー", "hi": "शैगी", "he": "שאגי",
      },
      "Wool": {
        "en": "Wool", "fr": "Laine", "it": "Lana", "es": "Lana",
        "ar": "صوف", "fa": "پشم", "zh": "羊毛", "ja": "ウール", "hi": "ऊन", "he": "צמר",
      },
      "Pickup & Delivery": {
        "en": "Pickup and Return", "fr": "Ramassage et Retour", "it": "Ritiro e Consegna", "es": "Recogida y Entrega",
        "ar": "الاستلام والتسليم", "fa": "تحویل و بازگشت", "zh": "取送", "ja": "回収と返却", "hi": "पिकअप और वापसी", "he": "איסוף והחזרה",
      },
      "On-site": {
        "en": "On Site", "fr": "Sur Place", "it": "In Locale", "es": "En el Lugar",
        "ar": "في الموقع", "fa": "در محل", "zh": "现场", "ja": "現地", "hi": "साइट पर", "he": "במקום",
      },
      "Single": {
        "en": "Single", "fr": "Simple", "it": "Singolo", "es": "Individual",
        "ar": "مفرد", "fa": "تک", "zh": "单人", "ja": "シングル", "hi": "सिंगल", "he": "יחיד",
      },
      "Double": {
        "en": "Double", "fr": "Double", "it": "Doppio", "es": "Doble",
        "ar": "مزدوج", "fa": "دو نفره", "zh": "双人", "ja": "ダブル", "hi": "डबल", "he": "זוגי",
      },
      "Queen": {
        "en": "Queen", "fr": "Queen", "it": "Queen", "es": "Queen",
        "ar": "كوين", "fa": "کوئین", "zh": "Queen", "ja": "クイーン", "hi": "क्वीन", "he": "קווין",
      },
      "King": {
        "en": "King", "fr": "King", "it": "King", "es": "King",
        "ar": "كينغ", "fa": "کینگ", "zh": "King", "ja": "キング", "hi": "किंग", "he": "קינג",
      },
      "Baby": {
        "en": "Baby", "fr": "Bébé", "it": "Bambino", "es": "Bebé",
        "ar": "طفل", "fa": "نوزاد", "zh": "婴儿", "ja": "ベビー", "hi": "बेबी", "he": "תינוק",
      },
      "From Inside": {
        "en": "From Inside", "fr": "De l'Intérieur", "it": "Dall'Interno", "es": "Desde el Interior",
        "ar": "من الداخل", "fa": "از داخل", "zh": "从内部", "ja": "内側から", "hi": "अंदर से", "he": "מבפנים",
      },
      "Ladder": {
        "en": "Ladder", "fr": "Échelle", "it": "Scala", "es": "Escalera",
        "ar": "سلم", "fa": "نردبان", "zh": "梯子", "ja": "はしご", "hi": "सीढ़ी", "he": "סולם",
      },
      "Scaffold": {
        "en": "Scaffold", "fr": "Échafaudage", "it": "Impalcatura", "es": "Andamio",
        "ar": "سقالة", "fa": "داربست", "zh": "脚手架", "ja": "足場", "hi": "मचान", "he": "פיגום",
      },
      "Crane / Basket": {
        "en": "Crane / Basket", "fr": "Grue / Panier", "it": "Gru / Cestello", "es": "Grúa / Canasta",
        "ar": "رافعة / سلة", "fa": "جرثقیل / سبد", "zh": "起重机/吊篮", "ja": "クレーン/バスケット", "hi": "क्रेन/टोकरी", "he": "מנוף/סל",
      },
      "Balcony": {
        "en": "Balcony", "fr": "Balcon", "it": "Balcone", "es": "Balcón",
        "ar": "شرفة", "fa": "بالکن", "zh": "阳台", "ja": "バルコニー", "hi": "बालकनी", "he": "מרפסת",
      },
      "Marble": {
        "en": "Marble", "fr": "Marbre", "it": "Marmo", "es": "Mármol",
        "ar": "رخام", "fa": "مرمر", "zh": "大理石", "ja": "大理石", "hi": "संगमरमर", "he": "שיש",
      },
      "Granite": {
        "en": "Granite", "fr": "Granite", "it": "Granito", "es": "Granito",
        "ar": "جرانيت", "fa": "گرانیت", "zh": "花岗岩", "ja": "花崗岩", "hi": "ग्रेनाइट", "he": "גרניט",
      },
      "Travertine": {
        "en": "Travertine", "fr": "Travertin", "it": "Travertino", "es": "Travertino",
        "ar": "ترافرتين", "fa": "تراورتن", "zh": "石灰华", "ja": "トラバーチン", "hi": "ट्रैवर्टाइन", "he": "טרוורטין",
      },
      "Polishing": {
        "en": "Polishing", "fr": "Polissage", "it": "Lucidatura", "es": "Pulido",
        "ar": "تلميع", "fa": "صیقل", "zh": "抛光", "ja": "研磨", "hi": "पॉलिशिंग", "he": "ליטוש",
      },
      "Grinding": {
        "en": "Grinding", "fr": "Meulage", "it": "Smerigliatura", "es": "Molienda",
        "ar": "طحن", "fa": "سایش", "zh": "打磨", "ja": "研削", "hi": "ग्राइंडिंग", "he": "שחיקה",
      },
      "Buffing": {
        "en": "Shining", "fr": "Brillant", "it": "Lucidatura", "es": "Brillante",
        "ar": "تلميع", "fa": "براق", "zh": "抛光", "ja": "光沢", "hi": "चमकाना", "he": "הברקה",
      },
      "Crystallization": {
        "en": "Crystallization", "fr": "Cristallisation", "it": "Cristallizzazione", "es": "Cristalización",
        "ar": "تبلور", "fa": "کریستالیزاسیون", "zh": "结晶", "ja": "結晶化", "hi": "क्रिस्टलीकरण", "he": "גביש",
      },
      "Matte": {
        "en": "Matte", "fr": "Matte", "it": "Opaco", "es": "Mate",
        "ar": "غير لامع", "fa": "مات", "zh": "哑光", "ja": "マット", "hi": "मैट", "he": "מט",
      },
      "Semi-gloss": {
        "en": "Semi-Gloss", "fr": "Semi-Brillant", "it": "Semi-Lucido", "es": "Semi-Brillante",
        "ar": "نصف لامع", "fa": "نیمه براق", "zh": "半光泽", "ja": "セミグロス", "hi": "सेमी-ग्लॉस", "he": "חצי מבריק",
      },
      "Glossy": {
        "en": "Glossy", "fr": "Brillant", "it": "Lucido", "es": "Brillante",
        "ar": "لامع", "fa": "براق", "zh": "光泽", "ja": "光沢", "hi": "चमकदार", "he": "מבריק",
      },
      "Concrete": {
        "en": "Concrete", "fr": "Béton", "it": "Calcestruzzo", "es": "Hormigón",
        "ar": "خرسانة", "fa": "بتن", "zh": "混凝土", "ja": "コンクリート", "hi": "कंक्रीट", "he": "בטון",
      },
      "Plastic": {
        "en": "Plastic", "fr": "Plastique", "it": "Plastica", "es": "Plástico",
        "ar": "بلاستيك", "fa": "پلاستیک", "zh": "塑料", "ja": "プラスチック", "hi": "प्लास्टिक", "he": "פלסטיק",
      },
      "Metal": {
        "en": "Metal", "fr": "Métal", "it": "Metallo", "es": "Metal",
        "ar": "معدن", "fa": "فلز", "zh": "金属", "ja": "金属", "hi": "धातु", "he": "מתכת",
      },
      "Fiberglass": {
        "en": "Fiberglass", "fr": "Fibre de Verre", "it": "Vetroresina", "es": "Fibra de Vidrio",
        "ar": "ألياف زجاجية", "fa": "فیبرگلاس", "zh": "玻璃纤维", "ja": "ガラス繊維", "hi": "फाइबरग्लास", "he": "פיברגלס",
      },
      "Exterior Wash": {
        "en": "Exterior Wash", "fr": "Lavage Extérieur", "it": "Lavaggio Esterno", "es": "Lavado Exterior",
        "ar": "غسيل خارجي", "fa": "شستشوی بیرونی", "zh": "外部清洗", "ja": "外側洗車", "hi": "बाहरी धुलाई", "he": "שטיפה חיצונית",
      },
      "Interior Detail": {
        "en": "Interior Detail", "fr": "Détail Intérieur", "it": "Dettaglio Interno", "es": "Detalle Interior",
        "ar": "تفاصيل داخلية", "fa": "جزئیات داخلی", "zh": "内部细节", "ja": "内装詳細", "hi": "आंतरिक विवरण", "he": "פרט פנימי",
      },
      "Engine Cleaning": {
        "en": "Engine Cleaning", "fr": "Nettoyage du Moteur", "it": "Pulizia Motore", "es": "Limpieza del Motor",
        "ar": "تنظيف المحرك", "fa": "تمیزکاری موتور", "zh": "发动机清洁", "ja": "エンジン清掃", "hi": "इंजन सफाई", "he": "ניקיון מנוע",
      },
      "Wax Polish": {
        "en": "Wax Polish", "fr": "Cire", "it": "Cera", "es": "Cera",
        "ar": "تلميع بالشمع", "fa": "واکس", "zh": "打蜡", "ja": "ワックス", "hi": "वैक्स पॉलिश", "he": "שעווה",
      },
      "Ceramic Coating": {
        "en": "Ceramic Coating", "fr": "Revêtement Céramique", "it": "Rivestimento Ceramico", "es": "Revestimiento Cerámico",
        "ar": "طلاء سيراميكي", "fa": "پوشش سرامیک", "zh": "陶瓷涂层", "ja": "セラミックコーティング", "hi": "सिरेमिक कोटिंग", "he": "ציפוי קרמי",
      },
      "Passenger Car": {
        "en": "Sedan", "fr": "Berline", "it": "Berlina", "es": "Sedán",
        "ar": "سيدان", "fa": "سدان", "zh": "轿车", "ja": "セダン", "hi": "सेडान", "he": "סדאן",
      },
      "SUV": {
        "en": "SUV", "fr": "SUV", "it": "SUV", "es": "SUV",
        "ar": "دفع رباعي", "fa": "شاسی بلند", "zh": "SUV", "ja": "SUV", "hi": "SUV", "he": "SUV",
      },
      "Minivan": {
        "en": "Minivan", "fr": "Monospace", "it": "Monovolume", "es": "Monovolumen",
        "ar": "ميني فان", "fa": "مینی‌ون", "zh": "小型货车", "ja": "ミニバン", "hi": "मिनीवैन", "he": "מיניבוס",
      },
      "Motorcycle": {
        "en": "Motorcycle", "fr": "Moto", "it": "Motocicletta", "es": "Motocicleta",
        "ar": "دراجة نارية", "fa": "موتورسیکل", "zh": "摩托车", "ja": "オートバイ", "hi": "मोटरसाइकिल", "he": "אופנוע",
      },
      "1 Day": {
        "en": "1 Day", "fr": "1 Jour", "it": "1 Giorno", "es": "1 Día",
        "ar": "يوم واحد", "fa": "1 روز", "zh": "1天", "ja": "1日", "hi": "1 दिन", "he": "יום אחד",
      },
      "3 Days": {
        "en": "3 Days", "fr": "3 Jours", "it": "3 Giorni", "es": "3 Días",
        "ar": "3 أيام", "fa": "3 روز", "zh": "3天", "ja": "3日", "hi": "3 दिन", "he": "3 ימים",
      },
      "1 Week": {
        "en": "1 Week", "fr": "1 Semaine", "it": "1 Settimana", "es": "1 Semana",
        "ar": "أسبوع واحد", "fa": "1 هفته", "zh": "1周", "ja": "1週間", "hi": "1 सप्ताह", "he": "שבוע אחד",
      },
      "Longer": {
        "en": "Longer", "fr": "Plus Long", "it": "Più Lungo", "es": "Más Largo",
        "ar": "أطول", "fa": "طولانی‌تر", "zh": "更长", "ja": "それ以上", "hi": "अधिक लंबा", "he": "ארוך יותר",
      },
      "Home Delivery": {
        "en": "Home Delivery", "fr": "Livraison à Domicile", "it": "Consegna a Domicilio", "es": "Entrega a Domicilio",
        "ar": "تسليم منزلي", "fa": "تحویل در منزل", "zh": "送货上门", "ja": "宅配", "hi": "घर पर डिलीवरी", "he": "משלוח הביתה",
      },
      "Pickup from Branch": {
        "en": "Branch Pickup", "fr": "Retrait en Agence", "it": "Ritiro in Filiale", "es": "Recogida en Sucursal",
        "ar": "استلام من الفرع", "fa": "تحویل از شعبه", "zh": "门店自提", "ja": "店舗受取", "hi": "शाखा से पिकअप", "he": "איסוף מסניף",
      },
      "Suit": {
        "en": "Suit", "fr": "Costume", "it": "Abito", "es": "Traje",
        "ar": "بدلة", "fa": "کت و شلوار", "zh": "西装", "ja": "スーツ", "hi": "सूट", "he": "חליפה",
      },
      "Wedding Dress": {
        "en": "Wedding Dress", "fr": "Robe de Mariée", "it": "Abito da Sposa", "es": "Vestido de Novia",
        "ar": "فستان زفاف", "fa": "لباس عروس", "zh": "婚纱", "ja": "ウェディングドレス", "hi": "शादी की पोशाक", "he": "שמלת כלה",
      },
      "Curtain": {
        "en": "Curtain", "fr": "Rideau", "it": "Tenda", "es": "Cortina",
        "ar": "ستارة", "fa": "پرده", "zh": "窗帘", "ja": "カーテン", "hi": "पर्दा", "he": "וילון",
      },
      "Coat": {
        "en": "Coat", "fr": "Manteau", "it": "Cappotto", "es": "Abrigo",
        "ar": "معطف", "fa": "کت", "zh": "外套", "ja": "コート", "hi": "कोट", "he": "מעיל",
      },
      "Delivery to Branch": {
        "en": "Deliver to Branch", "fr": "Livrer à l'Agence", "it": "Consegnare alla Filiale", "es": "Entregar en Sucursal",
        "ar": "تسليم للفرع", "fa": "تحویل به شعبه", "zh": "送至门店", "ja": "店舗へ配送", "hi": "शाखा में डिलीवरी", "he": "משלוח לסניף",
      },
      "Pickup from Address": {
        "en": "Pickup from Address", "fr": "Ramassage à l'Adresse", "it": "Ritiro dall'Indirizzo", "es": "Recogida en Dirección",
        "ar": "استلام من العنوان", "fa": "تحویل از آدرس", "zh": "上门取件", "ja": "住所から回収", "hi": "पते से पिकअप", "he": "איסוף מהכתובת",
      },
      "Tam Zamanlı": {
        "en": "Full-time", "fr": "Temps Plein", "it": "Tempo Pieno", "es": "Tiempo Completo",
        "ar": "دوام كامل", "fa": "تمام وقت", "zh": "全职", "ja": "フルタイム", "hi": "पूर्णकालिक", "he": "משרה מלאה",
      },
      "Yarı Zamanlı": {
        "en": "Part-time", "fr": "Temps Partiel", "it": "Part-time", "es": "Medio Tiempo",
        "ar": "دوام جزئي", "fa": "نیمه وقت", "zh": "兼职", "ja": "パートタイム", "hi": "अंशकालिक", "he": "משרה חלקית",
      },
      "Proje Bazlı": {
        "en": "Project-based", "fr": "Par Projet", "it": "A Progetto", "es": "Por Proyecto",
        "ar": "قائم على المشروع", "fa": "پروژه‌ای", "zh": "项目制", "ja": "プロジェクトベース", "hi": "परियोजना आधारित", "he": "מבוסס פרויקט",
      },
      "Dönemsel": {
        "en": "Seasonal", "fr": "Saisonnier", "it": "Stagionale", "es": "Estacional",
        "ar": "موسمي", "fa": "فصلی", "zh": "季节性", "ja": "季節的", "hi": "मौसमी", "he": "עונתי",
      },
      "Yeni Başlayan": {
        "en": "Beginner", "fr": "Débutant", "it": "Principiante", "es": "Principiante",
        "ar": "مبتدئ", "fa": "تازه کار", "zh": "初学者", "ja": "初心者", "hi": "शुरुआती", "he": "מתחיל",
      },
      "1-3 Yıl": {
        "en": "1-3 Years", "fr": "1-3 Ans", "it": "1-3 Anni", "es": "1-3 Años",
        "ar": "1-3 سنوات", "fa": "1-3 سال", "zh": "1-3年", "ja": "1-3年", "hi": "1-3 वर्ष", "he": "1-3 שנים",
      },
      "3-5 Yıl": {
        "en": "3-5 Years", "fr": "3-5 Ans", "it": "3-5 Anni", "es": "3-5 Años",
        "ar": "3-5 سنوات", "fa": "3-5 سال", "zh": "3-5年", "ja": "3-5年", "hi": "3-5 वर्ष", "he": "3-5 שנים",
      },
      "5+ Yıl": {
        "en": "5+ Years", "fr": "5+ Ans", "it": "5+ Anni", "es": "5+ Años",
        "ar": "5+ سنوات", "fa": "5+ سال", "zh": "5年以上", "ja": "5年以上", "hi": "5+ वर्ष", "he": "5+ שנים",
      },
      "Vardiyalı": {
        "en": "Shift Work", "fr": "Travail par Quart", "it": "Lavoro a Turni", "es": "Trabajo por Turnos",
        "ar": "عمل بنظام الورديات", "fa": "شیفتی", "zh": "轮班工作", "ja": "シフト勤務", "hi": "शिफ्ट कार्य", "he": "עבודה במשמרות",
      },
      "Gece": {
        "en": "Night", "fr": "Nuit", "it": "Notte", "es": "Noche",
        "ar": "ليل", "fa": "شب", "zh": "夜间", "ja": "夜間", "hi": "रात", "he": "לילה",
      },
      "Esnek": {
        "en": "Flexible", "fr": "Flexible", "it": "Flessibile", "es": "Flexible",
        "ar": "مرن", "fa": "انعطاف‌پذیر", "zh": "灵活", "ja": "柔軟", "hi": "लचीला", "he": "גמיש",
      },
      "Brick": {
        "en": "Brick", "fr": "Brique", "it": "Mattone", "es": "Ladrillo",
        "ar": "طوب", "fa": "آجر", "zh": "砖", "ja": "レンガ", "hi": "ईंट", "he": "לבנה",
      },
      "Gazbeton": {
        "en": "Aerated Concrete", "fr": "Béton Cellulaire", "it": "Calcestruzzo Aerato", "es": "Hormigón Celular",
        "ar": "خرسانة خفيفة", "fa": "بتن سبک", "zh": "加气混凝土", "ja": "軽量コンクリート", "hi": "एरेटेड कंक्रीट", "he": "בטון אוורירי",
      },
      "Blok": {
        "en": "Block", "fr": "Bloc", "it": "Blocco", "es": "Bloque",
        "ar": "كتلة", "fa": "بلوک", "zh": "砌块", "ja": "ブロック", "hi": "ब्लॉक", "he": "בלוק",
      },
      "Konut": {
        "en": "Residential", "fr": "Résidentiel", "it": "Residenziale", "es": "Residencial",
        "ar": "سكني", "fa": "مسکونی", "zh": "住宅", "ja": "住宅", "hi": "आवासीय", "he": "מגורים",
      },
      "Endüstriyel": {
        "en": "Industrial", "fr": "Industriel", "it": "Industriale", "es": "Industrial",
        "ar": "صناعي", "fa": "صنعتی", "zh": "工业", "ja": "産業", "hi": "औद्योगिक", "he": "תעשייתי",
      },
      "Peyzaj": {
        "en": "Landscape", "fr": "Paysage", "it": "Paesaggio", "es": "Paisaje",
        "ar": "منظر طبيعي", "fa": "منظر", "zh": "景观", "ja": "ランドスケープ", "hi": "लैंडस्केप", "he": "נוף",
      },
      "Within City": {
        "en": "In-City", "fr": "Intra-ville", "it": "In Città", "es": "Intra-ciudad",
        "ar": "داخل المدينة", "fa": "درون شهری", "zh": "市内", "ja": "市内", "hi": "शहर के अंदर", "he": "בתוך העיר",
      },
      "Airport": {
        "en": "Airport", "fr": "Aéroport", "it": "Aeroporto", "es": "Aeropuerto",
        "ar": "مطار", "fa": "فرودگاه", "zh": "机场", "ja": "空港", "hi": "हवाई अड्डा", "he": "שדה תעופה",
      },
      "Event": {
        "en": "Event", "fr": "Événement", "it": "Evento", "es": "Evento",
        "ar": "حدث", "fa": "رویداد", "zh": "活动", "ja": "イベント", "hi": "कार्यक्रम", "he": "אירוע",
      },
      "Kurumsal": {
        "en": "Corporate", "fr": "Entreprise", "it": "Aziendale", "es": "Corporativo",
        "ar": "شركات", "fa": "شرکتی", "zh": "企业", "ja": "企業", "hi": "कॉर्पोरेट", "he": "ארגוני",
      },
      "İç Cephe": {
        "en": "Interior Facade", "fr": "Façade Intérieure", "it": "Facciata Interna", "es": "Fachada Interior",
        "ar": "الواجهة الداخلية", "fa": "نما داخلی", "zh": "内墙", "ja": "内装", "hi": "आंतरिक मुखौटा", "he": "חזית פנימית",
      },
      "Dış Cephe": {
        "en": "Exterior Facade", "fr": "Façade Extérieure", "it": "Facciata Esterna", "es": "Fachada Exterior",
        "ar": "الواجهة الخارجية", "fa": "نما خارجی", "zh": "外墙", "ja": "外装", "hi": "बाहरी मुखौटा", "he": "חזית חיצונית",
      },
      "Dekoratif": {
        "en": "Decorative", "fr": "Décoratif", "it": "Decorativo", "es": "Decorativo",
        "ar": "زخرفي", "fa": "تزئینی", "zh": "装饰", "ja": "装飾", "hi": "सजावटी", "he": "דקורטיבי",
      },
      "Furniture": {
        "en": "Furniture", "fr": "Mobilier", "it": "Mobili", "es": "Muebles",
        "ar": "أثاث", "fa": "مبلمان", "zh": "家具", "ja": "家具", "hi": "फर्नीचर", "he": "ריהוט",
      },
      "Su Bazlı": {
        "en": "Water-based", "fr": "À Base d'Eau", "it": "Ad Acqua", "es": "Al Agua",
        "ar": "قائم على الماء", "fa": "آب پایه", "zh": "水性", "ja": "水性", "hi": "पानी आधारित", "he": "מבוסס מים",
      },
      "Solvent Bazlı": {
        "en": "Solvent-based", "fr": "À Base de Solvant", "it": "A Solvente", "es": "Al Disolvente",
        "ar": "قائم على المذيب", "fa": "حلال پایه", "zh": "溶剂型", "ja": "溶剤系", "hi": "सॉल्वेंट आधारित", "he": "מבוסס ממס",
      },
      "Epoksi": {
        "en": "Epoxy", "fr": "Époxy", "it": "Epossidico", "es": "Epoxi",
        "ar": "إيبوكسي", "fa": "اپوکسی", "zh": "环氧", "ja": "エポキシ", "hi": "एपॉक्सी", "he": "אפוקסי",
      },
      "Installation": {
        "en": "Assembly", "fr": "Assemblage", "it": "Montaggio", "es": "Ensamblaje",
        "ar": "التجميع", "fa": "مونتاژ", "zh": "组装", "ja": "組み立て", "hi": "असेंबली", "he": "הרכבה",
      },
      "Repair": {
        "en": "Repair", "fr": "Réparation", "it": "Riparazione", "es": "Reparación",
        "ar": "الإصلاح", "fa": "تعمیر", "zh": "维修", "ja": "修理", "hi": "मरम्मत", "he": "תיקון",
      },
      "Lock": {
        "en": "Lock", "fr": "Serrure", "it": "Serratura", "es": "Cerradura",
        "ar": "القفل", "fa": "قفل", "zh": "锁", "ja": "ロック", "hi": "ताला", "he": "מנעול",
      },
      "Adjustment": {
        "en": "Adjustment", "fr": "Réglage", "it": "Regolazione", "es": "Ajuste",
        "ar": "التعديل", "fa": "تنظیم", "zh": "调整", "ja": "調整", "hi": "समायोजन", "he": "התאמה",
      },
      "Acil": {
        "en": "Urgent", "fr": "Urgent", "it": "Urgente", "es": "Urgente",
        "ar": "عاجل", "fa": "فوری", "zh": "紧急", "ja": "緊急", "hi": "तत्काल", "he": "דחוף",
      },
      "48 Saat": {
        "en": "48 Hours", "fr": "48 Heures", "it": "48 Ore", "es": "48 Horas",
        "ar": "48 ساعة", "fa": "48 ساعت", "zh": "48小时", "ja": "48時間", "hi": "48 घंटे", "he": "48 שעות",
      },
      "Schedulable": {
        "en": "Plannable", "fr": "Planifiable", "it": "Pianificabile", "es": "Planificable",
        "ar": "قابل للتخطيط", "fa": "قابل برنامه‌ریزی", "zh": "可计划", "ja": "計画可能", "hi": "योजनाबद्ध", "he": "ניתן לתכנן",
      },
      "Duvar Kağıdı": {
        "en": "Wallpaper", "fr": "Papier Peint", "it": "Carta da Parati", "es": "Papel Tapiz",
        "ar": "ورق الحائط", "fa": "کاغذ دیواری", "zh": "墙纸", "ja": "壁紙", "hi": "वॉलपेपर", "he": "טפט",
      },
    };
    return translations[option]?.[lang] || option;
  };

  // Backend'den gelen fieldsSchema'daki Türkçe metinleri çeviren fonksiyon
  const translateBackendSchema = (schema: FieldDefinition[]): FieldDefinition[] => {
    const turkishToEnglish: Record<string, string> = {
      // Seviye seçenekleri
      "Acemi": "Beginner",
      "Başlangıç": "Beginner",
      "Yeni Başlayan": "Beginner",
      "Orta": "Intermediate",
      "İleri": "Advanced",
      "Uzman": "Professional",
      "Uzman (Expert)": "Expert",
      "Sınav Hazırlık": "Exam Preparation",
      // Label'lar
      "Seviye": "Level",
      "Yaş Grubu": "Age Group",
      "Ders Sıklığı": "Lesson Frequency",
      "Seans Süresi": "Session Duration",
      "Ders Lokasyonu": "Lesson Location",
      "Öğrenci Evi": "Student's Home",
      "Eğitmen Adresi": "Instructor's Address",
      "Kurs Merkezi": "Course Center",
      "Uygun Ortak Nokta": "Suitable Common Point",
      "Tercih Edilen Platform": "Preferred Platform",
      "Ek Notlar": "Additional Notes",
      // Sıklık seçenekleri
      "Haftada 2": "2 Times per Week",
      "Yoğun Program": "Intensive Program",
      "Tek Seferlik": "One-time",
      // Süre seçenekleri
      "45 dk": "45 min",
      "60 dk": "60 min",
      "90 dk": "90 min",
      "120 dk": "120 min",
      "30 dk": "30 min",
      "75 dk": "75 min",
      // Para transferi seçenekleri
      "Banka Havalesi": "Bank Transfer",
      "Banka Havalesi (SWIFT)": "Bank Transfer (SWIFT)",
      "Ekonomik": "Economy",
      "Ekonomik (1-3 gün)": "Economy (1-3 days)",
      "Gönderen": "Sender",
      "Alıcı": "Receiver",
      // İş ilanları seçenekleri
      "Tam Zamanlı": "Full-Time",
      "Yarı Zamanlı": "Part-Time",
      "Proje Bazlı": "Project-Based",
      "Dönemsel": "Seasonal",
      "Günlük": "Daily",
      "Serbest": "Freelance",
      // Deneyim seviyeleri
      "Tecrübeli": "Experienced",
      // Vardiya seçenekleri
      "Gündüz": "Daytime",
      "Gece": "Night",
      "Vardiyalı": "Shift",
      "Esnek": "Flexible",
      "Esnek (Flexible)": "Flexible",
      // Araç seçenekleri
      "Sedan": "Sedan",
      "Araç Sahibi": "Vehicle Owner",
      "Kendi Aracı Var": "Own Vehicle",
      "Araç Gerekli": "Vehicle Required",
      // Paket seçenekleri
      "Döküman": "Document",
      "Paket": "Package",
      "Kargo": "Cargo",
      // Teslimat aciliyeti
      "Hemen": "Immediately",
      "Acil": "Urgent",
      "Normal": "Normal",
      // Deneyim yılları
      "1-3 Yıl": "1-3 Years",
      "3-5 Yıl": "3-5 Years",
      "5+ Yıl": "5+ Years",
      "Yıl": "Years",
      // Vardiya seçenekleri (ek - yazım hatası düzeltmesi)
      "Houseening": "Daytime",
      // Araç tipleri (ek)
      "Minivan": "Minivan",
      "SUV": "SUV",
      "Pickup": "Pickup",
      "Van": "Van",
      // Paket tipleri (ek)
      "Zarf": "Envelope",
      // Hasta durumu
      "Ayakta": "Ambulatory",
      "Yatakta": "Non-Ambulatory",
      "Tekerlekli Sandalye": "Wheelchair",
      // Ekipman ihtiyaçları
      "Kaldırma / Lift": "Lift / Lifting",
      "Oksijen": "Oxygen",
      "Tıbbi Ekipman": "Medical Equipment",
    };

    return schema.map((field) => {
      const translated: FieldDefinition = { ...field };
      
      // Label'ı çevir (case-insensitive ve kısmi eşleşme)
      if (field.label) {
        const labelLower = field.label.trim();
        // Tam eşleşme kontrolü
        if (turkishToEnglish[labelLower]) {
          translated.label = turkishToEnglish[labelLower];
        } else {
          // Kısmi eşleşme kontrolü (içinde geçiyorsa)
          for (const [turkish, english] of Object.entries(turkishToEnglish)) {
            if (labelLower.includes(turkish) || turkish.includes(labelLower)) {
              translated.label = english;
              break;
            }
          }
        }
      }
      
      // Options'ı çevir (case-insensitive ve kısmi eşleşme)
      if (field.options && Array.isArray(field.options)) {
        translated.options = field.options.map((opt) => {
          if (typeof opt === 'string') {
            const optTrimmed = opt.trim();
            // Tam eşleşme kontrolü
            if (turkishToEnglish[optTrimmed]) {
              return turkishToEnglish[optTrimmed];
            }
            // Kısmi eşleşme kontrolü (parantez içindeki metinleri de kontrol et)
            for (const [turkish, english] of Object.entries(turkishToEnglish)) {
              if (optTrimmed.includes(turkish)) {
                // Parantez içindeki metni de çevir
                return optTrimmed.replace(turkish, english);
              }
            }
          }
          return opt;
        });
      }
      
      return translated;
    });
  };

  const fieldDefinitions = useMemo(() => {
    let template: FieldDefinition[] | null = null;
    
    // ÖNCE backend'den gelen fieldsSchema'yı kontrol et
    if (selectedServiceDefinition?.fieldsSchema) {
      try {
        // fieldsSchema string veya obje olabilir
        let parsedSchema: FieldDefinition[] | null = null;
        if (typeof selectedServiceDefinition.fieldsSchema === 'string') {
          parsedSchema = JSON.parse(selectedServiceDefinition.fieldsSchema) as FieldDefinition[];
        } else if (Array.isArray(selectedServiceDefinition.fieldsSchema)) {
          parsedSchema = selectedServiceDefinition.fieldsSchema as FieldDefinition[];
        }
        
        // Eğer geçerli bir array ise, onu kullan ve Türkçe metinleri çevir
        if (parsedSchema && Array.isArray(parsedSchema) && parsedSchema.length > 0) {
          template = translateBackendSchema(parsedSchema);
        }
      } catch (error) {
        console.error("❌ Backend fieldsSchema parse error:", error);
        // Hata varsa fallback'e geç
      }
    }
    
    // Backend'den schema yoksa, frontend template'lerini kullan
    if (!template) {
    // Henüz hizmet seçilmemişse
    if (!selectedServiceSlug) {
        template = getDefaultTemplate(language);
      } else if (selectedCategory === "reklam-dagitim") {
        // Reklam Dağıtım kategorisindeki tüm hizmetler için özel şablon
        template = getReklamDagitimTemplate(language);
      } else {
        // Diğerleri için slug bazlı şablon, yoksa varsayılan
        template = SERVICE_TEMPLATES[selectedServiceSlug] ?? getDefaultTemplate(language);
      }
    }
    
    // TEMİZLİK hizmetleri için, eğer relatedServices veya extraServices yoksa ekle
    if (template && selectedCategory === "temizlik" && selectedServiceSlug) {
      const hasRelatedServices = template.some(f => f.key === "relatedServices" || f.key === "extraServices");
      if (!hasRelatedServices) {
        // Temizlik hizmetine özel ek hizmetler listesi
        const cleaningRelatedServices: FieldDefinition = {
          key: "relatedServices",
          label: "Additional Related Services",
          type: "chips",
          options: [
            "Window Cleaning",
            "Carpet Cleaning",
            "Sofa Cleaning",
            "Mattress Cleaning",
            "Deep Cleaning",
            "Disinfection",
            "Marble Polishing",
            "Pest Control",
          ],
        };
        template = [...template, cleaningRelatedServices];
      }
    }
    
    return template;
  }, [selectedCategory, selectedServiceSlug, language, selectedServiceDefinition]);

  // Hizmet değiştiğinde form state'ini temizle ve yeni hizmet için default değerleri ayarla
  useEffect(() => {
    // Yeni hizmet için default değerleri ayarla
    const newValues: DynamicValues = {};
    
    // Eğer fieldDefinitions varsa, default değerleri ayarla
    if (fieldDefinitions && fieldDefinitions.length > 0) {
      fieldDefinitions.forEach((field) => {
        if (field.defaultValue !== undefined) {
          newValues[field.key] = field.defaultValue;
        }
      });
    }
    
    setDynamicValues(newValues);
  }, [selectedServiceSlug, fieldDefinitions]);
 
  // Para transferi için kur bilgisi
  useEffect(() => {
    const isMoneyTransfer =
      selectedServiceSlug?.includes("para-transferi") || selectedServiceSlug === "para-transferi-1";
    const curr = typeof dynamicValues["currency"] === "string" ? dynamicValues["currency"] : "";
    if (!isMoneyTransfer || !curr) {
      setFxText("");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setFxLoading(true);
        const symbols = ["CAD", "USD", "EUR", "TRY", "GBP"].filter((s) => s !== curr).join(",");
        const url = `https://api.exchangerate.host/latest?base=${encodeURIComponent(curr)}&symbols=${symbols}`;
        const resp = await fetch(url);
        if (!resp.ok) throw new Error("fx fetch failed");
        const data = (await resp.json()) as { rates?: Record<string, number> };
        if (!cancelled) {
          const parts: string[] = [];
          const rates = data.rates ?? {};
          Object.entries(rates).forEach(([k, v]) => {
            if (typeof v === "number" && Number.isFinite(v)) {
              parts.push(`1 ${curr} ≈ ${v.toFixed(4)} ${k}`);
            }
          });
          setFxText(parts.length ? parts.join(" • ") : "");
        }
      } catch {
        if (!cancelled) setFxText("");
      } finally {
        if (!cancelled) setFxLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedServiceSlug, dynamicValues["currency"]]);
  useEffect(() => {
    if (!selectedCategory) {
      return;
    }
    if (fetchedGroupsRef.current.has(selectedCategory)) {
      return;
    }
    fetchedGroupsRef.current.add(selectedCategory);
    const controller = new AbortController();

    async function loadServices() {
      try {
        // CategoryGroup key'ini (TEMIZLIK, TADILAT, etc.) slug'a çevir (temizlik, tadilat, etc.)
        const categorySlugMap: Record<string, string> = {
          TEMIZLIK: "temizlik",
          TADILAT: "tadilat",
          NAKLIYAT: "nakliyat",
          TRANSFER: "transfer",
          TAMIR: "tamirat",
          OZEL_DERS: "ozel-ders",
          ORGANIZASYON: "organizasyon",
          DIGER: "diger",
        };
        const groupSlug = categorySlugMap[selectedCategory] ?? selectedCategory.toLowerCase();
        const langParam = language && language !== "tr" ? `&lang=${language}` : "";
        const response = await fetch(`/api/v1/job-services?group=${encodeURIComponent(groupSlug)}${langParam}`, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(t("admin.priceOffer.errors.servicesNotLoaded"));
        }
        const data: { services?: JobServiceApi[] } = await response.json();
        const apiServices = (data.services ?? []).map((service) => ({
          name: service.name,
          slug: service.slug,
          memberCount: service.memberCount,
        }));
        // API boş liste dönerse fallback'ı kullan
        const finalServices =
          apiServices.length > 0 ? apiServices : (FALLBACK_DATA.services[selectedCategory] ?? []);
        setServicesByGroup((prev) => ({
          ...prev,
          [selectedCategory]: finalServices,
        }));
      } catch (error) {
        // AbortError normal bir cleanup durumudur, loglamaya gerek yok
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
        console.error(t("admin.priceOffer.warnings.serviceListNotLoaded"), error);
        fetchedGroupsRef.current.delete(selectedCategory);
        setServicesByGroup((prev) => {
          if (prev[selectedCategory]) {
            return prev;
          }
          return { ...prev, [selectedCategory]: FALLBACK_DATA.services[selectedCategory] ?? [] };
        });
      }
    }

    void loadServices();
    return () => controller.abort();
  }, [selectedCategory]);

  useEffect(() => {
    // Mevcut değerleri koruyarak sadece yeni alanları ekle
    setDynamicValues((prev) => {
      const updated: DynamicValues = { ...prev };
    fieldDefinitions.forEach((field) => {
        // Eğer alan zaten varsa değerini koru, yoksa varsayılan değer ata
        if (!(field.key in updated)) {
      if (field.type === "checkbox") {
            updated[field.key] = Boolean(field.defaultValue);
      } else if (field.type === "chips") {
            updated[field.key] = Array.isArray(field.defaultValue) ? field.defaultValue : [];
      } else if (field.type === "select") {
            updated[field.key] = field.options?.[0] ?? "";
      } else {
            updated[field.key] = "";
          }
      }
    });
      return updated;
    });
  }, [fieldDefinitions]);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }
    const timer = window.setTimeout(() => setToastMessage(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);


  // Fetch estimated price when service, province, or fields change
  useEffect(() => {
    // Reset price first
      setEstimatedPrice(null);
    
    if (!selectedServiceDefinition?.slug || !formState.address.province) {
      setIsLoadingPrice(false);
      return;
    }

    const controller = new AbortController();
    setIsLoadingPrice(true);
    
    // Debug: Log when price fetch is triggered
    const dynamicValuesStr = JSON.stringify(dynamicValues);
    console.log("🔄 Price fetch triggered:", {
      serviceSlug: selectedServiceDefinition.slug,
      province: formState.address.province,
      dynamicValuesCount: Object.keys(dynamicValues).length,
      dynamicValuesStr: dynamicValuesStr.substring(0, 200), // First 200 chars
    });

    async function fetchEstimatedPrice() {
      try {
        if (!selectedServiceDefinition?.slug) {
          return;
        }
        const url = `/api/v1/service-prices/estimate?serviceSlug=${encodeURIComponent(selectedServiceDefinition.slug)}&province=${encodeURIComponent(formState.address.province)}&fields=${encodeURIComponent(JSON.stringify(dynamicValues))}`;
        console.log("📡 Fetching estimated price from:", url);
        const response = await fetch(url, { signal: controller.signal });
        console.log("✅ Price API response status:", response.status, response.statusText);
          if (response.ok) {
          const responseData = await response.json();
          console.log("Estimated price full response:", responseData);
          console.log("Response type:", typeof responseData);
          console.log("Response is null?", responseData === null);
          
          if (!controller.signal.aborted) {
            // Backend API'si direkt { base, min, max } döndürüyor veya boş obje {}
            // Boş obje ve null kontrolü: Backend null döndürürse res.json({}) yapıyor
            const isEmpty = !responseData || responseData === null || responseData === undefined || 
              (typeof responseData === "object" && Object.keys(responseData).length === 0);
            
            if (isEmpty) {
              console.log("API returned empty object or null, trying fallback price for:", selectedServiceDefinition.slug);
              const fb = FALLBACK_BASE_PRICE[selectedServiceDefinition.slug];
              if (fb) {
                console.log("Using fallback price:", fb);
                setEstimatedPrice({ base: fb });
              } else {
                console.log("No fallback price available, using default 150");
                setEstimatedPrice({ base: 150 });
              }
            } else {
              // API'den obje geldi, fiyat alanlarını kontrol et
              const data = responseData as { min?: number; max?: number; base?: number };
            if (data && (data.base !== undefined || data.min !== undefined || data.max !== undefined)) {
                console.log("✅ Setting estimated price from API:", data);
                console.log("💰 Price details:", {
                  base: data.base,
                  min: data.min,
                  max: data.max,
                  province: formState.address.province,
                  serviceSlug: selectedServiceDefinition.slug,
                });
              setEstimatedPrice(data);
            } else {
                // Fiyat alanları yok, fallback kullan
                console.log("API returned object but no price fields, trying fallback price for:", selectedServiceDefinition.slug);
                const fb = FALLBACK_BASE_PRICE[selectedServiceDefinition.slug];
                if (fb) {
                  console.log("Using fallback price:", fb);
                  setEstimatedPrice({ base: fb });
                } else {
                  console.log("No fallback price available, using default 150");
                  setEstimatedPrice({ base: 150 });
                }
                }
            }
          }
        } else {
          if (!controller.signal.aborted) {
            console.warn("Price estimate API error:", response.status, response.statusText);
            // API hata verdi, fallback price kullan
            const fb = FALLBACK_BASE_PRICE[selectedServiceDefinition.slug];
            if (fb) {
              console.log("Using fallback price after API error:", fb);
              setEstimatedPrice({ base: fb });
            } else {
              console.log("No fallback price available after error, using default 150");
              // En azından bir genel fallback göster
              setEstimatedPrice({ base: 150 });
            }
          }
        }
      } catch (error) {
        if (!controller.signal.aborted && error instanceof Error && error.name !== "AbortError") {
          console.error("Error fetching estimated price:", error);
          // Hata durumunda da fallback price kullan
          if (selectedServiceDefinition?.slug) {
            const fb = FALLBACK_BASE_PRICE[selectedServiceDefinition.slug];
            if (fb) {
              console.log("Using fallback price after error:", fb);
              setEstimatedPrice({ base: fb });
            } else {
              console.log("No fallback price available for:", selectedServiceDefinition.slug, "using default 150");
              // En azından bir genel fallback göster
              setEstimatedPrice({ base: 150 });
            }
          } else {
          setEstimatedPrice(null);
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingPrice(false);
        }
      }
    }

    void fetchEstimatedPrice();
    return () => {
      controller.abort();
    };
  }, [
    selectedServiceDefinition?.slug, 
    formState.address.province, 
    JSON.stringify(dynamicValues) // Direct stringify for dependency - will trigger on any change
  ]);

  const cityOptions = CITY_MAP[formState.address.province] ?? [];
  const neighborhoodOptions = NEIGHBORHOOD_MAP[formState.address.city] ?? [];

  const visibleField = (field: FieldDefinition) => {
    if (!field.showIf) {
        return true;
    }
    const [key, value] = Object.entries(field.showIf)[0];
    return dynamicValues[key] === value;
  };

  const clearShareState = () => {
    if (shareReady) {
      setShareReady(false);
      setShowShareButton(false);
      setLastSubmittedPayload(null);
      setSubmittedRequestId(null);
    }
  };

  const handleDynamicChange = (field: FieldDefinition, value: string | number | boolean | string[]) => {
    clearShareState();
    setDynamicValues((prev) => ({ ...prev, [field.key]: value }));
  };

  const handleChipToggle = (field: FieldDefinition, option: string) => {
    clearShareState();
    const current = Array.isArray(dynamicValues[field.key]) ? (dynamicValues[field.key] as string[]) : [];
    const set = new Set(current);
    if (set.has(option)) {
      set.delete(option);
      } else {
      set.add(option);
    }
    handleDynamicChange(field, Array.from(set));
  };

  const handleFormChange = <Key extends keyof FormState>(key: Key, value: FormState[Key]) => {
    clearShareState();
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddressChange = (key: keyof ReturnType<typeof createInitialAddress>, value: string) => {
    clearShareState();
    setFormState((prev) => ({ ...prev, address: { ...prev.address, [key]: value } }));
  };

  const handleProvinceSelect = (province: string) => {
    const nextCity = (CITY_MAP[province] ?? [])[0] ?? "";
    const nextNeighborhood = nextCity ? (NEIGHBORHOOD_MAP[nextCity] ?? [])[0] ?? "" : "";
    clearShareState();
    setFormState((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        province,
        city: nextCity,
        neighborhood: nextNeighborhood,
      },
    }));
  };

  const handleCitySelect = (city: string) => {
    const nextNeighborhood = (NEIGHBORHOOD_MAP[city] ?? [])[0] ?? "";
    clearShareState();
    setFormState((prev) => ({
        ...prev,
      address: {
        ...prev.address,
        city,
        neighborhood: nextNeighborhood,
      },
    }));
  };

  const resetForm = () => {
    setFormState(createInitialForm());
    setOfferType("get");
    setOfferPrice("150");
    setDynamicValues({});
    setShareReady(false);
    setPendingPayload(null);
    setLastSubmittedPayload(null);
  };

  const formatShareText = (payload: SummaryPayload, requestId: string | null): string => {
    const baseUrl = window.location.origin;
    // URL'yi doğru formatta oluştur
    const requestUrl = requestId && requestId.trim() 
      ? `${baseUrl}/ilan/${encodeURIComponent(String(requestId).trim())}` 
      : "";
    
    const categoryLabel = payload.categoryLabel || payload.categoryId;
    const addressParts = [
      payload.address.street,
      payload.address.neighborhood,
      payload.address.city,
      payload.address.province,
      payload.address.postalCode
    ].filter(Boolean);
    const fullAddress = addressParts.join(", ");
    
    const contactText = payload.contact.preference === "phone" 
      ? `Telefon — ${payload.contact.preferredValue}`
      : `E-posta — ${payload.contact.preferredValue}`;
    
    const offerText = payload.offer.type === "get" 
      ? t("forms.getQuote") 
      : `${t("forms.giveQuote")} — ${payload.offer.price ? `${payload.offer.price} CAD` : ""}`;
    
    // Field detaylarını formatla
    let fieldsText = "";
    if (payload.fields && Object.keys(payload.fields).length > 0) {
      const fieldLines: string[] = [];
      Object.entries(payload.fields).forEach(([key, value]) => {
        if (value === null || value === undefined || value === "" || value === false) {
          return;
        }
        if (Array.isArray(value) && value.length === 0) {
          return;
        }
        const fieldDef = fieldDefinitions.find((f) => f.key === key);
        const label = fieldDef?.label ?? key;
        let displayValue: string;
        if (Array.isArray(value)) {
          displayValue = value.join(", ");
        } else if (typeof value === "boolean") {
          displayValue = value ? t("forms.yes") : t("forms.no");
        } else {
          displayValue = String(value);
        }
        fieldLines.push(`${label}: ${displayValue}`);
      });
      if (fieldLines.length > 0) {
        const workLabel = t("forms.workToBeDone");
        fieldsText = `\n\n${workLabel}:\n` + fieldLines.join("\n");
      }
    }
    
    let priceText = "";
    if (estimatedPrice) {
      if (estimatedPrice.min && estimatedPrice.max) {
        const priceRangeLabel = t("forms.estimatedPriceRange");
        priceText = `\n\n${priceRangeLabel}: $${estimatedPrice.min.toFixed(2)} - $${estimatedPrice.max.toFixed(2)} CAD`;
      } else if (estimatedPrice.base) {
        const priceLabel = t("forms.estimatedPrice");
        priceText = `\n\n${priceLabel}: $${estimatedPrice.base.toFixed(2)} CAD`;
      }
    }
    
    const categoryLabelText = t("forms.category");
    const dateRangeLabel = t("forms.dateRange");
    const timeRangeLabel = t("forms.timeRange");
    const addressLabel = t("forms.address");
    const contactPreferenceLabel = t("forms.contactPreference");
    const quoteTypeLabel = t("forms.quoteType");
    const descriptionLabel = t("forms.description");
    const detailsLabel = t("forms.details");
    
    const shareText = `${payload.serviceName}\n\n` +
      `${categoryLabelText}: ${categoryLabel}\n` +
      `${dateRangeLabel}: ${payload.schedule.dateStart} → ${payload.schedule.dateEnd}\n` +
      `${timeRangeLabel}: ${payload.schedule.timeStart} → ${payload.schedule.timeEnd}\n` +
      `${addressLabel}: ${fullAddress}\n` +
      `${contactPreferenceLabel}: ${contactText}\n` +
      `${quoteTypeLabel}: ${offerText}` +
      fieldsText +
      priceText +
      (payload.adDescription ? `\n\n${descriptionLabel}: ${payload.adDescription}` : "") +
      (requestUrl ? `\n\n${detailsLabel}: ${requestUrl}` : "");
    
    return shareText;
  };

  const buildShareUrl = (platform: string): string => {
    if (!lastSubmittedPayload || !submittedRequestId) {
      console.warn("Cannot build share URL: missing payload or request ID");
      return "";
    }
    
    const baseUrl = window.location.origin;
    // URL'yi doğru formatta oluştur - ID'yi string'e çevir ve encode et
    const requestId = String(submittedRequestId).trim();
    
    // ID'nin geçerli olduğunu kontrol et
    if (!requestId || requestId === "null" || requestId === "undefined") {
      console.error("Invalid request ID:", submittedRequestId);
      return "";
    }
    
    // URL'yi oluştur - path segment'i encode et
    const requestUrl = `${baseUrl}/ilan/${encodeURIComponent(requestId)}`;
    
    // URL'nin geçerli olduğunu kontrol et
    try {
      new URL(requestUrl);
    } catch (e) {
      console.error("Invalid URL format:", requestUrl, e);
      return "";
    }
    
    const shareText = formatShareText(lastSubmittedPayload, submittedRequestId);
    const encodedText = encodeURIComponent(shareText);
    const encodedUrl = encodeURIComponent(requestUrl);
    
    switch (platform) {
      case "facebook":
        // Facebook için sadece URL - meta tag'lerden bilgi çekecek
        // quote parametresi artık desteklenmiyor, sadece u parametresi kullanılıyor
        const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        return facebookUrl;
      case "twitter":
        // Twitter için metin + URL
        return `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;
      case "whatsapp":
        // WhatsApp için tam metin
        return `https://wa.me/?text=${encodedText}`;
      case "instagram":
        // Instagram doesn't support direct sharing via URL, so copy to clipboard
        return "";
      case "tiktok":
        // TikTok doesn't support direct sharing via URL, so copy to clipboard
        return "";
      default:
        return "";
    }
  };

  const handleSocialShare = async (platform: string) => {
    if (!lastSubmittedPayload || !submittedRequestId) {
      setToastMessage(t("forms.noRequestToShare"));
      setTimeout(() => setToastMessage(""), 2200);
      return;
    }

    const shareText = formatShareText(lastSubmittedPayload, submittedRequestId);

    try {
      if (platform === "instagram" || platform === "tiktok") {
        // Instagram ve TikTok için clipboard'a kopyala
        await navigator.clipboard.writeText(shareText);
        setToastMessage(t("messages.shareTextCopied").replace("{platform}", platform === "instagram" ? "Instagram" : "TikTok"));
      } else {
        const shareUrl = buildShareUrl(platform);
        if (shareUrl) {
          window.open(shareUrl, "_blank", "width=600,height=400");
        } else {
          throw new Error(t("forms.couldNotCreateShareUrl"));
        }
      }
    } catch (error) {
      console.error(t("admin.priceOffer.errors.sharingFailed"), error);
      setToastMessage(t("forms.sharingFailed"));
    } finally {
      setTimeout(() => setToastMessage(""), 2400);
    }
  };

  const handleDeleteDraft = () => {
    resetForm();
    setIsPreviewOpen(false);
    setToastMessage(t("forms.draftCleared"));
    setTimeout(() => setToastMessage(""), 2000);
  };
  const confirmSubmission = async () => {
    if (!pendingPayload) {
      return;
    }
    if (!tokens?.accessToken) {
      setToastMessage(t("forms.mustLoginToCreateRequest"));
      setTimeout(() => setToastMessage(""), 2600);
      openAuthModal("login");
      return;
    }
    setIsSubmitting(true);
    try {
      const submissionPayload = {
        ...pendingPayload,
        contact: {
          ...pendingPayload.contact,
          visibility: contactVisibility,
          preferredValue: contactVisibility === "show" ? pendingPayload.contact.preferredValue : "",
          phone: contactVisibility === "show" ? pendingPayload.contact.phone : pendingPayload.contact.phone, // saklı tutuyoruz; backend görünürlükle davranır
          email: contactVisibility === "show" ? pendingPayload.contact.email : pendingPayload.contact.email,
        },
      };
      const response = await fetch("/api/v1/quote-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokens.accessToken}`,
        },
        body: JSON.stringify(submissionPayload),
      });

      if (!response.ok) {
        let errorMessage = t("forms.requestCouldNotBeSent");
        try {
          const data = await response.json();
          if (typeof data?.message === "string" && data.message.trim().length) {
            errorMessage = data.message;
          }
        } catch {
          // ignore parse errors
        }
        if (response.status === 401) {
          setToastMessage(t("messages.sessionExpired"));
          setTimeout(() => setToastMessage(""), 2600);
          openAuthModal("login");
          throw new Error(`${t("forms.requestCouldNotBeSent")}: ${response.status}`);
        }
        throw new Error(`${errorMessage} (HTTP ${response.status})`);
      }

      const responseData = await response.json();
      // ID'yi string olarak al ve doğrula
      const rawId = responseData?.id || responseData?.requestId || null;
      const requestId = rawId ? String(rawId).trim() : null;

      setIsPreviewOpen(false);
      setShareReady(true);
      setLastSubmittedPayload(pendingPayload);
      setSubmittedRequestId(requestId);
      
      setToastMessage(t("messages.requestApproved"));
      // Toast mesajı kaybolduktan sonra paylaş butonunu göster
      setTimeout(() => {
        setToastMessage("");
        setShowShareButton(true);
      }, 2600);
    } catch (error) {
      console.error(error);
      const message =
        error instanceof Error && error.message ? error.message : t("messages.errorSendingRequest");
      setToastMessage(message);
      setTimeout(() => setToastMessage(""), 2600);
    } finally {
      setIsSubmitting(false);
      setPendingPayload(null);
    }
  };

  const payload: SummaryPayload | null = useMemo(() => {
    if (!selectedServiceDefinition) {
      return null;
    }
    return {
      categoryId: selectedCategory,
      categoryLabel: selectedCategoryDefinition?.label ?? null,
      groupSlug: selectedCategory,
      serviceId: selectedServiceDefinition.slug,
      serviceName: translateServiceName(selectedServiceDefinition.name, language),
      serviceLabel: translateServiceName(selectedServiceDefinition.name, language),
      adTitle: formState.title,
      adDescription: formState.description,
      offer: {
        type: offerType,
        price: offerType === "give" ? Number(offerPrice) || null : null,
      },
      schedule: {
        dateStart: formState.dateStart,
        dateEnd: formState.dateEnd,
        timeStart: formState.timeStart,
        timeEnd: formState.timeEnd,
      },
      address: formState.address,
      fields: dynamicValues,
      contact: {
        fullName: formState.fullName,
        phone: formState.phone,
        email: formState.email,
        preference: formState.contactPreference,
        preferredValue: formState.contactPreference === "phone" ? formState.phone : formState.email,
      },
      source: "quote-panel",
    };
  }, [
    selectedCategory,
    selectedCategoryDefinition,
    selectedServiceDefinition,
    offerType,
    offerPrice,
    formState,
    dynamicValues,
  ]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!payload) {
      setToastMessage(t("messages.selectServiceAndFillForm"));
      return;
    }
    if (!isAuthenticated || !tokens?.accessToken) {
      setToastMessage(t("forms.mustLoginToCreateRequest"));
      setTimeout(() => setToastMessage(""), 2600);
      openAuthModal("login");
      return;
    }
    if (offerType === "give" && (!offerPrice || Number(offerPrice) <= 0)) {
      setToastMessage(t("forms.enterValidPrice"));
      return;
    }
    if (formState.contactPreference === "phone" && !formState.phone.trim()) {
      setToastMessage(t("messages.phoneRequired"));
      return;
    }
    if (formState.contactPreference === "email" && !formState.email.trim()) {
      setToastMessage(t("messages.emailRequired"));
      return;
    }

    setPendingPayload(payload);
    setShareReady(false);
    // Önce iletişim tercihi modalını aç
    setContactVisibilityTemp(contactVisibility);
    setIsContactModalOpen(true);
    
    // Preview modal açıldığında fiyat bilgisini fetch et
    if (payload && selectedServiceDefinition?.slug && formState.address.province) {
      const fetchPriceForPreview = async () => {
        try {
          setIsLoadingPrice(true);
          const url = `/api/v1/service-prices/estimate?serviceSlug=${encodeURIComponent(selectedServiceDefinition.slug)}&province=${encodeURIComponent(formState.address.province)}&fields=${encodeURIComponent(JSON.stringify(dynamicValues))}`;
          const response = await fetch(url);
          if (response.ok) {
            const data = (await response.json()) as { min?: number; max?: number; base?: number };
            // Boş obje veya hiç fiyat yoksa null set et
            if (data && (data.base !== undefined || data.min !== undefined || data.max !== undefined)) {
              setEstimatedPrice(data);
            } else {
              setEstimatedPrice(null);
            }
          } else {
            setEstimatedPrice(null);
          }
        } catch (error) {
          console.error("Error fetching estimated price for preview:", error);
          setEstimatedPrice(null);
        } finally {
          setIsLoadingPrice(false);
        }
      };
      void fetchPriceForPreview();
    }
  };

  useEffect(() => {
    if (selectedServiceDefinition?.name) {
      // Hizmet adını seçili dile göre çevir
      const nextTitle = translateServiceName(selectedServiceDefinition.name, language);
      setFormState((prev) => (prev.title === nextTitle ? prev : { ...prev, title: nextTitle }));
    }
  }, [selectedServiceDefinition, language]);

        return (
    <div className="price-offer-page">
      <header className="price-offer-header" style={{ position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 20px", backgroundColor: "#fff", borderBottom: "1px solid #e2e8f0" }}>
          <div className="language-selector--mobile-compact">
            <LanguageSelector reverse={true} />
          </div>
          <a href="/" className="logo" style={{ position: "absolute", left: "50%", transform: "translateX(-44%)", display: "flex", alignItems: "center", gap: "12px" }}>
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
        <nav className="price-offer-nav">
          <ul className="nav-categories" aria-label={t("categoryPage.serviceCategories")}>
            {topCategoryLinks.map((item) => {
              const iconKey = pathToServiceIconKey[item.href];
              const icon = iconKey ? serviceIcons[iconKey] : null;
              const color = serviceIconColors[item.href] || "#6366F1";
              const isActive = typeof window !== "undefined" && window.location.pathname === item.href;
              
              return (
                <li key={item.href}>
                  <a 
                    href={item.href} 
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
                    <div className="service-name">{item.label}</div>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="nav-links nav-links--compact">
            <a className="btn-offer" href="/fiyat-teklifi">
              {t("forms.getQuote")}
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
      {isAuthenticated ? (
        <div key="price-offer-authenticated" className="price-offer-columns">
          <aside className="column column--menu">
            <nav>
              <ul>
                {categories.map((category) => (
                  <li key={category.key}>
                    <button
                      type="button"
                      className={classNames("menu-item", selectedCategory === category.key && "active")}
                      onClick={() => setSelectedCategory(category.key)}
                    >
                      <span className="icon" aria-hidden>
                        {category.icon}
                      </span>
                      <span className="name">{translateCategoryLabel(category.label, language)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <section className="column column--services">
            <h2 key="services-heading">{language === "tr" ? "Hizmet" : "Service"}</h2>
            <div className="service-list">
              {servicesForCategory.map((service) => {
                const translatedName = translateServiceName(service.name, language);
                return (
                <button
                  key={service.slug}
                  type="button"
                  className={classNames("service-pill", selectedServiceSlug === service.slug && "service-pill--active")}
                  onClick={() => setSelectedServiceSlug(service.slug)}
                >
                  <span className="service-pill__name">{translatedName}</span>
                </button>
                );
              })}
              {!servicesForCategory.length ? <div className="empty">{t("forms.noServicesRegistered")}</div> : null}
            </div>
          </section>

        <section key={`price-offer-form-section-${isAuthenticated ? 'auth' : 'guest'}`} className="column column--form">
          {/* Servis Arama Motoru */}
          <div key={`price-offer-search-wrapper-${isAuthenticated ? 'auth' : 'guest'}`} className="service-search-wrapper">
            <div className="service-search-bar">
              <input
                type="text"
                className="service-search-input"
                placeholder={t("forms.searchServicePlaceholder")}
                value={serviceSearchValue}
                onChange={(e) => {
                  setServiceSearchValue(e.target.value);
                  setShowServiceSearch(true);
                }}
                onFocus={() => setShowServiceSearch(true)}
                onBlur={() => {
                  // Blur event'ini geciktirerek tıklama işleminin tamamlanmasını sağla
                  setTimeout(() => setShowServiceSearch(false), 200);
                }}
              />
              <span className="service-search-icon" aria-hidden="true">
                🔍
              </span>
            </div>
            {showServiceSearch && filteredServices.length > 0 && (
              <div className="service-search-results">
                {filteredServices.map((service) => (
                  <button
                    key={`${service.categoryKey}-${service.slug}`}
                    type="button"
                    className="service-search-result-item"
                    onClick={() => {
                      setSelectedCategory(service.categoryKey as CategoryKey);
                      setSelectedServiceSlug(service.slug);
                      setServiceSearchValue("");
                      setShowServiceSearch(false);
                      // Form bölümüne scroll et
                      setTimeout(() => {
                        const formSection = document.querySelector(".column--form");
                        if (formSection) {
                          formSection.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                      }, 100);
                    }}
                  >
                    <span className="service-search-result-name">{translateServiceName(service.name, language)}</span>
                    <span className="service-search-result-category">{service.category}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          {selectedServiceDefinition ? (
            <form key={`price-offer-form-${isAuthenticated ? 'auth' : 'guest'}`} className="offer-form" onSubmit={handleSubmit}>
              <section className="form-section general-info">
                <h3>{t("forms.generalInformation")}</h3>
                <div className="grid">
                  <div className="field span-12">
                    <label>{t("forms.adTitle")}</label>
                    <input value={translateServiceName(formState.title, language)} readOnly placeholder={t("forms.selectedService")} />
          </div>
                  <div className="field span-12">
                    <label>{t("forms.detailedDescription")}</label>
                    <textarea
                      value={formState.description}
                      onChange={(event) => handleFormChange("description", event.target.value)}
                      placeholder={t("forms.expectationsPlaceholder")}
                    />
                  </div>
                </div>
              </section>

              <section className="form-section">
                <h3>{t("forms.serviceSpecificInformation")}</h3>
                <div className="grid">
                  {fieldDefinitions.map((field) => {
                    if (!visibleField(field)) {
                      return null;
                    }
                    const value = dynamicValues[field.key];
                    if (field.type === "text") {
        return (
                        <div key={field.key} className="field span-4">
                          <label>
                            {translateFieldLabel(field.label, language)}
                            {field.required ? " *" : ""}
                          </label>
              <input
                            value={typeof value === "string" ? value : ""}
                            onChange={(event) => handleDynamicChange(field, event.target.value)}
                            required={field.required}
                          />
                        </div>
                      );
                    }
                    if (field.type === "number") {
                      const numericValue =
                        typeof value === "number"
                          ? value
                          : typeof value === "string" && value.trim().length
                            ? Number(value)
                            : undefined;
                      const showFxHint =
                        field.key === "amount" &&
                        (selectedServiceSlug?.includes("para-transferi") || selectedServiceSlug === "para-transferi-1");

                      const showFlyerCostHint =
                        selectedCategory === "reklam-dagitim" && field.key === "quantity" && typeof numericValue === "number" && numericValue > 0;

                      let flyerCostText = "";
                      if (showFlyerCostHint) {
                        const minCost = (numericValue * 0.10).toFixed(2);
                        const maxCost = (numericValue * 0.20).toFixed(2);
                        flyerCostText = t("forms.estimatedDistributionCost").replace("{minCost}", minCost).replace("{maxCost}", maxCost);
                      }

                      return (
                        <div key={field.key} className="field span-4">
                          <label>
                            {translateFieldLabel(field.label, language)}
                            {field.required ? " *" : ""}
                          </label>
                          <input
                            type="number"
                            min={field.min}
                            max={field.max}
                            value={typeof value === "number" || typeof value === "string" ? String(value) : ""}
                            onChange={(event) => handleDynamicChange(field, event.target.value)}
                            required={field.required}
                          />
                          {showFxHint ? (
                            <small style={{ display: "block", marginTop: 6, color: "#475569" }}>
                              {fxLoading ? t("forms.fetchingExchangeRate") : fxText || t("forms.realTimeExchangeRate")}
                            </small>
                          ) : null}
                          {showFlyerCostHint ? (
                            <small style={{ display: "block", marginTop: 6, color: "#15803d", fontWeight: 600 }}>
                              {flyerCostText}
                            </small>
                          ) : null}
                        </div>
                      );
                    }
                    if (field.type === "select") {
                      return (
                        <div key={field.key} className="field span-4">
                    <label>
                            {translateFieldLabel(field.label, language)}
                            {field.required ? " *" : ""}
                          </label>
                      <select
                            value={typeof value === "string" ? value : ""}
                            onChange={(event) => handleDynamicChange(field, event.target.value)}
                            required={field.required}
                          >
                            {(field.options ?? []).map((option) => (
                              <option key={option} value={option}>
                                {translateFieldOption(option, language)}
                              </option>
                            ))}
                      </select>
                        </div>
                      );
                    }
                    if (field.type === "checkbox") {
                      return (
                        <div key={field.key} className="field span-4 checkbox-field">
                          <label>
                            <input
                              type="checkbox"
                              checked={Boolean(value)}
                              onChange={(event) => handleDynamicChange(field, event.target.checked)}
                            />
                            {translateFieldLabel(field.label, language)}
                    </label>
                  </div>
                      );
                    }
                    if (field.type === "chips") {
                      const current = Array.isArray(value) ? value : [];
                      return (
                        <div key={field.key} className="field span-12">
                          <label>{translateFieldLabel(field.label, language)}</label>
                          <div className="chip-list">
                            {(field.options ?? []).map((option) => (
                <button
                                key={option}
                  type="button"
                                className={classNames("chip", current.includes(option) && "active")}
                                onClick={() => handleChipToggle(field, option)}
                              >
                                {translateFieldOption(option, language)}
                </button>
              ))}
            </div>
          </div>
        );
                    }
                    return null;
                  })}
          </div>
              </section>

              <section className="form-section">
                <h3>{t("forms.dateAndAddress")}</h3>
                <div className="grid">
                  <div className="field span-3">
                    <label>{t("forms.startDate")}</label>
                <input
                  type="date"
                      value={formState.dateStart}
                      onChange={(event) => handleFormChange("dateStart", event.target.value)}
                  required
                />
              </div>
                  <div className="field span-3">
                    <label>{t("forms.endDate")}</label>
                <input
                  type="date"
                      value={formState.dateEnd}
                      onChange={(event) => handleFormChange("dateEnd", event.target.value)}
                  required
                />
              </div>
                  <div className="field span-3">
                    <label>{t("forms.startTime")}</label>
                <input
                      type="time"
                      value={formState.timeStart}
                      onChange={(event) => handleFormChange("timeStart", event.target.value)}
                  required
                    />
              </div>
                  <div className="field span-3">
                    <label>{t("forms.endTime")}</label>
                <input
                      type="time"
                      value={formState.timeEnd}
                      onChange={(event) => handleFormChange("timeEnd", event.target.value)}
                  required
                />
              </div>
                </div>
                <div className="grid address-grid">
                  <div className="field">
                    <label>{t("forms.province")}</label>
                    <select value={formState.address.province} onChange={(event) => handleProvinceSelect(event.target.value)} required>
                      <option value="">{t("forms.allProvinces")}</option>
                      {PROVINCES.map((province) => (
                        <option key={province} value={province}>
                          {province}
                        </option>
                      ))}
                    </select>
            </div>
                  <div className="field">
                    <label>{t("forms.city")}</label>
                    <select value={formState.address.city} onChange={(event) => handleCitySelect(event.target.value)} required>
                      <option value="">{t("forms.allCities")}</option>
                      {cityOptions.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>{t("forms.neighborhood")}</label>
                <select
                      value={formState.address.neighborhood}
                      onChange={(event) => handleAddressChange("neighborhood", event.target.value)}
                    >
                      <option value="">{t("forms.allNeighborhoods")}</option>
                      {neighborhoodOptions.map((neighborhood) => (
                        <option key={neighborhood} value={neighborhood}>
                          {neighborhood}
                    </option>
                  ))}
                </select>
              </div>
                  <div className="field postal-field">
                    <label>{t("forms.postalCode")}</label>
                <input
                      value={formState.address.postalCode}
                      onChange={(event) => handleAddressChange("postalCode", event.target.value)}
                      placeholder={t("forms.postalCodePlaceholder")}
                />
              </div>
                  <div className="field span-12">
                    <label>{t("forms.streetAddress")}</label>
                <input
                      value={formState.address.street}
                      onChange={(event) => handleAddressChange("street", event.target.value)}
                      placeholder={t("forms.streetAddressPlaceholder")}
                  required
                />
              </div>
                </div>
                {/* Ortalama Maliyet Fiyat Bilgisi - Province seçildiğinde göster */}
                {formState.address.province && selectedServiceDefinition?.slug && (
                  <div className="estimated-price-info" style={{ 
                    marginTop: "16px", 
                    padding: "12px 16px", 
                    background: "#e0f2fe", 
                    borderRadius: "8px",
                    border: "1px solid #0ea5e9"
                  }}>
                    {isLoadingPrice ? (
                      <div style={{ color: "#0369a1", fontSize: "14px" }}>
                        {t("forms.loadingPriceSuggestion") || "Loading price suggestion..."}
                      </div>
                    ) : estimatedPrice ? (
                      <div>
                        <div style={{ fontWeight: "600", color: "#0369a1", marginBottom: "4px", fontSize: "14px" }}>
                          {t("forms.estimatedPriceRange") || "Estimated Price Range"} ({formState.address.province})
                        </div>
                        {estimatedPrice.min !== undefined && estimatedPrice.max !== undefined ? (
                          <div style={{ color: "#075985", fontSize: "16px", fontWeight: "700" }}>
                            {estimatedPrice.min.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2, style: "currency", currency: "CAD" })} - {estimatedPrice.max.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2, style: "currency", currency: "CAD" })}
                          </div>
                        ) : estimatedPrice.base !== undefined ? (
                          <div style={{ color: "#075985", fontSize: "16px", fontWeight: "700" }}>
                            {(t("forms.averageLabel") === "forms.averageLabel" ? "Average" : t("forms.averageLabel"))}: {estimatedPrice.base.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2, style: "currency", currency: "CAD" })}
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <div style={{ color: "#64748b", fontSize: "14px", fontStyle: "italic" }}>
                        {t("forms.noPriceDataAvailable") || "Price information not available for this service and province."}
                      </div>
                    )}
                  </div>
                )}
              </section>

              <section key={`price-offer-contact-section-${isAuthenticated ? 'auth' : 'guest'}`} className="form-section">
                <h3>{t("forms.contactAndQuote")}</h3>
                <div key={`price-offer-contact-grid-${isAuthenticated ? 'auth' : 'guest'}`} className="grid">
                  <div key={`price-offer-fullname-field-${isAuthenticated ? 'auth' : 'guest'}`} className="field span-4">
                    <label>{t("forms.fullName")}</label>
                <input
                      key={`price-offer-fullname-input-${isAuthenticated ? 'auth' : 'guest'}`}
                      id={`price-offer-fullname-input-${isAuthenticated ? 'auth' : 'guest'}`}
                      name="fullName"
                      data-component="form-input"
                      data-field="fullName"
                      data-page="price-offer"
                      data-auth={isAuthenticated ? 'true' : 'false'}
                      value={formState.fullName}
                      onChange={(event) => handleFormChange("fullName", event.target.value)}
                  required
                />
              </div>
                  <div className="field span-4">
                    <label>{t("forms.phone")}</label>
                <input
                      value={formState.phone}
                      onChange={(event) => handleFormChange("phone", event.target.value)}
                      required={formState.contactPreference === "phone"}
                />
              </div>
                  <div className="field span-4">
                    <label>{t("forms.email")}</label>
                <input
                  type="email"
                      value={formState.email}
                      onChange={(event) => handleFormChange("email", event.target.value)}
                      required={formState.contactPreference === "email"}
                />
              </div>
              </div>

                <div className="offer-toggle">
                  <label className={classNames("offer-chip", offerType === "get" && "active")}>
                    <input type="radio" name="offerType" value="get" checked={offerType === "get"} onChange={() => setOfferType("get")} />
                    {t("forms.getQuote")}
                  </label>
                  <label className={classNames("offer-chip", offerType === "give" && "active")}>
                    <input type="radio" name="offerType" value="give" checked={offerType === "give"} onChange={() => setOfferType("give")} />
                    {t("forms.giveQuote")}
                  </label>
                  {/* İletişim Tercihi kaldırıldı; önizleme penceresinde göster/gizle seçimi yapılacak */}
                  {offerType === "give" ? (
                    <div className="price-input">
                      <label>{t("forms.yourPrice")}</label>
                <input
                        type="number"
                        min="0"
                        value={offerPrice}
                        onChange={(event) => setOfferPrice(event.target.value)}
                        placeholder={t("forms.pricePlaceholder")}
                  required
                />
                      {estimatedPrice && (estimatedPrice.base !== undefined || (estimatedPrice.min !== undefined && estimatedPrice.max !== undefined)) ? (
                        <div className="price-suggestion">
                          <span className="price-suggestion__label">
                            {t("forms.estimatedPrice")}
                            {formState.address.province ? ` (${formState.address.province})` : ""}
                            :
                          </span>
                          {estimatedPrice.min !== undefined && estimatedPrice.max !== undefined ? (
                            <span className="price-suggestion__range">
                              {estimatedPrice.min.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2, style: "currency", currency: "CAD" })} - {estimatedPrice.max.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2, style: "currency", currency: "CAD" })}
                            </span>
                          ) : estimatedPrice.base !== undefined ? (
                            <span className="price-suggestion__base">
                              {(t("forms.average") === "forms.average" ? "Average" : t("forms.average"))}: {estimatedPrice.base.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2, style: "currency", currency: "CAD" })}
                            </span>
                          ) : null}
                        </div>
                      ) : isLoadingPrice ? (
                        <div className="price-suggestion">
                          <span className="price-suggestion__loading">{t("forms.loadingPriceSuggestion") || "Loading price suggestion..."}</span>
                        </div>
                      ) : null}
              </div>
                ) : null}
            </div>
              </section>

              <footer className="form-footer">
                <button type="submit" className="btn-primary" disabled={!selectedServiceDefinition}>
                  {t("forms.sendRequest")}
                  </button>
              </footer>
            </form>
          ) : (
            <div className="placeholder">
              <div className="placeholder-card">{t("forms.pleaseSelectService")}</div>
            </div>
          )}
        </section>
      </div>
    ) : (
      <div className="price-offer-guest">
        <div className="price-offer-guest__card">
          <h2>{t("forms.mustLoginToCreateRequest")}</h2>
          <p>
            {t("forms.loginDescription")}
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              openAuthModal("login");
            }}
          >
            {t("forms.logIn")}
          </button>
        </div>
      </div>
    )}
      {/* İletişim tercihi modali */}
      {isContactModalOpen && pendingPayload ? (
        <div className="preview-modal">
          <div className="preview-modal__backdrop" onClick={() => setIsContactModalOpen(false)} />
          <div
            className="preview-modal__content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contactChoiceTitle"
            style={{ fontSize: "45%", width: "45%", maxWidth: "70rem" }}
          >
            <header className="preview-modal__header">
              <div className="preview-modal__brand" aria-label="Canadawork.ca">
                <span className="brand-logo__icon" aria-hidden="true">📞</span>
                <span className="brand-logo__text">Canadawork.ca</span>
              </div>
              <div className="preview-modal__title">
                <h3 id="contactChoiceTitle" style={{ color: "#000000" }}>
                  {(t("forms.showContactInformation") === "forms.showContactInformation" ? "Show Contact Information" : t("forms.showContactInformation"))}
                </h3>
                <p style={{ color: "#000000" }}>
                  {(t("forms.chooseContactVisibility") === "forms.chooseContactVisibility" ? "Choose whether to show or hide your contact information" : t("forms.chooseContactVisibility"))}
                </p>
              </div>
            </header>
                <div className="preview-modal__body">
              <dl>
                <div className="preview-modal__item">
                  <dt style={{ color: "#000000" }}>{(t("forms.yourChoice") === "forms.yourChoice" ? "Your Choice" : t("forms.yourChoice"))}</dt>
                  <dd>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "6px 10px",
                          borderRadius: 8,
                          background: contactVisibilityTemp === "show" ? "rgba(16,185,129,0.15)" : "transparent",
                          color: contactVisibilityTemp === "show" ? "#065f46" : "#111827",
                          border: contactVisibilityTemp === "show" ? "1px solid rgba(16,185,129,0.35)" : "1px solid #e5e7eb",
                          cursor: "pointer",
                          fontSize: "103%",
                        }}
                      >
                        <input
                          type="radio"
                          name="contactVisibilityTemp"
                          checked={contactVisibilityTemp === "show"}
                          onChange={() => setContactVisibilityTemp("show")}
                        />
                        {(t("forms.show") === "forms.show" ? "Show" : t("forms.show"))}
                      </label>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "6px 10px",
                          borderRadius: 8,
                          background: contactVisibilityTemp === "hide" ? "rgba(239,68,68,0.15)" : "transparent",
                          color: contactVisibilityTemp === "hide" ? "#7f1d1d" : "#111827",
                          border: contactVisibilityTemp === "hide" ? "1px solid rgba(239,68,68,0.35)" : "1px solid #e5e7eb",
                          cursor: "pointer",
                          fontSize: "103%",
                        }}
                      >
                        <input
                          type="radio"
                          name="contactVisibilityTemp"
                          checked={contactVisibilityTemp === "hide"}
                          onChange={() => setContactVisibilityTemp("hide")}
                        />
                        {(t("forms.hide") === "forms.hide" ? "Hide" : t("forms.hide"))}
                      </label>
                    </div>
                    <small style={{ display: "block", marginTop: 8, color: "#111827", fontWeight: 700, fontSize: "110%" }}>
                      {contactVisibilityTemp === "show"
                        ? (t("forms.showContactInfoDescription") === "forms.showContactInfoDescription" ? "Your contact information will be visible to service providers" : t("forms.showContactInfoDescription"))
                        : (t("forms.hideContactInfoDescription") === "forms.hideContactInfoDescription" ? "Your contact information will be hidden from service providers" : t("forms.hideContactInfoDescription"))}
                    </small>
                  </dd>
                </div>
              </dl>
            </div>
            <footer className="preview-modal__actions">
              <button type="button" className="btn-ghost" onClick={() => setIsContactModalOpen(false)}>
                {t("common.cancel")}
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setContactVisibility(contactVisibilityTemp);
                  setIsContactModalOpen(false);
                  // pendingPayload zaten handleSubmit'te set edildi, sadece modal'ı aç
                  if (pendingPayload) {
                  setIsPreviewOpen(true);
                  } else {
                    console.error("pendingPayload is null, cannot open preview modal");
                    setToastMessage(t("forms.errorPreparingPreview"));
                  }
                }}
              >
                {(t("forms.continue") === "forms.continue" ? "Continue" : t("forms.continue"))}
              </button>
            </footer>
          </div>
        </div>
      ) : null}
      {isPreviewOpen && pendingPayload ? (
        <div className="preview-modal">
          <div className="preview-modal__backdrop" onClick={() => setIsPreviewOpen(false)} />
          <div className="preview-modal__content" role="dialog" aria-modal="true" aria-labelledby="previewModalTitle">
            <header className="preview-modal__header">
              <div className="preview-modal__brand" aria-label="Canadawork.ca">
                <span className="brand-logo__icon" aria-hidden="true">🔍</span>
                <span className="brand-logo__text">Canadawork.ca</span>
              </div>
              <div className="preview-modal__title">
                <h3 id="previewModalTitle">
                  {(t("forms.confirmRequest") === "forms.confirmRequest" ? "Confirm Request" : t("forms.confirmRequest"))}
                </h3>
                <p>
                  {(t("forms.reviewRequestBeforeSending") === "forms.reviewRequestBeforeSending" 
                    ? "You can review your request one last time before sending." 
                    : t("forms.reviewRequestBeforeSending"))}
                </p>
              </div>
            </header>
            {(() => {
              const categoryGroup = (selectedCategory ?? pendingPayload.categoryId) as CategoryGroup | undefined;
              let categoryLabel = "";
              if (categoryGroup && CATEGORY_GROUP_LABEL_MAP[categoryGroup as CategoryGroup]) {
                const translatedLabel = getCategoryLabel(categoryGroup as CategoryGroup, t);
                // Eğer çeviri "categories.undefined" veya çevrilmemiş bir key dönerse, fallback kullan
                if (translatedLabel && !translatedLabel.includes("categories.") && !translatedLabel.includes("undefined")) {
                  categoryLabel = translatedLabel;
                } else {
                  categoryLabel = CATEGORY_GROUP_LABEL_MAP[categoryGroup as CategoryGroup] || pendingPayload.categoryLabel || "Unknown Category";
                }
              } else {
                // Fallback if category is undefined or not found
                categoryLabel = pendingPayload.categoryLabel || "Unknown Category";
              }
              return (
                <div className="preview-modal__body">
                  <dl>
                    <div className="preview-modal__item">
                      <dt>{(t("forms.service") === "forms.service" ? "Service" : t("forms.service"))}</dt>
                      <dd>{pendingPayload.serviceName}</dd>
                    </div>
                    <div className="preview-modal__item">
                      <dt>{(t("forms.category") === "forms.category" ? "Category" : t("forms.category"))}</dt>
                      <dd>{categoryLabel || t("common.unknown")}</dd>
                    </div>
                    <div className="preview-modal__item">
                      <dt>{(t("forms.dateRange") === "forms.dateRange" ? "Date Range" : t("forms.dateRange"))}</dt>
                      <dd>
                        {pendingPayload.schedule.dateStart} → {pendingPayload.schedule.dateEnd}
                      </dd>
                    </div>
                    <div className="preview-modal__item">
                      <dt>{(t("forms.timeRange") === "forms.timeRange" ? "Time Range" : t("forms.timeRange"))}</dt>
                      <dd>
                        {pendingPayload.schedule.timeStart} → {pendingPayload.schedule.timeEnd}
                      </dd>
                    </div>
                    <div className="preview-modal__item preview-modal__item--wide">
                      <dt>{(t("forms.address") === "forms.address" ? "Address" : t("forms.address"))}</dt>
                      <dd>
                        {pendingPayload.address.street ? `${pendingPayload.address.street}, ` : ""}
                        {pendingPayload.address.neighborhood ? `${pendingPayload.address.neighborhood}, ` : ""}
                        {pendingPayload.address.city}, {pendingPayload.address.province} {pendingPayload.address.postalCode}
                      </dd>
                    </div>
                    <div className="preview-modal__item">
                      <dt>{(t("forms.contactInformation") === "forms.contactInformation" ? "Contact Information" : t("forms.contactInformation"))}</dt>
                      <dd>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <input
                              type="radio"
                              name="contactVisibility"
                              checked={contactVisibility === "show"}
                              onChange={() => setContactVisibility("show")}
                            />
                            {(t("forms.show") === "forms.show" ? "Show" : t("forms.show"))}
                          </label>
                          <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <input
                              type="radio"
                              name="contactVisibility"
                              checked={contactVisibility === "hide"}
                              onChange={() => setContactVisibility("hide")}
                            />
                            {(t("forms.hide") === "forms.hide" ? "Hide" : t("forms.hide"))}
                          </label>
                        </div>
                        <small style={{ display: "block", marginTop: 6, color: "#64748b" }}>
                          {(t("forms.showHideContactInfoNote") === "forms.showHideContactInfoNote" ? "You can change this preference later" : t("forms.showHideContactInfoNote"))}
                        </small>
                      </dd>
                    </div>
                    <div className="preview-modal__item">
                      <dt>{(t("forms.quoteType") === "forms.quoteType" ? "Quote Type" : t("forms.quoteType"))}</dt>
                      <dd>
                        {pendingPayload.offer.type === "get" 
                          ? (t("forms.getQuote") === "forms.getQuote" ? "Get Quote" : t("forms.getQuote"))
                          : (t("forms.giveQuote") === "forms.giveQuote" ? "Give Quote" : t("forms.giveQuote"))}
                        {pendingPayload.offer.price ? ` — ${pendingPayload.offer.price} CAD` : ""}
                      </dd>
                    </div>
                    {pendingPayload.fields && Object.keys(pendingPayload.fields).length > 0 ? (
                      <div className="preview-modal__item preview-modal__item--wide">
                        <dt>{(t("forms.workToBeDone") === "forms.workToBeDone" ? "Work to be Done" : t("forms.workToBeDone"))}</dt>
                        <dd>
                          <ul className="preview-modal__field-list">
                            {Object.entries(pendingPayload.fields).map(([key, value]) => {
                              if (value === null || value === undefined || value === "" || value === false) {
                                return null;
                              }
                              if (Array.isArray(value) && value.length === 0) {
                                return null;
                              }
                              const fieldDef = fieldDefinitions.find((f) => f.key === key);
                              const rawLabel = fieldDef?.label ?? key;
                              // Çeviri fonksiyonunu kullanarak label'ı çevir
                              const label = translateFieldLabel(rawLabel, language);
                              let displayValue: string;
                              if (Array.isArray(value)) {
                                // Array değerlerini de çevir
                                displayValue = value.map(v => translateFieldLabel(String(v), language)).join(", ");
                              } else if (typeof value === "boolean") {
                                displayValue = value ? t("common.yes") : t("common.no");
                              } else {
                                // String değerleri de çevir
                                displayValue = translateFieldLabel(String(value), language);
                              }
                              return (
                                <li key={key}>
                                  <strong>{label}:</strong> {displayValue}
                                </li>
                              );
                            })}
                          </ul>
                        </dd>
                      </div>
                    ) : null}
                    {estimatedPrice ? (
                      <div className="preview-modal__item preview-modal__item--price">
                        <dt>
                          {(t("forms.estimatedPriceRange") === "forms.estimatedPriceRange" ? "Estimated Price Range" : t("forms.estimatedPriceRange"))} ({pendingPayload.address.province})
                        </dt>
                        <dd>
                          {estimatedPrice.min !== undefined && estimatedPrice.max !== undefined ? (
                            <span className="price-range">
                              {estimatedPrice.min.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2, style: "currency", currency: "CAD" })} - {estimatedPrice.max.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2, style: "currency", currency: "CAD" })}
                            </span>
                          ) : estimatedPrice.base !== undefined ? (
                            <span className="price-base">
                              {(t("forms.averageLabel") === "forms.averageLabel" ? "Average" : t("forms.averageLabel"))}: {estimatedPrice.base.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2, style: "currency", currency: "CAD" })}
                            </span>
                          ) : null}
                          {isLoadingPrice ? <span className="price-loading">({t("common.loading")})</span> : null}
                        </dd>
                      </div>
                    ) : isLoadingPrice ? (
                      <div className="preview-modal__item">
                        <dt>{t("forms.estimatedPrice")}</dt>
                        <dd>{t("common.loading")}</dd>
                      </div>
                    ) : null}
                  </dl>
                </div>
              );
            })()}
            <footer className="preview-modal__actions">
              <button type="button" className="btn-ghost" onClick={() => setIsPreviewOpen(false)}>
                {t("common.edit")}
              </button>
              <button type="button" className="btn-danger" onClick={handleDeleteDraft}>
                {t("common.delete")}
              </button>
              <button type="button" className="btn-primary" onClick={confirmSubmission} disabled={isSubmitting}>
                {isSubmitting 
                  ? (t("forms.confirming") === "forms.confirming" ? "Confirming..." : t("forms.confirming"))
                  : (t("forms.confirm") === "forms.confirm" ? "Confirm" : t("forms.confirm"))}
              </button>
            </footer>
          </div>
        </div>
      ) : null}

      <div className={classNames("price-offer-toast", toastMessage && "show")}>{toastMessage}</div>
      {showShareButton && shareReady ? (
        <div className="share-modal">
          <div className="share-modal__backdrop" onClick={() => { setShowShareButton(false); clearShareState(); }} />
          <div className="share-modal__content">
            <button type="button" className="share-modal__close" onClick={() => { setShowShareButton(false); clearShareState(); }} aria-label={t("common.close")}>
              ×
            </button>
            <p className="share-modal__text">{t("forms.shareAdDescription")}</p>
            <div className="share-modal__social-icons">
              <button
                type="button"
                className="share-modal__social-btn share-modal__social-btn--facebook"
                onClick={() => handleSocialShare("facebook")}
                aria-label={t("forms.shareOnFacebook")}
                title={t("forms.shareOnFacebook")}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </button>
              <button
                type="button"
                className="share-modal__social-btn share-modal__social-btn--instagram"
                onClick={() => handleSocialShare("instagram")}
                aria-label={t("forms.shareOnInstagram")}
                title={t("forms.shareOnInstagram")}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </button>
              <button
                type="button"
                className="share-modal__social-btn share-modal__social-btn--whatsapp"
                onClick={() => handleSocialShare("whatsapp")}
                aria-label={t("forms.shareOnWhatsApp")}
                title={t("forms.shareOnWhatsApp")}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
              </button>
              <button
                type="button"
                className="share-modal__social-btn share-modal__social-btn--twitter"
                onClick={() => handleSocialShare("twitter")}
                aria-label="X'te paylaş"
                title="X'te paylaş"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </button>
              <button
                type="button"
                className="share-modal__social-btn share-modal__social-btn--tiktok"
                onClick={() => handleSocialShare("tiktok")}
                aria-label="TikTok'ta paylaş"
                title="TikTok'ta paylaş"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
          </button>
            </div>
          </div>
        </div>
      ) : null}
      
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
      
      <footer className="price-offer-page__footer">
        © 2025 <a href="https://www.canadawork.ca" target="_blank" rel="noopener noreferrer">CanadaWork.ca</a> {t("common.allRightsReserved")} <span className="footer-emblem" aria-hidden="true">
            <img src="/images/logo-small.png.png" alt="Design" style={{ width: "24px", height: "24px", verticalAlign: "middle" }} />
          </span>
      </footer>
      
      {/* Seçili metin çeviri popup'ı */}
      {/* Metin seçildiğinde açılan popup - Yeni */}
      {textSelectionPopup && (
        <div
          style={{
            position: "fixed",
            left: `${textSelectionPopup.x}px`,
            top: `${textSelectionPopup.y + 38}px`,
            transform: "translate(-50%, 0%)",
            backgroundColor: "white",
            border: "2px solid #3b82f6",
            borderRadius: "12px",
            padding: "20px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
            zIndex: 99999,
            minWidth: "400px",
            maxWidth: "600px",
            marginBottom: "10px",
          }}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: "12px", color: "#1e293b", fontSize: "16px", fontWeight: "600" }}>
            📝 Metin Seçildi - Çeviri Yap
          </h3>
          <p style={{ marginBottom: "12px", color: "#64748b", fontSize: "13px" }}>
            Seçilen metni düzenleyebilir veya olduğu gibi çevirebilirsiniz:
          </p>
          
          {/* Yazım hatası düzeltme önerisi */}
          {spellingSuggestion && spellingSuggestion.hasChanges && (
            <div style={{ 
              marginBottom: "12px", 
              padding: "10px 12px", 
              backgroundColor: "#fef3c7", 
              border: "1px solid #fbbf24",
              borderRadius: "6px",
              fontSize: "13px"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                <span style={{ fontSize: "16px" }}>💡</span>
                <strong style={{ color: "#92400e" }}>Yazım Hatası Önerisi:</strong>
              </div>
              <div style={{ color: "#78350f", marginBottom: "8px" }}>
                <div style={{ marginBottom: "4px" }}>
                  <span style={{ color: "#92400e" }}>Orijinal:</span> <span style={{ textDecoration: "line-through" }}>{spellingSuggestion.original}</span>
                </div>
                <div>
                  <span style={{ color: "#92400e" }}>Düzeltilmiş:</span> <strong>{spellingSuggestion.corrected}</strong>
                </div>
              </div>
              <button
                onClick={() => {
                  setEditableSelectedText(spellingSuggestion.corrected);
                  setSpellingSuggestion(null);
                }}
                style={{
                  padding: "6px 12px",
                  backgroundColor: "#f59e0b",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "12px",
                  fontWeight: "500",
                }}
              >
                ✅ Düzeltmeyi Uygula
              </button>
            </div>
          )}
          
          <div style={{ marginBottom: "16px" }}>
            <textarea
              value={editableSelectedText}
              onChange={(e) => setEditableSelectedText(e.target.value)}
              placeholder="Metni buraya yazın veya düzenleyin..."
              style={{
                width: "100%",
                minHeight: "80px",
                padding: "10px 12px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box",
                resize: "vertical",
                fontFamily: "inherit",
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setTextSelectionPopup(null);
                  setEditableSelectedText("");
                  setSpellingSuggestion(null);
                  setTranslationOptions([]);
                  setSelectedTranslation("");
                }
              }}
              autoFocus
            />
          </div>
          
          {/* Çeviri seçenekleri */}
          {translationOptions.length > 0 && (
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", marginBottom: "8px", color: "#475569", fontSize: "13px", fontWeight: "500" }}>
                🌐 Çeviri Seçenekleri ({translationOptions.length}):
              </label>
              <div style={{ 
                maxHeight: "150px", 
                overflowY: "auto",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                padding: "8px",
                backgroundColor: "#f8fafc"
              }}>
                {translationOptions.map((option, index) => (
                  <label
                    key={index}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "8px",
                      padding: "8px",
                      marginBottom: "4px",
                      borderRadius: "4px",
                      cursor: "pointer",
                      backgroundColor: selectedTranslation === option.translation ? "#dbeafe" : "transparent",
                      border: selectedTranslation === option.translation ? "1px solid #3b82f6" : "1px solid transparent",
                    }}
                    onClick={() => setSelectedTranslation(option.translation)}
                  >
                    <input
                      type="radio"
                      name="translationOption"
                      checked={selectedTranslation === option.translation}
                      onChange={() => setSelectedTranslation(option.translation)}
                      style={{ marginTop: "2px", cursor: "pointer" }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "2px" }}>
                        {option.service}
                      </div>
                      <div style={{ fontSize: "14px", color: "#1e293b", fontWeight: selectedTranslation === option.translation ? "600" : "400" }}>
                        {option.translation}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
            <button
              onClick={() => {
                setTextSelectionPopup(null);
                setEditableSelectedText("");
                setSpellingSuggestion(null);
                setTranslationOptions([]);
                setSelectedTranslation("");
              }}
              style={{
                padding: "8px 16px",
                backgroundColor: "#e2e8f0",
                color: "#475569",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              İptal
            </button>
            <button
              onClick={handleTranslateFromPopup}
              disabled={translating || !editableSelectedText.trim() || (translationOptions.length > 0 && !selectedTranslation)}
              style={{
                padding: "8px 16px",
                backgroundColor: translating ? "#94a3b8" : "#3b82f6",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: translating || (translationOptions.length > 0 && !selectedTranslation) ? "not-allowed" : "pointer",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              {translating ? "Çevriliyor..." : translationOptions.length > 0 ? "✅ Çeviriyi Kaydet" : "🌐 İngilizceye Çevir"}
            </button>
          </div>
        </div>
      )}

      {/* Manuel Düzeltme Popup'ı */}
      {showManualFix && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            backgroundColor: "white",
            border: "2px solid #3b82f6",
            borderRadius: "12px",
            padding: "24px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
            zIndex: 10001,
            minWidth: "400px",
            maxWidth: "600px",
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: "16px", color: "#1e293b", fontSize: "18px", fontWeight: "600" }}>
            🔧 Manuel Düzeltme Gerekli
          </h3>
          <p style={{ marginBottom: "12px", color: "#64748b", fontSize: "14px" }}>
            Çeviri bulunamadı. Lütfen metni düzeltin:
          </p>
          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#475569", fontSize: "13px", fontWeight: "500" }}>
              Orijinal Metin:
            </label>
            <div style={{ 
              padding: "8px 12px", 
              backgroundColor: "#f1f5f9", 
              borderRadius: "6px", 
              color: "#64748b",
              fontSize: "14px",
              marginBottom: "12px"
            }}>
              {failedOriginalText}
            </div>
          </div>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "6px", color: "#475569", fontSize: "13px", fontWeight: "500" }}>
              Düzeltilmiş Metin:
            </label>
            <input
              type="text"
              value={manualFixText}
              onChange={(e) => setManualFixText(e.target.value)}
              placeholder="Örn: İşlem Türü, Kapı Yüksekliği..."
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box",
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleManualFixTranslate();
                }
              }}
              autoFocus
            />
          </div>
          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
            <button
              onClick={() => {
                setShowManualFix(false);
                setManualFixText("");
                setFailedOriginalText("");
              }}
              style={{
                padding: "8px 16px",
                backgroundColor: "#e2e8f0",
                color: "#475569",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              İptal
            </button>
            <button
              onClick={handleManualFixTranslate}
              disabled={translating || !manualFixText.trim()}
              style={{
                padding: "8px 16px",
                backgroundColor: translating ? "#94a3b8" : "#3b82f6",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: translating ? "not-allowed" : "pointer",
                fontSize: "14px",
                fontWeight: "500",
              }}
            >
              {translating ? "Çevriliyor..." : "Çevir ve Kaydet"}
            </button>
          </div>
        </div>
      )}

      {translationPopup && (
        <div
          className="translation-popup"
          style={{
            position: "fixed",
            left: `${translationPopup.x}px`,
            top: `${translationPopup.y}px`,
            transform: "translate(-50%, -100%)",
            backgroundColor: "#1e293b",
            color: "white",
            padding: "8px 12px",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            zIndex: 10000,
            fontSize: "14px",
            minWidth: "200px",
            maxWidth: "400px",
          }}
        >
          <div style={{ marginBottom: "8px", fontWeight: "600" }}>
            {translationPopup.text.substring(0, 50)}{translationPopup.text.length > 50 ? "..." : ""}
          </div>
          {!translatedText && !translating && (
            <button
              onClick={handleTranslate}
              style={{
                backgroundColor: "#3b82f6",
                color: "white",
                border: "none",
                padding: "6px 12px",
                borderRadius: "6px",
                cursor: "pointer",
                width: "100%",
                fontWeight: "500",
              }}
            >
              🌐 Translate to English
            </button>
          )}
          {translating && (
            <div style={{ textAlign: "center", padding: "8px" }}>Translating...</div>
          )}
          {translatedText && (
            <div>
              <div style={{ marginBottom: "8px", padding: "8px", backgroundColor: "#0f172a", borderRadius: "4px" }}>
                {translatedText}
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(translatedText);
                  alert("Copied to clipboard!");
                }}
                style={{
                  backgroundColor: "#10b981",
                  color: "white",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  width: "100%",
                  fontWeight: "500",
                  marginBottom: "4px",
                }}
              >
                📋 Copy Translation
              </button>
              <button
                onClick={() => {
                  setTranslationPopup(null);
                  setTranslatedText(null);
                }}
                style={{
                  backgroundColor: "#6b7280",
                  color: "white",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  width: "100%",
                  fontWeight: "500",
                }}
              >
                ✕ Close
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default PriceOfferPage;

function buildFallbackCategoryData(): {
  categories: CategoryDefinition[];
  services: Record<string, ServiceDefinition[]>;
} {
  const categories: CategoryDefinition[] = [];
  const servicesMap: Record<string, ServiceDefinition[]> = {};
  const storedIcons = readIconMap();

  (Object.keys(GROUP_SLUG_MAP) as CategoryGroup[]).forEach((group) => {
    const slug = GROUP_SLUG_MAP[group];
    const label = CATEGORY_GROUP_LABEL_MAP[group] ?? slug;
    const icon = pickIconForSlug(slug, storedIcons);
    const order = DEFAULT_ORDER_MAP[group] ?? 100;
    const items = CATEGORY_SERVICE_LISTS[group]?.items ?? [];

    categories.push({
      key: slug,
      label,
      icon,
      order,
    });

    servicesMap[slug] = items.map((name) => ({
      name,
      slug: slugify(name),
    }));
  });

  categories.sort((a, b) => (a.order - b.order) || a.label.localeCompare(b.label, "tr"));

  return { categories, services: servicesMap };
}

function readIconMap(): Record<string, string> {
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
    // ignore JSON issues
  }
  return {};
}

function pickIconForSlug(slug: string, iconMap?: Record<string, string>): string {
  const map = iconMap ?? readIconMap();
  return map[slug] ?? CATEGORY_ICONS[slug] ?? DEFAULT_ICON;
}

function mapJobGroupToCategory(group: JobGroupApi): CategoryDefinition {
  const slug = group.slug || slugify(group.name);
  return {
    key: slug,
    label: group.name,
    icon: pickIconForSlug(slug),
    order: group.orderNo ?? 100,
    id: group.id,
  };
}

function cloneFields(fields: FieldDefinition[]): FieldDefinition[] {
  return fields.map((field) => ({
    ...field,
    type: field.type,
    options: field.options ? [...field.options] : field.options,
    showIf: field.showIf ? { ...field.showIf } : undefined,
  })) as FieldDefinition[];
}

const TRANSFER_CURRENCY_OPTIONS: string[] = [
  "Türkiye · Türk Lirası (TRY, ₺)",
  "Euro Bölgesi · Euro (EUR, €)",
  "Birleşik Krallık · İngiliz Sterlini (GBP, £)",
  "İsviçre · İsviçre Frangı (CHF, Fr)",
  "Rusya · Rus Rublesi (RUB, ₽)",
  "İsveç · İsveç Kronu (SEK, kr)",
  "Norveç · Norveç Kronu (NOK, kr)",
  "Danimarka · Danimarka Kronu (DKK, kr)",
  "Polonya · Polonya Zlotisi (PLN, zł)",
  "Macaristan · Macar Forinti (HUF, Ft)",
  "Çekya · Çek Korunası (CZK, Kč)",
  "Ukrayna · Ukrayna Grivnası (UAH, ₴)",
  "İzlanda · İzlanda Kronu (ISK, kr)",
  "Arnavutluk · Arnavutluk Leki (ALL, L)",
  "Sırbistan · Sırp Dinarı (RSD, дин.)",
  "Japonya · Japon Yeni (JPY, ¥)",
  "Çin · Çin Yuanı (CNY, ¥)",
  "Hindistan · Hint Rupisi (INR, ₹)",
  "Güney Kore · Güney Kore Wonu (KRW, ₩)",
  "Suudi Arabistan · Suudi Arabistan Riyali (SAR, ﷼)",
  "Birleşik Arap Emirlikleri · BAE Dirhemi (AED, د.إ)",
  "Singapur · Singapur Doları (SGD, $)",
  "Hong Kong · Hong Kong Doları (HKD, $)",
  "İsrail · İsrail Yeni Şekeli (ILS, ₪)",
  "Tayland · Tayland Bahtı (THB, ฿)",
  "Malezya · Malezya Ringgiti (MYR, RM)",
  "Endonezya · Endonezya Rupiahı (IDR, Rp)",
  "Filipinler · Filipin Pezosu (PHP, ₱)",
  "Katar · Katar Riyali (QAR, ﷼)",
  "İran · İran Riyali (IRR, ﷼)",
  "Kazakistan · Kazakistan Tengesi (KZT, ₸)",
  "Amerika Birleşik Devletleri · ABD Doları (USD, $)",
  "Kanada · Kanada Doları (CAD, $)",
  "Meksika · Meksika Pezosu (MXN, $)",
  "Küba · Küba Pezosu (CUP, ₱)",
  "Kosta Rika · Kosta Rika Kolonu (CRC, ₡)",
  "Jamaika · Jamaika Doları (JMD, $)",
  "Guatemala · Guatemala Quetzalı (GTQ, Q)",
  "Brezilya · Brezilya Reali (BRL, R$)",
  "Arjantin · Arjantin Pezosu (ARS, $)",
  "Kolombiya · Kolombiya Pezosu (COP, $)",
  "Şili · Şili Pezosu (CLP, $)",
  "Peru · Peru Solü (PEN, S/)",
  "Venezuela · Venezuela Bolivarı (VES, Bs.)",
  "Uruguay · Uruguay Pezosu (UYU, $U)",
  "Güney Afrika · Güney Afrika Randı (ZAR, R)",
  "Nijerya · Nijerya Nairası (NGN, ₦)",
  "Mısır · Mısır Lirası (EGP, £)",
  "Kenya · Kenya Şilini (KES, KSh)",
  "Gana · Gana Cedisi (GHS, ₵)",
  "Etiyopya · Etiyopya Birri (ETB, Br)",
  "Fas · Fas Dirhemi (MAD, د.م.)",
  "Cezayir · Cezayir Dinarı (DZD, د.ج)",
  "Tanzanya · Tanzanya Şilini (TZS, TSh)",
  "Kongo DC · Kongo Frangı (CDF, FC)",
  "Avustralya · Avustralya Doları (AUD, $)",
  "Yeni Zelanda · Yeni Zelanda Doları (NZD, $)",
  "Fiji · Fiji Doları (FJD, $)",
  "Papua Yeni Gine · Papua Yeni Gine Kinası (PGK, K)",
  "Samoa · Samoa Talası (WST, T)",
];
const CLEANING_TEMPLATES: Record<string, FieldDefinition[]> = (() => {
  const templates: Record<string, FieldDefinition[]> = {};
  const assign = (slugs: string[], fields: FieldDefinition[]) => {
    slugs.forEach((slug) => {
      templates[slug] = cloneFields(fields);
    });
  };
  const assignByName = (names: string[], fields: FieldDefinition[]) => {
    assign(names.map((name) => slugify(name)), fields);
  };

  // Home Cleaning - Özel form
  const homeCleaning: FieldDefinition[] = [
    {
      key: "propertyType",
      label: "Property Type",
      type: "select",
      options: ["Apartment", "Detached House", "Villa", "Townhouse"],
      required: true,
    },
    { key: "floorArea", label: "Area (m²)", type: "number", min: 30, max: 1000, required: true },
    { key: "roomCount", label: "Number of Rooms", type: "number", min: 1, max: 15 },
    { key: "bathroomCount", label: "Number of Bathrooms", type: "number", min: 1, max: 6 },
    { key: "bedroomCount", label: "Number of Bedrooms", type: "number", min: 0, max: 10 },
    {
      key: "serviceScope",
      label: "Cleaning Details",
      type: "chips",
      options: ["General Cleaning", "Deep Cleaning", "Kitchen Deep Clean", "Bathroom Deep Clean", "Pre-Move", "Post-Move", "Disinfection"],
      required: true,
    },
    {
      key: "includeAreas",
      label: "Areas to Clean",
      type: "chips",
      options: ["Kitchen", "Bathrooms", "Bedrooms", "Living Room", "Basement", "Attic", "Garage", "Balcony", "Windows Inside", "Inside Cabinets"],
    },
    {
      key: "occupancy",
      label: "Occupancy Status",
      type: "select",
      options: ["Occupied", "Vacant", "Moving In", "Moving Out"],
    },
    {
      key: "petPresence",
      label: "Has Pets",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "frequency",
      label: "Service Frequency",
      type: "select",
      options: ["One-time", "Weekly", "Bi-weekly", "Monthly"],
    },
    {
      key: "materialPreference",
      label: "Cleaning Material",
      type: "select",
      options: ["Materials from Professional", "Materials from Client", "Eco-Friendly Products"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Window Cleaning",
        "Carpet Cleaning",
        "Sofa Cleaning",
        "Mattress Cleaning",
        "Curtain Cleaning",
        "Oven Deep Clean",
        "Refrigerator Clean",
        "Disinfection",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Shop Cleaning - Özel form
  const shopCleaning: FieldDefinition[] = [
    {
      key: "shopType",
      label: "Shop Type",
      type: "select",
      options: ["Retail Store", "Restaurant", "Cafe", "Boutique", "Market", "Other"],
      required: true,
    },
    { key: "floorArea", label: "Shop Area (m²)", type: "number", min: 20, max: 2000, required: true },
    { key: "displayCount", label: "Number of Display Cases / Shelves", type: "number", min: 0 },
    {
      key: "serviceScope",
      label: "Cleaning Details",
      type: "chips",
      options: ["General Cleaning", "Deep Cleaning", "Window Cleaning", "Display Case Cleaning", "Floor Polishing", "Bathroom Cleaning", "Disinfection"],
      required: true,
    },
    {
      key: "includeAreas",
      label: "Areas to Clean",
      type: "chips",
      options: ["Sales Floor", "Storage Area", "Bathroom", "Kitchen/Prep Area", "Window Display", "Ceiling/Vents", "Entrance Area"],
    },
    {
      key: "floorType",
      label: "Floor Type",
      type: "select",
      options: ["Tile", "Marble", "Carpet", "Vinyl", "Concrete", "Wood", "Other"],
    },
    {
      key: "operatingHours",
      label: "Operating Hours",
      type: "select",
      options: ["Before Opening", "After Closing", "During Business (Quiet Areas)", "Full Day Closure"],
    },
    {
      key: "frequency",
      label: "Service Frequency",
      type: "select",
      options: ["One-time", "Daily", "Weekly", "Bi-weekly", "Monthly"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Window Cleaning",
        "Sign Cleaning",
        "Floor Polishing",
        "Disinfection",
        "Pest Control",
        "Pressure Washing",
        "Upholstery Cleaning",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Office Cleaning - Özel form
  const officeCleaning: FieldDefinition[] = [
    {
      key: "officeType",
      label: "Office Type",
      type: "select",
      options: ["Corporate Office", "Co-working Space", "Medical Office", "Dental Office", "Law Office", "Other"],
      required: true,
    },
    { key: "floorArea", label: "Office Area (m²)", type: "number", min: 50, max: 5000, required: true },
    { key: "deskCount", label: "Number of Desks", type: "number", min: 1, max: 500 },
    { key: "meetingRoomCount", label: "Number of Meeting Rooms", type: "number", min: 0, max: 50 },
    {
      key: "serviceScope",
      label: "Cleaning Details",
      type: "chips",
      options: ["General Cleaning", "Deep Cleaning", "Desk Cleaning", "Window Cleaning", "Carpet Cleaning", "Disinfection", "Sanitization"],
      required: true,
    },
    {
      key: "includeAreas",
      label: "Areas to Clean",
      type: "chips",
      options: ["Workstations", "Meeting Rooms", "Kitchen/Break Room", "Bathrooms", "Reception", "Hallways", "Elevators", "Parking Area"],
    },
    {
      key: "carpetArea",
      label: "Carpet Area (m²)",
      type: "number",
      min: 0,
    },
    {
      key: "cleaningTime",
      label: "Preferred Cleaning Time",
      type: "select",
      options: ["Before Business Hours", "After Business Hours", "Weekend", "Night Shift"],
    },
    {
      key: "frequency",
      label: "Service Frequency",
      type: "select",
      options: ["One-time", "Daily", "Weekly", "Bi-weekly", "Monthly"],
    },
    {
      key: "materialPreference",
      label: "Cleaning Material",
      type: "select",
      options: ["Eco-Friendly Only", "Standard Products", "Hypoallergenic"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Carpet Cleaning",
        "Window Cleaning",
        "Upholstery Cleaning",
        "Disinfection",
        "Air Vent Cleaning",
        "Refrigerator Clean",
        "Coffee Machine Clean",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Stairway Cleaning - Özel form
  const stairwayCleaning: FieldDefinition[] = [
    {
      key: "buildingType",
      label: "Building Type",
      type: "select",
      options: ["Apartment Building", "Office Building", "Shopping Mall", "School", "Hospital", "Other"],
      required: true,
    },
    { key: "floorCount", label: "Number of Floors", type: "number", min: 2, max: 100, required: true },
    { key: "staircaseCount", label: "Number of Staircases", type: "number", min: 1, max: 20, required: true },
    { key: "stepCount", label: "Total Number of Steps", type: "number", min: 10, max: 2000 },
    {
      key: "stairMaterial",
      label: "Stair Material",
      type: "select",
      options: ["Marble", "Granite", "Ceramic", "Concrete", "Wood", "Carpet", "Metal", "Other"],
    },
    {
      key: "hasHandrail",
      label: "Has Handrail",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "hasElevator",
      label: "Has Elevator",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "serviceScope",
      label: "Cleaning Details",
      type: "chips",
      options: ["Step Cleaning", "Handrail Polish", "Landing Cleaning", "Wall Cleaning", "Window Cleaning", "Deep Cleaning", "Disinfection"],
      required: true,
    },
    {
      key: "includeAreas",
      label: "Areas to Clean",
      type: "chips",
      options: ["Steps", "Landings", "Handrails", "Walls", "Windows", "Doors", "Light Fixtures", "Corners"],
    },
    {
      key: "frequency",
      label: "Service Frequency",
      type: "select",
      options: ["One-time", "Daily", "Weekly", "Bi-weekly", "Monthly"],
      required: true,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Handrail Polishing",
        "Wall Washing",
        "Window Cleaning",
        "Deep Cleaning",
        "Disinfection",
        "Pressure Washing",
        "Marble Polishing",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Steam Home Cleaning - Özel form
  const steamHomeCleaning: FieldDefinition[] = [
    {
      key: "propertyType",
      label: "Property Type",
      type: "select",
      options: ["Apartment", "Detached House", "Villa"],
      required: true,
    },
    { key: "floorArea", label: "Area (m²)", type: "number", min: 30, max: 1000, required: true },
    { key: "roomCount", label: "Number of Rooms", type: "number", min: 1, max: 15 },
    {
      key: "serviceScope",
      label: "Steam Cleaning Details",
      type: "chips",
      options: ["Full Home Steam Clean", "Bathroom Steam Clean", "Kitchen Steam Clean", "Floor Steam Clean", "Tile/Grout Steam Clean"],
      required: true,
    },
    {
      key: "includeAreas",
      label: "Areas for Steam Cleaning",
      type: "chips",
      options: ["Bathrooms", "Kitchen", "Floors", "Tiles", "Grout Lines", "Shower Enclosures", "Sinks", "Appliances"],
    },
    {
      key: "floorType",
      label: "Floor Type",
      type: "select",
      options: ["Tile", "Marble", "Granite", "Vinyl", "Laminate", "Other"],
    },
    {
      key: "hasMold",
      label: "Mold/Mildew Issues",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "hasStains",
      label: "Stubborn Stains",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "frequency",
      label: "Service Frequency",
      type: "select",
      options: ["One-time", "Monthly", "Quarterly", "Seasonal"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Disinfection",
        "Grout Sealing",
        "Tile Restoration",
        "Deep Cleaning",
        "Window Cleaning",
        "Sanitization",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Post-Construction Cleaning - Özel form
  const postConstructionCleaning: FieldDefinition[] = [
    {
      key: "propertyType",
      label: "Property Type",
      type: "select",
      options: ["Apartment", "Detached House", "Office", "Shop", "Villa", "Commercial Building"],
      required: true,
    },
    { key: "floorArea", label: "Area (m²)", type: "number", min: 30, max: 5000, required: true },
    { key: "roomCount", label: "Number of Rooms", type: "number", min: 1, max: 50 },
    { key: "bathroomCount", label: "Number of Bathrooms", type: "number", min: 1, max: 20 },
    {
      key: "constructionType",
      label: "Construction Type",
      type: "select",
      options: ["New Construction", "Renovation", "Partial Renovation", "Extension"],
    },
    {
      key: "debrisStatus",
      label: "Debris Status",
      type: "select",
      options: ["None", "Low", "Medium", "High", "Very High"],
      required: true,
    },
    {
      key: "debrisType",
      label: "Debris Type",
      type: "chips",
      options: ["Dust", "Paint Residue", "Plaster", "Tile Adhesive", "Wood Shavings", "Metal Shavings", "Other"],
    },
    { key: "glassCleaning", label: "Window Cleaning Included", type: "checkbox", defaultValue: true },
    {
      key: "utilityAccess",
      label: "Electricity / Water Access",
      type: "select",
      options: ["Yes", "Partial", "None"],
      required: true,
    },
    {
      key: "serviceScope",
      label: "Cleaning Details",
      type: "chips",
      options: [
        "Debris Removal",
        "Deep Cleaning",
        "Window Cleaning",
        "Floor Cleaning",
        "Wall Cleaning",
        "Ceiling Cleaning",
        "Disinfection",
        "Pressure Washing",
      ],
      required: true,
    },
    {
      key: "includeAreas",
      label: "Areas to Clean",
      type: "chips",
      options: [
        "All Rooms",
        "Kitchen",
        "Bathrooms",
        "Bedrooms",
        "Living Areas",
        "Windows",
        "Floors",
        "Walls",
        "Ceilings",
        "Cabinets",
        "Appliances",
      ],
    },
    {
      key: "floorType",
      label: "Floor Type",
      type: "select",
      options: ["Tile", "Marble", "Granite", "Wood", "Laminate", "Concrete", "Other"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Debris Removal",
        "Window Cleaning",
        "Deep Cleaning",
        "Disinfection",
        "Pressure Washing",
        "Marble Polishing",
        "Paint Touch-up Cleaning",
        "Grout Cleaning",
        "Tile Restoration",
      ],
    },
    {
      key: "frequency",
      label: "Service Frequency",
      type: "select",
      options: ["One-time", "Weekly", "Bi-weekly", "Monthly"],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const windowCleaning: FieldDefinition[] = [
    {
      key: "propertyType",
      label: "Property Type",
      type: "select",
      options: ["Apartment", "Office", "Store", "Villa", "Plaza"],
    },
    { key: "windowCount", label: "Number of Windows / Panels", type: "number", min: 2, required: true },
    { key: "floorLevel", label: "Floor Level", type: "number", min: 0 },
    {
      key: "accessMethod",
      label: "Access Method",
      type: "select",
      options: ["From Inside", "Ladder", "Scaffold", "Crane / Basket", "Balcony"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Facade Cleaning",
        "Frame Cleaning",
        "Screen Cleaning",
        "Blind Cleaning",
        "Deep Cleaning",
        "Regular Maintenance",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
  ];

  const sofaCleaning: FieldDefinition[] = [
    { key: "sofaCount", label: "Number of Sofas / Couches", type: "number", min: 1, required: true },
    {
      key: "fabricType",
      label: "Fabric Type",
      type: "select",
      options: ["Fabric", "Leather", "Suede", "Velvet", "Microfiber"],
    },
    {
      key: "stainLevel",
      label: "Stain Level",
      type: "select",
      options: ["None", "Low", "Medium", "High"],
    },
    { key: "includesArmchair", label: "Armchair / Chair Included", type: "checkbox" },
    { key: "homeService", label: "I Want Service at Home", type: "checkbox", defaultValue: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Carpet Cleaning",
        "Mattress Cleaning",
        "Upholstery Protection",
        "Odor Removal",
        "Stain Protection Treatment",
        "Deep Cleaning",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
  ];

  const carpetCleaning: FieldDefinition[] = [
    { key: "carpetCount", label: "Number of Carpets", type: "number", min: 1, required: true },
    {
      key: "carpetType",
      label: "Carpet Type",
      type: "select",
      options: ["Machine", "Hand-woven", "Shaggy", "Wool", "Other"],
    },
    { key: "carpetSize", label: "Size / m²", type: "text" },
    {
      key: "stainLevel",
      label: "Stain Level",
      type: "select",
      options: ["None", "Low", "Medium", "High"],
    },
    {
      key: "serviceMode",
      label: "Service Mode",
      type: "select",
      options: ["Pickup & Delivery", "On-site"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Sofa Cleaning",
        "Mattress Cleaning",
        "Carpet Protection Treatment",
        "Odor Removal",
        "Stain Removal",
        "Rug Cleaning",
      ],
    },
    { key: "preferredDate", label: "Delivery / Service Date", type: "text" },
  ];

  const mattressCleaning: FieldDefinition[] = [
    { key: "mattressCount", label: "Number of Beds", type: "number", min: 1, required: true },
    {
      key: "mattressSize",
      label: "Bed Size",
      type: "select",
      options: ["Single", "Double", "Queen", "King", "Baby"],
    },
    {
      key: "stainLevel",
      label: "Stain Level",
      type: "select",
      options: ["None", "Low", "Medium", "High"],
    },
    { key: "odorIssue", label: "I Want Odor Removal", type: "checkbox" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Bed Frame Cleaning",
        "Pillow Cleaning",
        "Bedding Cleaning",
        "Deep Cleaning",
        "Disinfection",
        "Allergen Removal",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
  ];

  const pestControl: FieldDefinition[] = [
    {
      key: "propertyType",
      label: "Property Type",
      type: "select",
      options: ["Apartment", "Detached", "Office", "Warehouse", "Restaurant"],
    },
    {
      key: "problemType",
      label: "Problem Type",
      type: "chips",
      options: ["Cockroach", "Ant", "Bedbug", "Mouse / Rodent", "Other"],
    },
    {
      key: "infestationLevel",
      label: "Intensity",
      type: "select",
      options: ["Low", "Medium", "High"],
    },
    { key: "hasPets", label: "Has Pets", type: "checkbox" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Preventive Treatment",
        "Regular Maintenance",
        "Deep Cleaning",
        "Disinfection",
        "Sealant Application",
        "Follow-up Inspection",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "serviceNotes", label: "Additional Notes", type: "text" },
  ];

  const marbleCare: FieldDefinition[] = [
    { key: "surfaceArea", label: "Area (m²)", type: "number", min: 20, required: true },
    {
      key: "stoneType",
      label: "Stone Type",
      type: "select",
      options: ["Marble", "Granite", "Travertine", "Other"],
    },
    {
      key: "serviceType",
      label: "Process",
      type: "select",
      options: ["Polishing", "Grinding", "Buffing", "Crystallization"],
    },
    {
      key: "preferredFinish",
      label: "Finish Preference",
      type: "select",
      options: ["Matte", "Semi-gloss", "Glossy"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Sealing Treatment",
        "Stain Removal",
        "Regular Maintenance",
        "Deep Cleaning",
        "Protection Coating",
        "Restoration",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
  ];

  const waterTankCleaning: FieldDefinition[] = [
    {
      key: "tankMaterial",
      label: "Tank Material",
      type: "select",
      options: ["Concrete", "Plastic", "Metal", "Fiberglass"],
    },
    { key: "tankVolume", label: "Tank Volume (m³)", type: "number", min: 1, required: true },
    { key: "accessInfo", label: "Access / Work Details", type: "text" },
    { key: "disinfection", label: "Disinfection Request", type: "checkbox", defaultValue: true },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
  ];

  const vehicleDetailing: FieldDefinition[] = [
    {
      key: "serviceScope",
      label: "Service Content",
      type: "chips",
      options: ["Exterior Wash", "Interior Detail", "Engine Cleaning", "Wax Polish", "Ceramic Coating"],
    },
    {
      key: "vehicleType",
      label: "Vehicle Type",
      type: "select",
      options: ["Passenger Car", "SUV", "Minivan", "Commercial", "Motorcycle"],
    },
    { key: "location", label: "Service Address", type: "text", required: true },
    {
      key: "powerAccess",
      label: "Electricity / Water Access",
      type: "select",
      options: ["Yes", "Partial", "None"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Headlight Restoration",
        "Tire Cleaning & Shine",
        "Paint Correction",
        "Interior Protection",
        "Leather Treatment",
        "Regular Maintenance",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
  ];

  const machineRental: FieldDefinition[] = [
    {
      key: "rentalDuration",
      label: "Rental Duration",
      type: "select",
      options: ["1 Day", "3 Days", "1 Week", "Longer"],
    },
    {
      key: "deliveryOption",
      label: "Delivery Preference",
      type: "select",
      options: ["Home Delivery", "Pickup from Branch"],
    },
    {
      key: "usageArea",
      label: "Usage Area",
      type: "chips",
      options: ["Carpet", "Sofa", "Vehicle", "Office"],
    },
    { key: "deposit", label: "Deposit Information", type: "checkbox", defaultValue: false },
    { key: "preferredDate", label: "Start Date", type: "text" },
  ];

  const dryCleaning: FieldDefinition[] = [
    {
      key: "itemType",
      label: "Item Type",
      type: "chips",
      options: ["Suit", "Wedding Dress", "Curtain", "Coat", "Other"],
    },
    { key: "itemCount", label: "Quantity", type: "number", min: 1, required: true },
    { key: "stainNotes", label: "Stain / Special Note", type: "text" },
    {
      key: "deliveryPreference",
      label: "Delivery Preference",
      type: "select",
      options: ["Delivery to Branch", "Pickup from Address"],
    },
    { key: "preferredDate", label: "Delivery Date", type: "text" },
  ];

  // Apartment Cleaning - Özel detaylı form
  const apartmentCleaning: FieldDefinition[] = [
    {
      key: "buildingType",
      label: "Building Type",
      type: "select",
      options: ["Apartment Building", "Residential Complex", "Mixed Use", "Other"],
      required: true,
    },
    {
      key: "unitCount",
      label: "Number of Units",
      type: "number",
      min: 2,
      max: 500,
      required: true,
    },
    {
      key: "floorCount",
      label: "Number of Floors",
      type: "number",
      min: 1,
      max: 100,
      required: true,
    },
    {
      key: "hasBasement",
      label: "Has Basement",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "hasElevator",
      label: "Has Elevator",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "hasParking",
      label: "Has Parking Area",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "hasGarden",
      label: "Has Garden / Terrace",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "cleaningScope",
      label: "Cleaning Scope",
      type: "chips",
      options: [
        "Stairs & Landing",
        "Entrance Hall",
        "Elevator Interior",
        "Windows",
        "Garbage Area",
        "Parking",
        "Basement",
        "Garden / Terrace",
        "Exterior Areas",
        "Storage / Shelter",
      ],
      required: true,
    },
    {
      key: "floorMaterial",
      label: "Floor Type",
      type: "select",
      options: ["Marble", "Ceramic", "Granite", "Epoxy", "Concrete", "Other"],
    },
    {
      key: "windowCount",
      label: "Number of Windows (Approximate)",
      type: "number",
      min: 0,
    },
    {
      key: "stairCount",
      label: "Number of Staircases",
      type: "number",
      min: 1,
      max: 10,
    },
    {
      key: "frequency",
      label: "Service Frequency",
      type: "select",
      options: ["One-time", "Weekly", "Bi-weekly", "Monthly"],
      required: true,
    },
    {
      key: "materialPreference",
      label: "Cleaning Material",
      type: "select",
      options: [
        "Materials from Professional",
        "Materials from Client",
        "Ecological Products",
      ],
    },
    {
      key: "extraServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Deep Cleaning",
        "Disinfection",
        "Pressure Washing",
        "Handrail Polishing",
        "Window Cleaning",
        "Carpet Cleaning",
        "Sofa Cleaning",
        "Marble Polishing",
        "Pest Control",
        "Water Tank Cleaning",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Her hizmet için özel formlar
  assign(["home-cleaning"], homeCleaning);
  assignByName(["Home Cleaning"], homeCleaning);

  assign(["shop-cleaning", "dukkan-temizligi"], shopCleaning);
  assignByName(["Shop Cleaning", "Dükkan Temizliği"], shopCleaning);

  assign(["office-cleaning"], officeCleaning);
  assignByName(["Office Cleaning", "Ofis Temizliği"], officeCleaning);

  assign(["stairway-cleaning", "merdiven-temizligi"], stairwayCleaning);
  assignByName(["Stairway Cleaning", "Merdiven Temizliği"], stairwayCleaning);

  assign(["steam-home-cleaning", "buharli-ev-temizligi"], steamHomeCleaning);
  assignByName(["Steam Home Cleaning", "Buharlı Ev Temizliği"], steamHomeCleaning);

  // Apartment Cleaning için özel form - slug'ı da ekle
  assign(["apartment-cleaning"], apartmentCleaning);
  assignByName(["Apartment Cleaning"], apartmentCleaning);

  assignByName(["Post-Construction Cleaning"], postConstructionCleaning);

  // Window Cleaning - Mağaza camı için ayrı form oluştur
  const shopWindowCleaning: FieldDefinition[] = [
    {
      key: "shopType",
      label: "Shop Type",
      type: "select",
      options: ["Retail Store", "Restaurant", "Cafe", "Boutique", "Shopping Mall", "Other"],
      required: true,
    },
    { key: "windowCount", label: "Number of Windows / Display Windows", type: "number", min: 1, max: 100, required: true },
    { key: "displayWindowCount", label: "Number of Display Windows", type: "number", min: 0, max: 50 },
    { key: "floorLevel", label: "Floor Level", type: "number", min: 0 },
    {
      key: "windowType",
      label: "Window Type",
      type: "select",
      options: ["Regular Windows", "Display Windows", "Sliding Glass", "French Doors", "Storefront Glass"],
    },
    {
      key: "accessMethod",
      label: "Access Method",
      type: "select",
      options: ["From Inside", "Ladder", "Scaffold", "Crane / Basket", "Platform Lift"],
      required: true,
    },
    {
      key: "serviceScope",
      label: "Cleaning Details",
      type: "chips",
      options: ["Interior Only", "Exterior Only", "Both Sides", "Display Window", "Frame Cleaning", "Tracks Cleaning"],
      required: true,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Display Case Cleaning",
        "Sign Cleaning",
        "Entrance Door Cleaning",
        "Frame Polishing",
        "Regular Maintenance",
        "Deep Cleaning",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  assignByName(
    ["Window Cleaning", "Exterior Facade Window Cleaning", "Home Window Cleaning"],
    windowCleaning,
  );

  // Shop Window Cleaning için özel form
  assign(["shop-window-cleaning", "magaza-cam-temizligi"], shopWindowCleaning);
  assignByName(["Shop Window Cleaning", "Mağaza Cam Temizliği"], shopWindowCleaning);

  assignByName(["Sofa Cleaning", "Home Sofa Cleaning"], sofaCleaning);

  assignByName(["Carpet Cleaning", "Office Carpet Cleaning"], carpetCleaning);

  assignByName(["Mattress Cleaning"], mattressCleaning);

  assignByName(["Carpet Cleaning Machine Rental"], machineRental);

  assignByName(
    ["Pest Control", "Home Pest Control", "Pest Control", "Bedbug Treatment"],
    pestControl,
  );

  assignByName(["Marble Polishing", "Marble Grinding"], marbleCare);

  assignByName(["Water Tank Cleaning"], waterTankCleaning);

  assignByName(["On-Site Vehicle Washing"], vehicleDetailing);

  assignByName(["Dry Cleaning"], dryCleaning);

  return templates;
})();

const MOVING_TEMPLATES: Record<string, FieldDefinition[]> = (() => {
  const templates: Record<string, FieldDefinition[]> = {};
  const assign = (slugs: string[], fields: FieldDefinition[]) => {
    slugs.forEach((slug) => {
      templates[slug] = cloneFields(fields);
    });
  };

  // House Moving - Özel detaylı form
  const houseMoving: FieldDefinition[] = [
    { key: "moveDate", label: "Moving Date", type: "text", required: true },
    { key: "originAddress", label: "Origin Address", type: "text", required: true },
    {
      key: "originFloor",
      label: "Origin Floor",
      type: "number",
      min: 0,
      max: 100,
    },
    {
      key: "originElevator",
      label: "Elevator at Origin",
      type: "select",
      options: ["Yes", "None", "Portable Elevator"],
      required: true,
    },
    { key: "destinationAddress", label: "Destination Address", type: "text", required: true },
    {
      key: "destFloor",
      label: "Destination Floor",
      type: "number",
      min: 0,
      max: 100,
    },
    {
      key: "destElevator",
      label: "Elevator at Destination",
      type: "select",
      options: ["Yes", "None", "Portable Elevator"],
      required: true,
    },
    {
      key: "propertyTypeOrigin",
      label: "Origin Property Type",
      type: "select",
      options: ["Apartment", "Detached House", "Villa", "Townhouse", "Other"],
    },
    {
      key: "propertyTypeDestination",
      label: "Destination Property Type",
      type: "select",
      options: ["Apartment", "Detached House", "Villa", "Townhouse", "Other"],
    },
    {
      key: "roomCount",
      label: "Number of Rooms",
      type: "number",
      min: 1,
      max: 20,
    },
    {
      key: "packingPreference",
      label: "Packing Preference",
      type: "select",
      options: ["I Packed", "Expert Packs", "Partial"],
      required: true,
    },
    {
      key: "largeItems",
      label: "Large Items to Move",
      type: "chips",
      options: ["Refrigerator", "Washing Machine", "Dishwasher", "Wardrobe", "Piano", "Safe", "Antique Furniture", "TV / Entertainment Center", "Large Mirror", "Large Artwork"],
    },
    {
      key: "fragileItems",
      label: "Fragile Items",
      type: "chips",
      options: ["Glass Items", "China / Porcelain", "Artwork", "Electronics", "Musical Instruments", "Antiques"],
    },
    {
      key: "specialHandling",
      label: "Special Handling Required",
      type: "chips",
      options: ["Piano", "Grand Piano", "Safe", "Pool Table", "Heavy Equipment", "Art Collection"],
    },
    {
      key: "extraServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Furniture Assembly",
        "Furniture Disassembly",
        "Cleaning Service",
        "Storage Service",
        "Insurance",
        "Packing Materials Supply",
        "White Glove Service",
        "Piano Tuning (after move)",
      ],
    },
    {
      key: "distanceKm",
      label: "Distance (km)",
      type: "number",
      min: 1,
    },
    {
      key: "estimatedVolume",
      label: "Estimated Volume (m³)",
      type: "number",
      min: 1,
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const elevatorMoving: FieldDefinition[] = [
    ...houseMoving,
    { key: "externalLiftRequired", label: "Rent External Elevator", type: "checkbox", defaultValue: true },
    { key: "facadeAccess", label: "Facade / Balcony Access", type: "text" },
  ];

  const longDistanceMoving: FieldDefinition[] = [
    ...houseMoving,
    { key: "distanceKm", label: "Distance (km)", type: "number", min: 10 },
    { key: "multipleStops", label: "Has Stopover", type: "checkbox" },
    { key: "insuranceNeeded", label: "Insurance Request", type: "checkbox" },
  ];

  const internationalMoving: FieldDefinition[] = [
    ...longDistanceMoving,
    { key: "destinationCountry", label: "Destination Country", type: "text", required: true },
    { key: "customsDocuments", label: "Customs Documents Ready", type: "checkbox" },
  ];

  // Single Item Moving - Özel form (Buzdolabı, Çamaşır Makinesi, vb.)
  const singleItemMoving: FieldDefinition[] = [
    {
      key: "itemType",
      label: "Item Type",
      type: "select",
      options: ["Refrigerator", "Washing Machine", "Dishwasher", "Sofa", "Bed", "Piano", "Safe", "TV", "Other"],
      required: true,
    },
    { key: "itemDescription", label: "Item Description / Brand & Model", type: "text" },
    { key: "quantity", label: "Quantity", type: "number", min: 1, max: 10, required: true },
    {
      key: "itemDimensions",
      label: "Item Dimensions (L x W x H in cm)",
      type: "text",
    },
    {
      key: "itemWeight",
      label: "Item Weight (kg)",
      type: "number",
      min: 1,
      max: 5000,
    },
    { key: "pickupAddress", label: "Pickup Address", type: "text", required: true },
    {
      key: "pickupFloor",
      label: "Pickup Floor",
      type: "number",
      min: 0,
      max: 100,
    },
    { key: "dropoffAddress", label: "Delivery Address", type: "text", required: true },
    {
      key: "dropoffFloor",
      label: "Delivery Floor",
      type: "number",
      min: 0,
      max: 100,
    },
    {
      key: "accessDetails",
      label: "Elevator / Moving Details",
      type: "select",
      options: ["Elevator at Both", "Elevator at Origin Only", "Elevator at Destination Only", "No Elevator", "Stairs Only"],
      required: true,
    },
    {
      key: "needsPackaging",
      label: "Packing / Protection Required",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "needsDisassembly",
      label: "Disassembly Required",
      type: "checkbox",
    },
    {
      key: "needsReassembly",
      label: "Reassembly Required at Destination",
      type: "checkbox",
    },
    {
      key: "fragile",
      label: "Fragile Item",
      type: "checkbox",
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Installation Service",
        "Connection Service (Water/Electric)",
        "Removal Service (Old Item)",
        "Cleaning Service",
        "Insurance",
        "White Glove Service",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "preferredTime", label: "Preferred Time", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Box Moving - Özel form
  const boxMoving: FieldDefinition[] = [
    { key: "boxCount", label: "Number of Boxes", type: "number", min: 1, max: 500, required: true },
    {
      key: "boxSize",
      label: "Box Size Distribution",
      type: "select",
      options: ["All Small", "All Medium", "All Large", "Mixed Sizes"],
      required: true,
    },
    {
      key: "smallBoxCount",
      label: "Number of Small Boxes",
      type: "number",
      min: 0,
    },
    {
      key: "mediumBoxCount",
      label: "Number of Medium Boxes",
      type: "number",
      min: 0,
    },
    {
      key: "largeBoxCount",
      label: "Number of Large Boxes",
      type: "number",
      min: 0,
    },
    {
      key: "boxContents",
      label: "Box Contents",
      type: "chips",
      options: ["Books", "Clothes", "Kitchen Items", "Fragile Items", "Electronics", "Documents", "Mixed"],
    },
    { key: "pickupAddress", label: "Pickup Address", type: "text", required: true },
    {
      key: "pickupFloor",
      label: "Pickup Floor",
      type: "number",
      min: 0,
    },
    { key: "dropoffAddress", label: "Delivery Address", type: "text", required: true },
    {
      key: "dropoffFloor",
      label: "Delivery Floor",
      type: "number",
      min: 0,
    },
    {
      key: "stairsAccess",
      label: "Stairs / Elevator Information",
      type: "select",
      options: ["Elevator Available Both Sides", "Elevator Only at Pickup", "Elevator Only at Delivery", "Stairs Only", "Both Stairs and Elevator"],
    },
    {
      key: "weightEstimate",
      label: "Estimated Total Weight (kg)",
      type: "number",
      min: 1,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Packing Service",
        "Unpacking Service",
        "Box Labeling",
        "Inventory List",
        "Fragile Handling",
        "Storage Option",
      ],
    },
    { key: "preferredDate", label: "Delivery Date", type: "text" },
    { key: "preferredTime", label: "Preferred Time", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Storage Template - Özel form
  const storageTemplate: FieldDefinition[] = [
    {
      key: "storageDuration",
      label: "Storage Duration",
      type: "select",
      options: ["1 Month", "3 Months", "6 Months", "12 Months", "24 Months", "Unspecified"],
      required: true,
    },
    { key: "spaceSize", label: "Space Needed (m²)", type: "number", min: 5, max: 500, required: true },
    {
      key: "itemType",
      label: "Type of Items to Store",
      type: "chips",
      options: ["Furniture", "Appliances", "Electronics", "Boxes", "Vehicles", "Documents", "Seasonal Items", "Mixed"],
      required: true,
    },
    {
      key: "estimatedVolume",
      label: "Estimated Volume (m³)",
      type: "number",
      min: 1,
    },
    {
      key: "itemCount",
      label: "Estimated Number of Items",
      type: "number",
      min: 1,
    },
    {
      key: "climateControl",
      label: "Climate Control Required",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "securityLevel",
      label: "Security Level Required",
      type: "select",
      options: ["Standard", "Enhanced", "High Security"],
    },
    {
      key: "accessFrequency",
      label: "Storage Access Frequency",
      type: "select",
      options: ["Rare (Once a Month or Less)", "Monthly", "Weekly", "As Needed", "24/7 Access"],
    },
    {
      key: "insurance",
      label: "Insurance Coverage Required",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "pickupService",
      label: "Need Pickup Service",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "deliveryService",
      label: "Need Delivery Service When Retrieving",
      type: "checkbox",
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Packing for Storage",
        "Inventory Management",
        "Photo Documentation",
        "Cleaning Before Storage",
        "Protective Wrapping",
        "Regular Inspection",
      ],
    },
    { key: "storageStartDate", label: "Storage Start Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Disposal Template - Özel form
  const disposalTemplate: FieldDefinition[] = [
    {
      key: "wasteType",
      label: "Waste Type",
      type: "select",
      options: ["Furniture", "Appliances", "Electronics", "Construction Waste", "Garden Waste", "Hazardous Waste", "Mixed Waste", "Other"],
      required: true,
    },
    {
      key: "wasteItems",
      label: "Waste Items Details",
      type: "chips",
      options: ["Old Furniture", "Broken Appliances", "Electronic Waste", "Construction Materials", "Yard Waste", "Clothes", "Other"],
    },
    {
      key: "volume",
      label: "Estimated Volume (m³)",
      type: "number",
      min: 1,
      max: 100,
    },
    {
      key: "weight",
      label: "Estimated Weight (kg)",
      type: "number",
      min: 1,
    },
    {
      key: "itemCount",
      label: "Number of Items",
      type: "number",
      min: 1,
      max: 500,
    },
    { key: "pickupAddress", label: "Pickup Address", type: "text", required: true },
    {
      key: "pickupFloor",
      label: "Pickup Floor",
      type: "number",
      min: 0,
    },
    {
      key: "dropoffAddress",
      label: "Delivery / Disposal Point (Optional)",
      type: "text",
    },
    {
      key: "disposalMethod",
      label: "Disposal Method",
      type: "select",
      options: ["Recycling", "Donation", "Landfill", "Professional Disposal", "Not Specified"],
    },
    {
      key: "needsDisassembly",
      label: "Disassembly Required Before Pickup",
      type: "checkbox",
    },
    {
      key: "needsDismantling",
      label: "Dismantling / Cutting Required",
      type: "checkbox",
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Disassembly Service",
        "Dismantling Service",
        "Cutting Service",
        "Hauling Service",
        "Dumpster Rental",
        "Recycling Service",
      ],
    },
    { key: "preferredDate", label: "Pickup Date", type: "text" },
    { key: "preferredTime", label: "Preferred Time", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Freight Template - Özel form
  const freightTemplate: FieldDefinition[] = [
    {
      key: "goodsType",
      label: "Freight Type / Description (e.g., Machinery, Equipment, Materials, etc.)",
      type: "text",
      required: true,
    },
    {
      key: "goodsCategory",
      label: "Goods Category",
      type: "select",
      options: ["Machinery", "Equipment", "Raw Materials", "Finished Products", "Furniture", "Construction Materials", "Other"],
    },
    {
      key: "packaging",
      label: "Packaging Type",
      type: "select",
      options: ["Palletized", "Boxed", "Crated", "Loose Items", "Wrapped", "On Skids", "Containerized"],
    },
    {
      key: "weight",
      label: "Total Weight (kg)",
      type: "number",
      min: 1,
      max: 50000,
      required: true,
    },
    {
      key: "volume",
      label: "Total Volume (m³)",
      type: "number",
      min: 0.1,
    },
    {
      key: "dimensions",
      label: "Largest Item Dimensions (L x W x H in cm, e.g., 300 x 200 x 150)",
      type: "text",
    },
    {
      key: "itemCount",
      label: "Number of Items / Pallets",
      type: "number",
      min: 1,
    },
    { key: "pickupAddress", label: "Pickup Point", type: "text", required: true },
    {
      key: "pickupType",
      label: "Pickup Location Type",
      type: "select",
      options: ["Warehouse", "Business", "Residential", "Dock", "Port", "Other"],
    },
    { key: "dropoffAddress", label: "Delivery Point", type: "text", required: true },
    {
      key: "deliveryType",
      label: "Delivery Location Type",
      type: "select",
      options: ["Warehouse", "Business", "Residential", "Dock", "Port", "Other"],
    },
    {
      key: "loadingHelp",
      label: "Loading / Unloading",
      type: "select",
      options: ["Sender Provides", "Receiver Provides", "Expert Brings", "Both Sides Handle"],
      required: true,
    },
    {
      key: "specialHandling",
      label: "Special Handling Required",
      type: "chips",
      options: ["Fragile", "Hazardous", "Temperature Controlled", "Liftgate Required", "Inside Delivery", "Appointment Required"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Packaging Service",
        "Palletizing Service",
        "Warehousing",
        "Insurance",
        "Tracking Service",
        "Loading Equipment Rental",
      ],
    },
    { key: "preferredDate", label: "Delivery Date", type: "text" },
    { key: "preferredTime", label: "Preferred Time Window", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const longDistanceFreight: FieldDefinition[] = [
    ...freightTemplate,
    { key: "distanceKm", label: "Distance (km)", type: "number", min: 20 },
    { key: "deliveryWindow", label: "Delivery Time", type: "select", options: ["1-2 Days", "3-5 Days", "1 Week", "Unspecified"] },
  ];

  const internationalFreight: FieldDefinition[] = [
    ...freightTemplate,
    { key: "destinationCountry", label: "Destination Country", type: "text", required: true },
    { key: "customsDocuments", label: "Customs Documents Ready", type: "checkbox" },
    { key: "incoterm", label: "Incoterm / Delivery Terms", type: "text" },
  ];

  // Vehicle Transport - Özel form
  const vehicleTransport: FieldDefinition[] = [
    {
      key: "vehicleType",
      label: "Vehicle Type",
      type: "select",
      options: ["Car", "SUV", "Truck", "Van", "Motorcycle", "RV", "Boat", "ATV", "Other"],
      required: true,
    },
    {
      key: "vehicleMake",
      label: "Vehicle Make / Brand",
      type: "text",
    },
    {
      key: "vehicleModel",
      label: "Vehicle Model / Year",
      type: "text",
    },
    {
      key: "vehicleCondition",
      label: "Vehicle Condition",
      type: "select",
      options: ["Operational", "Non-Operational", "Runs but not driveable", "Total Loss"],
      required: true,
    },
    {
      key: "isOperational",
      label: "Vehicle is Operational / Driveable",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "hasDamage",
      label: "Has Visible Damage",
      type: "checkbox",
    },
    {
      key: "hasKeys",
      label: "Keys Available",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "vehicleLength",
      label: "Vehicle Length (ft)",
      type: "number",
      min: 1,
      max: 60,
    },
    {
      key: "vehicleHeight",
      label: "Vehicle Height (ft)",
      type: "number",
      min: 1,
      max: 15,
    },
    {
      key: "vehicleWeight",
      label: "Vehicle Weight (lbs)",
      type: "number",
      min: 500,
    },
    {
      key: "pickupLocation",
      label: "Pickup Location",
      type: "text",
      required: true,
    },
    {
      key: "pickupLocationType",
      label: "Pickup Location Type",
      type: "select",
      options: ["Residential", "Business", "Dealership", "Garage", "Impound", "Other"],
    },
    {
      key: "dropoffLocation",
      label: "Delivery Location",
      type: "text",
      required: true,
    },
    {
      key: "deliveryLocationType",
      label: "Delivery Location Type",
      type: "select",
      options: ["Residential", "Business", "Dealership", "Garage", "Other"],
    },
    {
      key: "distanceKm",
      label: "Distance (km)",
      type: "number",
      min: 1,
    },
    {
      key: "transportMethod",
      label: "Transport Method",
      type: "select",
      options: ["Open Carrier", "Enclosed Carrier", "Flatbed", "Trailer", "Expert Recommendation"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Insurance Coverage",
        "Door-to-Door Service",
        "Expedited Shipping",
        "Vehicle Inspection",
        "Storage Service",
        "Towing Service (if needed)",
      ],
    },
    { key: "preferredDate", label: "Preferred Pickup Date", type: "text" },
    { key: "preferredDeliveryDate", label: "Preferred Delivery Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const towingTemplate: FieldDefinition[] = [
    {
      key: "vehicleType",
      label: "Vehicle to Transport",
      type: "select",
      options: ["Car", "SUV", "Motorcycle", "RV", "Other"],
      required: true,
    },
    { key: "issue", label: "Problem / Condition", type: "text" },
    { key: "pickupLocation", label: "Current Location", type: "text", required: true },
    { key: "dropoffLocation", label: "Destination Location", type: "text", required: true },
    { key: "urgency", label: "Urgency", type: "select", options: ["Immediately", "Same Day", "Schedulable"] },
  ];

  const passengerShuttle: FieldDefinition[] = [
    { key: "passengerCount", label: "Number of Passengers", type: "number", min: 1, required: true },
    { key: "routeDetails", label: "Route / Locations", type: "text", required: true },
    { key: "pickupTime", label: "Start Date & Time", type: "text", required: true },
    { key: "returnTrip", label: "Return Service Required", type: "checkbox" },
    { key: "vehicleClass", label: "Vehicle Class", type: "select", options: ["Economy", "Comfort", "Luxury", "VIP"] },
    { key: "specialRequests", label: "Special Requests", type: "text" },
  ];

  const rentalVehicle: FieldDefinition[] = [
    { key: "rentalDuration", label: "Rental Duration", type: "select", options: ["Hourly", "Daily", "Weekly", "Monthly"] },
    { key: "usagePurpose", label: "Usage Purpose", type: "text", required: true },
    { key: "pickupLocation", label: "Pickup Address", type: "text", required: true },
    { key: "dropoffLocation", label: "Delivery Address", type: "text" },
    { key: "needDriver", label: "I Need Driver", type: "checkbox" },
    { key: "loadCapacity", label: "Load Capacity (kg)", type: "number", min: 0 },
  ];

  const courierService: FieldDefinition[] = [
    { key: "packageType", label: "Shipment Type", type: "select", options: ["Documents", "Small Package", "Medium Box", "Large Box", "Special / Fragile"], required: true },
    { key: "packageSize", label: "Size / Weight", type: "select", options: ["Envelope", "Up to 5 kg", "Up to 15 kg", "Up to 30 kg", "Heavier"] },
    { key: "pickupAddress", label: "Pickup Address", type: "text", required: true },
    { key: "deliveryAddress", label: "Delivery Address", type: "text", required: true },
    { key: "pickupTime", label: "Pickup Time", type: "text" },
    { key: "deliveryUrgency", label: "Delivery Urgency", type: "select", options: ["Immediately", "Same Day", "Next Day", "Planned"] },
    { key: "returnDocument", label: "Document/Signature Return", type: "checkbox" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const vipTransferService: FieldDefinition[] = [
    { key: "passengerCount", label: "Number of Passengers", type: "number", min: 1, required: true },
    { key: "transferType", label: "Transfer Type", type: "select", options: ["Airport", "Within City", "Long Distance", "Event"], required: true },
    { key: "vehiclePreference", label: "Vehicle Preference", type: "select", options: ["Sedan", "SUV", "Minivan", "Limousine"] },
    { key: "pickupAddress", label: "Pickup Address / Terminal", type: "text", required: true },
    { key: "dropoffAddress", label: "Delivery Point", type: "text", required: true },
    { key: "pickupTime", label: "Pickup Date & Time", type: "text", required: true },
    { key: "amenities", label: "Additional Services", type: "chips", options: ["Welcome Board", "Beverages", "WiFi", "Large Trunk"] },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const medicalTransportService: FieldDefinition[] = [
    { key: "patientCondition", label: "Patient Condition", type: "select", options: ["Lying Down", "Standing", "Wheelchair", "Intensive Care"] , required: true },
    { key: "medicalSupport", label: "Medical Support", type: "chips", options: ["Paramedic", "Nurse", "Doctor", "Oxygen", "Monitor"] },
    { key: "pickupFacility", label: "Pickup Point", type: "text", required: true },
    { key: "dropoffFacility", label: "Delivery Point", type: "text", required: true },
    { key: "equipmentNeeds", label: "Equipment Needs", type: "chips", options: ["Stretcher", "Wheelchair", "Lift", "Other"] },
    { key: "transferTime", label: "Transfer Date & Time", type: "text", required: true },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const petRelocationService: FieldDefinition[] = [
    { key: "petType", label: "Pet Type", type: "select", options: ["Dog", "Cat", "Bird", "Small Breed", "Exotic"], required: true },
    { key: "petCount", label: "Number of Pets", type: "number", min: 1, required: true },
    { key: "requiresWalking", label: "Walking Included", type: "checkbox" },
    { key: "crateRequirement", label: "Crate / Carrier", type: "select", options: ["I Provide", "Expert Provides", "Not Needed"] },
    { key: "pickupAddress", label: "Pickup Address", type: "text", required: true },
    { key: "dropoffAddress", label: "Delivery Address", type: "text", required: true },
    { key: "serviceDate", label: "Service Date", type: "text" },
    { key: "specialNotes", label: "Special Requirements", type: "text" },
  ];

  const moneyTransferService: FieldDefinition[] = [
    { key: "transferAmount", label: "Amount", type: "number", min: 1, required: true },
    { key: "currency", label: "Currency", type: "select", options: TRANSFER_CURRENCY_OPTIONS, required: true },
    { key: "originCountry", label: "Sender Country", type: "text", required: true },
    { key: "destinationCountry", label: "Receiver Country", type: "text", required: true },
    { key: "deliveryMethod", label: "Delivery Method", type: "select", options: ["Bank Transfer", "Cash Delivery", "Mobile Wallet", "Door Delivery"] },
    { key: "transferPurpose", label: "Transfer Purpose", type: "select", options: ["Individual", "Family Support", "Commercial", "Education", "Health"] },
    { key: "urgency", label: "Urgency", type: "select", options: ["Standard", "Fast", "Same Day"] },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  assign(
    ["evden-eve-nakliyat", "ev-tasima", "ev-ici-esya-tasima"],
    houseMoving,
  );

  assign(["asansorlu-nakliyat"], elevatorMoving);

  assign(
    [
      "sehirler-arasi-esya-tasima",
      "eyalet-disina-ev-tasima",
    ],
    longDistanceMoving,
  );

  assign(["uluslararasi-ev-tasima"], internationalMoving);

  assign(["uluslararasi-nakliyat"], internationalFreight);

  assign(
    [
      "bulasik-makinesi-tasima",
      "buzdolabi-tasima",
      "camasir-makinesi-tasima",
      "koltuk-tasima",
      "yatak-tasima",
    ],
    singleItemMoving,
  );

  assign(["koli-tasima"], boxMoving);

  assign(["depo-kiralama", "esya-depolama", "ev-esyasi-depolama"], storageTemplate);

  assign(["cop-tasima"], disposalTemplate);

  assign(
    ["kisa-mesafe-nakliye", "sehir-ici-nakliye", "yuk-tasima"],
    freightTemplate,
  );

  assign(
    [
      "sehirler-arasi-yuk-tasima",
      "sehirler-arasi-nakliye",
    ],
    longDistanceFreight,
  );

  assign(["yurtdisi-kargo"], internationalFreight);

  assign(
    [
      "arac-tasima-transfer-hizmetleri",
      "sehirler-arasi-arac-tasima",
      "sehirler-arasi-motosiklet-tasima",
    ],
    vehicleTransport,
  );

  assign(["oto-cekici", "karavan-cekme", "tekne-tasima"], towingTemplate);

  assign(
    [
      "personel-servisi",
      "minibus-kiralama",
      "otobus-kiralama",
      "taksi",
      "sehirler-arasi-taksi",
      "ozel-sofor",
      "soforlu-arac-kiralama",
    ],
    passengerShuttle,
  );

  assign(["kamyonet-kiralama", "soforsuz-kiralik-kamyonet", "minivan-nakliye"], rentalVehicle);

  assign(["kurye-cagir", "motorlu-kurye"], courierService);
  assign(["vip-transfer", "vip-yolcu-transferi"], vipTransferService);
  assign(["ozel-ambulans"], medicalTransportService);
  assign(["pet-taksi", "kedi-tasima", "kopek-tasima-gezdirme"], petRelocationService);
  assign(["para-transferi"], moneyTransferService);

  return templates;
})();

const TAMIR_TEMPLATES: Record<string, FieldDefinition[]> = (() => {
  const templates: Record<string, FieldDefinition[]> = {};
  const assign = (slugs: string[], fields: FieldDefinition[]) => {
    slugs.forEach((slug) => {
      templates[slug] = cloneFields(fields);
    });
  };

  // Door Service - Özel detaylı form
  const doorService: FieldDefinition[] = [
    {
      key: "doorType",
      label: "Door Type",
      type: "select",
      options: ["Interior Door", "Exterior Door", "Sliding Door", "French Door", "Garage Door", "Gate", "Other"],
      required: true,
    },
    {
      key: "doorMaterial",
      label: "Door Material",
      type: "select",
      options: ["Wood", "Steel", "PVC", "Aluminum", "Glass", "Composite", "Other"],
      required: true,
    },
    {
      key: "workScope",
      label: "Work Type",
      type: "chips",
      options: ["Installation", "Repair", "Lock Replacement", "Lock Installation", "Glass Replacement", "Hinge Adjustment", "Door Frame Repair", "Door Replacement", "Other"],
      required: true,
    },
    {
      key: "doorWidth",
      label: "Door Width (cm)",
      type: "number",
      min: 60,
      max: 250,
    },
    {
      key: "doorHeight",
      label: "Door Height (cm)",
      type: "number",
      min: 180,
      max: 300,
    },
    {
      key: "doorThickness",
      label: "Door Thickness (cm)",
      type: "number",
      min: 1,
      max: 10,
    },
    {
      key: "supplyHardware",
      label: "Hardware / Lock Provided",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "needsFrame",
      label: "Door Frame Needed",
      type: "checkbox",
    },
    {
      key: "frameMaterial",
      label: "Frame Material",
      type: "select",
      options: ["Wood", "Steel", "PVC", "Aluminum", "Existing Frame"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Lock Installation",
        "Peephole Installation",
        "Doorbell Installation",
        "Weather Stripping",
        "Door Handle Installation",
        "Door Closer Installation",
        "Paint / Finish",
      ],
    },
    {
      key: "urgency",
      label: "Urgency",
      type: "select",
      options: ["Emergency", "Within 48 Hours", "Within 1 Week", "Schedulable"],
      required: true,
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Alarm Security - Özel detaylı form
  const alarmSecurity: FieldDefinition[] = [
    {
      key: "propertyType",
      label: "Property Type",
      type: "select",
      options: ["Apartment", "Detached House", "Office", "Store", "Warehouse", "Factory", "Other"],
      required: true,
    },
    {
      key: "propertySize",
      label: "Property Size (m²)",
      type: "number",
      min: 10,
      max: 10000,
    },
    {
      key: "numberOfRooms",
      label: "Number of Rooms / Areas",
      type: "number",
      min: 1,
      max: 100,
    },
    {
      key: "numberOfEntryPoints",
      label: "Number of Entry Points (Doors, Windows)",
      type: "number",
      min: 1,
      max: 50,
    },
    {
      key: "coverageArea",
      label: "Area to Protect (m²)",
      type: "number",
      min: 10,
      max: 10000,
      required: true,
    },
    {
      key: "systemType",
      label: "System Type",
      type: "select",
      options: ["Wired", "Wireless", "Hybrid", "Smart Home Integration", "Professional Recommendation"],
    },
    {
      key: "components",
      label: "Desired Components",
      type: "chips",
      options: [
        "Alarm Panel",
        "Door Contact Sensors",
        "Window Contact Sensors",
        "Motion Sensors",
        "Glass Break Sensors",
        "Security Cameras",
        "Fire Sensors",
        "Smoke Detectors",
        "Carbon Monoxide Detectors",
        "Siren / Alarm",
        "Keypad",
        "Remote Key Fob",
        "Mobile App Control",
      ],
      required: true,
    },
    {
      key: "existingSystem",
      label: "Existing System Status",
      type: "select",
      options: ["None", "To Be Replaced", "To Be Updated", "Faulty / Not Working", "Working but Needs Expansion"],
    },
    {
      key: "monitoringService",
      label: "Monitoring Service",
      type: "select",
      options: ["Self-Monitoring", "Professional Monitoring", "Remote Monitoring", "Mobile App Notifications"],
    },
    {
      key: "remoteMonitoring",
      label: "Remote Monitoring / Mobile App Request",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "integration",
      label: "Smart Home Integration",
      type: "chips",
      options: ["Google Home", "Amazon Alexa", "Apple HomeKit", "Zigbee", "Z-Wave", "Not Needed"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "CCTV Installation",
        "Access Control System",
        "Intercom System",
        "Smart Locks",
        "Window Sensors",
        "Garage Door Sensor",
        "Flood Sensors",
        "System Maintenance",
      ],
    },
    {
      key: "urgency",
      label: "Urgency",
      type: "select",
      options: ["Emergency", "Within 1 Week", "Within 2 Weeks", "Schedulable"],
    },
    { key: "preferredDate", label: "Preferred Installation Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Elevator Template - Özel form
  const elevatorTemplate: FieldDefinition[] = [
    {
      key: "buildingType",
      label: "Building Type",
      type: "select",
      options: ["Apartment", "Residential Complex", "Commercial", "Hotel", "Office Building", "Hospital", "Other"],
      required: true,
    },
    {
      key: "stopCount",
      label: "Number of Stops",
      type: "number",
      min: 1,
      max: 50,
      required: true,
    },
    {
      key: "capacityKg",
      label: "Capacity (kg)",
      type: "number",
      min: 100,
      max: 5000,
    },
    {
      key: "elevatorType",
      label: "Elevator Type",
      type: "select",
      options: ["Passenger", "Freight", "Service", "Residential", "Commercial"],
    },
    {
      key: "lastMaintenance",
      label: "Last Maintenance Date",
      type: "text",
    },
    {
      key: "issueDescription",
      label: "Problem Description",
      type: "text",
      required: true,
    },
    {
      key: "issueType",
      label: "Issue Type",
      type: "chips",
      options: [
        "Not Working / Stuck",
        "Stopping Issues",
        "Door Problems",
        "Noise / Vibration",
        "Emergency Button",
        "Electrical Issues",
        "Mechanical Issues",
        "Regular Maintenance",
      ],
    },
    {
      key: "emergencyService",
      label: "Emergency Service Request",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Preventive Maintenance",
        "Annual Inspection",
        "24/7 Emergency Service",
        "Modernization / Upgrade",
        "Door Replacement",
        "Cable Replacement",
      ],
    },
    { key: "preferredDate", label: "Preferred Service Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Lighting Template - Özel form
  const lightingTemplate: FieldDefinition[] = [
    {
      key: "fixtureCount",
      label: "Number of Fixtures to Install",
      type: "number",
      min: 1,
      max: 100,
      required: true,
    },
    {
      key: "lightingType",
      label: "Lighting Type",
      type: "select",
      options: ["Chandelier", "Pendant Light", "Recessed Lighting", "Track Lighting", "Wall Sconce", "Ceiling Light", "LED Strips", "Other"],
      required: true,
    },
    {
      key: "ceilingHeight",
      label: "Ceiling Height (m)",
      type: "number",
      min: 2,
      max: 10,
    },
    {
      key: "ceilingType",
      label: "Ceiling Type",
      type: "select",
      options: ["Concrete", "Drywall", "Drop Ceiling", "Wood", "Other"],
    },
    {
      key: "wiringReady",
      label: "Electrical Installation Ready",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "existingWiring",
      label: "Existing Wiring Status",
      type: "select",
      options: ["No Wiring", "Old Wiring Needs Update", "Wiring Ready", "Need New Wiring"],
    },
    {
      key: "needsLadder",
      label: "Ladder / Scaffold Provided",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "dimmerSwitch",
      label: "Dimmer Switch Installation",
      type: "checkbox",
    },
    {
      key: "smartControl",
      label: "Smart Control / Home Automation",
      type: "checkbox",
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Electrical Wiring",
        "Switch Installation",
        "Dimmer Installation",
        "Smart Home Integration",
        "Lighting Design Consultation",
        "Removal of Old Fixtures",
      ],
    },
    { key: "preferredTime", label: "Appointment Time", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Furniture Assembly - Özel form
  const furnitureAssembly: FieldDefinition[] = [
    {
      key: "itemType",
      label: "Furniture Type",
      type: "select",
      required: true,
      options: ["Wardrobe", "Dresser", "Bookshelf", "Bed / Base", "Modular Furniture", "Desk", "Table", "TV Stand", "Cabinet", "Other"],
    },
    {
      key: "brand",
      label: "Brand / Series",
      type: "text",
    },
    {
      key: "itemCount",
      label: "Number of Items",
      type: "number",
      min: 1,
      max: 20,
    },
    {
      key: "hasManual",
      label: "Has Installation Manual",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "packagingState",
      label: "Product Status",
      type: "select",
      options: ["New Packaged", "Disassembled", "Partially Packed", "Already Opened"],
      required: true,
    },
    {
      key: "roomLocation",
      label: "Room Location",
      type: "text",
    },
    {
      key: "floorLevel",
      label: "Floor Level",
      type: "select",
      options: ["Ground Floor", "2nd Floor", "3rd+ Floor", "Basement"],
    },
    {
      key: "hasElevator",
      label: "Elevator Available",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "disassemblyNeeded",
      label: "Old Furniture Removal / Disassembly Needed",
      type: "checkbox",
    },
    {
      key: "wallMounting",
      label: "Wall Mounting Required",
      type: "checkbox",
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Old Furniture Removal",
        "Old Furniture Disassembly",
        "Wall Mounting",
        "Drilling for Wall Mounts",
        "Furniture Moving / Positioning",
        "Protective Covering",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const bedRepair: FieldDefinition[] = [
    { key: "bedType", label: "Base / Bed Type", type: "select", options: ["Baza", "Bed Frame", "Motorized", "With Drawers", "Other"], required: true },
    { key: "issueType", label: "Problem", type: "chips", options: ["Shock Absorber", "Hinge", "Squeak", "Sagging", "Cover", "Other"] },
    { key: "age", label: "Product Age (years)", type: "number", min: 0 },
    { key: "hasParts", label: "Spare Parts Available", type: "checkbox" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const createApplianceTemplate = (issueOptions: string[]): FieldDefinition[] => [
    { key: "brandModel", label: "Brand / Model", type: "text", required: true },
    { key: "issueType", label: "Problem Description", type: "select", options: issueOptions, required: true },
    { key: "age", label: "Device Age (years)", type: "number", min: 0 },
    { key: "warrantyStatus", label: "Warranty Status", type: "select", options: ["Active", "Expired", "Unknown"] },
    { key: "onsiteService", label: "On-site Service Request", type: "checkbox", defaultValue: true },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Computer Repair - Özel form
  const computerRepair: FieldDefinition[] = [
    {
      key: "deviceType",
      label: "Device Type",
      type: "select",
      options: ["Desktop PC", "Laptop", "All-in-One PC", "Server", "Workstation", "Other"],
      required: true,
    },
    {
      key: "brandModel",
      label: "Brand / Model",
      type: "text",
    },
    {
      key: "operatingSystem",
      label: "Operating System",
      type: "select",
      options: ["Windows", "Mac OS", "Linux", "Other / Unknown"],
    },
    {
      key: "issueType",
      label: "Problem Description",
      type: "chips",
      options: [
        "Won't Start / Boot",
        "Slow Performance",
        "Hardware Failure",
        "Data Recovery",
        "Virus / Malware",
        "Screen Issues",
        "Keyboard / Mouse Issues",
        "Battery Issues (Laptop)",
        "Overheating",
        "Fan Cleaning",
        "Software Installation",
        "OS Reinstall",
        "Other",
      ],
      required: true,
    },
    {
      key: "dataBackup",
      label: "Data Backup Taken",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "dataRecovery",
      label: "Data Recovery Needed",
      type: "checkbox",
    },
    {
      key: "onsiteService",
      label: "On-site Service Request",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "urgent",
      label: "Emergency / Urgent Service",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Data Backup Service",
        "Data Recovery Service",
        "Virus Removal",
        "OS Reinstallation",
        "Hardware Upgrade",
        "Thermal Paste Replacement",
        "Fan Cleaning / Replacement",
        "Software Installation",
        "System Optimization",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Phone Repair - Özel form
  const phoneRepair: FieldDefinition[] = [
    {
      key: "brandModel",
      label: "Brand / Model (e.g., iPhone 13, Samsung Galaxy S21, etc.)",
      type: "text",
      required: true,
    },
    {
      key: "deviceColor",
      label: "Device Color",
      type: "text",
    },
    {
      key: "issueType",
      label: "Problem",
      type: "chips",
      options: [
        "Screen Broken / Cracked",
        "Screen Replacement",
        "Battery Issues",
        "Battery Replacement",
        "Charging Port Issues",
        "Water Damage",
        "Software Issues",
        "Not Turning On",
        "Camera Issues",
        "Speaker / Microphone Issues",
        "Button Issues",
        "Back Glass Replacement",
        "Other",
      ],
      required: true,
    },
    {
      key: "screenProtection",
      label: "Screen Protector Needed",
      type: "checkbox",
    },
    {
      key: "warrantyStatus",
      label: "Warranty Status",
      type: "select",
      options: ["Active Warranty", "Expired", "No Warranty", "Unknown"],
    },
    {
      key: "dataConsent",
      label: "Data Backup Taken / Data Recovery Needed",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "passcodeKnown",
      label: "Passcode / Lock Known",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "onsiteService",
      label: "On-site Service Request",
      type: "checkbox",
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Data Backup Service",
        "Data Recovery Service",
        "Screen Protector Installation",
        "Case Installation",
        "Software Update",
        "Battery Calibration",
        "Phone Unlocking",
      ],
    },
    {
      key: "urgency",
      label: "Urgency",
      type: "select",
      options: ["Emergency (Same Day)", "Within 24 Hours", "Within 3 Days", "Schedulable"],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const networkSetup: FieldDefinition[] = [
    { key: "serviceType", label: "Service Type", type: "select", options: ["Modem", "Router", "Wi-Fi Booster", "Fiber Installation", "Motorized Blind", "Other"], required: true },
    { key: "propertyType", label: "Area", type: "select", options: ["Apartment", "Detached", "Office", "Commercial"] },
    { key: "floorCount", label: "Number of Floors / Rooms", type: "number", min: 1 },
    { key: "cableLength", label: "Estimated Cable Length (m)", type: "number", min: 0 },
    { key: "existingEquipment", label: "Existing Equipment", type: "text" },
    { key: "preferredTime", label: "Appointment Date", type: "text" },
  ];

  const electricalInfrastructure: FieldDefinition[] = [
    {
      key: "serviceScope",
      label: "Installation Scope",
      type: "chips",
      options: ["Yeni Çekim", "Yenileme", "Arıza Giderme", "Proje Uygulama", "Other"],
      required: true,
    },
    { key: "propertyType", label: "Property Type", type: "select", options: ["Apartman", "Villa", "Office", "Commercial", "Sanayi"], required: true },
    { key: "floorCount", label: "Number of Floors", type: "number", min: 1 },
    { key: "powerCapacity", label: "Requested Power (kVA)", type: "number", min: 1 },
    { key: "projectAvailable", label: "Project / Plan Available", type: "checkbox" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const hvacTemplate: FieldDefinition[] = [
    { key: "systemType", label: "System Type", type: "select", options: ["Air Conditioning", "VRF", "Ventilation", "Fan-Coil", "Other"], required: true },
    { key: "areaSize", label: "Area (m²)", type: "number", min: 10 },
    { key: "serviceScope", label: "Service", type: "select", options: ["Installation", "Maintenance", "Breakdown", "Balancing"] },
    { key: "floorCount", label: "Number of Floors", type: "number", min: 1 },
    { key: "maintenanceContract", label: "Periodic Maintenance Request", type: "checkbox" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const automationTemplate: FieldDefinition[] = [
    { key: "systemScope", label: "Automation Scope", type: "chips", options: ["Lighting", "HVAC", "Security", "Energy Monitoring", "Other"] },
    { key: "propertyType", label: "Area", type: "select", options: ["Apartment", "Site", "Office", "Facility"], required: true },
    { key: "brandPreference", label: "Brand / Platform", type: "text" },
    { key: "integration", label: "Existing System Integration", type: "checkbox" },
    { key: "timeline", label: "Target Implementation Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Electrical Repair - Özel form
  const electricalRepair: FieldDefinition[] = [
    {
      key: "issueType",
      label: "Problem",
      type: "chips",
      options: [
        "Short Circuit",
        "Fuse Blown",
        "Outlet / Switch Not Working",
        "Lighting Issues",
        "Circuit Breaker Tripping",
        "Power Outage",
        "Electrical Panel Issues",
        "Wiring Problems",
        "GFCI Issues",
        "Voltage Problems",
        "Sparkling / Burning Smell",
        "Other",
      ],
      required: true,
    },
    {
      key: "affectedArea",
      label: "Affected Area",
      type: "select",
      options: ["Entire Building", "Entire Apartment / Unit", "Specific Room", "Outdoor", "Kitchen", "Bathroom", "Bedroom", "Living Room", "Other"],
      required: true,
    },
    {
      key: "powerOutage",
      label: "Complete Power Outage",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "safetyRisk",
      label: "Safety Risk / Fire Hazard Present",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "numberOfOutlets",
      label: "Number of Outlets / Switches Affected",
      type: "number",
      min: 1,
      max: 50,
    },
    {
      key: "ageOfWiring",
      label: "Age of Electrical System",
      type: "select",
      options: ["New (0-5 years)", "Recent (6-15 years)", "Older (16-30 years)", "Very Old (30+ years)", "Unknown"],
    },
    {
      key: "urgency",
      label: "Urgency",
      type: "select",
      options: ["Emergency (Immediate)", "Within 24 Hours", "Within 3 Days", "Schedulable"],
      required: true,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Electrical Inspection",
        "Wiring Upgrade",
        "Panel Upgrade",
        "Outlet Installation",
        "GFCI Installation",
        "Safety Inspection",
        "Code Compliance Check",
        "Emergency Service",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const plumbingInfrastructure: FieldDefinition[] = [
    { key: "serviceScope", label: "Installation Scope", type: "chips", options: ["Hot/Cold Water", "Waste Water", "Heating", "Fire", "Other"] },
    { key: "propertyType", label: "Property Type", type: "select", options: ["Apartman", "Villa", "Office", "Commercial", "Sanayi"], required: true },
    { key: "floorCount", label: "Number of Floors", type: "number", min: 1 },
    { key: "materialPreference", label: "Material Preference", type: "select", options: ["PPRC", "PEX", "Copper", "Steel", "Unspecified"] },
    { key: "existingRemoval", label: "Remove Old Installation", type: "checkbox" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Drainage Template - Özel form
  const drainageTemplate: FieldDefinition[] = [
    {
      key: "drainLocation",
      label: "Pipe / Drain Location",
      type: "select",
      options: ["Kitchen Sink", "Bathroom Sink", "Bathtub / Shower", "Toilet", "Floor Drain", "Main Sewer Line", "Manhole", "Outdoor Drain", "Other"],
      required: true,
    },
    {
      key: "blockageLevel",
      label: "Blockage Level",
      type: "select",
      options: ["Partial Blockage", "Complete Blockage", "Slow Drain", "Frequent Recurrence", "Backing Up"],
      required: true,
    },
    {
      key: "symptoms",
      label: "Symptoms",
      type: "chips",
      options: ["Water Not Draining", "Slow Drainage", "Bad Odor", "Gurgling Sounds", "Water Backing Up", "Multiple Drains Affected"],
    },
    {
      key: "cleaningMethod",
      label: "Preferred Method",
      type: "select",
      options: ["Drain Snake / Auger", "High Pressure Water Jetting", "Chemical Cleaning", "Camera Inspection First", "Expert Recommendation"],
    },
    {
      key: "inspectionNeeded",
      label: "Camera Inspection Request",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "rootInfiltration",
      label: "Suspected Root Infiltration",
      type: "checkbox",
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Camera Inspection",
        "Root Removal",
        "Pipe Repair",
        "Pipe Replacement",
        "Preventive Maintenance",
        "Chemical Treatment",
        "Regular Cleaning Service",
      ],
    },
    {
      key: "urgency",
      label: "Urgency",
      type: "select",
      options: ["Emergency (Immediate)", "Within 24 Hours", "Within 3 Days", "Schedulable"],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const locksmithTemplate: FieldDefinition[] = [
    { key: "doorType", label: "Door Type", type: "select", options: ["Wood", "Steel", "PVC", "Other"], required: true },
    { key: "lockSituation", label: "Status", type: "select", options: ["Key Inside", "Key Lost", "Change Lock", "Stuck"] },
    { key: "emergency", label: "Emergency Service", type: "checkbox", defaultValue: true },
    { key: "timeWindow", label: "Available Time", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const antennaTemplate: FieldDefinition[] = [
    { key: "propertyType", label: "Installation Area", type: "select", options: ["Roof", "Balcony", "Garden", "Wall"] },
    { key: "serviceType", label: "Dish Service", type: "select", options: ["New Installation", "Direction Adjustment", "Moving", "Maintenance"] },
    { key: "cableLength", label: "Cable Length (m)", type: "number", min: 0 },
    { key: "signalDevices", label: "Number of Devices", type: "number", min: 1 },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const ovenCutTemplate: FieldDefinition[] = [
    { key: "counterMaterial", label: "Counter Material", type: "select", options: ["Granite", "Marble", "Quartz", "Ceramic", "Other"], required: true },
    { key: "applianceModel", label: "Built-in Model / Size", type: "text", required: true },
    { key: "currentOpening", label: "Current Opening (cm)", type: "text" },
    { key: "installation", label: "Installation Included", type: "checkbox", defaultValue: true },
    { key: "debrisCleanup", label: "Cleanup After Cutting", type: "checkbox" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const tvInstall: FieldDefinition[] = [
    { key: "serviceType", label: "Service", type: "select", options: ["Installation", "Repair", "Mount Installation", "Cable Concealment"], required: true },
    { key: "screenSize", label: "Screen Size (inches)", type: "number", min: 20 },
    { key: "wallType", label: "Duvar Türü", type: "select", options: ["Concrete", "Brick", "Drywall", "Other"] },
    { key: "mountProvided", label: "Mount Available", type: "checkbox" },
    { key: "deviceCount", label: "Devices to Connect", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const dataRecovery: FieldDefinition[] = [
    { key: "deviceType", label: "Storage Type", type: "select", options: ["HDD", "SSD", "Server", "RAID", "Other"], required: true },
    { key: "failureType", label: "Failure Type", type: "chips", options: ["Deletion", "Formatting", "Mechanical", "Electrical", "Water Damage"] },
    { key: "capacity", label: "Capacity (GB)", type: "number", min: 1 },
    { key: "requiresReport", label: "Report / Delivery Certificate", type: "checkbox" },
    { key: "urgent", label: "Urgent Job", type: "checkbox" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const shadingMotorTemplate: FieldDefinition[] = [
    { key: "productType", label: "Item Type", type: "select", options: ["Roller Blind", "Shutter", "Pergola", "Other"], required: true },
    { key: "width", label: "Width (cm)", type: "number", min: 40 },
    { key: "height", label: "Height (cm)", type: "number", min: 40 },
    { key: "motorBrand", label: "Motor Brand", type: "text" },
    { key: "controlType", label: "Control System", type: "select", options: ["Switch", "Remote Control", "Smart Home", "Other"] },
    { key: "needsReplacement", label: "Motor Replacement Required", type: "checkbox" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const tireService: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Commercial", "Motorcycle"], required: true },
    { key: "tireSize", label: "Tire Size", type: "text" },
    { key: "serviceScope", label: "Service Scope", type: "chips", options: ["Replacement", "Balance", "Repair", "Alignment", "Storage"] },
    { key: "tireSupply", label: "Who Provides Tires", type: "select", options: ["I Will Provide", "Service Provides"] },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const brakeService: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Commercial", "Motorcycle"], required: true },
    { key: "brakeType", label: "Brake Pad Type", type: "select", options: ["Front", "Rear", "Disk", "Drum"] },
    { key: "symptoms", label: "Symptoms", type: "chips", options: ["Ses", "Vibration", "Braking Distance Increased", "Warning Light"] },
    { key: "partSupply", label: "Spare Parts Supply", type: "select", options: ["I Provide", "Service Provides"] },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const engineOilService: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Commercial"], required: true },
    { key: "engineType", label: "Engine Type", type: "select", options: ["Gasoline", "Diesel", "Hybrid"], required: true },
    { key: "kilometer", label: "Kilometers", type: "number", min: 0 },
    { key: "oilGrade", label: "Preferred Oil", type: "text" },
    { key: "filterChange", label: "Filter Change Required", type: "checkbox", defaultValue: true },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const autoDetailing: FieldDefinition[] = [
    { key: "serviceFocus", label: "Service Content", type: "chips", options: ["Exterior Wash", "Interior Detail", "Engine Cleaning", "Wax Polish", "Ceramic Coating"] },
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Hatchback", "Sedan", "SUV", "Commercial"], required: true },
    { key: "locationType", label: "Service Location", type: "select", options: ["Serviste", "On-site"], required: true },
    { key: "timePreference", label: "Appointment Time", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  const seatCleaning: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Hatchback", "Sedan", "SUV", "Minivan"], required: true },
    { key: "material", label: "Upholstery Material", type: "select", options: ["Fabric", "Leather", "Alcantara", "Mixed"] },
    { key: "stainLevel", label: "Dirt Level", type: "select", options: ["Light", "Medium", "High"] },
    { key: "childSeat", label: "Child Seat Cleaning", type: "checkbox" },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const paintBodyService: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Commercial"], required: true },
    { key: "damageArea", label: "Damage Area", type: "text", required: true },
    { key: "serviceScope", label: "Work Type", type: "chips", options: ["Bodywork", "Spot Paint", "Full Paint", "Dent Repair"] },
    { key: "colorCode", label: "Color Code", type: "text" },
    { key: "photosAvailable", label: "I Will Share Photos", type: "checkbox" },
  ];

  const filmWrapService: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Commercial"], required: true },
    { key: "serviceType", label: "Service Type", type: "select", options: ["Cam Filmi", "Folyo Kaplama", "PPF", "Kısmi Kaplama"], required: true },
    { key: "coverageArea", label: "Kaplama Alanı", type: "chips", options: ["Tüm Araç", "Ön Cam", "Yan Camlar", "Kaput", "Tampon"] },
    { key: "shadeLevel", label: "Karartma / Kalınlık", type: "select", options: ["%50", "%35", "%20", "%5", "Unspecified"] },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const ceramicCoatingService: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Commercial"], required: true },
    { key: "surfaceType", label: "Uygulama Yüzeyi", type: "select", options: ["Dış Boya", "Plastic", "Jant", "İç Trim"], required: true },
    { key: "coatingLevel", label: "Koruma Süresi", type: "select", options: ["1 Yıl", "2 Yıl", "3+ Yıl", "Unspecified"] },
    { key: "maintenanceNeeded", label: "Periyodik Bakım İstiyorum", type: "checkbox" },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const tuningService: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Performans"], required: true },
    { key: "serviceScope", label: "Tuning Türü", type: "chips", options: ["Chip Yazılım", "Egzoz", "Süspansiyon", "Görsel", "Other"] },
    { key: "engineDetails", label: "Motor / Model Detayı", type: "text" },
    { key: "inspectionNeeded", label: "Dyno Ölçümü İstiyorum", type: "checkbox" },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const autoInspectionService: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Commercial"], required: true },
    { key: "inspectionScope", label: "İnceleme Kapsamı", type: "chips", options: ["Ekspertiz", "Dyno", "Boyakontrol", "Motor", "Elektrik"] },
    { key: "locationType", label: "Service Location", type: "select", options: ["Serviste", "On-site"] },
    { key: "vehicleYear", label: "Araç Model Yılı", type: "number", min: 1990 },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const autoElectricalService: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Commercial"], required: true },
    { key: "issueType", label: "Problem", type: "chips", options: ["Marş", "Şarj", "Akü", "Lighting", "Elektronik Kontrol"] },
    { key: "warningLights", label: "Uyarı Lambası Var", type: "checkbox" },
    { key: "diagnostics", label: "Diagnostik Yapılsın", type: "checkbox", defaultValue: true },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const autoClimateService: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Commercial"], required: true },
    { key: "issueType", label: "Problem", type: "chips", options: ["Soğutmuyor", "Kokuyor", "Ses", "Gaz Eksikliği", "Klima Çalışmıyor"] },
    { key: "serviceScope", label: "Process", type: "select", options: ["Maintenance", "Gaz Dolumu", "Repair", "Cleaning"] },
    { key: "filterChange", label: "Polen Filtresi Değişsin", type: "checkbox" },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const generalAutoRepair: FieldDefinition[] = [
    { key: "vehicleType", label: "Vehicle Type", type: "select", options: ["Passenger Car", "SUV", "Commercial"], required: true },
    { key: "issueDescription", label: "Sorun Açıklaması", type: "text", required: true },
    { key: "warningLights", label: "Gösterge Uyarısı Var", type: "checkbox" },
    { key: "needsTowing", label: "Çekici Gerekli", type: "checkbox" },
    { key: "preferredDate", label: "Appointment Date", type: "text" },
  ];

  const petTransportCare: FieldDefinition[] = [
    { key: "serviceType", label: "Service", type: "select", options: ["Pet Taksi", "Günlük Bakım", "Veteriner Transfer", "Pansiyon"], required: true },
    { key: "petType", label: "Pet Type", type: "select", options: ["Cat", "Dog", "Bird", "Kemirgen", "Other"], required: true },
    { key: "petCount", label: "Number of Pets", type: "number", min: 1, required: true },
    { key: "specialNeeds", label: "Special Requirements", type: "text" },
    { key: "serviceDate", label: "Service Date", type: "text", required: true },
  ];

  assign([
    "ahsap-kapi-montaji",
    "ahsap-kapi-tamiri",
    "celik-kapi-kilit-degistirme",
    "kapi-cami-degisimi",
    "kapi-kilidi-degistirme",
    "pvc-kapi-tamiri",
  ], doorService);

  assign([
    "alarm-sistemleri",
    "guvenlik-kamera",
    "guvenlik-kamera-sistemleri",
    "video-kamera-montaji",
    "diafon-sistemleri",
    "goruntulu-diafon",
  ], alarmSecurity);

  assign(["asansor-bakim"], elevatorTemplate);

  assign(["avize-montaj"], lightingTemplate);
  assign([
    "dolap-kurulumu",
    "dolap-montaji",
    "dolap-sokme-takma",
    "gardrop-montaji",
    "duvara-raf-montaji",
    "ikea-montaj",
  ], furnitureAssembly);

  assign(["baza-tamiri"], bedRepair);

  assign([
    "bulasik-makinesi-tamiri",
  ], createApplianceTemplate(["Su Almıyor", "Su Boşaltmıyor", "Çalışmıyor", "Hata Kodu", "Ses Yapıyor", "Other"]));

  assign([
    "buzdolabi-gaz-dolumu",
  ], createApplianceTemplate(["Soğutmuyor", "Gaz Bitti", "Koku", "Devreye Girmiyor", "Other"]));

  assign([
    "buzdolabi-motor-degisimi",
  ], createApplianceTemplate(["Motor Çalışmıyor", "Aşırı Isınma", "Sigorta Attırıyor", "Ses Yapıyor", "Other"]));

  assign([
    "buzdolabi-servisi",
  ], createApplianceTemplate(["Soğutmuyor", "Buzlanma", "Su Akıtıyor", "Kapak Sorunu", "Ses", "Other"]));

  assign([
    "camasir-makinesi-tamiri",
    "camasir-makinesi-su-kaciriyor",
    "camasir-makinesi-kart-tamiri",
  ], createApplianceTemplate(["Çalışmıyor", "Su Almıyor", "Su Boşaltmıyor", "Vibration", "Elektronik", "Other"]));

  assign([
    "firin-tamiri",
    "elektrikli-supurge-tamiri",
    "termosifon-montaji",
    "termosifon-tamiri",
    "beyaz-esya-servisi",
  ], createApplianceTemplate(["Çalışmıyor", "Isıtmıyor", "Hata Kodu", "Gürültü", "Su Kaçağı", "Other"]));

  assign([
    "bilgisayar-tamiri",
    "laptop-tamiri",
    "notebook-tamiri",
    "fan-temizligi-ve-termal-macun-degisimi",
  ], computerRepair);

  assign(["cep-telefonu-servis"], phoneRepair);

  assign(["harddisk-veri-kurtarma"], dataRecovery);

  assign([
    "modem-kurulumu",
    "router-kurulumu",
    "wifi-cekim-guclendirici",
    "fiber-kablo-cekimi",
    "internet-kablosu-cekme",
  ], networkSetup);

  assign(["stor-perde-motor-tamiri", "elektrikli-panjur-tamiri"], shadingMotorTemplate);

  assign([
    "bina-elektrik-tesisati",
    "daire-elektrik-tesisati",
    "insaat-elektrik-tesisati",
  ], electricalInfrastructure);

  assign([
    "elektrik-hatti-cekme",
    "elektrik-montaj",
    "elektrik-proje-cizimi",
    "elektrik-tamiri",
    "elektrik-tesisati",
    "elektrikci-elektrik-tesisati",
  ], electricalRepair);

  assign([
    "merkezi-iklimlendirme",
    "havalandirma-sistemleri",
  ], hvacTemplate);

  assign(["otomasyon-sistemleri"], automationTemplate);

  assign([
    "bina-su-tesisati",
    "su-sizmasi-tamiri",
    "tesisatci-su-kacagi",
    "su-tesisati-tamiri",
  ], plumbingInfrastructure);

  assign([
    "su-gider-acma",
    "kanalizasyon-acma",
    "cama-menfez-acma",
  ], drainageTemplate);

  assign(["cilingir-kapi-acma"], locksmithTemplate);

  assign(["canak-anten-kurulumu"], antennaTemplate);

  assign(["ankastre-ocak-mermer-kesimi"], ovenCutTemplate);

  assign([
    "televizyon-kurulum",
    "televizyon-tamiri",
  ], tvInstall);
  assign(["lastik-degisimi", "lastikci", "oto-lastik"], tireService);
  assign(["balata-degisimi", "baski-balata-degisimi"], brakeService);
  assign(["motor-yag-degisimi"], engineOilService);
  assign(["oto-bakim-detayli-temizlik", "pasta-cila", "arac-bakim"], autoDetailing);
  assign(["arac-koltuk-temizleme"], seatCleaning);
  assign(["oto-boya", "oto-kaporta-boya", "boyasiz-gocuk-duzeltme"], paintBodyService);
  assign(["oto-cam-filmi", "cam-filmi", "arac-folyo-kaplama", "arac-kaplama", "ppf-kaplama"], filmWrapService);
  assign(["oto-seramik-kaplama", "arac-seramik-kaplama", "seramik-kaplama"], ceramicCoatingService);
  assign(["tuning"], tuningService);
  assign(["oto-ekspertiz"], autoInspectionService);
  assign(["oto-elektrik"], autoElectricalService);
  assign(["oto-klima"], autoClimateService);
  assign(["oto-tamir"], generalAutoRepair);
  assign(["pet-taksi-pet-bakimi"], petTransportCare);

  return templates;
})();

const LESSON_TEMPLATES: Record<string, FieldDefinition[]> = (() => {
  const templates: Record<string, FieldDefinition[]> = {};
  const assign = (slugs: string[], fields: FieldDefinition[]) => {
    slugs.forEach((slug) => {
      templates[slug] = cloneFields(fields);
    });
  };

  type LessonMode = "inPerson" | "online" | "flex";
  const createLessonTemplate = (
    mode: LessonMode,
    extras: FieldDefinition[],
    options?: { frequencyOptions?: string[]; durationOptions?: string[] },
  ): FieldDefinition[] => {
    const frequencyOptions = options?.frequencyOptions ?? ["Weekly", "2 Times per Week", "Intensive Program", "One-time"];
    const durationOptions = options?.durationOptions ?? ["45 min", "60 min", "90 min", "120 min"];
    const fields: FieldDefinition[] = [
      {
        key: "studentLevel",
        label: "Level",
        type: "select",
        options: ["Beginner", "Intermediate", "Advanced", "Exam Preparation", "Professional"],
        required: true,
      },
      { key: "studentAgeGroup", label: "Age Group", type: "select", options: ["5-7", "8-12", "13-17", "18+"], required: true },
      { key: "lessonFrequency", label: "Lesson Frequency", type: "chips", options: frequencyOptions },
      { key: "sessionDuration", label: "Session Duration", type: "select", options: durationOptions },
    ];
    if (mode !== "online") {
      fields.push({
        key: "locationPreference",
        label: "Lesson Location",
        type: "chips",
        options: ["Student's Home", "Instructor's Address", "Course Center", "Suitable Common Point", "Flexible"],
      });
    }
    if (mode !== "inPerson") {
      fields.push({
        key: "onlinePlatform",
        label: "Preferred Platform",
        type: "chips",
        options: ["Zoom", "Teams", "Google Meet", "Skype", "Other"],
      });
    }
    fields.push(...extras);
    fields.push({ key: "notes", label: "Additional Notes", type: "text" });
    return fields;
  };

  // Language Lesson Template - Özel form
  const languageLessonTemplate = createLessonTemplate("inPerson", [
    {
      key: "skillFocus",
      label: "Focus Area",
      type: "chips",
      options: ["Speaking", "Listening", "Writing", "Reading", "Grammar", "Vocabulary", "Pronunciation", "Exam Preparation", "Business Language", "Conversational"],
      required: true,
    },
    {
      key: "examTarget",
      label: "Exam Target",
      type: "select",
      options: ["None", "IELTS", "TOEFL", "TOEIC", "Cambridge", "Goethe", "DELF", "DELE", "JLPT", "HSK", "Other"],
    },
    {
      key: "currentLevel",
      label: "Current Level",
      type: "select",
      options: ["Beginner (A1)", "Elementary (A2)", "Intermediate (B1)", "Upper Intermediate (B2)", "Advanced (C1)", "Proficient (C2)", "Unknown"],
    },
    {
      key: "targetLevel",
      label: "Target Level",
      type: "select",
      options: ["A1", "A2", "B1", "B2", "C1", "C2", "Not Specified"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Exam Practice Tests",
        "Homework Assistance",
        "Speaking Practice",
        "Writing Correction",
        "Pronunciation Training",
        "Cultural Context",
        "Business Language",
        "Travel Language",
      ],
    },
  ]);

  // Online Language Lesson Template - Özel form
  const onlineLanguageLessonTemplate = createLessonTemplate(
    "online",
    [
      {
        key: "skillFocus",
        label: "Focus Area",
        type: "chips",
        options: ["Speaking", "Listening", "Writing", "Reading", "Grammar", "Vocabulary", "Pronunciation", "Exam Preparation", "Business Language", "Conversational"],
        required: true,
      },
      {
        key: "timeZone",
        label: "Time Zone",
        type: "text",
        required: true,
      },
      {
        key: "examTarget",
        label: "Exam Target",
        type: "select",
        options: ["None", "IELTS", "TOEFL", "TOEIC", "Cambridge", "Goethe", "DELF", "DELE", "JLPT", "HSK", "Other"],
      },
      {
        key: "currentLevel",
        label: "Current Level",
        type: "select",
        options: ["Beginner (A1)", "Elementary (A2)", "Intermediate (B1)", "Upper Intermediate (B2)", "Advanced (C1)", "Proficient (C2)", "Unknown"],
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Online Exam Practice",
          "Digital Materials",
          "Homework Assistance",
          "Speaking Practice via Video",
          "Writing Correction",
          "Pronunciation Training",
          "Recorded Lessons",
          "Online Chat Support",
        ],
      },
    ],
  );

  // Religious Lesson Template - Özel form
  const religiousLessonTemplate = createLessonTemplate("inPerson", [
    {
      key: "memorizationFocus",
      label: "Memorization / Hifz Goal",
      type: "chips",
      options: ["Surah Memorization", "Tajweed", "Tafsir", "General", "Quran Reading", "Hadith Study", "Other"],
      required: true,
    },
    {
      key: "readingLevel",
      label: "Reading Level",
      type: "select",
      options: ["No Knowledge", "Basic", "Fluent", "Advanced", "Expert"],
      required: true,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Quran Recitation Practice",
        "Tajweed Training",
        "Memorization Support",
        "Islamic Studies",
        "Arabic Language",
        "Exam Preparation",
      ],
    },
  ]);

  // Academic Lesson Template - Özel form
  const academicLessonTemplate = createLessonTemplate(
    "inPerson",
    [
      {
        key: "curriculum",
        label: "Curriculum",
        type: "select",
        options: ["Local Curriculum", "IB (International Baccalaureate)", "AP (Advanced Placement)", "British Curriculum", "US Curriculum", "Other"],
        required: true,
      },
      {
        key: "subjectArea",
        label: "Subject Area",
        type: "chips",
        options: ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "English", "History", "Geography", "Social Studies", "Other"],
        required: true,
      },
      {
        key: "gradeLevel",
        label: "Grade Level",
        type: "select",
        options: ["Elementary (1-5)", "Middle School (6-8)", "High School (9-12)", "University", "Adult Education"],
        required: true,
      },
      {
        key: "examFocus",
        label: "Exam Target",
        type: "chips",
        options: ["Entrance Exams", "Standardized Tests", "IB Exams", "AP Exams", "Scholarship Exams", "Career Exams", "Other"],
      },
      {
        key: "homeworkSupport",
        label: "Homework Support Needed",
        type: "checkbox",
        defaultValue: true,
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Exam Preparation",
          "Homework Help",
          "Project Assistance",
          "Study Skills Training",
          "Test Practice",
          "Progress Reports",
          "Parent Consultation",
        ],
      },
    ],
  );

  // Online Academic Lesson Template - Özel form
  const onlineAcademicLessonTemplate = createLessonTemplate(
    "online",
    [
      {
        key: "curriculum",
        label: "Curriculum",
        type: "select",
        options: ["Local Curriculum", "IB (International Baccalaureate)", "AP (Advanced Placement)", "University", "Language", "British Curriculum", "US Curriculum", "Other"],
        required: true,
      },
      {
        key: "subjectArea",
        label: "Subject Area",
        type: "chips",
        options: ["Mathematics", "Science", "Physics", "Chemistry", "Biology", "English", "History", "Geography", "Social Studies", "Other"],
        required: true,
      },
      {
        key: "gradeLevel",
        label: "Grade Level",
        type: "select",
        options: ["Elementary (1-5)", "Middle School (6-8)", "High School (9-12)", "University", "Adult Education"],
      },
      {
        key: "examFocus",
        label: "Exam Target",
        type: "chips",
        options: ["Entrance Exams", "Standardized Tests", "IB Exams", "AP Exams", "IELTS / TOEFL", "University Courses", "Career Exams", "Other"],
      },
      {
        key: "homeworkSupport",
        label: "Homework Support Needed",
        type: "checkbox",
        defaultValue: true,
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Online Exam Preparation",
          "Digital Materials",
          "Homework Help",
          "Project Assistance",
          "Study Skills Training",
          "Test Practice",
          "Progress Reports",
          "Parent Consultation",
        ],
      },
    ],
  );

  // Instrument Lesson Template - Özel form
  const instrumentLessonTemplate = createLessonTemplate(
    "inPerson",
    [
      {
        key: "instrumentType",
        label: "Instrument Type",
        type: "select",
        options: ["Piano", "Guitar", "Violin", "Drums", "Flute", "Saxophone", "Trumpet", "Cello", "Voice / Singing", "Other"],
        required: true,
      },
      {
        key: "instrumentExperience",
        label: "Experience Level",
        type: "select",
        options: ["Beginner", "Basic", "Intermediate", "Advanced", "Professional"],
        required: true,
      },
      {
        key: "instrumentAvailability",
        label: "I Have the Instrument",
        type: "checkbox",
        defaultValue: false,
      },
      {
        key: "needInstrumentRental",
        label: "Need Instrument Rental / Purchase Assistance",
        type: "checkbox",
      },
      {
        key: "performanceGoal",
        label: "Performance Goal",
        type: "chips",
        options: ["Hobby", "Exam / Certification", "Concert Performance", "School Support", "Professional Development", "Recording"],
      },
      {
        key: "musicStyle",
        label: "Music Style Interest",
        type: "chips",
        options: ["Classical", "Jazz", "Rock", "Pop", "Folk", "Blues", "Electronic", "Other"],
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Theory Lessons",
          "Sight Reading Training",
          "Performance Coaching",
          "Recording Assistance",
          "Instrument Maintenance Tips",
          "Group Practice Sessions",
          "Exam Preparation",
        ],
      },
    ],
  );

  // Online Instrument Lesson Template - Özel form
  const onlineInstrumentLessonTemplate = createLessonTemplate(
    "online",
    [
      {
        key: "instrumentType",
        label: "Instrument Type",
        type: "select",
        options: ["Piano", "Guitar", "Violin", "Drums", "Flute", "Saxophone", "Trumpet", "Cello", "Voice / Singing", "Other"],
        required: true,
      },
      {
        key: "instrumentExperience",
        label: "Experience Level",
        type: "select",
        options: ["None", "Basic", "Intermediate", "Advanced", "Professional"],
        required: true,
      },
      { key: "instrumentAvailability", label: "I Have the Instrument", type: "checkbox", defaultValue: false },
      { key: "recordingSupport", label: "I Want Lesson Recording", type: "checkbox", defaultValue: false },
      {
        key: "performanceGoal",
        label: "Performance Goal",
        type: "chips",
        options: ["Hobby", "Exam / Certification", "Concert Performance", "School Support", "Professional Development", "Recording"],
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Online Theory Lessons",
          "Sight Reading Training",
          "Performance Coaching",
          "Recording Assistance",
          "Instrument Maintenance Tips",
          "Group Practice Sessions",
          "Exam Preparation",
        ],
      },
    ],
  );

  // Sports Lesson Template - Özel form
  const sportsLessonTemplate = createLessonTemplate(
    "inPerson",
    [
      {
        key: "sportType",
        label: "Sport Type",
        type: "select",
        options: ["Fitness / Gym", "Swimming", "Tennis", "Basketball", "Soccer", "Martial Arts", "Yoga", "Pilates", "Running", "Cycling", "Other"],
        required: true,
      },
      {
        key: "facilityPreference",
        label: "Training Area",
        type: "chips",
        options: ["Hall / Gym", "Outdoor Area", "Sports Center", "At Home", "Park", "Beach", "Other"],
        required: true,
      },
      {
        key: "fitnessGoals",
        label: "Goal",
        type: "chips",
        options: ["Weight Loss", "Fitness", "Performance", "Flexibility", "Strength", "Endurance", "Rehabilitation", "General Health", "Other"],
        required: true,
      },
      { key: "equipmentAvailability", label: "Equipment Will Be Provided", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Nutrition Consultation",
          "Fitness Assessment",
          "Personal Training Plan",
          "Group Training",
          "Competition Preparation",
          "Injury Prevention",
        ],
      },
    ],
    { durationOptions: ["45 min", "60 min", "75 min", "90 min"] },
  );

  // Online Sports Lesson Template - Özel form
  const onlineSportsLessonTemplate = createLessonTemplate(
    "online",
    [
      {
        key: "sportType",
        label: "Sport Type",
        type: "select",
        options: ["Fitness / Gym", "Yoga", "Pilates", "Aerobics", "Dance", "Martial Arts", "Stretching", "Other"],
        required: true,
      },
      { key: "equipmentAvailability", label: "I Have Equipment at Home", type: "checkbox", defaultValue: false },
      {
        key: "fitnessGoals",
        label: "Goal",
        type: "chips",
        options: ["Weight Loss", "Flexibility", "Strength", "Mindfulness", "Endurance", "Rehabilitation", "General Health", "Other"],
        required: true,
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Online Nutrition Consultation",
          "Fitness Assessment",
          "Personal Training Plan",
          "Group Training",
          "Recorded Workouts",
          "Progress Tracking",
        ],
      },
    ],
    { durationOptions: ["30 min", "45 min", "60 min"] },
  );

  // Driving Lesson Template - Özel form
  const drivingLessonTemplate = createLessonTemplate(
    "inPerson",
    [
      {
        key: "licenseStatus",
        label: "License Status",
        type: "select",
        options: ["I Don't Have", "I'm a Candidate", "I Have License", "License Renewal", "License Upgrade"],
        required: true,
      },
      {
        key: "vehicleType",
        label: "Vehicle Type",
        type: "select",
        options: ["Manual", "Automatic", "Motorcycle", "Heavy Vehicle", "Commercial Vehicle", "Other"],
        required: true,
      },
      { key: "examPreparation", label: "Exam Preparation", type: "checkbox", defaultValue: true },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Theory Test Preparation",
          "Road Test Practice",
          "Defensive Driving",
          "Highway Driving",
          "Parking Practice",
          "Vehicle Rental",
        ],
      },
    ],
    { durationOptions: ["45 min", "60 min", "90 min"] },
  );

  // Coaching Lesson Template - Özel form
  const coachingLessonTemplate = createLessonTemplate(
    "flex",
    [
      {
        key: "coachingType",
        label: "Coaching Type",
        type: "select",
        options: ["Life Coaching", "Career Coaching", "Academic Coaching", "Business Coaching", "Performance Coaching", "Other"],
        required: true,
      },
      {
        key: "supportTopics",
        label: "Support Topics",
        type: "chips",
        options: ["Motivation", "Planning", "Exam Preparation", "Habit Formation", "Goal Setting", "Time Management", "Stress Management", "Other"],
        required: true,
      },
      {
        key: "meetingMode",
        label: "Meeting Mode",
        type: "chips",
        options: ["Face to Face", "Online", "Phone", "Hybrid"],
        required: true,
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Assessment Tools",
          "Progress Tracking",
          "Action Plans",
          "Accountability Support",
          "Resource Materials",
          "Follow-up Sessions",
        ],
      },
    ],
  );

  // Childcare Support Lesson Template - Özel form
  const childcareSupportLessonTemplate = createLessonTemplate(
    "flex",
    [
      {
        key: "ageFocus",
        label: "Age Group",
        type: "chips",
        options: ["2-4", "5-7", "8-10", "11-13", "14-17"],
        required: true,
      },
      {
        key: "activityFocus",
        label: "Activity Focus",
        type: "chips",
        options: ["Homework", "Play", "Art", "Language", "Music", "Sports", "Reading", "STEM Activities", "Other"],
        required: true,
      },
      {
        key: "careDuration",
        label: "Daily Duration (hours)",
        type: "select",
        options: ["1", "2", "3", "4+", "Full Day"],
        required: true,
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Educational Support",
          "Meal Preparation",
          "Transportation",
          "Overnight Care",
          "Weekend Care",
          "Holiday Care",
        ],
      },
    ],
  );

  // Autism Support Template - Özel form
  const autismSupportTemplate = createLessonTemplate(
    "flex",
    [
      {
        key: "supportGoals",
        label: "Support Goals",
        type: "chips",
        options: ["Academic", "Social Skills", "Motor Skills", "Daily Life", "Communication", "Behavioral Support", "Sensory Integration", "Other"],
        required: true,
      },
      {
        key: "specialistType",
        label: "Specialist Preference",
        type: "chips",
        options: ["Special Education Teacher", "Psychologist", "Occupational Therapist", "ABA Therapist", "Speech Therapist", "Behavior Analyst", "Other"],
        required: true,
      },
      { key: "familyParticipation", label: "Family Participation Desired", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Assessment & Evaluation",
          "Individualized Education Plan (IEP)",
          "Parent Training",
          "Sibling Support",
          "School Coordination",
          "Progress Reports",
        ],
      },
    ],
  );

  // Professional Skill Template - Özel form
  const professionalSkillTemplate = createLessonTemplate(
    "flex",
    [
      {
        key: "softwareFocus",
        label: "Program / Topic",
        type: "chips",
        options: ["Excel", "AutoCAD", "E-Commerce", "Computer Basics", "Word", "PowerPoint", "Photoshop", "Illustrator", "Programming", "Web Design", "Other"],
        required: true,
      },
      { key: "projectRequirement", label: "Project Focused", type: "checkbox", defaultValue: false },
      {
        key: "skillLevel",
        label: "Current Skill Level",
        type: "select",
        options: ["Beginner", "Intermediate", "Advanced", "Expert"],
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Certification Preparation",
          "Project-Based Learning",
          "Portfolio Development",
          "Job Application Support",
          "Industry-Specific Training",
        ],
      },
    ],
  );

  // Wellness Lesson Template - Özel form
  const wellnessLessonTemplate = createLessonTemplate(
    "flex",
    [
      {
        key: "wellnessType",
        label: "Wellness Type",
        type: "select",
        options: ["Yoga", "Pilates", "Meditation", "Mindfulness", "Nutrition", "Holistic Health", "Other"],
        required: true,
      },
      {
        key: "wellnessGoal",
        label: "Goal",
        type: "chips",
        options: ["Weight Loss", "Toning", "Detox", "Healthy Living", "Stress Reduction", "Mental Health", "Energy Boost", "Other"],
        required: true,
      },
      { key: "nutritionSupport", label: "Nutrition Support", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Nutrition Consultation",
          "Meal Planning",
          "Wellness Assessment",
          "Progress Tracking",
          "Group Sessions",
          "Home Practice Guidance",
        ],
      },
    ],
    { durationOptions: ["45 min", "60 min"] },
  );

  // Creative Mixed Lesson Template - Özel form
  const creativeMixedLessonTemplate = createLessonTemplate(
    "flex",
    [
      {
        key: "focusArea",
        label: "Work Area",
        type: "chips",
        options: ["Music", "Sports", "Painting", "Performance", "Dance", "Theater", "Writing", "Photography", "Crafts", "Other"],
        required: true,
      },
      { key: "groupOption", label: "Suitable for Group Lessons", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Portfolio Development",
          "Exhibition Support",
          "Performance Opportunities",
          "Material Supply",
          "Workshop Organization",
        ],
      },
    ],
  );

  // Strategy Lesson Template - Özel form
  const strategyLessonTemplate = createLessonTemplate(
    "flex",
    [
      {
        key: "gameType",
        label: "Game Type",
        type: "select",
        options: ["Chess", "Go", "Bridge", "Poker", "Other Strategy Games"],
        required: true,
      },
      {
        key: "strategyFocus",
        label: "Focus Area",
        type: "chips",
        options: ["Basic Rules", "Tournament Preparation", "Strategy", "Tactical Analysis", "Opening Theory", "Endgame", "Time Management", "Other"],
        required: true,
      },
      { key: "ratingGoal", label: "Target Elo / Rating", type: "text" },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Game Analysis",
          "Tournament Preparation",
          "Online Practice",
          "Video Analysis",
          "Opening Repertoire",
          "Endgame Training",
        ],
      },
    ],
    { durationOptions: ["45 min", "60 min", "90 min"] },
  );

  assign(["almanca-ozel-ders", "arapca-ozel-ders", "fransizca-ozel-ders", "diksiyon-dersi"], languageLessonTemplate);
  assign(
    [
      "online-almanca-ozel-ders",
      "online-arapca-ozel-ders",
      "online-fransizca-ozel-ders",
      "online-ingilizce-ozel-ders",
      "online-ingilizce-konusma",
      "online-ispanyolca-ozel-ders",
      "online-italyanca-ozel-ders",
      "online-rusca-ozel-ders",
      "online-yabancilar-icin-turkce-dersi",
      "online-diksiyon-dersi",
    ],
    onlineLanguageLessonTemplate,
  );
  assign(["kuran-ozel-ders"], religiousLessonTemplate);

  assign(["matematik-ingilizce-vb-ozel-ders", "kimya-ozel-ders", "okuma-yazma-ozel-ders", "evde-ozel-egitim", "hizli-okuma-dersi", "ogretmen"], academicLessonTemplate);
  assign(
    [
      "online-fizik-ozel-ders",
      "online-kimya-ozel-ders",
      "online-ilkokul-matematik-ozel-ders",
      "online-ilkokul-ozel-ders",
      "online-hizli-okuma-dersi",
    ],
    onlineAcademicLessonTemplate,
  );

  assign(["autocad-ozel-ders", "excel-dersi", "bilgisayar-egitimi", "e-ticaret-egitimi", "online-excel-dersi"], professionalSkillTemplate);

  assign(
    [
      "baglama-dersi",
      "bateri-dersi",
      "elektro-gitar-dersi",
      "gitar-dersi",
      "keman-dersi",
      "klarnet-dersi",
      "piyano-dersi",
      "cocuk-piyano-dersi",
      "muzik-ogretmeni",
    ],
    instrumentLessonTemplate,
  );
  assign(["online-gitar-dersi", "online-piyano-dersi", "online-keman-dersi", "online-san-dersi"], onlineInstrumentLessonTemplate);

  assign(
    [
      "basketbol-ozel-ders",
      "futbol-ozel-ders",
      "kick-boks-dersi",
      "boks-dersi",
      "fitness-ozel-ders",
      "grup-pilates-dersi",
      "evde-pilates",
      "yoga-dersi",
      "yuzme-dersi",
      "cocuk-yuzme-dersi",
      "dans-dersi",
    ],
    sportsLessonTemplate,
  );
  assign(["online-pilates-dersi", "online-yoga-dersi"], onlineSportsLessonTemplate);

  assign(["direksiyon-dersi", "ehliyet-kursu", "motor-ehliyet-kursu", "motosiklet-egitimi"], drivingLessonTemplate);

  assign(["egitim-kocu", "ogrenci-kocu", "odev-ablasi", "online-egitim-kocu", "online-ogrenci-kocu"], coachingLessonTemplate);

  assign(["oyun-ablasi"], childcareSupportLessonTemplate);
  assign(["otizm-ozel-ders"], autismSupportTemplate);

  assign(["bolgesel-zayiflama"], wellnessLessonTemplate);

  assign(["spor-sanat-dersleri-piyano-yuzme-vb", "online-resim-dersi"], creativeMixedLessonTemplate);

  assign(["satranc-dersi", "online-satranc-dersi"], strategyLessonTemplate);

  return templates;
})();

const JOB_TEMPLATES: Record<string, FieldDefinition[]> = (() => {
  const templates: Record<string, FieldDefinition[]> = {};
  const assign = (slugs: string[], fields: FieldDefinition[]) => {
    slugs.forEach((slug) => {
      templates[slug] = cloneFields(fields);
    });
  };

  const createJobTemplate = (
    extras: FieldDefinition[],
    options?: { employmentOptions?: string[]; shiftOptions?: string[] },
  ): FieldDefinition[] => {
    const employmentOptions =
      options?.employmentOptions ?? ["Tam Zamanlı", "Yarı Zamanlı", "Proje Bazlı", "Dönemsel"];
    const shiftOptions = options?.shiftOptions ?? ["Gündüz", "Vardiyalı", "Gece", "Esnek"];
    return [
      { key: "positionCount", label: "Pozisyon Sayısı", type: "number", min: 1, required: true },
      { key: "employmentType", label: "Çalışma Şekli", type: "select", options: employmentOptions, required: true },
      { key: "experienceLevel", label: "Deneyim Seviyesi", type: "select", options: ["Yeni Başlayan", "1-3 Yıl", "3-5 Yıl", "5+ Yıl"] },
      { key: "shiftPattern", label: "Çalışma Düzeni", type: "select", options: shiftOptions },
      ...extras,
      { key: "notes", label: "İlan Notları", type: "text" },
    ];
  };

  // Waiter Job - Özel form
  const waiterJob = createJobTemplate([
    {
      key: "serviceEnvironment",
      label: "Work Environment",
      type: "chips",
      options: ["Restaurant", "Cafe", "Hotel", "Catering", "Event Venue", "Bar", "Fine Dining", "Fast Food", "Buffet", "Other"],
      required: true,
    },
    {
      key: "experienceLevel",
      label: "Required Experience Level",
      type: "select",
      options: ["No Experience Needed", "1-2 Years", "3-5 Years", "5+ Years"],
    },
    {
      key: "languageRequirement",
      label: "Language Requirement",
      type: "select",
      options: ["Not Required", "Basic English", "Fluent English", "Bilingual", "Multilingual", "Other"],
    },
    {
      key: "serviceType",
      label: "Service Type",
      type: "chips",
      options: ["Table Service", "Buffet Service", "Bar Service", "Room Service", "Catering Service", "Event Service"],
    },
    {
      key: "uniformProvided",
      label: "Uniform Will Be Provided",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "trainingProvided",
      label: "Training Will Be Provided",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services / Benefits",
      type: "chips",
      options: [
        "Tips Included",
        "Meal Provided",
        "Transportation Assistance",
        "Health Insurance",
        "Flexible Schedule",
        "Career Advancement Opportunities",
        "Language Training",
      ],
    },
  ]);

  const bartenderJob = createJobTemplate([
    { key: "barType", label: "Bar Type", type: "chips", options: ["Hotel", "Restaurant", "Club", "Private Event"] },
    { key: "mixologyFocus", label: "Specialization Area", type: "chips", options: ["Cocktail", "Mocktail", "Coffee", "Wine Service"] },
    { key: "alcoholCertification", label: "Alcohol Service Certificate Required", type: "checkbox" },
  ]);

  const bellboyJob = createJobTemplate([
    { key: "facilityType", label: "Facility Type", type: "chips", options: ["City Hotel", "Resort", "Boutique Hotel", "Residence"] },
    { key: "conciergeSupport", label: "Concierge Support", type: "select", options: ["Basic", "Advanced", "None"] },
    { key: "driverLicenseRequired", label: "Driver License Required", type: "checkbox" },
  ]);

  const receptionistJob = createJobTemplate([
    { key: "propertyType", label: "Working Environment", type: "chips", options: ["Hotel", "Health Center", "Office", "Residence"] },
    { key: "softwareStack", label: "Software Used", type: "chips", options: ["Opera", "Fidelio", "Logo", "Other"] },
    { key: "languageRequirement", label: "Language Requirement", type: "select", options: ["One Language", "Two Languages", "Three or More"] },
  ]);

  const cleaningStaffJob = createJobTemplate([
    { key: "environmentType", label: "Working Area", type: "chips", options: ["Office", "Hotel", "Hospital", "Home"] },
    { key: "areaSize", label: "Area Size (m²)", type: "number", min: 20 },
    { key: "chemicalHandling", label: "Industrial Chemical Experience", type: "checkbox" },
  ]);

  const cleaningSupervisorJob = createJobTemplate([
    { key: "teamSize", label: "Number of People to Supervise", type: "number", min: 1 },
    { key: "facilityScope", label: "Facility Type", type: "chips", options: ["Hotel", "Shopping Mall", "Office", "Hospital"] },
    { key: "reportingTools", label: "Reporting Tool", type: "select", options: ["Excel", "ERP", "Software", "Uncertain"] },
  ]);

  const cashierJob = createJobTemplate([
    { key: "retailType", label: "Working Area", type: "chips", options: ["Market", "Retail", "Restaurant", "Gas Station"] },
    { key: "posExperience", label: "POS System Experience", type: "chips", options: ["Micro", "NCR", "Ingenico", "Other"] },
    { key: "cashClosing", label: "Can Perform End of Day Closing", type: "checkbox" },
  ]);

  const foodServiceJob = createJobTemplate([
    { key: "serviceArea", label: "Service Area", type: "chips", options: ["Bakery", "Market", "Restaurant", "Cafe"] },
    { key: "productFocus", label: "Product Group", type: "chips", options: ["Dessert", "Bakery", "Ready Meal", "Beverage"] },
    { key: "hygieneCertificate", label: "Has Hygiene Certificate", type: "checkbox" },
  ]);

  const restaurantManagerJob = createJobTemplate([
    { key: "conceptType", label: "Concept", type: "chips", options: ["Fine Dining", "Casual", "Fast Service", "Hotel"] },
    { key: "teamSize", label: "Number of Staff to Manage", type: "number", min: 5 },
    { key: "revenueResponsibility", label: "Revenue Responsibility", type: "select", options: ["Yes", "Partial", "No"] },
  ]);

  const hotelManagerJob = createJobTemplate([
    { key: "propertyScale", label: "Property Size", type: "select", options: ["<50 Rooms", "50-150 Rooms", "150+ Rooms", "Resort"] },
    { key: "departmentCoverage", label: "Responsible Departments", type: "chips", options: ["Front Office", "Housekeeping", "Food & Beverage", "Technical Service"] },
    { key: "pmsExperience", label: "PMS Experience", type: "chips", options: ["Opera", "Fidelio", "Other"] },
  ]);

  const chefJob = createJobTemplate([
    { key: "kitchenType", label: "Kitchen Type", type: "chips", options: ["Hotel", "Restaurant", "Cafe", "Catering"] },
    {
      key: "cuisine",
      label: "Specialty Cuisine",
      type: "chips",
      options: [
        "Turkish",
        "World",
        "Vegetarian",
        "Pastry",
        "Italian",
        "French",
        "A la carte",
        "Asian",
        "Latin",
      ],
    },
    { key: "menuDevelopment", label: "Menu Development Experience", type: "checkbox" },
  ]);

  const bakerJob = createJobTemplate([
    { key: "productionFocus", label: "Production Focus", type: "chips", options: ["Bread", "Dessert", "Pastry", "Gluten-Free"] },
    { key: "shiftStart", label: "Start Time", type: "select", options: ["Night", "Early Morning", "Daytime", "Flexible"] },
    { key: "woodFiredExperience", label: "Wood-Fired Oven Experience", type: "checkbox" },
  ]);

  const securityJob = createJobTemplate([
    { key: "postType", label: "Duty Area", type: "chips", options: ["Shopping Mall", "Complex", "Factory", "Event"] },
    { key: "licenseStatus", label: "Private Security ID Status", type: "select", options: ["Unarmed", "Armed", "Application in Progress"] },
    { key: "weaponTraining", label: "Armed Trained", type: "checkbox" },
  ]);

  const driverJob = createJobTemplate([
    { key: "vehicleType", label: "Vehicle Type", type: "chips", options: ["Passenger", "VIP", "Minibus", "Service"] },
    { key: "licenseClass", label: "License Class", type: "select", options: ["B", "C", "D", "E"] },
    { key: "additionalDocs", label: "SRC / Psychotechnical Available", type: "checkbox" },
  ]);

  const dailyDriverJob = createJobTemplate(
    [
      { key: "serviceScope", label: "Service Scope", type: "chips", options: ["Within City", "Airport", "Event", "Corporate"] },
      { key: "vehicleOwnership", label: "Vehicle Status", type: "select", options: ["Own Vehicle", "Company Vehicle", "Vehicle Can Be Provided"] },
      { key: "availabilityWindow", label: "Available Hours", type: "text" },
    ],
    { shiftOptions: ["Daytime", "Evening", "Weekend", "Flexible"] },
  );

  const petTaxiJob = createJobTemplate(
    [
      { key: "vehicleType", label: "Vehicle Type", type: "chips", options: ["Sedan", "Minivan", "SUV", "Panelvan"] },
      { key: "crateAvailability", label: "Crate / Transport Box Will Be Provided", type: "checkbox" },
      { key: "tripDistance", label: "Trip Distance (km)", type: "number", min: 1 },
      { key: "animalTypes", label: "Animal Types to Transport", type: "chips", options: ["Dog", "Cat", "Small Breed", "Exotic"] },
      { key: "vetStop", label: "Veterinary / Clinic Support", type: "checkbox" },
    ],
    { employmentOptions: ["One-Time", "Short-Term", "Seasonal", "Permanent"], shiftOptions: ["Daytime", "Evening", "Night", "Flexible"] },
  );

  const petWalkingJob = createJobTemplate(
    [
      { key: "dogCount", label: "Number of Dogs to Walk", type: "number", min: 1, required: true },
      { key: "walkDuration", label: "Walk Duration", type: "select", options: ["15 min", "30 min", "45 min", "60 min"] },
      { key: "serviceArea", label: "Service Area / Neighborhood", type: "text", required: true },
      { key: "specialNeeds", label: "Special Needs", type: "chips", options: ["Medication Tracking", "No Leash Required", "Puppy", "High Energy"] },
      { key: "photoUpdates", label: "Photo / Update Sharing", type: "checkbox" },
    ],
    { employmentOptions: ["Full-Time", "Part-Time", "Freelance", "Seasonal"], shiftOptions: ["Morning", "Noon", "Evening", "Weekend"] },
  );

  const truckDriverJob = createJobTemplate(
    [
      { key: "truckType", label: "Vehicle Type", type: "chips", options: ["Truck", "Lorry", "Trailer", "Refrigerated"] },
      { key: "routePreference", label: "Route", type: "select", options: ["Within City", "Intercity", "International"] },
      { key: "adrCertificate", label: "ADR Certificate Available", type: "checkbox" },
    ],
    { employmentOptions: ["Full-Time", "Periodic", "Seasonal", "Project-Based"], shiftOptions: ["Daytime", "Night", "Shift", "Flexible"] },
  );

  const warehouseJob = createJobTemplate([
    { key: "warehouseType", label: "Warehouse Type", type: "chips", options: ["E-Commerce", "Food", "Logistics", "Cold Storage"] },
    { key: "equipmentUse", label: "Equipment Usage", type: "chips", options: ["RF Terminal", "Forklift", "Pallet Truck", "Other"] },
    { key: "inventorySystem", label: "Inventory Tracking Software", type: "text" },
  ]);

  const constructionWorkerJob = createJobTemplate([
    { key: "constructionStage", label: "Work Stage", type: "chips", options: ["Rough", "Interior", "Infrastructure", "Renovation"] },
    { key: "safetyCert", label: "OSH Training Completed", type: "checkbox" },
    { key: "equipmentExperience", label: "Equipment Experience", type: "chips", options: ["Scaffolding", "Power Tools", "Machinery", "Other"] },
  ]);

  const caregiverJob = createJobTemplate(
    [
      { key: "careEnvironment", label: "Care Environment", type: "chips", options: ["Home", "Nursing Home", "Hospital"] },
      { key: "careNeeds", label: "Care Type", type: "chips", options: ["Bedridden", "Mobile Support", "Dementia", "Special"] },
      { key: "certificationStatus", label: "Care Certificate Available", type: "checkbox" },
    ],
    { shiftOptions: ["Daytime", "Night", "24 Hours", "Shift"] },
  );

  const nurseJob = createJobTemplate(
    [
      { key: "facilityType", label: "Facility Type", type: "chips", options: ["Hospital", "Clinic", "Home Care", "School"] },
      { key: "branch", label: "Branch", type: "chips", options: ["General", "Intensive Care", "Pediatrics", "Oncology"] },
      { key: "licenseStatus", label: "Nursing License", type: "select", options: ["Current", "To Be Renewed", "Foreign"] },
    ],
    { shiftOptions: ["Daytime", "Night", "12 Hours", "On-Call"] },
  );

  const doctorJob = createJobTemplate(
    [
      { key: "specialization", label: "Specialization Area", type: "text", required: true },
      { key: "patientLoad", label: "Daily Patient Count", type: "number", min: 1 },
      { key: "licenseStatus", label: "Medical License", type: "select", options: ["Current", "To Be Renewed", "Foreign"] },
    ],
    { shiftOptions: ["Outpatient", "On-Call", "Flexible", "On Call"] },
  );

  const midwifeJob = createJobTemplate(
    [
      { key: "facilityType", label: "Working Area", type: "chips", options: ["Hospital", "Maternity", "Clinic", "Home Birth"] },
      { key: "birthSupport", label: "Supported Birth Type", type: "chips", options: ["Normal", "Water Birth", "Doula", "Cesarean Support"] },
      { key: "onCallAvailability", label: "Can Work On-Call", type: "checkbox" },
    ],
    { shiftOptions: ["Daytime", "Night", "24 Hours", "On-Call"] },
  );

  const physiotherapistJob = createJobTemplate(
    [
      { key: "therapySetting", label: "Therapy Setting", type: "chips", options: ["Clinic", "Home Care", "Sports Club", "Rehabilitation"] },
      { key: "patientGroup", label: "Patient Group", type: "chips", options: ["Adult", "Child", "Athlete", "Orthopedic"] },
      { key: "licenseStatus", label: "Physiotherapy License", type: "select", options: ["Current", "To Be Renewed", "None"] },
    ],
    { shiftOptions: ["Daytime", "Flexible", "Field Visit", "Weekend"] },
  );

  const childcareJob = createJobTemplate(
    [
      { key: "ageGroup", label: "Age Group", type: "chips", options: ["0-3", "3-6", "6-10"] },
      { key: "classSize", label: "Class Size", type: "number", min: 1 },
      { key: "pedagogy", label: "Pedagogical Training", type: "checkbox" },
    ],
    { shiftOptions: ["Daytime", "Weekday", "Flexible", "Half Day"] },
  );
  const teacherJob = createJobTemplate(
    [
      { key: "subjectArea", label: "Subject Area", type: "chips", options: ["Mathematics", "Science", "Language", "Social"] },
      { key: "gradeLevel", label: "Level", type: "chips", options: ["Elementary", "Middle School", "High School", "Adult"] },
      { key: "certification", label: "Teaching Certificate", type: "checkbox" },
    ],
    { shiftOptions: ["Daytime", "Evening", "Weekend", "Online"] },
  );

  // Music Teacher Job - Özel form
  const musicTeacherJob = createJobTemplate(
    [
      {
        key: "instrumentFocus",
        label: "Instrument",
        type: "chips",
        options: ["Piano", "Guitar", "Violin", "Vocal", "Drums", "Flute", "Clarinet", "Saxophone", "Trumpet", "Cello", "Other"],
        required: true,
      },
      {
        key: "lessonFormat",
        label: "Lesson Format",
        type: "select",
        options: ["One-on-One", "Group", "Online", "On-site", "Hybrid"],
        required: true,
      },
      { key: "conservatoryGraduate", label: "Conservatory Graduate", type: "checkbox", defaultValue: false },
      {
        key: "studentLevel",
        label: "Student Level",
        type: "select",
        options: ["Beginner", "Intermediate", "Advanced", "All Levels", "Exam Preparation"],
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: ["Music Theory", "Sight Reading", "Performance Coaching", "Exam Preparation", "Recording Support", "Accompaniment"],
      },
    ],
    { shiftOptions: ["Daytime", "Evening", "Weekend", "Flexible"] },
  );

  const accountantJob = createJobTemplate(
    [
      { key: "softwareExperience", label: "Programs Used", type: "chips", options: ["Logo", "Netsis", "Micro", "SAP"] },
      { key: "reportingFrequency", label: "Reporting Frequency", type: "select", options: ["Monthly", "Quarterly", "Yearly", "Project-Based"] },
      { key: "certificationStatus", label: "CPA / CTA Certificate", type: "select", options: ["Yes", "Intern", "No"] },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const hrSpecialistJob = createJobTemplate(
    [
      { key: "focusArea", label: "Specialization Area", type: "chips", options: ["Recruitment", "Training", "Payroll", "HR Operations"] },
      { key: "toolStack", label: "Systems Used", type: "chips", options: ["SAP", "Workday", "Logo", "Other"] },
      { key: "languageRequirement", label: "Language Requirement", type: "select", options: ["Turkish", "English", "English +"] },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const marketingCoordinatorJob = createJobTemplate(
    [
      { key: "channelFocus", label: "Responsible Channels", type: "chips", options: ["Digital", "Field", "Social Media", "Event"] },
      { key: "campaignBudget", label: "Campaign Budget Range", type: "select", options: ["<50K", "50-200K", "200K+", "Uncertain"] },
      { key: "reportingTools", label: "Reporting Tools", type: "chips", options: ["Google Analytics", "Tableau", "Data Studio", "Other"] },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const marketingSpecialistJob = createJobTemplate(
    [
      { key: "industryFocus", label: "Industry", type: "chips", options: ["Retail", "Technology", "Service", "Agency"] },
      { key: "channelExperience", label: "Experienced Channels", type: "chips", options: ["Google Ads", "Meta Ads", "Programmatic", "Offline"] },
      { key: "certifications", label: "Certifications", type: "chips", options: ["Google Ads", "Meta Blueprint", "HubSpot", "Other"] },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const salesRepresentativeJob = createJobTemplate(
    [
      { key: "salesModel", label: "Sales Type", type: "chips", options: ["Field", "Inside Sales", "Phone", "Store"] },
      { key: "portfolioType", label: "Portfolio Type", type: "chips", options: ["B2B", "B2C", "Public", "Corporate"] },
      { key: "kpiResponsibility", label: "KPI Management Experience", type: "checkbox" },
    ],
    { shiftOptions: ["Office", "Field", "Hybrid", "Flexible"] },
  );

  const customerSupportJob = createJobTemplate(
    [
      { key: "supportChannel", label: "Support Channel", type: "chips", options: ["Phone", "Email", "Live Support", "Social Media"] },
      { key: "systemExperience", label: "Systems Used", type: "chips", options: ["Zendesk", "Salesforce", "Freshdesk", "Other"] },
      { key: "slaManagement", label: "SLA Management Experience", type: "checkbox" },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Shift"] },
  );

  // CNC Operator Job - Özel form
  const cncOperatorJob = createJobTemplate(
    [
      {
        key: "machineType",
        label: "Machine Type",
        type: "chips",
        options: ["CNC Lathe", "CNC Milling", "Vertical Machining", "Plasma Cutting", "CNC Router", "Laser Cutting", "Waterjet", "Other"],
        required: true,
      },
      {
        key: "materialExperience",
        label: "Material Experience",
        type: "chips",
        options: ["Steel", "Aluminum", "Plastic", "Cast Iron", "Stainless Steel", "Titanium", "Brass", "Other"],
      },
      {
        key: "programKnowledge",
        label: "Programming Knowledge",
        type: "chips",
        options: ["Fanuc", "Siemens", "Heidenhain", "Mazak", "Haas", "Other"],
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: ["CNC Programming", "Tool Setup", "Quality Control", "Maintenance", "Troubleshooting", "Operator Training"],
      },
    ],
    { employmentOptions: ["Full-Time", "Shift", "Project-Based", "Internship"], shiftOptions: ["Daytime", "Night", "3 Shifts", "Flexible"] },
  );

  // Bodyshop Job - Özel form
  const bodyshopJob = createJobTemplate(
    [
      {
        key: "serviceScope",
        label: "Work Area",
        type: "chips",
        options: ["Authorized Service", "Private Service", "Auto Body Shop", "Restoration", "Collision Repair", "Custom Work", "Other"],
        required: true,
      },
      {
        key: "techniques",
        label: "Specialization",
        type: "chips",
        options: ["Dent Repair", "Frame / Chassis", "Plastic Repair", "Paintless Dent Removal", "Panel Replacement", "Welding", "Painting", "Other"],
        required: true,
      },
      { key: "equipmentProvided", label: "Expert Will Provide Equipment", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Frame Straightening",
          "Paint Matching",
          "Rust Repair",
          "Body Filler Work",
          "Detailing Service",
          "Insurance Claim Support",
          "Quality Control",
        ],
      },
    ],
    { employmentOptions: ["Full-Time", "Part-Time", "Project-Based", "Periodic"], shiftOptions: ["Daytime", "Night", "Shift", "Flexible"] },
  );

  // Electrician Job - Özel form
  const electricianJob = createJobTemplate(
    [
      {
        key: "licenseLevel",
        label: "License Level",
        type: "select",
        options: ["Master", "Master Assistant", "Technician", "Journeyman", "Apprentice", "Other"],
        required: true,
      },
      {
        key: "workScope",
        label: "Specialization Area",
        type: "chips",
        options: ["Building / Residential", "Industrial", "Low Voltage", "Maintenance", "New Construction", "Renovation", "Commercial", "Other"],
        required: true,
      },
      { key: "permitSupport", label: "Can Prepare Project / Report", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Electrical Design",
          "Permit Application",
          "Electrical Inspection",
          "Panel Upgrade",
          "Emergency Repair",
          "Lighting Installation",
          "Safety System Installation",
        ],
      },
    ],
    { shiftOptions: ["Daytime", "Shift", "Night", "Breakdown"] },
  );

  // Electrician Assistant Job - Özel form
  const electricianAssistantJob = createJobTemplate(
    [
      {
        key: "supportArea",
        label: "Support Area",
        type: "chips",
        options: ["Wire Pulling", "Test & Measurement", "Panels", "Installation", "Cable Management", "Device Mounting", "Material Handling", "Other"],
        required: true,
      },
      {
        key: "certificationPlan",
        label: "Certificate Status",
        type: "select",
        options: ["Obtained", "In Progress", "Planned", "None"],
      },
      { key: "toolOwnership", label: "Has Own Hand Tools", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: ["Material Preparation", "Wire Stripping", "Connector Installation", "Cleanup Service", "Safety Compliance"],
      },
    ],
    { shiftOptions: ["Daytime", "Shift", "Flexible", "Weekend"] },
  );

  // HVAC Technician Job - Özel form
  const hvacTechnicianJob = createJobTemplate(
    [
      {
        key: "systemType",
        label: "System Type",
        type: "chips",
        options: ["VRF", "Split", "Ventilation", "Industrial", "Central AC", "Heat Pump", "Ductless", "Chiller", "Other"],
        required: true,
      },
      {
        key: "certificationStatus",
        label: "Refrigerant Gas Certificate",
        type: "select",
        options: ["Yes", "Application in Progress", "None", "To Be Obtained"],
      },
      { key: "onCallAvailability", label: "Can Work On-Call", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Installation Service",
          "Maintenance Service",
          "Repair Service",
          "Refrigerant Recovery",
          "System Cleaning",
          "Energy Efficiency Audit",
          "Emergency Service",
        ],
      },
    ],
    { shiftOptions: ["Daytime", "Night", "Shift", "Breakdown"] },
  );

  // Plumber Job - Özel form
  const plumberJob = createJobTemplate(
    [
      {
        key: "systemFocus",
        label: "Specialization",
        type: "chips",
        options: ["Clean Water", "Waste Water", "Heating", "Fire", "Gas Lines", "Water Heater", "Sewer / Drain", "Backflow Prevention", "Other"],
        required: true,
      },
      {
        key: "licenseStatus",
        label: "Master License",
        type: "select",
        options: ["Yes", "None", "Application in Progress", "Journeyman", "Apprentice"],
      },
      { key: "emergencySupport", label: "Can Provide 24-Hour Service", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Leak Detection",
          "Pipe Repair / Replacement",
          "Fixture Installation",
          "Water Heater Installation",
          "Drain Cleaning",
          "Sewer Camera Inspection",
          "Backflow Testing",
          "Emergency Repair",
        ],
      },
    ],
    { shiftOptions: ["Daytime", "Night", "Shift", "Flexible"] },
  );

  // Carpenter Job - Özel form
  const carpenterJob = createJobTemplate(
    [
      {
        key: "workType",
        label: "Work Type",
        type: "chips",
        options: ["Furniture", "Door / Window", "Stage / Theater", "Decoration", "Cabinetry", "Custom Woodwork", "Restoration", "Other"],
        required: true,
      },
      {
        key: "materialPreference",
        label: "Material",
        type: "chips",
        options: ["MDF", "Solid Wood", "Plywood", "Particle Board", "Laminated Wood", "Veneer", "Other"],
      },
      { key: "workshopAvailability", label: "Workshop / Bench Available", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Custom Design",
          "Installation Service",
          "Wood Finishing",
          "Upholstery",
          "Hardware Installation",
          "Repair Service",
          "Restoration Work",
        ],
      },
    ],
    { employmentOptions: ["Full-Time", "Project-Based", "Seasonal", "Daily"] },
  );

  // Welder Job - Özel form
  const welderJob = createJobTemplate(
    [
      {
        key: "weldingType",
        label: "Welding Type",
        type: "chips",
        options: ["MIG/MAG", "TIG", "Stick / Arc", "Oxy-Acetylene", "Plasma Cutting", "Soldering", "Brazing", "Other"],
        required: true,
      },
      {
        key: "materialExperience",
        label: "Material",
        type: "chips",
        options: ["Steel", "Aluminum", "Stainless Steel", "Cast Iron", "Copper", "Brass", "Titanium", "Other"],
      },
      { key: "weldingCertificate", label: "Welding Certificate Available", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Custom Fabrication",
          "Repair Welding",
          "Structural Welding",
          "Pipe Welding",
          "Thin Sheet Welding",
          "Quality Control",
          "Welding Inspection",
        ],
      },
    ],
    { shiftOptions: ["Daytime", "Night", "Shift", "Flexible"] },
  );

  // Mechanic Job - Özel form
  const mechanicJob = createJobTemplate(
    [
      {
        key: "vehicleSegment",
        label: "Vehicle Type",
        type: "chips",
        options: ["Passenger Car", "Heavy Vehicle", "Agricultural", "Construction Machinery", "Motorcycle", "Commercial Vehicle", "Other"],
        required: true,
      },
      {
        key: "diagnosticTools",
        label: "Diagnostic Tools",
        type: "chips",
        options: ["OBD Scanner", "Software Diagnostic", "Electrical Testing", "Mechanical Testing", "Engine Analyzer", "Other"],
        required: true,
      },
      { key: "warrantyKnowledge", label: "Warranty Process Management", type: "checkbox", defaultValue: false },
      {
        key: "specialization",
        label: "Specialization",
        type: "chips",
        options: ["Engine", "Transmission", "Electrical", "Suspension", "Brake System", "AC System", "Body Work", "General Repair"],
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Emergency Repair",
          "Towing Service",
          "Parts Supply",
          "Preventive Maintenance",
          "Vehicle Inspection",
          "Warranty Service",
          "Fleet Maintenance",
        ],
      },
    ],
    { shiftOptions: ["Daytime", "Night", "Shift", "Breakdown"] },
  );

  // Painter Decorator Job - Özel form
  const painterDecoratorJob = createJobTemplate(
    [
      {
        key: "serviceScope",
        label: "Service Area",
        type: "chips",
        options: ["Interior", "Exterior", "Decorative", "Furniture", "Commercial", "Residential", "Industrial", "Other"],
        required: true,
      },
      {
        key: "finishType",
        label: "Coating Type",
        type: "chips",
        options: ["Water-Based", "Solvent-Based", "Epoxy", "Wallpaper", "Texture Paint", "Stain", "Varnish", "Other"],
      },
      { key: "scaffolding", label: "Scaffolding Usage", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Surface Preparation",
          "Primer Application",
          "Color Consultation",
          "Paint Supply",
          "Wall Repair",
          "Texture Application",
          "Cleanup Service",
        ],
      },
    ],
    { employmentOptions: ["Full-Time", "Project-Based", "Seasonal", "Daily"] },
  );

  // Mason Job - Özel form
  const masonJob = createJobTemplate(
    [
      {
        key: "materialType",
        label: "Material",
        type: "chips",
        options: ["Brick", "Aerated Concrete", "Stone", "Block", "Concrete Block", "Hollow Brick", "Natural Stone", "Other"],
        required: true,
      },
      {
        key: "projectScale",
        label: "Project Scale",
        type: "select",
        options: ["Residential", "Commercial", "Industrial", "Landscape", "Infrastructure", "Other"],
      },
      { key: "scaffoldingExperience", label: "Scaffolding Experience", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Foundation Work",
          "Wall Construction",
          "Stone Cladding",
          "Chimney Construction",
          "Repair Work",
          "Restoration",
          "Pointing / Mortar Work",
        ],
      },
    ],
    { employmentOptions: ["Full-Time", "Project-Based", "Seasonal", "Daily"] },
  );

  // Gardener Job - Özel form
  const gardenerJob = createJobTemplate(
    [
      {
        key: "propertyType",
        label: "Area Type",
        type: "chips",
        options: ["Residential Complex", "Villa", "Park", "Commercial", "Garden", "Landscaping", "Public Space", "Other"],
        required: true,
      },
      {
        key: "serviceScope",
        label: "Services",
        type: "chips",
        options: ["Planting", "Pruning", "Watering / Irrigation", "Lawn Care", "Weeding", "Fertilizing", "Leaf Removal", "Tree Care", "Other"],
        required: true,
      },
      { key: "equipmentOwnership", label: "Can Provide Equipment", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Garden Design Consultation",
          "Seasonal Planting",
          "Pest Control",
          "Soil Testing",
          "Irrigation System Installation",
          "Garden Maintenance Plan",
        ],
      },
    ],
    { shiftOptions: ["Daytime", "Flexible", "Weekend", "Seasonal"] },
  );

  // Hairdresser Job - Özel form
  const hairdresserJob = createJobTemplate(
    [
      {
        key: "serviceFocus",
        label: "Expertise Field",
        type: "chips",
        options: ["Women's Hair", "Men's Hair", "Children's Hair", "Hair Coloring", "Hair Cutting", "Hair Styling", "Hair Treatment", "Other"],
        required: true,
      },
      { key: "productBrands", label: "Product Brands Worked With", type: "text" },
      { key: "chairRental", label: "Chair Rental Preference", type: "checkbox", defaultValue: false },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: ["Hair Extensions", "Hair Treatments", "Hair Consultation", "Hair Maintenance", "Color Correction", "Wedding Hair"],
      },
    ],
    { shiftOptions: ["Daytime", "Evening", "Weekend", "Flexible"] },
  );

  // Beauty Specialist Job - Özel form
  const beautySpecialistJob = createJobTemplate(
    [
      {
        key: "treatmentFocus",
        label: "Service Area",
        type: "chips",
        options: ["Facial Care", "Hair Removal", "Permanent Makeup", "Massage", "Manicure / Pedicure", "Lash Extensions", "Brow Design", "Body Treatment", "Other"],
        required: true,
      },
      {
        key: "deviceExperience",
        label: "Device Experience",
        type: "chips",
        options: ["IPL", "Laser", "Hydrafacial", "RF", "Ultrasonic", "Microdermabrasion", "LED Therapy", "Other"],
      },
      {
        key: "licenseStatus",
        label: "Beauty Specialist Certificate",
        type: "select",
        options: ["Yes", "Active", "None", "In Progress"],
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "Home Visit Service",
          "Mobile Beauty Service",
          "Bridal Makeup",
          "Event Makeup",
          "Consultation Service",
          "Product Sales",
          "Treatment Packages",
        ],
      },
    ],
    { shiftOptions: ["Daytime", "Evening", "Weekend", "Flexible"] },
  );

  // Massage Therapist Job - Özel form
  const massageTherapistJob = createJobTemplate(
    [
      {
        key: "therapyType",
        label: "Massage Type",
        type: "chips",
        options: ["Classic / Swedish", "Medical / Therapeutic", "Sports", "Reflexology", "Deep Tissue", "Aromatherapy", "Hot Stone", "Thai Massage", "Other"],
        required: true,
      },
      {
        key: "sessionDuration",
        label: "Session Duration",
        type: "select",
        options: ["30 min", "60 min", "90 min", "120 min", "Flexible"],
        required: true,
      },
      {
        key: "certificationStatus",
        label: "Certificate Status",
        type: "select",
        options: ["Yes", "In Progress", "None", "To Be Obtained"],
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: ["Home Visit Service", "Mobile Massage", "Couples Massage", "Corporate Massage", "Sports Massage", "Medical Massage"],
      },
    ],
    { shiftOptions: ["Daytime", "Evening", "Weekend", "Flexible"] },
  );

  const graphicDesignerJob = createJobTemplate(
    [
      { key: "designFocus", label: "Design Area", type: "chips", options: ["Digital", "Print", "Corporate Identity", "Social Media"] },
      { key: "toolset", label: "Programs", type: "chips", options: ["Photoshop", "Illustrator", "InDesign", "Figma"] },
      { key: "portfolioLink", label: "Portfolio Link", type: "text" },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Freelance"] },
  );

  const designerJob = createJobTemplate(
    [
      { key: "discipline", label: "Discipline", type: "chips", options: ["Industrial", "Product", "Interior", "UX"] },
      { key: "softwareSuite", label: "Software Used", type: "chips", options: ["Fusion 360", "SolidWorks", "SketchUp", "Figma"] },
      { key: "prototypeExperience", label: "Prototype Production Experience", type: "checkbox" },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const fashionDesignerJob = createJobTemplate(
    [
      { key: "collectionType", label: "Collection Type", type: "chips", options: ["Ready-to-Wear", "Haute Couture", "Stage Costume", "Accessory"] },
      { key: "cadTools", label: "Design Tools", type: "chips", options: ["Clo3D", "Illustrator", "Corel", "Other"] },
      { key: "sampleManagement", label: "Sample Tracking Experience", type: "checkbox" },
    ],
    { shiftOptions: ["Office", "Workshop", "Hybrid", "Flexible"] },
  );

  const photographerJob = createJobTemplate(
    [
      { key: "shootType", label: "Shoot Type", type: "chips", options: ["Studio", "Wedding", "Product", "Event"] },
      { key: "equipmentProvided", label: "Can Provide Equipment", type: "checkbox" },
      { key: "editingTools", label: "Editing Software", type: "chips", options: ["Lightroom", "Photoshop", "Capture One", "Other"] },
    ],
    { shiftOptions: ["Daytime", "Evening", "Weekend", "Flexible"] },
  );

  const softwareDeveloperJob = createJobTemplate(
    [
      { key: "techStack", label: "Technology Stack", type: "chips", options: ["JavaScript", "Java", "Python", "C#"] },
      { key: "projectMethodology", label: "Methodology", type: "chips", options: ["Agile", "Scrum", "Kanban", "Waterfall"] },
      { key: "gitExperience", label: "Git Work Experience", type: "checkbox" },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const webDesignerJob = createJobTemplate(
    [
      { key: "toolset", label: "Design Tools", type: "chips", options: ["Figma", "Adobe XD", "Sketch", "Webflow"] },
      { key: "deliverableType", label: "Deliverable Type", type: "chips", options: ["UI Kit", "Landing Page", "E-Commerce", "Corporate Site"] },
      { key: "frontendKnowledge", label: "Basic Code Knowledge", type: "checkbox" },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const dataAnalystJob = createJobTemplate(
    [
      { key: "dataTools", label: "Analysis Tools", type: "chips", options: ["SQL", "Excel", "Power BI", "Tableau"] },
      { key: "dataVolume", label: "Data Volume", type: "select", options: ["<1M Rows", "1-10M", "10M+", "Uncertain"] },
      { key: "codingSkills", label: "Programming Language", type: "chips", options: ["Python", "R", "Scala", "Other"] },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const itSupportJob = createJobTemplate(
    [
      { key: "supportScope", label: "Support Area", type: "chips", options: ["Desktop", "Network", "Server", "Application"] },
      { key: "ticketTool", label: "Ticket System", type: "chips", options: ["Jira", "ServiceNow", "Zendesk", "Other"] },
      { key: "onCall", label: "Can Work On-Call", type: "checkbox" },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Shift"] },
  );

  const freelanceSoftwareJob = createJobTemplate(
    [
      { key: "projectDuration", label: "Proje Süresi", type: "select", options: ["<1 Ay", "1-3 Ay", "3-6 Ay", "6+ Ay"] },
      { key: "techFocus", label: "Teknoloji Alanı", type: "chips", options: ["Web", "Mobil", "Backend", "DevOps"] },
      { key: "deliveryModel", label: "Teslim Modeli", type: "select", options: ["Sprint Bazlı", "Sabit Fiyat", "Hourly"] },
    ],
    { employmentOptions: ["Proje Bazlı", "Serbest", "Yarı Zamanlı", "Tam Zamanlı"], shiftOptions: ["Uzaktan", "Hybrid", "Office", "Esnek"] },
  );

  const digitalMarketingJob = createJobTemplate(
    [
      { key: "channelFocus", label: "Dijital Kanallar", type: "chips", options: ["SEO", "SEM", "Sosyal Medya", "Pazaryeri"] },
      { key: "budgetLevel", label: "Aylık Bütçe", type: "select", options: ["<10K", "10-50K", "50-200K", "200K+"] },
      { key: "analyticsTools", label: "Analiz Araçları", type: "chips", options: ["Google Analytics", "Data Studio", "Looker", "Other"] },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const translationProjectJob = createJobTemplate(
    [
      { key: "languagePairs", label: "Language Pairs", type: "text", required: true },
      { key: "contentType", label: "Content Type", type: "chips", options: ["Technical", "Legal", "Medical", "Education"] },
      { key: "catTools", label: "CAT Tools", type: "chips", options: ["Trados", "MemoQ", "Wordfast", "Other"] },
    ],
    { employmentOptions: ["Freelance", "Project-Based", "Part-Time", "Full-Time"], shiftOptions: ["Remote", "Flexible", "Evening", "Weekend"] },
  );

  // HR Consultant Job - Özel form
  const hrConsultantJob = createJobTemplate(
    [
      {
        key: "serviceScope",
        label: "Consultancy Field",
        type: "chips",
        options: ["Recruitment", "Performance", "HR Processes", "Remuneration", "Organizational Development", "Training & Development", "Legal Compliance", "Other"],
        required: true,
      },
      {
        key: "clientType",
        label: "Client Type",
        type: "chips",
        options: ["SME", "Corporate", "Start-up", "Public / Government", "NGO", "Educational Institution", "Other"],
        required: true,
      },
      { key: "travelRequirement", label: "Field Visit Required", type: "checkbox", defaultValue: false },
      {
        key: "projectDuration",
        label: "Project Duration",
        type: "select",
        options: ["Short-term (<3 months)", "Medium-term (3-6 months)", "Long-term (6-12 months)", "Ongoing", "Project-based"],
      },
      {
        key: "relatedServices",
        label: "Additional Related Services",
        type: "chips",
        options: [
          "HR Audit",
          "Policy Development",
          "Employee Handbook",
          "Training Program Design",
          "Recruitment Process Optimization",
          "Performance Management System",
          "HR Technology Implementation",
          "Legal Advisory",
        ],
      },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const workshopTrainerJob = createJobTemplate(
    [
      { key: "expertiseArea", label: "Uzmanlık Alanı", type: "chips", options: ["Soft Skill", "Teknik", "Satış", "Yönetim"] },
      { key: "deliveryFormat", label: "Eğitim Formatı", type: "chips", options: ["Sınıf İçi", "Online", "Hybrid", "Atölye"] },
      { key: "materialOwnership", label: "Eğitim Materyali Sağlanacak", type: "checkbox" },
    ],
    { shiftOptions: ["Weekday", "Weekend", "Evening", "Flexible"] },
  );

  const operationsSupportJob = createJobTemplate(
    [
      { key: "processTools", label: "Kullanılan Araçlar", type: "chips", options: ["ERP", "CRM", "Excel", "Otomasyon"] },
      { key: "sector", label: "Sektör Deneyimi", type: "chips", options: ["Lojistik", "Perakende", "Teknoloji", "Finans"] },
      { key: "reportingFrequency", label: "Raporlama Sıklığı", type: "select", options: ["Daily", "Weekly", "Monthly", "İhtiyaç Bazlı"] },
    ],
    { shiftOptions: ["Office", "Hybrid", "Remote", "Flexible"] },
  );

  const leafletDistributionJob = createJobTemplate(
    [
      { key: "materialSupply", label: "Materyal Temini", type: "select", options: ["Broşür/Afiş Hazır", "Baskı Hizmeti Talep", "Kararsız"] },
      { key: "distributionArea", label: "Dağıtım Bölgesi / İlçe", type: "text", required: true },
      { key: "distributionQuantity", label: "Dağıtım Adedi", type: "number", min: 100, required: true },
      { key: "distributionMethod", label: "Dağıtım Yöntemi", type: "chips", options: ["Elden", "Posta Kutusu", "Event", "Mağaza / AVM"] },
      { key: "campaignSchedule", label: "Kampanya Tarihleri", type: "text" },
    ],
    { employmentOptions: ["One-Time", "Short-Term", "Seasonal", "Permanent"], shiftOptions: ["Daytime", "Weekend", "Flexible"] },
  );

  assign(["garson"], waiterJob);
  assign(["barmen-bar-gorevlisi"], bartenderJob);
  assign(["belboy"], bellboyJob);
  assign(["resepsiyonist"], receptionistJob);
  assign(["temizlik-gorevlisi"], cleaningStaffJob);
  assign(["temizlik-sorumlusu"], cleaningSupervisorJob);
  assign(["kasiyer"], cashierJob);
  assign(["gida-servis-gorevlisi-tezgahtar"], foodServiceJob);
  assign(["restoran-muduru"], restaurantManagerJob);
  assign(["otel-muduru"], hotelManagerJob);
  assign(["asci"], chefJob);
  assign(["firinci"], bakerJob);
  assign(["guvenlik-gorevlisi"], securityJob);
  assign(["sofor"], driverJob);
  assign(["gunluk-sofor"], dailyDriverJob);
  assign(["kamyon-soforu"], truckDriverJob);
  assign(["depo-gorevlisi"], warehouseJob);
  assign(["insaat-iscisi"], constructionWorkerJob);
  assign(["hasta-yasli-bakim-gorevlisi"], caregiverJob);
  assign(["hemsire"], nurseJob);
  assign(["doktor"], doctorJob);
  assign(["ebe"], midwifeJob);
  assign(["fizyoterapist"], physiotherapistJob);
  assign(["kres-cocuk-egitim-gorevlisi"], childcareJob);
  assign(["ogretmen"], teacherJob);
  assign(["muzik-ogretmeni"], musicTeacherJob);
  assign(["muhasebeci"], accountantJob);
  assign(["insan-kaynaklari-uzmani"], hrSpecialistJob);
  assign(["pazarlama-koordinatoru"], marketingCoordinatorJob);
  assign(["reklam-pazarlama-uzmani"], marketingSpecialistJob);
  assign(["dijital-pazarlama-uzmani"], digitalMarketingJob);
  assign(["satis-temsilcisi"], salesRepresentativeJob);
  assign(["musteri-hizmetleri-temsilcisi", "musteri-temsilcisi-ilani"], customerSupportJob);
  assign(["tornaci-cnc-operatoru"], cncOperatorJob);
  assign(["kaporta-ustasi"], bodyshopJob);
  assign(["elektrikci"], electricianJob);
  assign(["elektrikci-yardimcisi"], electricianAssistantJob);
  assign(["klima-ve-havalandirma-teknikeri"], hvacTechnicianJob);
  assign(["tesisatci"], plumberJob);
  assign(["marangoz"], carpenterJob);
  assign(["kaynakci"], welderJob);
  assign(["mekanik-tamirci"], mechanicJob);
  assign(["boyaci-dekorator"], painterDecoratorJob);
  assign(["duvarci-tugla-ustasi"], masonJob);
  assign(["bahcivan-peyzaj-gorevlisi"], gardenerJob);
  assign(["kuafor"], hairdresserJob);
  assign(["guzellik-uzmani"], beautySpecialistJob);
  assign(["masaj-terapisti"], massageTherapistJob);
  assign(["grafiker-grafik-tasarimci", "grafik-tasarim-ilani"], graphicDesignerJob);
  assign(["tasarimci"], designerJob);
  assign(["moda-tasarimcisi"], fashionDesignerJob);
  assign(["fotografci"], photographerJob);
  assign(["yazilim-gelistirici"], softwareDeveloperJob);
  assign(["web-tasarimcisi"], webDesignerJob);
  assign(["veri-analisti"], dataAnalystJob);
  assign(["bilgi-teknolojileri-destek-uzmani"], itSupportJob);
  assign(["freelance-yazilim-projesi"], freelanceSoftwareJob);
  assign(["proje-bazli-ceviri"], translationProjectJob);
  assign(["ik-danismani"], hrConsultantJob);
  assign(["egitim-ve-workshop-egitmeni"], workshopTrainerJob);
  assign(["operasyon-destek-uzmani"], operationsSupportJob);
  assign(["pet-taksi"], petTaxiJob);
  assign(["kopek-gezdirme"], petWalkingJob);
  assign(["afis-dagitimi", "brosur-dagitimi"], leafletDistributionJob);

  return templates;
})();

const ORGANIZATION_TEMPLATES: Record<string, FieldDefinition[]> = (() => {
  const templates: Record<string, FieldDefinition[]> = {};
  const assign = (slugs: string[], fields: FieldDefinition[]) => {
    slugs.forEach((slug) => {
      templates[slug] = cloneFields(fields);
    });
  };

  // Evening Dress Tailor - Özel form
  const eveningDressTailor: FieldDefinition[] = [
    {
      key: "usageEvent",
      label: "Usage Purpose",
      type: "select",
      options: ["Engagement", "Wedding", "Graduation", "Special Invitation", "Gala", "Formal Event", "Other"],
      required: true,
    },
    { key: "deliveryDate", label: "Target Delivery Date", type: "text", required: true },
    { key: "bodyMeasurements", label: "Size / Measurement Information", type: "text" },
    {
      key: "fabricSupply",
      label: "Who Will Provide Fabric",
      type: "select",
      options: ["I Will Provide", "Tailor Will Provide", "Undecided", "Need Recommendation"],
    },
    { key: "styleNotes", label: "Style / Model Notes", type: "text" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: ["Alterations", "Dry Cleaning", "Fitting Service", "Design Consultation", "Accessory Matching", "Delivery Service"],
    },
  ];

  // Opening Event - Özel form
  const openingEvent: FieldDefinition[] = [
    {
      key: "eventDate",
      label: "Event Date",
      type: "text",
      required: true,
    },
    {
      key: "eventTime",
      label: "Event Time",
      type: "text",
    },
    {
      key: "guestCount",
      label: "Number of Attendees",
      type: "number",
      min: 10,
      max: 10000,
      required: true,
    },
    {
      key: "venueType",
      label: "Venue Type",
      type: "select",
      options: ["Store", "Restaurant", "Office", "Outdoor Space", "Shopping Mall", "Hotel", "Warehouse", "Other"],
      required: true,
    },
    {
      key: "venueAddress",
      label: "Venue Address",
      type: "text",
      required: true,
    },
    {
      key: "eventDuration",
      label: "Event Duration (hours)",
      type: "number",
      min: 1,
      max: 24,
    },
    {
      key: "requestedServices",
      label: "Requested Services",
      type: "chips",
      options: [
        "Stage Setup",
        "Sound System",
        "Lighting",
        "Catering / Food Service",
        "Beverage Service",
        "Decoration",
        "Photography",
        "Videography",
        "MC / Host",
        "Entertainment / Performance",
        "Security",
        "Cleaning Service",
      ],
      required: true,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Event Planning",
        "Invitation Design & Printing",
        "PR & Media Coverage",
        "Ribbon Cutting Ceremony",
        "Guest Registration",
        "Parking Management",
        "Transportation Service",
        "VIP Area Setup",
        "Press Kit Preparation",
      ],
    },
    {
      key: "budgetRange",
      label: "Estimated Budget",
      type: "text",
    },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Boutique Cake - Özel form
  const boutiqueCake: FieldDefinition[] = [
    { key: "servings", label: "Number of Servings / Slices", type: "number", min: 6, required: true },
    {
      key: "flavor",
      label: "Flavor Preference",
      type: "select",
      options: ["Chocolate", "Vanilla", "Fruit", "Red Velvet", "Caramel", "Cheesecake", "Lemon", "Strawberry", "Other"],
      required: true,
    },
    { key: "theme", label: "Theme / Design", type: "text" },
    {
      key: "dietPreference",
      label: "Special Dietary Requirement",
      type: "select",
      options: ["None", "Vegan", "Gluten-Free", "Sugar-Free", "Lactose-Free", "Nut-Free", "Diabetic-Friendly"],
    },
    { key: "deliveryDate", label: "Delivery Date / Time", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: ["Cake Topper", "Custom Decorations", "Candles", "Cutting Service", "Delivery Service", "Set Up Service"],
    },
  ];

  // Catering Pasta Florist - Özel form
  const cateringPastaFlorist: FieldDefinition[] = [
    {
      key: "serviceScope",
      label: "Requested Service",
      type: "chips",
      options: ["Catering", "Cake", "Flower Decoration", "Gift Items", "Dessert Table", "Candy Bar", "Photo Booth", "Other"],
      required: true,
    },
    {
      key: "eventType",
      label: "Event Type",
      type: "select",
      options: ["Wedding", "Engagement", "Corporate", "Birthday", "Anniversary", "Opening", "Other"],
      required: true,
    },
    { key: "guestCount", label: "Number of Participants", type: "number", min: 10, required: true },
    { key: "venueLocation", label: "Venue / City", type: "text", required: true },
    { key: "deliveryDate", label: "Setup / Delivery Date", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Event Planning",
        "Decoration Service",
        "Table Setup",
        "Service Staff",
        "Cleanup Service",
        "Coordination Service",
      ],
    },
  ];

  // Florist Template - Özel form
  const floristTemplate: FieldDefinition[] = [
    {
      key: "serviceType",
      label: "Flower Service",
      type: "select",
      options: ["Bouquet", "Hall Decoration", "Vehicle Decoration", "Table Arrangement", "Centerpiece", "Bridal Bouquet", "Corsage", "Other"],
      required: true,
    },
    {
      key: "stylePreference",
      label: "Style Preference",
      type: "select",
      options: ["Modern", "Classic", "Rustic", "Bohemian", "Minimalist", "Romantic", "Elegant", "Natural"],
    },
    { key: "colorPalette", label: "Color Palette", type: "text" },
    { key: "quantity", label: "Quantity / Number of Tables", type: "number", min: 1 },
    { key: "deliveryDate", label: "Delivery / Setup Date", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Delivery Service",
        "Setup Service",
        "Maintenance Service",
        "Design Consultation",
        "Custom Arrangements",
        "Preservation Service",
      ],
    },
  ];

  // Dancer Rental - Özel form
  const dancerRental: FieldDefinition[] = [
    {
      key: "danceStyle",
      label: "Dance Type",
      type: "select",
      options: ["Belly Dance", "Zumba", "Modern", "Folk Dance", "Latin", "Ballroom", "Hip-Hop", "Contemporary", "Other"],
      required: true,
    },
    { key: "performanceCount", label: "Number of Performances", type: "number", min: 1, required: true },
    { key: "setDuration", label: "Each Performance Duration (minutes)", type: "number", min: 10 },
    { key: "eventDate", label: "Event Date", type: "text", required: true },
    { key: "stageInfo", label: "Stage / Area Information", type: "text" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Music Coordination",
        "Costume Coordination",
        "Multiple Performers",
        "Performance Training / Workshop",
        "Audience Participation",
      ],
    },
  ];

  // Reception Catering - Özel form
  const receptionCatering: FieldDefinition[] = [
    {
      key: "eventType",
      label: "Event Type",
      type: "select",
      options: ["Corporate", "Launch", "Invitation", "Special Day", "Networking", "Conferences", "Other"],
      required: true,
    },
    { key: "guestCount", label: "Number of People", type: "number", min: 20, required: true },
    {
      key: "serviceStyle",
      label: "Service Style",
      type: "select",
      options: ["Cocktail", "Buffet", "Plated Service", "Self Service", "Station Style", "Mixed"],
      required: true,
    },
    {
      key: "menuPreferences",
      label: "Menu Preference",
      type: "chips",
      options: ["Cold Appetizers", "Hot Appetizers", "Dessert", "Beverages", "Main Course", "Salad", "Soup", "Other"],
      required: true,
    },
    { key: "eventDate", label: "Event Date / Time", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Service Staff",
        "Table Setup",
        "Equipment Rental",
        "Cleanup Service",
        "Bar Service",
        "Custom Menu Design",
      ],
    },
  ];

  // Religious Ceremony - Özel form
  const religiousCeremony: FieldDefinition[] = [
    { key: "ceremonyDate", label: "Date / Time", type: "text", required: true },
    { key: "location", label: "Address / Venue", type: "text", required: true },
    { key: "attendeeCount", label: "Number of Attendees", type: "number", min: 5 },
    { key: "needsSound", label: "Sound System Required", type: "checkbox", defaultValue: false },
    {
      key: "ceremonyType",
      label: "Ceremony Type",
      type: "select",
      options: ["Wedding", "Engagement", "Religious Service", "Memorial", "Other"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Venue Coordination",
        "Sound System Setup",
        "Decoration Service",
        "Photography Service",
        "Video Recording",
        "Transportation Service",
      ],
    },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // DJ Template - Özel form
  const djTemplate: FieldDefinition[] = [
    {
      key: "eventType",
      label: "Event Type",
      type: "select",
      options: ["Wedding", "Engagement", "Corporate", "Birthday", "Anniversary", "Club Event", "Festival", "Concert", "Other"],
      required: true,
    },
    {
      key: "durationHours",
      label: "Performance Duration (hours)",
      type: "number",
      min: 1,
      max: 24,
      required: true,
    },
    {
      key: "musicStyle",
      label: "Music Style",
      type: "chips",
      options: ["Pop", "Rock", "Electronic / EDM", "Hip-Hop", "R&B", "Jazz", "Classical", "Local / Traditional", "Latin", "Country", "Mixed"],
      required: true,
    },
    {
      key: "playlistPreference",
      label: "Playlist Preference",
      type: "select",
      options: ["DJ's Choice", "I Will Provide Playlist", "Specific Songs Required", "Mixed - DJ Choice with Requested Songs"],
    },
    {
      key: "needEquipment",
      label: "Sound / Lighting Equipment Needed",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "equipmentDetails",
      label: "Equipment Details",
      type: "chips",
      options: ["Sound System", "Microphones", "Stage Lighting", "Dance Floor Lighting", "Fog Machine", "LED Screen", "Projector"],
    },
    {
      key: "mcService",
      label: "MC / Announcement Service Needed",
      type: "checkbox",
    },
    {
      key: "danceFloor",
      label: "Dance Floor Setup Needed",
      type: "checkbox",
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Pre-event Consultation",
        "Custom Playlist Creation",
        "MC Service",
        "Live Music Performance",
        "Karaoke Setup",
        "Photo Booth with Music",
        "Extended Hours",
        "Second DJ (for longer events)",
      ],
    },
    {
      key: "venueSize",
      label: "Venue Size / Capacity",
      type: "select",
      options: ["Small (<100)", "Medium (100-300)", "Large (300-500)", "Very Large (500+)", "Unknown"],
    },
    { key: "eventDate", label: "Event Date / Time", type: "text", required: true },
    { key: "venueAddress", label: "Venue Address", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Birthday Animator - Özel form
  const birthdayAnimator: FieldDefinition[] = [
    {
      key: "ageGroup",
      label: "Age Group",
      type: "select",
      options: ["0-3", "4-6", "7-9", "10-12", "13-15", "16+"],
      required: true,
    },
    { key: "childCount", label: "Number of Children", type: "number", min: 5, required: true },
    { key: "theme", label: "Theme", type: "text" },
    { key: "duration", label: "Duration (hours)", type: "number", min: 1 },
    { key: "eventLocation", label: "Address / Venue", type: "text", required: true },
    {
      key: "animationType",
      label: "Animation Type",
      type: "chips",
      options: ["Face Painting", "Balloon Art", "Magic Show", "Games", "Costume Character", "Storytelling", "Other"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Party Planning",
        "Decoration Service",
        "Cake Service",
        "Gift Bags",
        "Photo Service",
        "Music Service",
      ],
    },
  ];

  // Birthday Catering - Özel form
  const birthdayCatering: FieldDefinition[] = [
    { key: "guestCount", label: "Number of People", type: "number", min: 10, required: true },
    {
      key: "menuType",
      label: "Menu Type",
      type: "select",
      options: ["Cocktail", "Mini Appetizers", "Full Menu", "Children's Menu", "Mixed Menu", "Snack Menu"],
      required: true,
    },
    {
      key: "dietNeeds",
      label: "Special Dietary Requirements",
      type: "chips",
      options: ["Gluten-Free", "Vegan", "Vegetarian", "Sugar-Free", "Nut-Free", "Halal", "Kosher"],
    },
    { key: "serviceStaff", label: "Service Staff Required", type: "checkbox", defaultValue: false },
    { key: "eventDate", label: "Event Date", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Table Setup",
        "Decoration Service",
        "Cake Service",
        "Bar Service",
        "Cleanup Service",
        "Equipment Rental",
      ],
    },
  ];

  // Birthday Venues - Özel form
  const birthdayVenues: FieldDefinition[] = [
    {
      key: "ageGroup",
      label: "Age to Celebrate",
      type: "select",
      options: ["Children", "Teen", "Adult", "Senior", "Mixed"],
      required: true,
    },
    { key: "guestCount", label: "Number of People", type: "number", min: 10, required: true },
    { key: "preferredArea", label: "Preferred Area / District", type: "text" },
    {
      key: "venueType",
      label: "Property Type",
      type: "select",
      options: ["Indoor", "Outdoor", "Restaurant", "Entertainment Center", "Hotel", "Private Venue", "Park", "Other"],
    },
    { key: "eventDate", label: "Event Date", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Venue Rental",
        "Decoration Service",
        "Catering Service",
        "Sound System",
        "Lighting",
        "Parking Management",
        "Security Service",
      ],
    },
  ];

  // Birthday Cake - Özel form
  const birthdayCake: FieldDefinition[] = [
    { key: "servings", label: "Number of People", type: "number", min: 10, required: true },
    { key: "theme", label: "Theme / Character", type: "text" },
    {
      key: "flavor",
      label: "Flavor",
      type: "select",
      options: ["Chocolate", "Vanilla", "Fruit", "Caramel", "Cheesecake", "Red Velvet", "Lemon", "Strawberry", "Other"],
      required: true,
    },
    {
      key: "dietPreference",
      label: "Special Diet",
      type: "select",
      options: ["None", "Vegan", "Gluten-Free", "Sugar-Free", "Lactose-Free", "Nut-Free", "Diabetic-Friendly"],
    },
    { key: "deliveryTime", label: "Delivery Date / Time", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: ["Cake Topper", "Custom Decorations", "Candles", "Cutting Service", "Delivery Service", "Set Up Service"],
    },
  ];

  // Multi Event Planner - Özel form
  const multiEventPlanner: FieldDefinition[] = [
    {
      key: "eventType",
      label: "Event Type",
      type: "chips",
      options: ["Wedding", "Engagement", "Birthday", "Anniversary", "Corporate", "Opening", "Other"],
      required: true,
    },
    { key: "guestCount", label: "Number of People", type: "number", min: 20, required: true },
    {
      key: "venueStatus",
      label: "Venue Status",
      type: "select",
      options: ["Yes - Venue Booked", "Researching", "Expert Recommendation Needed", "Need Venue Options"],
    },
    {
      key: "servicesNeeded",
      label: "Requested Services",
      type: "chips",
      options: ["Decoration", "Catering", "Photography", "Music", "Organization", "Venue Rental", "Transportation", "Other"],
      required: true,
    },
    { key: "eventDate", label: "Date / Period", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Full Event Planning",
        "Day-of Coordination",
        "Budget Planning",
        "Vendor Management",
        "Timeline Creation",
        "RSVP Management",
        "Invitation Design & Printing",
      ],
    },
  ];

  // Wedding Catering - Özel form
  const weddingCatering: FieldDefinition[] = [
    {
      key: "guestCount",
      label: "Number of Guests",
      type: "number",
      min: 50,
      max: 5000,
      required: true,
    },
    {
      key: "serviceStyle",
      label: "Service Style",
      type: "select",
      options: ["Buffet", "Plated Service", "Cocktail Style", "Extended Cocktail", "Family Style", "Station Style", "Mixed"],
      required: true,
    },
    {
      key: "menuPreference",
      label: "Menu Preference",
      type: "chips",
      options: [
        "Beef",
        "Chicken",
        "Fish / Seafood",
        "Vegetarian",
        "Vegan",
        "Continental",
        "Local Cuisine",
        "International",
        "Mediterranean",
        "Asian Fusion",
      ],
      required: true,
    },
    {
      key: "mealCount",
      label: "Number of Meals",
      type: "select",
      options: ["One Course", "Two Courses", "Three Courses", "Four Courses", "Five Courses"],
    },
    {
      key: "appetizers",
      label: "Appetizers / Hors d'oeuvres Needed",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "dessert",
      label: "Dessert / Cake Service",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "beverages",
      label: "Beverage Service",
      type: "select",
      options: ["Non-Alcoholic Only", "Beer & Wine", "Full Bar", "Open Bar", "Cash Bar"],
    },
    {
      key: "serviceStaff",
      label: "Service Staff Needed",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "staffCount",
      label: "Number of Service Staff",
      type: "number",
      min: 0,
    },
    {
      key: "dietaryRestrictions",
      label: "Dietary Restrictions / Special Needs",
      type: "chips",
      options: ["Gluten-Free", "Vegan", "Vegetarian", "Kosher", "Halal", "Nut-Free", "Dairy-Free", "Other"],
    },
    {
      key: "tastingNeeded",
      label: "Menu Tasting Requested",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Menu Planning Consultation",
        "Tasting Session",
        "Table Setting / Decoration",
        "Linen Rental",
        "Tableware Rental",
        "Bartender Service",
        "Coffee Service",
        "Late Night Snacks",
        "Leftover Packaging",
        "Cleanup Service",
      ],
    },
    { key: "eventDate", label: "Wedding Date", type: "text", required: true },
    { key: "eventTime", label: "Event Time", type: "text" },
    { key: "venueAddress", label: "Venue Address", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Wedding Organization - Özel form
  const weddingOrganization: FieldDefinition[] = [
    {
      key: "weddingStyle",
      label: "Wedding Concept",
      type: "select",
      options: ["Hall", "Countryside / Garden", "Beach", "Hotel", "Boutique", "Rooftop", "Vineyard", "Historic Venue", "Other"],
      required: true,
    },
    { key: "guestCount", label: "Number of People", type: "number", min: 50, required: true },
    {
      key: "servicesNeeded",
      label: "Requested Services",
      type: "chips",
      options: ["Decoration", "Catering", "Music", "Photography/Video", "Planning", "Venue Rental", "Transportation", "Flowers", "Other"],
      required: true,
    },
    {
      key: "venueStatus",
      label: "Venue Status",
      type: "select",
      options: ["Yes - Venue Booked", "Searching", "Need Expert Recommendation", "Need Venue Options"],
    },
    { key: "weddingDate", label: "Wedding Date", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Full Wedding Planning",
        "Day-of Coordination",
        "Budget Planning",
        "Vendor Management",
        "Timeline Creation",
        "RSVP Management",
        "Invitation Design & Printing",
        "Honeymoon Planning",
      ],
    },
  ];

  // Wedding Band - Özel form
  const weddingBand: FieldDefinition[] = [
    {
      key: "musicStyle",
      label: "Music Style",
      type: "select",
      options: ["Modern Pop", "Turkish Classical", "Arabesque", "Fasıl (Traditional Ensemble)", "Mixed", "Jazz", "Rock", "Latin", "Other"],
      required: true,
    },
    { key: "setCount", label: "Number of Sets", type: "number", min: 2 },
    { key: "setDuration", label: "Set Duration (minutes)", type: "number", min: 30 },
    { key: "needsSound", label: "Sound System Required", type: "checkbox", defaultValue: false },
    { key: "eventDate", label: "Date / Time", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Sound System Rental",
        "Lighting Service",
        "MC Service",
        "Extended Performance",
        "Custom Song Arrangements",
        "Music Consultation",
      ],
    },
  ];

  // Wedding Hall - Özel form
  const weddingHall: FieldDefinition[] = [
    { key: "guestCount", label: "Number of Invitees", type: "number", min: 50, required: true },
    { key: "preferredArea", label: "Preferred Area", type: "text" },
    {
      key: "hallStyle",
      label: "Hall Type",
      type: "select",
      options: ["Classic", "Modern", "Countryside / Garden", "Hotel", "Historic Venue", "Rooftop", "Beach", "Vineyard", "Other"],
    },
    { key: "budgetRange", label: "Budget Range", type: "text" },
    { key: "eventDate", label: "Event Date", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Hall Rental",
        "Decoration Service",
        "Catering Service",
        "Sound System",
        "Lighting",
        "Parking Management",
        "Security Service",
        "Coordination Service",
      ],
    },
  ];

  // Home Engagement - Özel form
  const homeEngagement: FieldDefinition[] = [
    { key: "guestCount", label: "Number of Guests", type: "number", min: 10, required: true },
    {
      key: "houseType",
      label: "Property Type",
      type: "select",
      options: ["House", "Garden", "Community Hall", "Apartment", "Villa", "Outdoor Space", "Other"],
    },
    {
      key: "serviceScope",
      label: "Service Content",
      type: "chips",
      options: ["Decoration", "Catering", "Music", "Server", "Photography", "Video", "Flowers", "Other"],
      required: true,
    },
    { key: "setupDate", label: "Setup Date", type: "text", required: true },
    { key: "specialRequests", label: "Special Requests", type: "text" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Full Event Planning",
        "Table Setup",
        "Equipment Rental",
        "Cleanup Service",
        "Coordination Service",
        "Transportation Service",
      ],
    },
  ];

  // Proposal Organization - Özel form
  const proposalOrganization: FieldDefinition[] = [
    {
      key: "concept",
      label: "Concept",
      type: "select",
      options: ["Beach / Waterfront", "Restaurant", "Surprise Venue", "Helicopter", "Hot Air Balloon", "Garden", "Rooftop", "Historic Venue", "Other"],
      required: true,
    },
    {
      key: "guestPresence",
      label: "Guests Will Attend",
      type: "select",
      options: ["No - Private", "Family", "Friends", "Family & Friends", "Large Group"],
    },
    {
      key: "servicesNeeded",
      label: "Services",
      type: "chips",
      options: ["Decoration", "Photography/Video", "Live Music", "Food", "Flowers", "Photographer", "Videographer", "Other"],
      required: true,
    },
    { key: "proposalDate", label: "Date / Time", type: "text", required: true },
    { key: "budgetRange", label: "Budget Range", type: "text" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Full Proposal Planning",
        "Location Scouting",
        "Photography Service",
        "Videography Service",
        "Flower Arrangements",
        "Romantic Setup",
        "Transportation Service",
      ],
    },
  ];

  // Fasıl Band - Özel form
  const fasilBand: FieldDefinition[] = [
    {
      key: "ensembleSize",
      label: "Ensemble Size",
      type: "select",
      options: ["3 People", "4-5 People", "6+ People", "Full Orchestra"],
      required: true,
    },
    { key: "performanceDuration", label: "Performance Duration (hours)", type: "number", min: 1, required: true },
    { key: "repertoire", label: "Repertoire Preference", type: "text" },
    { key: "needsSound", label: "Sound System Required", type: "checkbox", defaultValue: false },
    { key: "eventDate", label: "Event Date", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Sound System Rental",
        "Lighting Service",
        "MC Service",
        "Extended Performance",
        "Custom Song Arrangements",
        "Music Consultation",
      ],
    },
  ];

  // Bridal Car Rental - Özel form
  const bridalCarRental: FieldDefinition[] = [
    {
      key: "carType",
      label: "Vehicle Type",
      type: "select",
      options: ["Classic", "Luxury", "VIP Minivan", "Retro", "Vintage", "Sports Car", "Limousine", "Other"],
      required: true,
    },
    { key: "rentalDuration", label: "Rental Duration (hours)", type: "number", min: 2, required: true },
    { key: "driverNeeded", label: "Driver Required", type: "checkbox", defaultValue: true },
    { key: "routeInfo", label: "Route / Pickup Points", type: "text" },
    { key: "eventDate", label: "Date / Time", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Vehicle Decoration",
        "Photography Service",
        "Videography Service",
        "Additional Vehicles",
        "Escort Vehicles",
        "Cleanup Service",
      ],
    },
  ];

  // Bridal Car Decoration - Özel form
  const bridalCarDecoration: FieldDefinition[] = [
    {
      key: "decorationStyle",
      label: "Decoration Style",
      type: "select",
      options: ["Fresh Flowers", "Artificial Flowers", "Minimal", "Thematic", "Classic", "Modern", "Romantic", "Luxury"],
      required: true,
    },
    { key: "colorPalette", label: "Color Preference", type: "text" },
    {
      key: "accessoryNeeds",
      label: "Accessory Requests",
      type: "chips",
      options: ["License Plate Decoration", "Ribbon", "Door Decoration", "Window Writing", "Bridal Sign", "Flower Garlands", "Other"],
    },
    { key: "themeNotes", label: "Concept Notes", type: "text" },
    { key: "deliveryTime", label: "Decoration Date / Time", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Design Consultation",
        "Delivery Service",
        "Setup Service",
        "Removal Service",
        "Photography Service",
        "Matching Accessories",
      ],
    },
  ];

  // Wedding Dress Tailor - Özel form
  const weddingDressTailor: FieldDefinition[] = [
    {
      key: "designStage",
      label: "Design Process",
      type: "select",
      options: ["Design from Scratch", "Alteration on Existing Model", "Fitting", "Ready-to-Wear Alteration", "Repair"],
      required: true,
    },
    {
      key: "fabricPreference",
      label: "Fabric Preference",
      type: "select",
      options: ["Lace", "Satin", "Tulle", "Mikado", "Chiffon", "Crepe", "Organza", "Silk", "Unspecified"],
    },
    { key: "fittingCount", label: "Expected Number of Fittings", type: "number", min: 1 },
    { key: "deliveryDate", label: "Delivery Date", type: "text", required: true },
    {
      key: "accessories",
      label: "Accessory Requests",
      type: "chips",
      options: ["Veil", "Belt / Sash", "Gloves", "Bolero", "Jewelry", "Shoes", "Other"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Design Consultation",
        "Alterations",
        "Dry Cleaning",
        "Fitting Service",
        "Preservation Service",
        "Delivery Service",
      ],
    },
  ];

  // Hospital Room Decor - Özel form
  const hospitalRoomDecor: FieldDefinition[] = [
    {
      key: "eventType",
      label: "Celebration Type",
      type: "select",
      options: ["Birth", "Hospital Discharge", "Recovery Celebration", "Milestone Achievement", "Other"],
      required: true,
    },
    {
      key: "roomType",
      label: "Room Type",
      type: "select",
      options: ["Standard Room", "Suite", "Home Setup", "Private Room", "Shared Room"],
    },
    { key: "decorTheme", label: "Theme", type: "text" },
    {
      key: "addOns",
      label: "Additional Services",
      type: "chips",
      options: ["Refreshments", "Photography", "Gift Set", "Flowers", "Balloons", "Custom Decoration", "Other"],
    },
    { key: "setupDate", label: "Setup Date / Time", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Decoration Service",
        "Photography Service",
        "Gift Wrapping",
        "Delivery Service",
        "Setup Service",
        "Cleanup Service",
      ],
    },
  ];

  // Imam Nikah (Religious Wedding Ceremony) - Özel form
  const imamNikah: FieldDefinition[] = [
    { key: "ceremonyDate", label: "Date / Time", type: "text", required: true },
    { key: "location", label: "Address / Venue", type: "text", required: true },
    { key: "participantCount", label: "Number of Participants", type: "number", min: 2 },
    { key: "documentation", label: "Documents to be Prepared", type: "text" },
    {
      key: "ceremonyType",
      label: "Ceremony Type",
      type: "select",
      options: ["Religious Wedding Ceremony", "Civil Ceremony", "Both", "Other"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Venue Coordination",
        "Documentation Support",
        "Photography Service",
        "Video Recording",
        "Decoration Service",
        "Transportation Service",
      ],
    },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Violin Hire - Özel form
  const violinHire: FieldDefinition[] = [
    {
      key: "performanceType",
      label: "Performance Type",
      type: "select",
      options: ["Welcome / Entrance", "Wedding Ceremony", "Dinner", "Concert", "Cocktail", "Background Music", "Other"],
      required: true,
    },
    { key: "duration", label: "Duration (hours)", type: "number", min: 1, required: true },
    { key: "repertoire", label: "Repertoire Requests", type: "text" },
    { key: "soundNeed", label: "Sound System Required", type: "checkbox", defaultValue: false },
    { key: "eventDate", label: "Date / Time", type: "text", required: true },
    {
      key: "ensembleSize",
      label: "Ensemble Size",
      type: "select",
      options: ["Solo Violin", "Duo", "Trio", "Quartet", "String Ensemble", "Other"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Sound System Rental",
        "Lighting Service",
        "Custom Song Arrangements",
        "Extended Performance",
        "Music Consultation",
        "Repertoire Selection",
      ],
    },
  ];

  // Cocktail Catering - Özel form
  const cocktailCatering: FieldDefinition[] = [
    { key: "guestCount", label: "Number of People", type: "number", min: 30, required: true },
    {
      key: "menuType",
      label: "Cocktail Type",
      type: "select",
      options: ["Alcoholic", "Non-Alcoholic", "Mixed", "Wine & Beer Only", "Full Bar"],
      required: true,
    },
    { key: "serviceDuration", label: "Service Duration (hours)", type: "number", min: 1 },
    { key: "staffNeed", label: "Waiter / Bartender Required", type: "checkbox", defaultValue: false },
    { key: "eventDate", label: "Event Date", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Appetizers Service",
        "Dessert Service",
        "Bar Setup",
        "Service Staff",
        "Equipment Rental",
        "Cleanup Service",
      ],
    },
  ];

  // Engagement Venues - Özel form
  const engagementVenues: FieldDefinition[] = [
    { key: "guestCount", label: "Number of Guests", type: "number", min: 20, required: true },
    {
      key: "venueStyle",
      label: "Venue Style",
      type: "select",
      options: ["Hall", "Restaurant", "Garden / Countryside", "Hotel", "Historic Venue", "Rooftop", "Beach", "Vineyard", "Other"],
    },
    { key: "preferredArea", label: "Preferred Area", type: "text" },
    { key: "budgetRange", label: "Budget Range", type: "text" },
    { key: "eventDate", label: "Event Date", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Venue Rental",
        "Decoration Service",
        "Catering Service",
        "Sound System",
        "Lighting",
        "Parking Management",
        "Security Service",
        "Coordination Service",
      ],
    },
  ];

  // Engagement Organization - Özel form
  const engagementOrganization: FieldDefinition[] = [
    { key: "guestCount", label: "Number of People", type: "number", min: 20, required: true },
    {
      key: "servicesNeeded",
      label: "Service Content",
      type: "chips",
      options: ["Decoration", "Server", "Catering", "Photography", "Video", "Music", "Flowers", "Other"],
      required: true,
    },
    {
      key: "venueStatus",
      label: "Venue Status",
      type: "select",
      options: ["Yes - Venue Booked", "Researching", "Need Expert Recommendation", "Need Venue Options"],
    },
    { key: "engagementDate", label: "Date / Time", type: "text", required: true },
    { key: "conceptNotes", label: "Concept Notes", type: "text" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Full Event Planning",
        "Day-of Coordination",
        "Budget Planning",
        "Vendor Management",
        "Timeline Creation",
        "RSVP Management",
        "Invitation Design & Printing",
      ],
    },
  ];

  // Engagement Cake - Özel form
  const engagementCake: FieldDefinition[] = [
    { key: "servings", label: "Number of People", type: "number", min: 20, required: true },
    { key: "tierCount", label: "Number of Tiers", type: "number", min: 1 },
    {
      key: "flavor",
      label: "Flavor",
      type: "select",
      options: ["Vanilla", "Chocolate", "Orange", "Pistachio", "Strawberry", "Caramel", "Cheesecake", "Other"],
      required: true,
    },
    { key: "designTheme", label: "Design / Theme", type: "text" },
    { key: "deliveryTime", label: "Delivery Date / Time", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: ["Cake Topper", "Custom Decorations", "Candles", "Cutting Service", "Delivery Service", "Set Up Service"],
    },
  ];

  // Play Sister (Childcare Companion) - Özel form
  const playSister: FieldDefinition[] = [
    { key: "childAge", label: "Child Age", type: "number", min: 1, required: true },
    {
      key: "sessionFrequency",
      label: "Session Frequency",
      type: "select",
      options: ["One-time", "Weekly", "Monthly", "Seasonal", "On-demand", "Regular Schedule"],
      required: true,
    },
    { key: "sessionDuration", label: "Session Duration (hours)", type: "number", min: 1 },
    {
      key: "activityFocus",
      label: "Activity Preferences",
      type: "chips",
      options: ["Art", "Games", "Language Development", "Movement", "Music", "Reading", "Outdoor Activities", "Other"],
      required: true,
    },
    { key: "location", label: "Address / Neighborhood", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Educational Support",
        "Homework Help",
        "Meal Preparation",
        "Transportation",
        "Overnight Care",
        "Weekend Care",
      ],
    },
  ];

  // Clown Service - Özel form
  const clownService: FieldDefinition[] = [
    {
      key: "eventType",
      label: "Event Type",
      type: "select",
      options: ["Birthday", "Corporate", "Shopping Mall", "Opening", "Festival", "School Event", "Other"],
      required: true,
    },
    { key: "childCount", label: "Number of Children", type: "number", min: 5, required: true },
    { key: "showDuration", label: "Show Duration (hours)", type: "number", min: 1 },
    {
      key: "activities",
      label: "Activities",
      type: "chips",
      options: ["Balloons", "Face Painting", "Games", "Stage Show", "Magic Tricks", "Juggling", "Puppet Show", "Other"],
      required: true,
    },
    { key: "eventDate", label: "Date / Time", type: "text", required: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Party Planning",
        "Decoration Service",
        "Music Service",
        "Photography Service",
        "Extended Performance",
        "Multiple Clowns",
      ],
    },
  ];

  // Plastic Furniture Rental - Özel form
  const plasticFurnitureRental: FieldDefinition[] = [
    {
      key: "itemType",
      label: "Product",
      type: "chips",
      options: ["Table", "Chair", "Cocktail Table", "Umbrella Table", "Bench", "Bar Stool", "Other"],
      required: true,
    },
    { key: "quantity", label: "Quantity", type: "number", min: 10, required: true },
    {
      key: "rentalDuration",
      label: "Rental Duration",
      type: "select",
      options: ["Single Day", "Weekend", "Weekly", "Long Term", "Monthly", "Seasonal"],
      required: true,
    },
    { key: "deliveryLocation", label: "Delivery / Setup Address", type: "text", required: true },
    { key: "deliveryDate", label: "Delivery Date", type: "text", required: true },
  ];

  const soundSystemRental: FieldDefinition[] = [
    { key: "eventType", label: "Etkinlik Türü", type: "select", options: ["Konser", "Konferans", "Düğün", "Parti", "Other"], required: true },
    { key: "audienceSize", label: "Katılım Sayısı", type: "number", min: 20, required: true },
    { key: "equipmentNeeds", label: "Equipment Needs", type: "chips", options: ["Hoparlör", "Mikrofon", "Mixer", "Işık Sistemleri"] },
    { key: "techSupport", label: "Teknik Destek İstiyorum", type: "checkbox" },
    { key: "eventDate", label: "Kurulum Tarihi / Saat", type: "text", required: true },
  ];

  const massMeal: FieldDefinition[] = [
    { key: "mealType", label: "Öğün Türü", type: "select", options: ["Öğle", "Akşam", "Sabah", "Ara Öğün"], required: true },
    { key: "personCount", label: "Kişi Sayısı", type: "number", min: 20, required: true },
    { key: "serviceFrequency", label: "Hizmet Sıklığı", type: "select", options: ["One-time", "Daily", "Weekly", "Monthly"] },
    { key: "menuPreferences", label: "Menü İçeriği", type: "chips", options: ["Etli", "Sebzeli", "Diet", "Tatlı", "Beverages"] },
    { key: "deliveryAddress", label: "Delivery Address", type: "text", required: true },
  ];

  const spongeCake: FieldDefinition[] = [
    { key: "servings", label: "Kişi Sayısı", type: "number", min: 6, required: true },
    { key: "flavor", label: "Lezzet", type: "select", options: ["Çikolata", "Meyveli", "Mozaik", "Karamel", "Other"] },
    { key: "layerPreference", label: "Kat / Krem Tercihi", type: "text" },
    { key: "dietPreference", label: "Özel Diyet", type: "select", options: ["None", "Glutensiz", "Vegan", "Şekersiz"] },
    { key: "deliveryDate", label: "Teslim Tarihi / Saat", type: "text", required: true },
  ];

  const yachtCharter: FieldDefinition[] = [
    { key: "purpose", label: "Kiralama Amacı", type: "select", options: ["Kutlama", "Tur", "Düğün", "Teklif", "Kurumsal"], required: true },
    { key: "guestCount", label: "Kişi Sayısı", type: "number", min: 2, required: true },
    { key: "charterDuration", label: "Süre", type: "select", options: ["2 Saat", "4 Saat", "Tam Gün", "Geceleme"] },
    { key: "departurePort", label: "Kalkış Limanı / Lokasyon", type: "text", required: true },
    { key: "extraServices", label: "Additional Services", type: "chips", options: ["Yemek", "Canlı Müzik", "Fotoğraf", "Dekorasyon"] },
  ];

  assign(["abiye-dikimi"], eveningDressTailor);
  assign(["acilis-organizasyonu"], openingEvent);
  assign(["butik-pasta"], boutiqueCake);
  assign(["catering-pasta-cicekci"], cateringPastaFlorist);
  assign(["cicekci"], floristTemplate);
  assign(["dansci-kiralama"], dancerRental);
  assign(["davet-catering"], receptionCatering);
  assign(["dini-nikah-kiyma"], religiousCeremony);
  assign(["dj"], djTemplate);
  assign(["dogum-gunu-animator"], birthdayAnimator);
  assign(["dogum-gunu-catering"], birthdayCatering);
  assign(["dogum-gunu-mekanlari"], birthdayVenues);
  assign(["dogum-gunu-pastasi"], birthdayCake);
  assign(["dugun-nisan-dogum-gunu"], multiEventPlanner);
  assign(["dugun-catering"], weddingCatering);
  assign(["dugun-organizasyon"], weddingOrganization);
  assign(["dugun-orkestrasi"], weddingBand);
  assign(["dugun-salonu"], weddingHall);
  assign(["evde-nisan-organizasyonu"], homeEngagement);
  assign(["evlilik-teklifi-organizasyon"], proposalOrganization);
  assign(["fasil-ekibi"], fasilBand);
  assign(["gelin-arabasi-kiralama"], bridalCarRental);
  assign(["gelin-arabasi-susleme"], bridalCarDecoration);
  assign(["gelinlik-dikimi"], weddingDressTailor);
  assign(["hastane-odasi-susleme"], hospitalRoomDecor);
  assign(["imam-nikahi-kiyma"], imamNikah);
  assign(["kemanci-kiralama"], violinHire);
  assign(["kokteyl-catering"], cocktailCatering);
  assign(["nisan-mekanlari"], engagementVenues);
  assign(["nisan-organizasyon"], engagementOrganization);
  assign(["nisan-pastasi"], engagementCake);
  assign(["oyun-ablasi"], playSister);
  assign(["palyaco"], clownService);
  assign(["plastik-masa-sandalye-kiralama"], plasticFurnitureRental);
  assign(["ses-sistemi-kiralama"], soundSystemRental);
  assign(["tabldot-yemek"], massMeal);
  assign(["yas-pasta"], spongeCake);
  assign(["yat-kiralama"], yachtCharter);

  return templates;
})();

const RENOVATION_TEMPLATES: Record<string, FieldDefinition[]> = (() => {
  const templates: Record<string, FieldDefinition[]> = {};
  const assign = (slugs: string[], fields: FieldDefinition[]): void => {
    slugs.forEach((slug) => {
      templates[slug] = cloneFields(fields);
    });
  };

  // Design Visualization - Özel form
  const designVisualization: FieldDefinition[] = [
    {
      key: "projectScope",
      label: "Project Scope",
      type: "chips",
      options: ["Interior Design", "Exterior Facade", "Landscape", "Entire Building", "Kitchen", "Bathroom", "Living Room", "Office Space", "Other"],
      required: true,
    },
    {
      key: "area_m2",
      label: "Area (m²)",
      type: "number",
      min: 10,
      max: 10000,
      required: true,
    },
    {
      key: "roomCount",
      label: "Number of Rooms / Spaces",
      type: "number",
      min: 1,
      max: 50,
    },
    {
      key: "deliverables",
      label: "Delivery Format",
      type: "chips",
      options: [
        "3D Renderings",
        "Floor Plans",
        "360° Panorama",
        "Animation / Walkthrough",
        "Technical Drawings",
        "Material Samples",
        "Color Palette",
        "Furniture Layout",
      ],
      required: true,
    },
    {
      key: "detailLevel",
      label: "Detail Level",
      type: "select",
      options: ["Concept / Sketch", "Detailed Design", "Photorealistic", "Technical Specifications"],
    },
    {
      key: "existingPlans",
      label: "Existing Plans / Measurements",
      type: "select",
      options: ["CAD Files Available", "PDF Plans", "Hand Drawing", "Photos Only", "None - Needs Measurement"],
    },
    {
      key: "softwarePreference",
      label: "Preferred Software",
      type: "select",
      options: ["AutoCAD", "SketchUp", "3ds Max", "Revit", "Lumion", "Enscape", "Expert Choice", "Other"],
    },
    {
      key: "revisionRounds",
      label: "Number of Revision Rounds",
      type: "select",
      options: ["1 Round", "2 Rounds", "3 Rounds", "Unlimited"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Architectural Consulting",
        "Material Selection Assistance",
        "Cost Estimation",
        "Project Management",
        "Permit Application Support",
        "Site Measurement",
        "As-Built Drawings",
      ],
    },
    { key: "deadline", label: "Target Delivery Date", type: "text" },
    { key: "budget", label: "Budget Range", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Architect Consulting - Özel form
  const architectConsulting: FieldDefinition[] = [
    {
      key: "serviceScope",
      label: "Service Scope",
      type: "chips",
      options: ["Concept Design", "Application Project", "Consulting", "Site Supervision"],
      required: true,
    },
    {
      key: "spaceType",
      label: "Property Type",
      type: "select",
      options: ["Residential", "Office", "Restaurant", "Store", "Commercial", "Industrial", "Other"],
      required: true,
    },
    { key: "area_m2", label: "Area (m²)", type: "number", min: 20, max: 50000 },
    { key: "style", label: "Style / Concept", type: "text" },
    { key: "budgetRange", label: "Estimated Budget", type: "text" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Feasibility Study",
        "Permit Application",
        "Cost Estimation",
        "Contractor Selection",
        "Interior Design",
        "Landscape Design",
      ],
    },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Wood Structure - Özel form
  const woodStructure: FieldDefinition[] = [
    {
      key: "buildingType",
      label: "Building Type",
      type: "select",
      options: ["Tiny House", "Single Floor", "Two Floors", "Mountain House", "Multi-Story", "Other"],
      required: true,
    },
    { key: "floorCount", label: "Number of Floors", type: "number", min: 1, max: 10, required: true },
    { key: "grossArea", label: "Total Area (m²)", type: "number", min: 40, max: 2000, required: true },
    {
      key: "projectStage",
      label: "Project Stage",
      type: "select",
      options: ["Idea Stage", "Concept Ready", "Permit Process", "Site Ready", "Design Phase", "Construction Ready"],
    },
    {
      key: "materialPreference",
      label: "Material Preference",
      type: "select",
      options: ["Solid Wood", "CLT (Cross Laminated Timber)", "Frame + Cladding", "Hybrid", "Other"],
    },
    { key: "timeline", label: "Target Delivery Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // General Structural - Özel form
  const generalStructural: FieldDefinition[] = [
    {
      key: "structureType",
      label: "Structure Type",
      type: "select",
      options: ["Residential", "Commercial", "Industrial", "Agricultural", "Mixed Use", "Other"],
      required: true,
    },
    { key: "floorCount", label: "Number of Floors", type: "number", min: 1, max: 50, required: true },
    { key: "grossArea", label: "Total Area (m²)", type: "number", min: 60, max: 100000, required: true },
    {
      key: "serviceStage",
      label: "Service Stage",
      type: "chips",
      options: ["Project Planning", "Construction", "Consulting", "Site Management", "Design", "Supervision"],
      required: true,
    },
    {
      key: "permitStatus",
      label: "Permit Status",
      type: "select",
      options: ["Obtained", "To Be Applied", "Not Required", "In Process", "Pending"],
    },
    { key: "timeline", label: "Target Start Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Concrete Works - Özel form
  const concreteWorks: FieldDefinition[] = [
    {
      key: "pourType",
      label: "Work Type",
      type: "select",
      options: ["Foundation", "Screed", "Beam/Column", "Floor Slab", "Wall", "Staircase", "Other"],
      required: true,
    },
    { key: "volume_m3", label: "Concrete Volume (m³)", type: "number", min: 1, max: 10000, required: true },
    {
      key: "concreteClass",
      label: "Concrete Class / Strength",
      type: "select",
      options: ["C25", "C30", "C35", "C40", "C45", "High Strength", "Unknown", "To Be Determined"],
    },
    { key: "pumpNeed", label: "Concrete Pump Required", type: "checkbox", defaultValue: true },
    {
      key: "siteAccess",
      label: "Site Access",
      type: "select",
      options: ["Easy Access", "Medium Access", "Crane Required", "Difficult Access", "To Be Assessed"],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Strengthening - Özel form
  const strengthening: FieldDefinition[] = [
    {
      key: "buildingType",
      label: "Building Type",
      type: "select",
      options: ["Residential", "Commercial", "Industrial", "Public Building", "Other"],
      required: true,
    },
    { key: "floorCount", label: "Number of Floors", type: "number", min: 1, max: 50 },
    { key: "builtYear", label: "Construction Year", type: "text" },
    {
      key: "strengtheningScope",
      label: "Strengthening Scope",
      type: "chips",
      options: [
        "Carbon Fiber Reinforcement",
        "Steel Jacketing",
        "Foundation Strengthening",
        "Wall Reinforcement with Plaster",
        "Column Strengthening",
        "Beam Strengthening",
        "Seismic Retrofitting",
      ],
      required: true,
    },
    { key: "hasProject", label: "I Have Structural Project / Report", type: "checkbox" },
    {
      key: "reason",
      label: "Reason for Strengthening",
      type: "select",
      options: ["Earthquake Resistance", "Load Increase", "Damage Repair", "Code Compliance", "Preventive", "Other"],
    },
    { key: "preferredDate", label: "Preferred Start Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Painting - Özel form
  const painting: FieldDefinition[] = [
    {
      key: "spaceType",
      label: "Space Type",
      type: "select",
      options: ["Apartment", "Detached House", "Office", "Commercial Space", "Villa", "Other"],
      required: true,
    },
    {
      key: "roomCount",
      label: "Number of Rooms",
      type: "number",
      min: 1,
      max: 50,
    },
    {
      key: "area_m2",
      label: "Area to Paint (m²)",
      type: "number",
      min: 10,
      max: 5000,
      required: true,
    },
    {
      key: "isFurnished",
      label: "Space is Furnished",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "furnitureProtection",
      label: "Furniture Protection Needed",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "paintType",
      label: "Paint Type",
      type: "select",
      options: ["Water-Based", "Oil-Based", "Silicone", "Nano", "Washable", "Expert Recommendation"],
    },
    {
      key: "surfacePreparation",
      label: "Surface Preparation Needed",
      type: "select",
      options: ["None Needed", "Light Sanding", "Primer Required", "Full Surface Prep", "Expert Assessment"],
    },
    {
      key: "includeCeilings",
      label: "Ceilings Included",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "includeWalls",
      label: "Walls Included",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "includeTrims",
      label: "Trims / Moldings Included",
      type: "checkbox",
    },
    {
      key: "colorCount",
      label: "Number of Colors",
      type: "number",
      min: 1,
      max: 20,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Surface Preparation",
        "Primer Application",
        "Wall Repair / Patching",
        "Plastering / Smoothing",
        "Texture Application",
        "Color Consultation",
        "Paint Supply",
        "Wallpaper Removal",
        "Cleaning After Painting",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Plaster - Özel form
  const plaster: FieldDefinition[] = [
    {
      key: "surfaceType",
      label: "Surface Type",
      type: "chips",
      options: ["Wall", "Ceiling", "Column", "Decorative"],
      required: true,
    },
    { key: "area_m2", label: "Area (m²)", type: "number", min: 15, max: 5000, required: true },
    {
      key: "plasterType",
      label: "Plaster / Gypsum Type",
      type: "select",
      options: ["Satin Finish", "Perlite", "Decorative", "Machine Applied", "Classic / Traditional"],
    },
    {
      key: "existingSurface",
      label: "Existing Surface Condition",
      type: "select",
      options: ["Empty / Raw", "Old Plaster", "Painted", "Damaged", "Other"],
    },
    { key: "needPainting", label: "Painting Needed After Plastering", type: "checkbox", defaultValue: true },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Gypsum Ceiling - Özel form
  const gypsumCeiling: FieldDefinition[] = [
    { key: "ceilingArea", label: "Ceiling Area (m²)", type: "number", min: 15, max: 1000, required: true },
    {
      key: "ceilingDesign",
      label: "Design",
      type: "select",
      options: ["Flat", "Tiered / Multi-Level", "With Spotlights", "With LED Strip", "Custom Design"],
      required: true,
    },
    {
      key: "roomType",
      label: "Room Type",
      type: "select",
      options: ["Living Room", "Office", "Store", "Corridor", "Bedroom", "Kitchen", "Bathroom", "Commercial Space", "Other"],
    },
    { key: "lightingPlan", label: "I Have a Lighting Plan", type: "checkbox", defaultValue: true },
    { key: "insulation", label: "Sound / Heat Insulation Requested", type: "checkbox" },
    { key: "height", label: "Ceiling Height (cm)", type: "number", min: 240 },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Partition Wall - Özel form
  const partitionWall: FieldDefinition[] = [
    { key: "wallLength", label: "Wall Length (m)", type: "number", min: 2, max: 50, required: true },
    { key: "wallHeight", label: "Height (m)", type: "number", min: 2, max: 5, required: true },
    { key: "doubleSided", label: "Double-Sided Cladding", type: "checkbox", defaultValue: true },
    {
      key: "insulation",
      label: "Internal Fill / Insulation",
      type: "select",
      options: ["None", "Glass Wool", "Rock Wool", "Acoustic Insulation", "Thermal Insulation", "Both"],
    },
    {
      key: "finishType",
      label: "Finish Type",
      type: "select",
      options: ["Flat Paint", "Decorative", "Wallpaper", "Ceramic", "Wood Panel", "Other"],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // TV Unit - Özel form
  const tvUnit: FieldDefinition[] = [
    { key: "wallWidth", label: "Wall Width (cm)", type: "number", min: 120, max: 800, required: true },
    {
      key: "unitStyle",
      label: "Unit Design",
      type: "select",
      options: ["Flat", "With Shelves", "With Niche", "LED Illuminated", "Floating", "Floor Standing", "Custom"],
      required: true,
    },
    {
      key: "storageNeeds",
      label: "Storage Needs",
      type: "chips",
      options: ["Bottom Cabinet", "Closed Shelves", "Open Shelves", "Drawers", "Media Compartment", "Display Shelves"],
    },
    { key: "finish", label: "Finish / Color", type: "text" },
    { key: "integratedFireplace", label: "Integrated Electric Fireplace Area", type: "checkbox" },
    { key: "tvSize", label: "TV Size (inches)", type: "number", min: 32, max: 100 },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Aluminum Balcony - Özel form
  const aluminumBalcony: FieldDefinition[] = [
    {
      key: "systemType",
      label: "System Type",
      type: "select",
      options: ["Folding", "Sliding", "Guillotine", "Fixed Panel", "Lift & Slide", "Tilt & Turn", "Other"],
      required: true,
    },
    { key: "openingWidth", label: "Opening Width (m)", type: "number", min: 1, max: 20, required: true },
    { key: "openingHeight", label: "Height (m)", type: "number", min: 1, max: 5, required: true },
    {
      key: "glassType",
      label: "Glass Type",
      type: "select",
      options: ["Tempered", "Double Glazed", "Laminated", "Colored / Tinted", "Low-E", "Solar Control"],
    },
    { key: "includeInsectScreen", label: "Insect Screen Requested", type: "checkbox" },
    { key: "floorCount", label: "Floor Number", type: "number", min: 1 },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Railing Template - Özel form
  const railingTemplate: FieldDefinition[] = [
    { key: "railingLength", label: "Railing Length (m)", type: "number", min: 1, max: 100, required: true },
    { key: "railingHeight", label: "Height (cm)", type: "number", min: 80, max: 150, required: true },
    {
      key: "designStyle",
      label: "Design",
      type: "select",
      options: ["Glass", "Profile / Bars", "Wrought Iron", "Cable", "Wood", "Stainless Steel", "Mixed", "Other"],
      required: true,
    },
    {
      key: "finish",
      label: "Finish",
      type: "select",
      options: ["Powder Coated", "Anodized", "Wood Look", "Stainless Steel", "Painted", "Galvanized"],
    },
    { key: "includeGate", label: "Gate / Passage Needed", type: "checkbox" },
    { key: "location", label: "Location", type: "select", options: ["Balcony", "Stairs", "Terrace", "Roof", "Other"] },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Balcony Safety - Özel form
  const balconySafety: FieldDefinition[] = [
    { key: "openingWidth", label: "Opening Width (cm)", type: "number", min: 80, max: 1000, required: true },
    { key: "openingHeight", label: "Height (cm)", type: "number", min: 80, max: 300, required: true },
    {
      key: "meshType",
      label: "Mesh / Net Type",
      type: "select",
      options: ["Transparent Monofilament", "Steel Cable", "UV Resistant", "Nylon Net", "Stainless Steel Mesh", "Other"],
      required: true,
    },
    { key: "petCount", label: "Number of Pets", type: "number", min: 1, max: 10 },
    {
      key: "installOption",
      label: "Installation Method",
      type: "select",
      options: ["Fixed Anchor", "Tension System", "On Glass", "Wall Mounted", "Ceiling Mounted"],
      required: true,
    },
    { key: "petType", label: "Pet Type", type: "select", options: ["Cat", "Dog", "Small Pet", "Other"] },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Garden Maintenance - Özel form
  const gardenMaintenance: FieldDefinition[] = [
    { key: "gardenArea", label: "Garden Area (m²)", type: "number", min: 30, max: 10000, required: true },
    {
      key: "serviceScope",
      label: "Service Scope",
      type: "chips",
      options: [
        "Lawn Mowing",
        "Watering / Irrigation",
        "Pruning",
        "Fertilizing",
        "Weeding",
        "Leaf Removal",
        "Tree Care",
        "Shrub Maintenance",
        "Pest Control",
        "Cleaning",
      ],
      required: true,
    },
    {
      key: "frequency",
      label: "Frequency",
      type: "select",
      options: ["One-Time", "Weekly", "Bi-Weekly", "Monthly", "Seasonal", "As Needed"],
      required: true,
    },
    {
      key: "equipment",
      label: "Equipment Status",
      type: "select",
      options: ["Expert Will Provide", "I Will Provide", "Shared Responsibility"],
    },
    { key: "wasteRemoval", label: "Waste Removal Required", type: "checkbox", defaultValue: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: ["Soil Testing", "Plant Consultation", "Garden Design", "Seasonal Planting", "Mulching", "Irrigation System"],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Garden Landscaping - Özel form
  const gardenLandscaping: FieldDefinition[] = [
    { key: "plotArea", label: "Area (m²)", type: "number", min: 50, max: 50000, required: true },
    {
      key: "scope",
      label: "Work Scope",
      type: "chips",
      options: [
        "Landscape Design",
        "Plant Installation",
        "Irrigation System",
        "Lighting",
        "Hardscape (Patio, Walkways)",
        "Water Features",
        "Gazebo / Pergola",
        "Fencing",
        "Complete Landscaping",
      ],
      required: true,
    },
    {
      key: "soilCondition",
      label: "Soil Condition",
      type: "select",
      options: ["Ready", "Improvement Needed", "Unknown", "To Be Assessed"],
    },
    { key: "waterAccess", label: "Water Access Available", type: "checkbox", defaultValue: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Site Survey",
        "Soil Testing",
        "Drainage Solutions",
        "Maintenance Plan",
        "Plant Warranty",
        "Seasonal Updates",
      ],
    },
    { key: "deadline", label: "Target Completion Date", type: "text" },
    { key: "budget", label: "Budget Range", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Fence Template - Özel form
  const fenceTemplate: FieldDefinition[] = [
    { key: "perimeter", label: "Perimeter Length (m)", type: "number", min: 5, max: 2000, required: true },
    { key: "height", label: "Height (m)", type: "number", min: 1, max: 5, required: true },
    {
      key: "material",
      label: "Material",
      type: "select",
      options: ["Wood", "Metal", "PVC", "Chain Link", "Concrete", "Vinyl", "Composite", "Other"],
      required: true,
    },
    {
      key: "foundation",
      label: "Foundation Requirement",
      type: "select",
      options: ["Concrete Foundation", "Screw Pile", "Ground Mount", "Concrete Post", "Existing Foundation"],
    },
    { key: "gateNeed", label: "Gate / Passage Needed", type: "checkbox" },
    { key: "gateCount", label: "Number of Gates", type: "number", min: 0, max: 10 },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: ["Gate Installation", "Locking System", "Fence Repair", "Post Replacement", "Gate Automation"],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Bathroom Cabinet - Özel form
  const bathroomCabinet: FieldDefinition[] = [
    {
      key: "cabinetType",
      label: "Cabinet Type",
      type: "select",
      options: ["Under Sink", "Above Mirror", "Side Column", "Laundry Cabinet", "Wall Mounted", "Floor Standing"],
      required: true,
    },
    { key: "width", label: "Width (cm)", type: "number", min: 40, max: 300, required: true },
    { key: "height", label: "Height (cm)", type: "number", min: 40, max: 150 },
    {
      key: "material",
      label: "Material",
      type: "select",
      options: ["MDF", "Lacquer", "Solid Wood", "PVC Coating", "Laminate", "Acrylic", "Other"],
    },
    { key: "countertop", label: "Countertop Included", type: "checkbox", defaultValue: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: ["Mirror Installation", "Sink Installation", "Faucet Installation", "Lighting", "Waterproofing"],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Bathroom Renovation - Özel form
  const bathroomRenovation: FieldDefinition[] = [
    {
      key: "renovationScope",
      label: "Work to be Done",
      type: "chips",
      options: [
        "Tiling / Flooring",
        "Water Plumbing",
        "Electrical Work",
        "Shower / Shower Cabin",
        "Vanity / Cabinet",
        "Toilet Installation",
        "Sink Installation",
        "Heating / Radiator",
        "Lighting",
        "Ventilation",
        "Waterproofing",
        "Complete Renovation",
      ],
      required: true,
    },
    {
      key: "bathroomSize",
      label: "Bathroom Area (m²)",
      type: "number",
      min: 2,
      max: 50,
      required: true,
    },
    {
      key: "bathroomType",
      label: "Bathroom Type",
      type: "select",
      options: ["Full Bathroom", "Half Bath / WC", "Master Bathroom", "Guest Bathroom", "Ensuite"],
    },
    {
      key: "existingFixtures",
      label: "Existing Fixtures Status",
      type: "select",
      options: ["All to be Replaced", "Some to Keep", "Complete Remodel"],
    },
    {
      key: "materialSupply",
      label: "Who Provides Materials",
      type: "select",
      options: ["Expert Provides All", "I Provide All", "Partial - Expert Provides Some"],
      required: true,
    },
    {
      key: "demolitionNeeded",
      label: "Demolition / Removal of Old Materials Needed",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "waterproofing",
      label: "Waterproofing Required",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "alternativeBath",
      label: "Alternative Bathroom Available During Work",
      type: "checkbox",
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Design Consultation",
        "Material Selection Assistance",
        "Demolition / Removal",
        "Waterproofing",
        "Plumbing",
        "Electrical",
        "Ventilation Installation",
        "Mirror Installation",
        "Accessory Installation",
        "Cleaning After Completion",
      ],
    },
    { key: "timeline", label: "Target Completion Date", type: "text" },
    { key: "budget", label: "Budget Range", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Tiling - Özel form
  const tiling: FieldDefinition[] = [
    {
      key: "surface",
      label: "Surface to Tile",
      type: "select",
      options: ["Floor", "Wall", "Countertop", "Wet Area", "Backsplash", "Shower Area", "Both Floor and Wall"],
      required: true,
    },
    {
      key: "area_m2",
      label: "Area (m²)",
      type: "number",
      min: 1,
      max: 1000,
      required: true,
    },
    {
      key: "roomType",
      label: "Room Type",
      type: "select",
      options: ["Kitchen", "Bathroom", "Living Room", "Bedroom", "Balcony", "Entrance", "Commercial Space", "Other"],
    },
    {
      key: "tileSize",
      label: "Tile Size",
      type: "select",
      options: ["30x30", "30x60", "60x60", "60x120", "80x80", "Mosaic", "Large Format", "Other"],
    },
    {
      key: "tileType",
      label: "Tile Type",
      type: "select",
      options: ["Ceramic", "Porcelain", "Natural Stone", "Glass", "Metal", "Other"],
    },
    {
      key: "pattern",
      label: "Laying Pattern",
      type: "select",
      options: ["Straight / Grid", "Diagonal", "Herringbone", "Brick", "Random", "Custom Design"],
    },
    {
      key: "removeExisting",
      label: "Remove Existing Tile",
      type: "checkbox",
      defaultValue: false,
    },
    {
      key: "surfacePreparation",
      label: "Surface Preparation",
      type: "select",
      options: ["Ready for Tiling", "Leveling Needed", "Waterproofing Needed", "Expert Assessment"],
    },
    {
      key: "groutColor",
      label: "Grout Color (e.g., White, Gray, Beige)",
      type: "text",
    },
    {
      key: "groutType",
      label: "Grout Type",
      type: "select",
      options: ["Standard", "Epoxy", "Sanded", "Unsanded", "Waterproof"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Old Tile Removal",
        "Surface Leveling",
        "Waterproofing",
        "Tile Selection Consultation",
        "Grout Sealing",
        "Cleaning / Polishing",
        "Tile Repair",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Shower - Özel form
  const shower: FieldDefinition[] = [
    { key: "showerSize", label: "Shower Area (cm) - e.g., 90x90, 100x80", type: "text", required: true },
    {
      key: "glassType",
      label: "Glass Type",
      type: "select",
      options: ["Clear", "Frosted", "Tinted", "Tempered", "Laminated", "Other"],
    },
    {
      key: "doorType",
      label: "Door Type",
      type: "select",
      options: ["Sliding", "Hinged", "Folding", "Frameless", "Semi-Frameless", "Other"],
    },
    { key: "includeTray", label: "Shower Tray / Base Included", type: "checkbox", defaultValue: true },
    { key: "waterproofing", label: "Waterproofing Inspection / Application Required", type: "checkbox", defaultValue: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Old Shower Removal",
        "Tile Work",
        "Waterproofing",
        "Shower Fixtures",
        "Glass Cleaning Service",
        "Repair Service",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Flooring - Özel form
  const flooring: FieldDefinition[] = [
    {
      key: "floorType",
      label: "Floor Type",
      type: "select",
      options: ["Hardwood", "Laminate", "Vinyl", "Epoxy", "Concrete", "Tile", "Carpet", "Bamboo", "Cork", "Other"],
      required: true,
    },
    { key: "area_m2", label: "Area (m²)", type: "number", min: 15, max: 5000, required: true },
    {
      key: "subfloorCondition",
      label: "Subfloor Condition",
      type: "select",
      options: ["Level", "Leveling Required", "Moisture Problem", "Cracked", "Damaged", "To Be Assessed"],
    },
    { key: "existingRemoval", label: "Remove Existing Flooring", type: "checkbox", defaultValue: false },
    {
      key: "finish",
      label: "Surface Finish",
      type: "select",
      options: ["Matte", "Semi-Gloss", "Glossy", "Industrial", "Natural", "Satin"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Old Flooring Removal",
        "Subfloor Preparation",
        "Moisture Barrier",
        "Underlayment Installation",
        "Baseboard Installation",
        "Transition Strips",
        "Floor Cleaning / Polishing",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Insulation - Özel form
  const insulation: FieldDefinition[] = [
    { key: "area_m2", label: "Application Area (m²)", type: "number", min: 20, max: 10000, required: true },
    {
      key: "insulationType",
      label: "Insulation Type",
      type: "select",
      options: ["EPS/XPS", "Rock Wool", "Glass Wool", "Polyurea", "Spray Foam", "Cellulose", "Mineral Wool", "Other"],
      required: true,
    },
    {
      key: "applicationArea",
      label: "Application Area",
      type: "select",
      options: ["Exterior Facade", "Roof", "Terrace", "Basement", "Wall", "Ceiling", "Floor", "Pipes", "Other"],
      required: true,
    },
    { key: "scaffolding", label: "Scaffolding Required", type: "checkbox", defaultValue: false },
    {
      key: "materialSupply",
      label: "Who Provides Materials",
      type: "select",
      options: ["Expert Will Provide", "I Will Provide", "Partial - Expert Provides Some"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Insulation Consultation",
        "Energy Audit",
        "Moisture Barrier Installation",
        "Vapor Barrier",
        "Surface Preparation",
        "Finishing / Coating",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Roof Repair - Özel form
  const roofRepair: FieldDefinition[] = [
    {
      key: "roofType",
      label: "Roof Type",
      type: "select",
      options: ["Tile", "Shingle", "Metal", "Terrace", "Sandwich Panel", "Flat", "Sloped", "Other"],
      required: true,
    },
    {
      key: "problem",
      label: "Problem",
      type: "chips",
      options: [
        "Water Leakage",
        "Insulation",
        "Broken Material",
        "Gutter",
        "General Maintenance",
        "Damaged Shingles",
        "Moss / Algae",
        "Structural Damage",
      ],
      required: true,
    },
    {
      key: "access",
      label: "Access Method",
      type: "select",
      options: ["Roof Ladder", "Scaffold", "Crane", "Easy Access", "Difficult Access", "To Be Assessed"],
    },
    { key: "area_m2", label: "Estimated Area (m²)", type: "number", min: 10, max: 5000 },
    { key: "materialSupply", label: "Expert Will Provide Materials", type: "checkbox", defaultValue: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Roof Inspection",
        "Gutter Cleaning / Repair",
        "Chimney Repair",
        "Skylight Repair",
        "Waterproofing",
        "Roof Coating",
        "Snow Removal",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Roof Gutter - Özel form
  const roofGutter: FieldDefinition[] = [
    { key: "buildingHeight", label: "Building Height (Floors)", type: "number", min: 1, max: 100, required: true },
    { key: "gutterLength", label: "Gutter Length (m)", type: "number", min: 5, max: 500, required: true },
    {
      key: "gutterType",
      label: "Gutter Material",
      type: "select",
      options: ["PVC", "Aluminum", "Copper", "Steel", "Galvanized Steel", "Other"],
      required: true,
    },
    { key: "hasBlockage", label: "Blockage Present", type: "checkbox", defaultValue: false },
    { key: "includeDownspout", label: "Downspouts Included", type: "checkbox", defaultValue: true },
    { key: "downspoutCount", label: "Number of Downspouts", type: "number", min: 1, max: 50 },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: ["Gutter Cleaning", "Downspout Repair", "Leaf Guard Installation", "Gutter Guards", "Roof Inspection"],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Door Window - Özel form
  const doorWindow: FieldDefinition[] = [
    { key: "openingWidth", label: "Opening Width (cm)", type: "number", min: 70, max: 500, required: true },
    { key: "openingHeight", label: "Height (cm)", type: "number", min: 200, max: 400, required: true },
    {
      key: "material",
      label: "Material",
      type: "select",
      options: ["PVC", "Aluminum", "Wood", "Steel", "Fiberglass", "Composite", "Other"],
      required: true,
    },
    { key: "color", label: "Color / Finish", type: "text" },
    {
      key: "accessories",
      label: "Accessories",
      type: "chips",
      options: ["Insect Screen", "Double Lock", "Motorized", "Glass Selection", "Weather Stripping", "Blinds / Shutters"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Old Door/Window Removal",
        "Frame Installation",
        "Sealing / Weatherproofing",
        "Hardware Installation",
        "Glass Replacement",
        "Repair Service",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Metal Work - Özel form
  const metalWork: FieldDefinition[] = [
    {
      key: "fabricationType",
      label: "Fabrication Type",
      type: "chips",
      options: ["Railing", "Ladder", "Door", "Pergola", "Roof", "Gate", "Fence", "Staircase", "Balcony", "Other"],
      required: true,
    },
    {
      key: "material",
      label: "Material",
      type: "select",
      options: ["Iron", "Steel", "Aluminum", "Stainless Steel", "Galvanized Steel", "Brass", "Other"],
      required: true,
    },
    {
      key: "finish",
      label: "Finish",
      type: "select",
      options: ["Paint", "Galvanized", "Powder Coated", "Chrome", "Anodized", "Stainless", "Raw", "Other"],
    },
    { key: "dimensions", label: "Dimensions", type: "text" },
    { key: "installation", label: "Installation Included", type: "checkbox", defaultValue: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Custom Design",
        "Welding Service",
        "Surface Preparation",
        "Finishing",
        "Hardware Installation",
        "Repair Service",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // General Renovation - Özel form
  const generalRenovation: FieldDefinition[] = [
    {
      key: "serviceScope",
      label: "Service Scope",
      type: "chips",
      options: [
        "Entire Home",
        "Kitchen",
        "Bathroom",
        "Flooring",
        "Walls",
        "Electrical",
        "Plumbing",
        "Heating / HVAC",
        "Roof",
        "Exterior",
        "Complete Renovation",
      ],
      required: true,
    },
    {
      key: "propertyType",
      label: "Property Type",
      type: "select",
      options: ["Apartment", "Detached House", "Office", "Store", "Commercial Space", "Villa", "Other"],
      required: true,
    },
    { key: "area_m2", label: "Area (m²)", type: "number", min: 40, max: 50000 },
    { key: "roomCount", label: "Number of Rooms", type: "number", min: 1, max: 50 },
    { key: "budgetRange", label: "Budget Range", type: "text" },
    { key: "timeline", label: "Desired Start Date", type: "text" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Design Consultation",
        "Permit Application",
        "Project Management",
        "Material Selection",
        "Interior Design",
        "Cleanup Service",
      ],
    },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Kitchen Cabinet - Özel form
  const kitchenCabinet: FieldDefinition[] = [
    {
      key: "kitchenLayout",
      label: "Kitchen Layout",
      type: "select",
      options: ["L-Shaped", "U-Shaped", "Island", "Straight / Linear", "Galley", "Peninsula", "Other"],
      required: true,
    },
    { key: "cabinetLength", label: "Cabinet Length (m)", type: "number", min: 2, max: 30, required: true },
    {
      key: "doorMaterial",
      label: "Door Material",
      type: "select",
      options: ["Lacquer", "Membrane", "Acrylic", "Solid Wood", "Laminate", "MDF", "Glass", "Other"],
    },
    {
      key: "countertop",
      label: "Countertop Type",
      type: "select",
      options: ["Quartz", "Granite", "Marble", "Quartzite", "Laminate", "Wood", "Concrete", "Stainless Steel", "Other"],
    },
    {
      key: "hardwarePreferences",
      label: "Hardware Preferences",
      type: "chips",
      options: ["Soft Close", "Drawer Interior Design", "Waste Bin", "Drawer Organizers", "Pull-Out Shelves", "Lazy Susan", "Corner Solutions"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Installation",
        "Plumbing Connection",
        "Electrical Work",
        "Backsplash Installation",
        "Sink Installation",
        "Appliance Installation",
        "Design Consultation",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Kitchen Renovation - Özel form
  const kitchenRenovation: FieldDefinition[] = [
    {
      key: "renovationScope",
      label: "Work to be Done",
      type: "chips",
      options: [
        "Cabinets",
        "Countertop",
        "Flooring",
        "Tiling / Backsplash",
        "Electrical",
        "Plumbing",
        "Lighting",
        "Appliances",
        "Island / Peninsula",
        "Complete Renovation",
      ],
      required: true,
    },
    { key: "kitchenSize", label: "Kitchen Area (m²)", type: "number", min: 6, max: 100, required: true },
    {
      key: "appliancePlan",
      label: "Appliance Plan",
      type: "select",
      options: ["Keep Existing", "Will Be Renewed", "Undecided", "To Be Consulted"],
    },
    {
      key: "materialSupply",
      label: "Who Provides Materials",
      type: "select",
      options: ["Expert Will Provide All", "I Will Provide All", "Partial - Expert Provides Some"],
    },
    {
      key: "demolitionNeeded",
      label: "Demolition / Removal of Old Kitchen Needed",
      type: "checkbox",
      defaultValue: true,
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Design Consultation",
        "Material Selection",
        "Demolition / Removal",
        "Plumbing",
        "Electrical",
        "Backsplash Installation",
        "Sink Installation",
        "Appliance Installation",
        "Cleanup After Completion",
      ],
    },
    { key: "timeline", label: "Target Date", type: "text" },
    { key: "budget", label: "Budget Range", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Prefab Structure - Özel form
  const prefab: FieldDefinition[] = [
    {
      key: "structureUsage",
      label: "Usage Purpose",
      type: "select",
      options: ["Residential", "Office", "Construction Site", "Warehouse", "Commercial", "Agricultural", "Other"],
      required: true,
    },
    { key: "size_m2", label: "Area (m²)", type: "number", min: 30, max: 10000, required: true },
    { key: "moduleCount", label: "Number of Modules", type: "number", min: 1, max: 100 },
    {
      key: "insulationLevel",
      label: "Insulation Level",
      type: "select",
      options: ["Standard", "High", "Energy Efficient", "Basic", "Premium"],
    },
    {
      key: "foundation",
      label: "Ground Preparation",
      type: "select",
      options: ["Concrete Foundation", "Steel Piles", "Ready Platform", "To Be Determined", "Existing Foundation"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Foundation Construction",
        "Electrical Installation",
        "Plumbing Installation",
        "HVAC Installation",
        "Interior Finishing",
        "Transportation",
        "Installation Service",
      ],
    },
    { key: "timeline", label: "Target Delivery Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Pergola - Özel form
  const pergola: FieldDefinition[] = [
    {
      key: "structureType",
      label: "Structure Type",
      type: "select",
      options: ["Fixed", "Motorized / Retractable", "Awning", "Wood", "Metal", "Aluminum", "Mixed"],
      required: true,
    },
    { key: "dimensions", label: "Dimensions (width x length) - e.g., 3x4", type: "text", required: true },
    {
      key: "coverMaterial",
      label: "Top Cover Material",
      type: "select",
      options: ["Polycarbonate", "Glass", "Canvas", "Metal", "Wood Slats", "Louvered", "Open"],
    },
    {
      key: "sideEnclosure",
      label: "Side Enclosure",
      type: "chips",
      options: ["Glass", "Roller Blinds", "Wood", "Open", "Privacy Screens", "Curtains"],
    },
    { key: "lighting", label: "Lighting Requested", type: "checkbox" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Foundation Construction",
        "Electrical Work",
        "Heating / Fireplace Integration",
        "Furniture Installation",
        "Plant Installation",
        "Maintenance Service",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Exterior Coating - Özel form
  const exteriorCoating: FieldDefinition[] = [
    {
      key: "surfaceType",
      label: "Surface Type",
      type: "select",
      options: ["Wood", "Concrete", "Metal", "Plastic", "Brick", "Stucco", "Composite", "Other"],
      required: true,
    },
    { key: "area_m2", label: "Area (m²)", type: "number", min: 20, max: 50000, required: true },
    {
      key: "finish",
      label: "Coating Type",
      type: "select",
      options: ["Varnish", "Paint", "Composite", "PVC", "Stain", "Waterproof Coating", "Textured Coating", "Other"],
    },
    {
      key: "existingCondition",
      label: "Existing Condition",
      type: "select",
      options: ["New / Unfinished", "Old", "Worn / Damaged", "Painted", "To Be Assessed"],
    },
    { key: "scaffold", label: "Scaffolding Required", type: "checkbox", defaultValue: false },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Surface Preparation",
        "Primer Application",
        "Cleaning / Sanding",
        "Crack Repair",
        "Waterproofing",
        "Color Consultation",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Crane Rental - Özel form
  const craneRental: FieldDefinition[] = [
    {
      key: "rentalDuration",
      label: "Rental Duration",
      type: "select",
      options: ["Daily", "Weekly", "Monthly", "Project Based", "Hourly", "Long Term"],
      required: true,
    },
    {
      key: "loadCapacity",
      label: "Required Tonnage",
      type: "select",
      options: ["<10 ton", "10-20 ton", "20-50 ton", "50-100 ton", "100+ ton", "To Be Determined"],
      required: true,
    },
    { key: "liftHeight", label: "Lift Height (m)", type: "number", min: 10, max: 200, required: true },
    { key: "operatorNeeded", label: "Operator Needed", type: "checkbox", defaultValue: true },
    {
      key: "siteAccess",
      label: "Site Access",
      type: "select",
      options: ["Within City", "Industrial Area", "Narrow Space", "Rural Area", "Highway Access", "To Be Determined"],
    },
    { key: "liftWeight", label: "Lift Weight (ton)", type: "number", min: 1, max: 500 },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Operator Service",
        "Rigging Service",
        "Transportation",
        "Setup / Dismantling",
        "Extended Rental",
        "Maintenance Service",
      ],
    },
    { key: "startDate", label: "Start Date", type: "text", required: true },
    { key: "endDate", label: "End Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Bathtub Install - Özel form
  const bathtubInstall: FieldDefinition[] = [
    {
      key: "bathtubType",
      label: "Bathtub Type",
      type: "select",
      options: ["Acrylic", "Cast Iron", "Jacuzzi / Whirlpool", "Freestanding", "Built-In", "Corner", "Other"],
      required: true,
    },
    { key: "hasExisting", label: "Existing Bathtub to be Removed", type: "checkbox", defaultValue: false },
    {
      key: "plumbingAdjust",
      label: "Plumbing Adjustment",
      type: "select",
      options: ["Required", "Partial", "Not Required", "To Be Assessed"],
    },
    { key: "tileWork", label: "Tile Repair / Work Needed", type: "checkbox", defaultValue: false },
    {
      key: "access",
      label: "Access for Transportation",
      type: "select",
      options: ["Elevator", "Stairs", "Garden Access", "Ground Floor", "Difficult Access", "To Be Assessed"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Old Bathtub Removal",
        "Plumbing Work",
        "Tile Work",
        "Waterproofing",
        "Faucet Installation",
        "Cleaning After Installation",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Memorial - Özel form
  const memorial: FieldDefinition[] = [
    {
      key: "graveType",
      label: "Grave Type",
      type: "select",
      options: ["Single", "Double", "Family", "Martyr Memorial", "Monument", "Tombstone", "Other"],
      required: true,
    },
    {
      key: "material",
      label: "Material",
      type: "select",
      options: ["Marble", "Granite", "Basalt", "Quartz", "Limestone", "Travertine", "Other"],
      required: true,
    },
    { key: "inscription", label: "Inscription Text", type: "text" },
    { key: "location", label: "City / District", type: "text", required: true },
    { key: "cemeteryName", label: "Cemetery Name", type: "text" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Inscription Engraving",
        "Installation Service",
        "Photography",
        "Design Consultation",
        "Cleaning Service",
        "Maintenance Service",
      ],
    },
    { key: "deliveryDate", label: "Target Delivery Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Fireplace - Özel form
  const fireplace: FieldDefinition[] = [
    {
      key: "fireplaceType",
      label: "Fireplace Type",
      type: "select",
      options: ["Wood Burning", "Natural Gas", "Electric", "Bioethanol", "Pellet", "Gel", "Other"],
      required: true,
    },
    {
      key: "installationArea",
      label: "Installation Area",
      type: "select",
      options: ["Living Room", "Sitting Room", "Garden", "Terrace", "Bedroom", "Commercial Space", "Other"],
      required: true,
    },
    {
      key: "chimneyStatus",
      label: "Chimney Status",
      type: "select",
      options: ["Ready / Existing", "To Be Built", "Not Required", "To Be Assessed"],
    },
    {
      key: "cladding",
      label: "Cladding Preference",
      type: "chips",
      options: ["Natural Stone", "Brick", "Marble", "Wood", "Tile", "Metal", "Concrete", "Mixed"],
    },
    {
      key: "accessory",
      label: "Accessories",
      type: "chips",
      options: ["Wood Storage", "Glass Door", "Blower", "Screen", "Tools Set", "Hearth", "Mantel"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Chimney Construction",
        "Chimney Cleaning",
        "Gas Line Installation",
        "Electrical Work",
        "Design Consultation",
        "Installation Service",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // General Repair - Özel form
  const generalRepair: FieldDefinition[] = [
    {
      key: "repairScope",
      label: "Repair Scope",
      type: "chips",
      options: [
        "Electrical",
        "Plumbing",
        "Furniture",
        "Wall",
        "Flooring",
        "Door / Window",
        "Roof",
        "Heating / HVAC",
        "Appliance",
        "General Maintenance",
      ],
      required: true,
    },
    {
      key: "priority",
      label: "Priority",
      type: "select",
      options: ["Urgent", "1 Week", "2 Weeks", "Schedulable", "No Rush"],
      required: true,
    },
    {
      key: "propertyType",
      label: "Property Type",
      type: "select",
      options: ["Apartment", "Detached House", "Office", "Commercial", "Villa", "Other"],
    },
    { key: "accessInfo", label: "Access / Working Hours", type: "text" },
    { key: "budget", label: "Budget Range", type: "text" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Inspection Service",
        "Emergency Service",
        "Preventive Maintenance",
        "Material Supply",
        "Cleanup Service",
        "Warranty Service",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Geotechnical - Özel form
  const geotechnical: FieldDefinition[] = [
    { key: "landSize", label: "Land Size (m²)", type: "number", min: 100, max: 1000000, required: true },
    {
      key: "intendedStructure",
      label: "Planned Structure",
      type: "select",
      options: ["Residential", "Commercial", "Industrial", "Agricultural", "Infrastructure", "Other"],
      required: true,
    },
    {
      key: "samplesNeeded",
      label: "Number of Drilling Samples",
      type: "select",
      options: ["2", "3", "4", "5", "6+", "To Be Determined", "Unspecified"],
    },
    {
      key: "reportType",
      label: "Report Type",
      type: "select",
      options: ["Preliminary Report", "Detailed Report", "Enhanced Report", "Complete Analysis", "Basic Report"],
    },
    { key: "permitDeadline", label: "Municipality Submission Deadline", type: "text" },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Soil Analysis",
        "Groundwater Testing",
        "Seismic Analysis",
        "Slope Stability Analysis",
        "Permit Application Support",
        "Consultation Service",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Plumbing - Özel form
  const plumbing: FieldDefinition[] = [
    {
      key: "propertyType",
      label: "Property Type",
      type: "select",
      options: ["Apartment", "Villa", "Office", "Commercial", "Industrial", "Other"],
      required: true,
    },
    {
      key: "serviceScope",
      label: "Installation Scope",
      type: "chips",
      options: [
        "Hot Water",
        "Cold Water",
        "Waste Water",
        "Collector / Main Line",
        "Pressure System",
        "Heating System",
        "Complete Plumbing",
      ],
      required: true,
    },
    { key: "floorCount", label: "Number of Floors", type: "number", min: 1, max: 100, required: true },
    {
      key: "materialPreference",
      label: "Material Preference",
      type: "select",
      options: ["PPRC", "PEX", "Copper", "Steel", "PVC", "CPVC", "Unspecified", "Expert Recommendation"],
    },
    { key: "existingTearOut", label: "Remove Old Installation", type: "checkbox", defaultValue: false },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Old Plumbing Removal",
        "Water Heater Installation",
        "Fixture Installation",
        "Water Meter Installation",
        "Pressure Booster",
        "Filtration System",
        "Emergency Repair",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Shutter Template - Özel form
  const shutterTemplate: FieldDefinition[] = [
    { key: "openingWidth", label: "Opening Width (cm)", type: "number", min: 100, max: 1000, required: true },
    { key: "openingHeight", label: "Height (cm)", type: "number", min: 200, max: 500, required: true },
    {
      key: "shutterType",
      label: "Shutter Type",
      type: "select",
      options: ["Motorized", "Manual", "Hinged", "Steel", "Aluminum", "PVC", "Wood", "Rolling", "Other"],
      required: true,
    },
    { key: "color", label: "Color / Finish", type: "text" },
    { key: "automation", label: "Automation / Remote Control", type: "checkbox", defaultValue: false },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Motor Installation",
        "Remote Control Setup",
        "Locking System",
        "Repair Service",
        "Maintenance Service",
        "Old Shutter Removal",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Baseboard Template - Özel form
  const baseboardTemplate: FieldDefinition[] = [
    { key: "perimeter", label: "Perimeter Length (m)", type: "number", min: 5, max: 1000, required: true },
    {
      key: "material",
      label: "Material",
      type: "select",
      options: ["MDF", "PVC", "Wood", "Aluminum", "Composite", "Vinyl", "Other"],
      required: true,
    },
    { key: "height", label: "Baseboard Height (cm)", type: "number", min: 5, max: 30 },
    { key: "finish", label: "Finish / Color", type: "text" },
    { key: "existingRemoval", label: "Remove Existing Baseboard", type: "checkbox", defaultValue: false },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Old Baseboard Removal",
        "Surface Preparation",
        "Paint / Finish Application",
        "Corner Solutions",
        "Door Frame Integration",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Wall Decor - Özel form
  const wallDecor: FieldDefinition[] = [
    { key: "surfaceArea", label: "Wall Area (m²)", type: "number", min: 10, max: 5000, required: true },
    {
      key: "decorType",
      label: "Decoration Type",
      type: "chips",
      options: ["Wood Panel", "Decorative Panels", "Stone Cladding", "LED Niche", "3D Wall Panels", "Tile Mosaic", "Wall Art", "Other"],
      required: true,
    },
    { key: "finish", label: "Finish / Color", type: "text" },
    { key: "lighting", label: "Decorative Lighting Included", type: "checkbox" },
    {
      key: "existingCondition",
      label: "Existing Wall Condition",
      type: "select",
      options: ["Painted", "Hard Coating", "Unplastered", "Damaged", "Ready for Decoration", "To Be Assessed"],
    },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Wall Preparation",
        "Surface Repair",
        "Lighting Installation",
        "Design Consultation",
        "Material Supply",
        "Old Wall Removal",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Wallpaper - Özel form
  const wallpaper: FieldDefinition[] = [
    { key: "area_m2", label: "Area to Cover (m²)", type: "number", min: 8, max: 5000, required: true },
    {
      key: "paperType",
      label: "Wallpaper Type",
      type: "select",
      options: ["Vinyl", "Nonwoven", "Textile", "Digital Print", "Paper", "Fabric", "Grasscloth", "Other"],
      required: true,
    },
    {
      key: "patternMatch",
      label: "Pattern Matching",
      type: "select",
      options: ["Self-Matching", "Reported Pattern", "Random Match", "No Pattern", "Unspecified"],
    },
    { key: "existingRemoval", label: "Remove Existing Wallpaper", type: "checkbox", defaultValue: false },
    { key: "adhesiveSupply", label: "Expert Will Provide Adhesive", type: "checkbox", defaultValue: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Old Wallpaper Removal",
        "Surface Preparation",
        "Wall Repair",
        "Primer Application",
        "Pattern Selection Consultation",
        "Wallpaper Supply",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // Masonry - Özel form
  const masonry: FieldDefinition[] = [
    {
      key: "wallType",
      label: "Wall Type",
      type: "select",
      options: ["Brick", "Aerated Concrete", "Block", "Stone", "Concrete Block", "Hollow Brick", "Other"],
      required: true,
    },
    { key: "wallLength", label: "Wall Length (m)", type: "number", min: 2, max: 500, required: true },
    { key: "wallHeight", label: "Height (m)", type: "number", min: 2, max: 50, required: true },
    {
      key: "thickness",
      label: "Wall Thickness",
      type: "select",
      options: ["10 cm", "15 cm", "20 cm", "30 cm", "35 cm", "40 cm", "Other"],
    },
    { key: "plasterNeed", label: "Plaster / Cladding Requested", type: "checkbox", defaultValue: true },
    {
      key: "relatedServices",
      label: "Additional Related Services",
      type: "chips",
      options: [
        "Foundation Preparation",
        "Reinforcement",
        "Plastering",
        "Waterproofing",
        "Insulation",
        "Finishing",
        "Masonry Repair",
      ],
    },
    { key: "preferredDate", label: "Preferred Date", type: "text" },
    { key: "notes", label: "Additional Notes", type: "text" },
  ];

  // TRANSFER grubu için genel form (eksik şablonları kapsar)
  const transferGeneric = [
    { key: "fromAddress", label: "Alış Adresi", type: "text" as const, required: true },
    { key: "toAddress", label: "Bırakış Adresi", type: "text" as const, required: true },
    { key: "date", label: "Tarih", type: "date" as const, required: true, defaultValue: getTomorrow() },
    { key: "time", label: "Saat", type: "time" as const, required: true, defaultValue: "10:00" },
    { key: "passengers", label: "Kişi Sayısı", type: "number" as const, min: 1 },
    { key: "luggage", label: "Bagaj", type: "select" as const, options: ["None", "Low", "Medium", "Çok"] },
    { key: "vehicleType", label: "Vehicle Preference", type: "select" as const, options: ["Sedan", "Minivan", "Minibüs", "Otobüs"] },
    { key: "notes", label: "Notlar", type: "textarea" as const },
  ] as FieldDefinition[];

  // Para transferi için detaylı form
  const moneyTransfer = [
    { key: "fromName", label: "Gönderen Adı", type: "text" as const, required: true },
    { key: "toName", label: "Alıcı Adı", type: "text" as const, required: true },
    { key: "amount", label: "Amount", type: "number" as const, min: 1, required: true },
    {
      key: "currency",
      label: "Currency",
      type: "select" as const,
      options: ["CAD", "USD", "EUR", "TRY", "GBP", "AUD", "CNY", "INR", "RUB"],
      defaultValue: "CAD",
      required: true,
    },
    {
      key: "method",
      label: "Yöntem",
      type: "select" as const,
      options: ["Banka Havalesi (SWIFT)", "EFT/ACH", "Western Union", "MoneyGram", "Door Delivery"],
      required: true,
    },
    {
      key: "speed",
      label: "Hız",
      type: "select" as const,
      options: ["Ekonomik (1-3 gün)", "Standart (1 gün)", "Hızlı (aynı gün)"],
    },
    { key: "feePayer", label: "Masrafı Ödeyen", type: "select" as const, options: ["Gönderen", "Alıcı", "Paylaşımlı"] },
    { key: "fromCountry", label: "Gönderen Ülke", type: "text" as const },
    { key: "toCountry", label: "Receiver Country", type: "text" as const },
    { key: "reference", label: "Açıklama / Referans", type: "text" as const },
    { key: "notes", label: "Notlar", type: "textarea" as const },
  ] as FieldDefinition[];

  assign(["3d-mimari-modelleme"], designVisualization);
  assign(["ic-mimar", "ic-mekan-tasarimi", "ic-mimar-tasarim", "ev-dekorasyon", "proje-cizim", "ev-tadilat", "tadilat-danismanligi"], architectConsulting);
  assign(["ahsap-ev-yapimi", "bungalov-ev-yapimi"], woodStructure);
  assign(["betonarme-ev-yapimi", "prefabrik-ev-yapimi", "prefabrik-ofis", "celik-ev-yapimi"], generalStructural);
  assign(["beton-dokum", "hazir-beton"], concreteWorks);
  assign(["bina-guclendirme"], strengthening);
  assign(["boya-badana", "daire-boyama"], painting);
  assign(["alci-ustasi", "siva-ustasi"], plaster);
  assign(["alcipan-asma-tavan", "asma-tavan", "metal-asma-tavan", "aluminyum-asma-tavan", "gergi-tavan"], gypsumCeiling);
  assign(["alcipan-bolme-duvar", "alcipan-duvar-yapimi", "alcipan-oda-yapimi"], partitionWall);
  assign(["alcipan-tv-unitesi"], tvUnit);
  assign(["aluminyum-cam-balkon", "cam-balkon", "cam-teras-kapatma", "katlanir-cam-balkon", "teras-kapama", "teras-kapatma", "balkon-kapatma"], aluminumBalcony);
  assign(["aluminyum-balkon-korkuluk", "aluminyum-merdiven-korkulugu", "ferforje-balkon-korkulugu", "ferforje-merdiven-korkulugu", "korkuluk"], railingTemplate);
  assign(["balkon-filesi", "balkon-kedi-filesi", "sineklik"], balconySafety);
  assign(["agac-budama", "bahce-bakimi", "bahce-temizligi", "bahcivan", "bahce-capalama"], gardenMaintenance);
  assign(["bahce-duzenleme", "bahce-peyzaj", "peyzaj-mimari", "golgelik-yapimi", "bahce-bakimi"], gardenLandscaping);
  assign(["bahce-cit-teli", "bahce-citi", "desenli-bahce-duvari", "beton-bahce-duvari"], fenceTemplate);
  assign(["banyo-dolabi-yapimi"], bathroomCabinet);
  assign(["banyo-tadilat-yenileme", "banyo-yenileme", "dusakabin", "dusakabin-cami", "dusakabin-cam-degisimi", "dusakabin-montaji", "dusakabin-tamiri", "kuvet-montaj"], bathroomRenovation);
  assign(["fayans", "fayans-yapimi", "fayans-tamiri", "fayans-degisimi", "fayans-montaji"], tiling);
  assign(["du-sakabin", "du-sakabin-yapimi", "du-sakabin-tamiri", "du-sakabin-montaji", "du-sakabin-cam-degisimi"], shower);
  assign(["zemin-kaplama", "zemin-kaplama-yapimi", "zemin-kaplama-tamiri", "zemin-kaplama-degisimi", "zemin-kaplama-montaji"], flooring);
  assign(["yalitim", "yalitim-yapimi", "yalitim-tamiri", "yalitim-degisimi", "yalitim-montaji"], insulation);
  assign(["cat-tamiri", "cat-tamir-yapimi", "cat-tamir-tamiri", "cat-tamir-degisimi", "cat-tamir-montaji"], roofRepair);
  assign(["oluk-tamiri", "oluk-tamir-yapimi", "oluk-tamir-tamiri", "oluk-tamir-degisimi", "oluk-tamir-montaji"], roofGutter);
  assign(["kap-pencere", "kap-pencere-yapimi", "kap-pencere-tamiri", "kap-pencere-degisimi", "kap-pencere-montaji"], doorWindow);
  assign(["demir-isleri", "demir-isleri-yapimi", "demir-isleri-tamiri", "demir-isleri-degisimi", "demir-isleri-montaji"], metalWork);
  assign(["ev-tadilat", "ev-tadilat-yapimi", "ev-tadilat-tamiri", "ev-tadilat-degisimi", "ev-tadilat-montaji"], generalRenovation);
  assign(["mutfak-dolabi", "mutfak-dolabi-yapimi", "mutfak-dolabi-tamiri", "mutfak-dolabi-degisimi", "mutfak-dolabi-montaji"], kitchenCabinet);
  assign(["mutfak-tadilat", "mutfak-tadilat-yapimi", "mutfak-tadilat-tamiri", "mutfak-tadilat-degisimi", "mutfak-tadilat-montaji"], kitchenRenovation);
  assign(["prefabrik-ev", "prefabrik-ev-yapimi", "prefabrik-ev-tamiri", "prefabrik-ev-degisimi", "prefabrik-ev-montaji"], prefab);
  assign(["pergola", "pergola-yapimi", "pergola-tamiri", "pergola-degisimi", "pergola-montaji"], pergola);
  assign(["dis-capi-kaplama", "dis-capi-kaplama-yapimi", "dis-capi-kaplama-tamiri", "dis-capi-kaplama-degisimi", "dis-capi-kaplama-montaji"], exteriorCoating);
  assign(["vin-kiralama", "vin-kiralama-yapimi", "vin-kiralama-tamiri", "vin-kiralama-degisimi", "vin-kiralama-montaji"], craneRental);
  assign(["kuvet-montaj", "kuvet-montaj-yapimi", "kuvet-montaj-tamiri", "kuvet-montaj-degisimi", "kuvet-montaj-montaji"], bathtubInstall);
  assign(["anit", "anit-yapimi", "anit-tamiri", "anit-degisimi", "anit-montaji"], memorial);
  assign(["sofben", "sofben-yapimi", "sofben-tamiri", "sofben-degisimi", "sofben-montaji"], fireplace);
  assign(["genel-onarim", "genel-onarim-yapimi", "genel-onarim-tamiri", "genel-onarim-degisimi", "genel-onarim-montaji"], generalRepair);
  assign(["jeoteknik", "jeoteknik-yapimi", "jeoteknik-tamiri", "jeoteknik-degisimi", "jeoteknik-montaji"], geotechnical);
  assign(["tesisat", "tesisat-yapimi", "tesisat-tamiri", "tesisat-degisimi", "tesisat-montaji"], plumbing);
  assign(["jul-degisimi", "jul-degisimi-yapimi", "jul-degisimi-tamiri", "jul-degisimi-degisimi", "jul-degisimi-montaji"], shutterTemplate);
  assign(["supurgeli", "supurgeli-yapimi", "supurgeli-tamiri", "supurgeli-degisimi", "supurgeli-montaji"], baseboardTemplate);
  assign(["duvar-dekorasyon", "duvar-dekorasyon-yapimi", "duvar-dekorasyon-tamiri", "duvar-dekorasyon-degisimi", "duvar-dekorasyon-montaji"], wallDecor);
  assign(["duvar-kagidi", "duvar-kagidi-yapimi", "duvar-kagidi-tamiri", "duvar-kagidi-degisimi", "duvar-kagidi-montaji"], wallpaper);
  assign(["masonry", "masonry-yapimi", "masonry-tamiri", "masonry-degisimi", "masonry-montaji"], masonry);

  // TRANSFER: bilinen slug'lar ve genel kapsama
  assign(
    [
      "havalimani-transfer",
      "sehirlerarasi-transfer",
      "vip-transfer",
      "personel-servisi",
      "okul-servisi",
      "yerinde-arac-yikama", // olası transfer/servis varyasyonları için güvenli kapsama
      "transfer",
      "servis",
    ],
    transferGeneric,
  );

  // Para transferi özel şablon (geneli geçersiz kılar)
  assign(["para-transferi", "para-transferi-1", "para-transfer"], moneyTransfer);

  return templates;
})();

const SERVICE_TEMPLATES: Record<string, FieldDefinition[]> = buildTemplates();

function getTomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

function buildTemplates(): Record<string, FieldDefinition[]> {
  return {
    ...CLEANING_TEMPLATES,
    ...MOVING_TEMPLATES,
    ...ORGANIZATION_TEMPLATES,
    ...LESSON_TEMPLATES,
    ...JOB_TEMPLATES,
    ...RENOVATION_TEMPLATES,
    ...TAMIR_TEMPLATES,
  };
}