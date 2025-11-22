export type FieldType = "text" | "textarea" | "number" | "select" | "checkbox" | "chips";

export type QuoteOption = string | { value: string; label: string };

export type QuoteField = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: QuoteOption[];
  min?: number;
  max?: number;
  placeholder?: string;
  defaultValue?: boolean;
  width?: number;
  showIf?: {
    key: string;
    operator?: "equals" | "includes";
    value?: string;
    equals?: string;
  };
};

export type QuoteTemplateMap = Record<string, QuoteField[]>;

export const DEFAULT_TEMPLATE_KEY = "default";

export const QUOTE_TEMPLATES: QuoteTemplateMap = {
  // Temizlik
  "apartman-temizligi": [
    { key: "frequency", label: "Sıklık", type: "select", required: true, options: ["Tek seferlik", "Haftalık", "15 günde bir", "Aylık"] },
    { key: "unitCount", label: "Daire sayısı", type: "number", min: 1 },
    { key: "floorCount", label: "Kat sayısı", type: "number", min: 1 },
    { key: "hasElevator", label: "Asansör var", type: "checkbox", defaultValue: false },
    { key: "scope", label: "Temizlenecek Alanlar", type: "chips", options: ["Merdiven", "Sahanlık", "Asansör", "Camlar", "Giriş Holü", "Otopark"] },
  ],
  "ev-temizligi": [
    { key: "measureMode", label: "Alan Tipi", type: "select", required: true, options: ["Oda + Banyo", "Metrekare"] },
    { key: "roomCount", label: "Oda sayısı", type: "number", min: 1, showIf: { key: "measureMode", equals: "Oda + Banyo" } },
    { key: "bathroomCount", label: "Banyo sayısı", type: "number", min: 1, showIf: { key: "measureMode", equals: "Oda + Banyo" } },
    { key: "area_m2", label: "Metrekare", type: "number", min: 10, showIf: { key: "measureMode", equals: "Metrekare" } },
    { key: "windows", label: "Cam sayısı", type: "number", min: 1 },
    { key: "stairs", label: "Merdiven var mı", type: "checkbox", defaultValue: false },
    { key: "extras", label: "Ek hizmetler", type: "chips", options: ["Duvar silme", "Balkon temizliği", "Fırın içi", "Buzdolabı içi"] },
  ],
  "koltuk-yikama": [
    { key: "itemType", label: "Yıkanacak eşya", type: "select", required: true, options: ["Koltuk takımı", "Köşe takımı", "Sandalye", "Yatak", "Berjer"] },
    { key: "seatCount", label: "Oturum/Kişi Sayısı", type: "number", required: true, min: 1, placeholder: "Örn. 3+2+1 için 6" },
    { key: "fabricType", label: "Kumaş tipi", type: "select", options: ["Keten", "Kadife", "Deri", "Süet", "Nubuk", "Bilinmiyor"] },
    { key: "stainLevel", label: "Leke durumu", type: "select", options: ["Hafif", "Orta", "Yoğun"] },
  ],
  "dis-cephe-cam-silme": [
    { key: "buildingType", label: "Bina tipi", type: "select", options: ["Rezidans", "İş merkezi", "Plaza", "Müstakil", "Diğer"] },
    { key: "buildingHeight", label: "Bina yüksekliği (kat)", type: "number", required: true, min: 1 },
    { key: "accessType", label: "Erişim yöntemi", type: "select", required: true, options: ["Vinç/Sepet", "Dağcı (İple Erişim)", "İskele", "Keşifte Belirlenecek"] },
  ],
  "hali-yikama": [
    { key: "carpetType", label: "Halı cinsi", type: "select", options: ["Makine Halısı", "Yün Halı", "El Dokuma", "İpek", "Diğer"] },
    { key: "totalArea", label: "Toplam halı alanı (m²)", type: "number", required: true, min: 1 },
    { key: "onSite", label: "Hizmet yeri", type: "select", required: true, options: ["Adresten Alınsın", "Yerinde Yıkansın"] },
  ],
  ilaclama: [
    { key: "pestType", label: "Haşere türü", type: "select", required: true, options: ["Hamam Böceği", "Pire", "Tahta Kurusu", "Fare", "Karınca", "Sinek", "Genel", "Bilinmiyor"] },
    { key: "area_m2", label: "İlaçlanacak alan (m²)", type: "number", required: true, min: 10 },
    { key: "isIndoors", label: "Mekan", type: "select", options: ["İç Mekan", "Dış Mekan (Bahçe)", "İç + Dış"] },
    { key: "kidsPets", label: "Evde çocuk veya evcil hayvan var mı?", type: "checkbox", defaultValue: false },
  ],
  // Tadilat
  "boya-badana": [
    { key: "area_m2", label: "Boyanacak alan (m²)", type: "number", required: true, min: 10 },
    { key: "isFurnished", label: "Eşya durumu", type: "select", options: ["Eşyalı", "Boş"], required: true },
    { key: "includeCeiling", label: "Tavanlar dahil mi?", type: "checkbox", defaultValue: true },
    { key: "materialOwner", label: "Malzeme kimden?", type: "select", options: ["Usta Sağlasın", "Ben Sağlayacağım"] },
  ],
  "banyo-tadilat": [
    {
      key: "scope",
      label: "Yapılacak işlemler",
      type: "chips",
      required: true,
      options: ["Fayans Kırma/Döşeme", "Su Tesisatı Yenileme", "Duşakabin Montajı", "Banyo Dolabı Değişimi", "Vitrifiye (Klozet/Lavabo)", "Elektrik Tesisatı"],
    },
    { key: "bathroomArea", label: "Banyo alanı (m²)", type: "number", required: true, min: 1 },
    { key: "designNeeded", label: "Tasarım/Proje desteği", type: "checkbox", defaultValue: false },
  ],
  "cati-tamiri": [
    { key: "roofType", label: "Çatı tipi", type: "select", options: ["Kiremit", "Shingle", "Metal", "Teras Çatı"] },
    { key: "problem", label: "Sorun", type: "select", options: ["Su Sızıntısı", "Kırık Malzeme", "İzolasyon Problemi", "Oluk Tamiri", "Genel Bakım"] },
    { key: "estimatedArea", label: "Tahmini çatı alanı (m²)", type: "number", min: 0 },
  ],
  // Nakliyat
  "evden-eve-nakliyat": [
    { key: "originFloor", label: "Çıkış Katı", type: "number", min: 0 },
    { key: "originElevator", label: "Çıkışta Asansör", type: "select", options: ["Var", "Yok", "Bina Dışı Asansör"] },
    { key: "destFloor", label: "Varış Katı", type: "number", min: 0 },
    { key: "destElevator", label: "Varışta Asansör", type: "select", options: ["Var", "Yok", "Bina Dışı Asansör"] },
    { key: "roomCount", label: "Oda sayısı", type: "select", options: ["1+1", "2+1", "3+1", "4+1"] },
    { key: "extras", label: "Ek hizmetler", type: "chips", options: ["Paketleme", "Montaj / Demontaj", "Eşya Depolama"] },
  ],
  // Tamir
  "beyaz-esya-servisi": [
    {
      key: "deviceType",
      label: "Cihaz türü",
      type: "select",
      required: true,
      options: ["Buzdolabı", "Çamaşır Makinesi", "Bulaşık Makinesi", "Fırın/Ocak", "Kurutma Makinesi"],
    },
    { key: "brand", label: "Marka", type: "text", required: true, placeholder: "Örn. Bosch, Arçelik" },
    { key: "problemDesc", label: "Arıza tanımı", type: "text", required: true, placeholder: "Örn. Su akıtıyor, çalışmıyor, ses yapıyor" },
    { key: "urgency", label: "Aciliyet", type: "select", options: ["Normal", "Acil"] },
  ],
  // Özel ders
  "matematik-ozel-ders": [
    {
      key: "level",
      label: "Öğrenci seviyesi",
      type: "select",
      required: true,
      options: ["İlkokul", "Ortaokul", "Lise (TYT/AYT)", "Üniversite (Kalkülüs vb.)"],
    },
    { key: "mode", label: "Ders yeri", type: "select", options: ["Öğrenci Evinde", "Eğitmen Evinde", "Online"], required: true },
    { key: "frequency", label: "Haftalık ders sıklığı", type: "select", options: ["1 gün", "2 gün", "3+ gün"] },
  ],
  // Varsayılan
  [DEFAULT_TEMPLATE_KEY]: [
    {
      key: "details",
      label: "İş Detayı",
      type: "text",
      placeholder: "Lütfen ihtiyacınızı detaylıca açıklayın...",
      required: true,
    },
  ],
};


