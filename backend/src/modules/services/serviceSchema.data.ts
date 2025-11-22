import type { ServiceSchemaField, ServiceSchemaOption } from "./serviceSchema.types";
import { MODULE_DEFINITIONS, OPTION_SETS, SERVICE_MODULE_MAP, type ModuleFieldDefinition } from "./serviceSchema.modules";

function slugify(input: string) {
  return input
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .toLocaleLowerCase("tr-TR")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function mapOptions(field: ModuleFieldDefinition): ServiceSchemaOption[] | undefined {
  if (Array.isArray(field.options) && field.options.length > 0) {
    return field.options.map((option) => ({ value: option.value, label: option.label }));
  }

  if (field.optionsRef) {
    const set = OPTION_SETS[field.optionsRef];
    if (Array.isArray(set) && set.length > 0) {
      return set.map((option) => ({ value: option.value, label: option.label }));
    }
  }

  return undefined;
}

function convertModuleField(field: ModuleFieldDefinition): ServiceSchemaField | null {
  const typeMap: Record<typeof field.type, ServiceSchemaField["type"]> = {
    text: "text",
    textarea: "textarea",
    number: "number",
    select: "select",
    multiselect: "chips",
    checkbox: "checkbox",
    radio: "select",
  };

  const mappedType = typeMap[field.type];
  if (!mappedType) {
    return null;
  }

  const result: ServiceSchemaField = {
    key: field.id,
    label: field.label,
    type: mappedType,
  };

  const options = mapOptions(field);
  if (options) {
    result.options = options;
  }

  if (typeof field.required === "boolean") {
    result.required = field.required;
  }
  if (typeof field.min === "number") {
    result.min = field.min;
  }
  if (typeof field.max === "number") {
    result.max = field.max;
  }
  if (typeof field.placeholder === "string") {
    result.placeholder = field.placeholder;
  }

  const condition = field.visibleWhen?.any?.[0];
  const conditionValue =
    (condition && typeof condition.value === "string" ? condition.value : undefined) ??
    (condition && typeof condition.equals === "string" ? condition.equals : undefined);
  if (condition && condition.field && conditionValue) {
    result.showIf = {
      key: condition.field,
      operator: condition.operator === "includes" ? "includes" : "equals",
      value: conditionValue,
    };
  }

  return result;
}

const RAW_SCHEMAS: Record<string, ServiceSchemaField[]> = {
  "Apartman Temizliği": [
    { key: "frequency", label: "Sıklık", type: "select", required: true, options: ["Tek seferlik", "Haftalık", "15 günde bir", "Aylık"] },
    { key: "unitCount", label: "Daire sayısı", type: "number", min: 1 },
    { key: "floorCount", label: "Kat sayısı", type: "number", min: 1 },
    { key: "hasElevator", label: "Asansör var", type: "checkbox" },
    {
      key: "scope",
      label: "Temizlenecek Alanlar",
      type: "chips",
      options: ["Merdiven", "Sahanlık", "Asansör", "Camlar", "Giriş Holü", "Otopark"],
    },
  ],
  "Ev Temizliği": [
    { key: "measureMode", label: "Alan Tipi", type: "select", required: true, options: ["Oda + Banyo", "Metrekare"] },
    { key: "roomCount", label: "Oda sayısı", type: "number", min: 1, showIf: { key: "measureMode", equals: "Oda + Banyo" } },
    { key: "bathroomCount", label: "Banyo sayısı", type: "number", min: 1, showIf: { key: "measureMode", equals: "Oda + Banyo" } },
    { key: "area_m2", label: "Metrekare", type: "number", min: 10, showIf: { key: "measureMode", equals: "Metrekare" } },
    { key: "windows", label: "Cam sayısı", type: "number", min: 1 },
    { key: "stairs", label: "Merdiven var mı", type: "checkbox" },
    { key: "extras", label: "Ek hizmetler", type: "chips", options: ["Duvar silme", "Balkon temizliği", "Fırın içi", "Buzdolabı içi"] },
  ],
  "Cam Silme": [
    { key: "floorCount", label: "Kat sayısı", type: "number", min: 1 },
    { key: "windowCount", label: "Pencere sayısı", type: "number", min: 1 },
    { key: "outside", label: "Dış cephe temizliği", type: "checkbox" },
  ],
  "Böcek İlaçlama": [
    { key: "pestType", label: "Haşere türü", type: "select", required: true, options: ["Hamam böceği", "Karınca", "Kene", "Kene/akrep", "Diğer"] },
    { key: "area_m2", label: "Alan (m²)", type: "number", min: 10 },
    { key: "kidsOrPets", label: "Çocuk / evcil hayvan var mı", type: "checkbox" },
    { key: "followUp", label: "Takip uygulaması istiyorum", type: "checkbox" },
  ],
  "Buharlı Ev Temizliği": [
    { key: "propertyType", label: "Alan türü", type: "select", options: ["Daire", "Villa", "Ofis"] },
    { key: "area_m2", label: "Metrekare", type: "number", min: 30 },
    { key: "includeKitchen", label: "Mutfak dahil", type: "checkbox" },
    { key: "includeBathroom", label: "Banyo dahil", type: "checkbox" },
  ],
  "Evde Koltuk Yıkama": [
    { key: "itemType", label: "Yıkanacak ürün", type: "select", required: true, options: ["Koltuk takımı", "Köşe koltuk", "Sandalye", "Diğer"] },
    { key: "itemCount", label: "Adet", type: "number", min: 1, required: true },
    { key: "fabricType", label: "Kumaş tipi", type: "text" },
  ],
  "Koltuk Yıkama": [
    { key: "itemType", label: "Ürün türü", type: "select", required: true, options: ["Koltuk", "Sandalye", "Yatak başlığı", "Diğer"] },
    { key: "itemCount", label: "Adet", type: "number", min: 1, required: true },
    { key: "stainType", label: "Leke türü", type: "text" },
  ],
  "Ev Cam Silme": [
    { key: "windowCount", label: "Pencere sayısı", type: "number", min: 1, required: true },
    { key: "hasBalcony", label: "Balkon camları var", type: "checkbox" },
    { key: "outside", label: "Dış camlar dahil", type: "checkbox" },
  ],
  "Dış Cephe Cam Silme": [
    { key: "buildingHeight", label: "Bina yüksekliği (kat)", type: "number", min: 1, required: true },
    { key: "accessMethod", label: "Erişim yöntemi", type: "select", options: ["İskele", "Sepet", "Dağcı ekibi", "Belirtilecek"] },
    { key: "glassArea_m2", label: "Cam alanı (m²)", type: "number", min: 10 },
  ],
  "Dükkan Temizliği": [
    { key: "shopType", label: "Dükkan türü", type: "select", options: ["Mağaza", "Restoran", "Ofis", "Depo"] },
    { key: "area_m2", label: "Alan (m²)", type: "number", min: 20 },
    { key: "frequency", label: "Sıklık", type: "select", options: ["Tek seferlik", "Haftalık", "Aylık"] },
  ],
  "Ev İlaçlama": [
    { key: "pestType", label: "Haşere türü", type: "select", required: true, options: ["Hamam böceği", "Tahta kurusu", "Karınca", "Fare", "Diğer"] },
    { key: "area_m2", label: "Alan (m²)", type: "number", min: 10 },
    { key: "kidsOrPets", label: "Evde çocuk veya evcil hayvan var", type: "checkbox" },
  ],
  "Halı Yıkama": [
    { key: "carpetArea", label: "Halı alanı (m²)", type: "number", min: 1, required: true },
    { key: "carpetType", label: "Halı türü", type: "select", options: ["Makine", "Yün", "İpek", "El dokuma"] },
    { key: "onSite", label: "Yerinde yıkama", type: "checkbox" },
  ],
  "İnşaat Sonrası Temizlik": [
    { key: "propertyType", label: "Alan türü", type: "select", options: ["Daire", "Villa", "Ofis", "Mağaza"] },
    { key: "area_m2", label: "Alan (m²)", type: "number", min: 20 },
    { key: "needsEquipment", label: "Ekipman sağlanmalı", type: "checkbox" },
  ],
  "Kuru Temizleme": [
    { key: "garmentType", label: "Kıyafet türü", type: "select", options: ["Takım elbise", "Elbise", "Mont", "Yorgan"] },
    { key: "itemCount", label: "Adet", type: "number", min: 1, required: true },
    { key: "express", label: "Acil teslimat istiyorum", type: "checkbox" },
  ],
  "Merdiven Temizliği": [
    { key: "floorCount", label: "Kat sayısı", type: "number", min: 1, required: true },
    { key: "frequency", label: "Sıklık", type: "select", options: ["Tek seferlik", "Haftalık", "Aylık"] },
    { key: "hasElevator", label: "Asansör var", type: "checkbox" },
  ],
  "Mermer Cilalama": [
    { key: "area_m2", label: "Alan (m²)", type: "number", min: 10, required: true },
    { key: "finishPreference", label: "Cila türü", type: "select", options: ["Mat", "Parlak"] },
    { key: "needsRepair", label: "Onarım gereken bölümler var", type: "checkbox" },
  ],
  "Mermer Silim": [
    { key: "area_m2", label: "Alan (m²)", type: "number", min: 10, required: true },
    { key: "surfaceCondition", label: "Yüzey durumu", type: "select", options: ["Çizik", "Leke", "Matlaşma", "Diğer"] },
    { key: "includePolish", label: "Cila uygulanacak", type: "checkbox" },
  ],
  "Mağaza Cam Temizliği": [
    { key: "frontWidth", label: "Vitrin genişliği (m)", type: "number", min: 1, required: true },
    { key: "frontHeight", label: "Vitrin yüksekliği (m)", type: "number", min: 1, required: true },
    { key: "frequency", label: "Sıklık", type: "select", options: ["Tek seferlik", "Haftalık", "Aylık"] },
  ],
  "Ofis Halı Yıkama": [
    { key: "area_m2", label: "Halı alanı (m²)", type: "number", min: 10, required: true },
    { key: "stainType", label: "Leke türü", type: "text" },
    { key: "afterHours", label: "Mesai sonrası hizmet", type: "checkbox" },
  ],
  "Ofis Temizliği": [
    { key: "employeeCount", label: "Çalışan sayısı", type: "number", min: 1, required: true },
    { key: "area_m2", label: "Ofis alanı (m²)", type: "number", min: 20 },
    { key: "frequency", label: "Sıklık", type: "select", options: ["Tek seferlik", "Haftalık", "Aylık"] },
  ],
  "Halı Yıkama Makinesi Kiralama": [
    { key: "rentalDuration", label: "Kiralama süresi (gün)", type: "number", min: 1, required: true },
    { key: "delivery", label: "Makine teslimatı gerekli", type: "checkbox" },
    { key: "detergent", label: "Deterjan istiyorum", type: "checkbox" },
  ],
  "Su Deposu Temizliği": [
    { key: "tankVolume", label: "Depo hacmi (ton)", type: "number", min: 1, required: true },
    { key: "lastCleaning", label: "Son temizlik tarihi", type: "select", options: ["0-6 ay", "6-12 ay", "1 yıldan fazla"] },
    { key: "chlorination", label: "Klorlama istiyorum", type: "checkbox" },
  ],
  "Tahta Kurusu İlaçlama": [
    { key: "infestationLevel", label: "Yoğunluk", type: "select", options: ["Az", "Orta", "Yoğun"], required: true },
    { key: "area_m2", label: "Alan (m²)", type: "number", min: 10 },
    { key: "followUp", label: "Takip uygulaması planlansın", type: "checkbox" },
  ],
  "Yatak Yıkama": [
    { key: "mattressSize", label: "Yatak boyutu", type: "select", options: ["Tek kişilik", "Çift kişilik", "Queen", "King"] },
    { key: "mattressCount", label: "Adet", type: "number", min: 1, required: true },
    { key: "dryTimePreference", label: "Teslim süresi", type: "select", options: ["Aynı gün", "Ertesi gün"] },
  ],
  "Yerinde Araç Yıkama": [
    { key: "vehicleType", label: "Araç türü", type: "select", options: ["Otomobil", "SUV", "Minivan", "Ticari"] },
    { key: "serviceScope", label: "Hizmet kapsamı", type: "chips", options: ["İç temizlik", "Dış temizlik", "Motor temizliği", "Detaylı paket"] },
    { key: "locationInfo", label: "Araç konumu", type: "text" },
  ],
  "Boya Badana": [
    { key: "area_m2", label: "Boyanacak alan (m²)", type: "number", min: 10, required: true },
    { key: "isFurnished", label: "Alan eşyalı", type: "checkbox" },
    { key: "includeCeiling", label: "Tavanlar dahil", type: "checkbox", defaultValue: true },
  ],
  "Banyo Tadilat": [
    {
      key: "scope",
      label: "Yapılacak işlemler",
      type: "chips",
      options: ["Fayans değişimi", "Tesisat yenileme", "Duşakabin", "Dolap değişimi", "Vitrifiye"],
    },
    { key: "bathroomArea", label: "Banyo alanı (m²)", type: "number", min: 2 },
    { key: "materialPreference", label: "Malzeme temini", type: "select", options: ["Müşteri sağlar", "Usta sağlar"] },
  ],
  "Ev Tadilat": [
    { key: "propertyType", label: "Alan türü", type: "select", options: ["Apartman dairesi", "Müstakil ev", "Villa", "Ofis"] },
    {
      key: "rooms",
      label: "Yenilenecek odalar",
      type: "chips",
      options: ["Salon", "Mutfak", "Banyo", "Yatak odası", "Koridor"],
    },
    { key: "area_m2", label: "Toplam alan (m²)", type: "number", min: 20 },
    { key: "materialPreference", label: "Malzeme temini", type: "select", options: ["Usta sağlasın", "Ben sağlayacağım"] },
  ],
  "Alçıpan Duvar": [
    { key: "wallLength", label: "Duvar uzunluğu (m)", type: "number", min: 1, required: true },
    { key: "wallHeight", label: "Duvar yüksekliği (m)", type: "number", min: 2 },
    { key: "insulation", label: "İzolasyon isteniyor", type: "checkbox" },
    { key: "finishType", label: "Yüzey bitişi", type: "select", options: ["Hazır boya", "Saten alçı", "Duvar kağıdı"] },
  ],
  "Çatı Tamiri": [
    { key: "roofType", label: "Çatı tipi", type: "select", options: ["Kiremit", "Shingle", "Metal", "Teras"] },
    { key: "problemType", label: "Sorun", type: "select", options: ["Su sızıntısı", "Kırık kiremit", "İzolasyon", "Oluk"] },
    { key: "accessDifficulty", label: "Erişim zorluğu", type: "select", options: ["Kolay", "Orta", "Zor"] },
  ],
  "Evden Eve Nakliyat": [
    { key: "originFloor", label: "Çıkış katı", type: "number", min: 0 },
    { key: "destFloor", label: "Varış katı", type: "number", min: 0 },
    { key: "originElevator", label: "Çıkışta asansör", type: "select", options: ["Var", "Yok", "Dış asansör gerekli"] },
    { key: "destElevator", label: "Varışta asansör", type: "select", options: ["Var", "Yok", "Dış asansör gerekli"] },
    { key: "roomCount", label: "Eşya hacmi", type: "select", options: ["1+1", "2+1", "3+1", "4+1", "Daha büyük"] },
    { key: "extras", label: "Ek hizmetler", type: "chips", options: ["Paketleme", "Montaj/demontaj", "Depolama"] },
  ],
  "Eşya Taşıma": [
    { key: "items", label: "Taşınacak eşyalar", type: "text", required: true },
    { key: "distance", label: "Mesafe (km)", type: "number", min: 1 },
    { key: "needsPackaging", label: "Paketleme gerekli", type: "checkbox" },
  ],
  "Oto Çekici": [
    { key: "vehicleType", label: "Araç türü", type: "select", options: ["Otomobil", "SUV", "Minibüs", "Motosiklet"] },
    { key: "vehicleIssue", label: "Sorun", type: "select", options: ["Arıza", "Kaza", "Lastik patladı", "Akü bitti"] },
    { key: "distance", label: "Mesafe (km)", type: "number", min: 1 },
  ],
  "Şehirler Arası Nakliye": [
    { key: "originCity", label: "Çıkış şehri", type: "text", required: true },
    { key: "destinationCity", label: "Varış şehri", type: "text", required: true },
    { key: "loadType", label: "Yük türü", type: "select", options: ["Ev eşyası", "Ticari ürün", "Mobilya", "Araç"] },
  ],
  "Vip Transfer": [
    { key: "passengerCount", label: "Yolcu sayısı", type: "number", min: 1, required: true },
    { key: "vehiclePreference", label: "Araç tercihi", type: "select", options: ["Sedan", "SUV", "Minibüs"] },
    { key: "tripType", label: "Seyahat tipi", type: "select", options: ["Tek yön", "Gidiş-dönüş", "Saatlik"] },
  ],
  "Elektrikçi": [
    {
      key: "issue",
      label: "Sorun",
      type: "chips",
      options: ["Arıza", "Priz/anahtar", "Aydınlatma", "Sigorta", "Diğer"],
    },
    { key: "propertyType", label: "Alan", type: "select", options: ["Ev", "Ofis", "Dükkan", "Diğer"] },
    { key: "urgency", label: "Aciliyet", type: "select", options: ["Normal", "Acil"] },
  ],
  "Tesisatçı": [
    {
      key: "issue",
      label: "Sorun",
      type: "chips",
      options: ["Su kaçağı", "Tıkanıklık", "Kombi/Petek", "Montaj", "Diğer"],
    },
    { key: "location", label: "Konum", type: "select", options: ["Banyo", "Mutfak", "Salon", "Genel"] },
    { key: "waterCut", label: "Su kesilebilir mi?", type: "checkbox" },
  ],
  "Bilgisayar Tamiri": [
    { key: "deviceType", label: "Cihaz türü", type: "select", options: ["Laptop", "Masaüstü", "Sunucu"] },
    { key: "brand", label: "Marka/model", type: "text" },
    { key: "issue", label: "Sorun", type: "text", required: true },
  ],
  "Beyaz Eşya Servisi": [
    { key: "deviceType", label: "Cihaz türü", type: "select", options: ["Buzdolabı", "Çamaşır makinesi", "Bulaşık makinesi", "Fırın"] },
    { key: "brand", label: "Marka", type: "text" },
    { key: "issue", label: "Arıza açıklaması", type: "text", required: true },
  ],
  "Matematik Özel Ders": [
    { key: "studentLevel", label: "Öğrenci seviyesi", type: "select", required: true, options: ["İlkokul", "Ortaokul", "Lise", "Üniversite"] },
    { key: "sessionCount", label: "Haftalık ders sayısı", type: "select", options: ["1", "2", "3", "4+"] },
    { key: "mode", label: "Ders şekli", type: "select", options: ["Öğrenci evinde", "Eğitmen evinde", "Online"] },
  ],
  "Direksiyon Dersi": [
    { key: "licenseStatus", label: "Ehliyet durumu", type: "select", options: ["Var", "Alma aşamasında", "Yok"] },
    { key: "vehiclePreference", label: "Araç tipi", type: "select", options: ["Manuel", "Otomatik", "Her ikisi"] },
    { key: "sessionGoal", label: "Ders hedefiniz", type: "text" },
  ],
  "İngilizce Özel Ders": [
    { key: "level", label: "Seviye", type: "select", options: ["Başlangıç", "Orta", "İleri", "Sınav hazırlık"] },
    { key: "goal", label: "Hedef", type: "chips", options: ["Konuşma", "Yazma", "İş İngilizcesi", "Sınav"] },
    { key: "mode", label: "Ders şekli", type: "select", options: ["Online", "Yüz yüze"] },
  ],
  "Piyano Dersi": [
    { key: "experience", label: "Tecrübe", type: "select", options: ["Yeni başlıyorum", "Orta", "İleri"] },
    { key: "instrument", label: "Enstrümanınız var mı?", type: "checkbox" },
    { key: "sessionFrequency", label: "Ders sıklığı", type: "select", options: ["Haftada 1", "Haftada 2", "Daha sık"] },
  ],
  "Düğün Organizasyon": [
    { key: "guestCount", label: "Konuk sayısı", type: "number", min: 10 },
    { key: "services", label: "Hizmetler", type: "chips", options: ["Dekorasyon", "Catering", "DJ", "Foto/Video"] },
    { key: "venue", label: "Mekan var mı?", type: "checkbox" },
  ],
  "Doğum Günü": [
    { key: "ageGroup", label: "Yaş grubu", type: "select", options: ["Çocuk", "Genç", "Yetişkin"] },
    { key: "services", label: "Hizmetler", type: "chips", options: ["Mekan", "Yiyecek", "Eğlence", "Süsleme"] },
    { key: "theme", label: "Tema", type: "text" },
  ],
  "Catering": [
    { key: "guestCount", label: "Konuk sayısı", type: "number", min: 10, required: true },
    { key: "mealType", label: "Hizmet türü", type: "select", options: ["Kokteyl", "Açık büfe", "Set menü", "Brunch"] },
    { key: "dietary", label: "Özel istekler", type: "text" },
  ],
  "DJ": [
    { key: "eventType", label: "Etkinlik türü", type: "select", options: ["Düğün", "Parti", "Kurumsal", "Diğer"] },
    { key: "duration", label: "Süre (saat)", type: "number", min: 1 },
    { key: "equipment", label: "Ekipman gerekli", type: "checkbox" },
  ],
  "Oto Tamir": [
    { key: "vehicleType", label: "Araç türü", type: "select", options: ["Otomobil", "SUV", "Pickup", "Minibüs", "Diğer"] },
    { key: "brandModel", label: "Marka / model", type: "text", required: true },
    {
      key: "issue",
      label: "Sorun",
      type: "chips",
      options: ["Motor", "Elektrik", "Fren", "Lastik", "Diğer"],
    },
    { key: "needsTowing", label: "Çekici gerekli", type: "checkbox" },
  ],
  "Detaylı Araç Temizliği": [
    { key: "serviceScope", label: "Hizmet kapsamı", type: "chips", options: ["İç detaylı temizlik", "Dış yıkama", "Motor temizliği", "Klima dezenfeksiyon"] },
    { key: "vehicleSize", label: "Araç tipi", type: "select", options: ["Sedan", "Hatchback", "SUV", "Minivan"] },
    { key: "needsPickup", label: "Araç teslim alma", type: "checkbox" },
  ],
  "Pet Taksi": [
    { key: "animalType", label: "Hayvan türü", type: "select", options: ["Kedi", "Köpek", "Kuş", "Diğer"] },
    { key: "animalCount", label: "Hayvan sayısı", type: "number", min: 1, required: true },
    { key: "crateNeeded", label: "Taşıma kafesi gerekli", type: "checkbox" },
    { key: "tripDistance", label: "Yaklaşık mesafe (km)", type: "number", min: 1 },
  ],
};

const BASE_SCHEMAS_BY_SLUG = Object.entries(RAW_SCHEMAS).reduce<Record<string, ServiceSchemaField[]>>((acc, [name, schema]) => {
  acc[slugify(name)] = schema;
  return acc;
}, {});

const MODULE_SCHEMAS_BY_SLUG = Object.entries(SERVICE_MODULE_MAP).reduce<Record<string, ServiceSchemaField[]>>(
  (acc, [serviceKey, moduleKeys]) => {
    const modules = moduleKeys
      .map((key) => MODULE_DEFINITIONS[key])
      .filter((module): module is typeof MODULE_DEFINITIONS[keyof typeof MODULE_DEFINITIONS] => Boolean(module));

    if (!modules.length) {
      return acc;
    }

    const fields: ServiceSchemaField[] = [];
    modules.forEach((module) => {
      module.fields.forEach((fieldDef) => {
        const mapped = convertModuleField(fieldDef);
        if (mapped) {
          fields.push(mapped);
        }
      });
    });

    if (fields.length) {
      const slug = serviceKey.replace(/_/g, "-");
      acc[slug] = fields;
    }

    return acc;
  },
  {},
);

export const SERVICE_SCHEMA_BY_SLUG: Record<string, ServiceSchemaField[]> = {
  ...BASE_SCHEMAS_BY_SLUG,
  ...MODULE_SCHEMAS_BY_SLUG,
};


