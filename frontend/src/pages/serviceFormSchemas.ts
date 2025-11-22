export type FieldOption = {
  value: string;
  label: string;
  description?: string;
};

type BaseField = {
  id: string;
  label: string;
  helperText?: string;
  required?: boolean;
};

export type FieldDefinition =
  | (BaseField & {
      type: "text" | "textarea" | "address" | "date" | "time-window";
      placeholder?: string;
    })
  | (BaseField & {
      type: "number" | "stepper";
      min?: number;
      max?: number;
      step?: number;
      unit?: string;
      placeholder?: string;
    })
  | (BaseField & {
      type: "choice" | "select";
      options: FieldOption[];
    })
  | (BaseField & {
      type: "chips";
      options: FieldOption[];
      maxSelection?: number;
    })
  | (BaseField & {
      type: "toggle";
      trueLabel?: string;
      falseLabel?: string;
      defaultValue?: boolean;
    })
  | (BaseField & {
      type: "file";
      accept?: string;
      multiple?: boolean;
    })
  | (BaseField & {
      type: "group";
      title: string;
      fields: FieldDefinition[];
    });

export type FormPreset = {
  label: string;
  description?: string;
  suggestedValues: Record<string, unknown>;
};

export type ServiceFormModule = {
  id: string;
  title: string;
  requiredFields: FieldDefinition[];
  optionalFields?: FieldDefinition[];
  presets?: FormPreset[];
};

export type ServiceGroupSchema = {
  id: string;
  label: string;
  services: string[];
  summaryHint?: string;
  modules: ServiceFormModule[];
};

const OUTDOOR_SERVICE_NAMES = [
  "Ağaç Budama",
  "Ağaç Kesme",
  "Bahçe Bakımı",
  "Bahçe Çapalama",
  "Bahçe Çiti",
  "Bahçe Çit Teli",
  "Bahçe Düzenleme",
  "Bahçe Peyzaj",
  "Bahçe Teli",
  "Bahçe Temizliği",
  "Bahçıvan",
  "Çim Biçme",
  "Çim Çit",
  "Çim Halı",
  "Gölgelik Yapımı",
  "Kaya Bahçesi",
  "Pergola",
];

const RENOVATION_SERVICE_NAMES = [
  "3D Mimari Modelleme",
  "3D Teknik Çizim",
  "Ağaç Budama",
  "Ağaç Kesme",
  "Ahşap Deck",
  "Ahşap Ev Yapımı",
  "Ahşap Jaluzi Perde",
  "Ahşap Kapı",
  "Ahşap Kapı Boyama",
  "Ahşap Merdiven Kaplama",
  "Ahşap Merdiven Yapımı",
  "Ahşap Teras Kapatma",
  "Akordiyon Kapı Sinekliği",
  "Alaturka Tuvaleti Klozete Çevirme",
  "Albert Genau Cam Balkon",
  "Alçıpan Asma Tavan",
  "Alçıpan Bölme Duvar",
  "Alçıpan Duvar Kaplama",
  "Alçıpan Duvar Yapımı",
  "Alçıpan Oda Yapımı",
  "Alçıpan TV Ünitesi",
  "Alçı Ustası",
  "Alüminyum Asma Tavan",
  "Alüminyum Balkon Korkuluk",
  "Alüminyum Cam Balkon",
  "Alüminyum Merdiven Korkuluğu",
  "Amerikan Panel Kapı",
  "Amerikan Panel Kapı Boyama",
  "Anahtar Teslim İnşaat",
  "Anahtar Teslim Prefabrik Ev",
  "Anahtar Teslim Tadilat",
  "Apartman İçi Boyama",
  "Araç Tavan Döşeme",
  "Asansör Montaj",
  "Asma Tavan",
  "Bahçe Bakımı",
  "Bahçe Çapalama",
  "Bahçe Çiti",
  "Bahçe Çit Teli",
  "Bahçe Düzenleme",
  "Bahçe Peyzaj",
  "Bahçe Teli",
  "Bahçe Temizliği",
  "Bahçıvan",
  "Balkon Filesi",
  "Balkon Kapatma",
  "Balkon Kedi Filesi",
  "Banyo Dolabı Yapımı",
  "Banyo Fayans Döşeme",
  "Banyo Tadilat",
  "Banyo Yenileme",
  "Baza Kaplama",
  "Betonarme Ev Yapımı",
  "Beton Bahçe Duvarı",
  "Beton Döküm",
  "Beton Duvar",
  "Bilgisayar Toplama",
  "Bina Güçlendirme",
  "Boya Badana",
  "Bungalov Ev Yapımı",
  "Cafe İç Mimar",
  "Çamaşır Makinesi Dolabı",
  "Cam Balkon",
  "Cam Balkon Plise Perde",
  "Cam Teras Kapatma",
  "Çatı İzolasyon",
  "Çatı Oluk Temizleme",
  "Çatı Su Yalıtımı",
  "Çatı Tadilatı",
  "Çatı Tamiri",
  "Çatı Ustası",
  "Çatı Yalıtım",
  "Çatı Yapımı",
  "Çatı Yükseltme",
  "Çekyat Kaplama",
  "Çelik Çatı",
  "Çelik Ev",
  "Çelik Ev Yapımı",
  "Çelik Kapı",
  "Çelik Konstrüksiyon",
  "Çelik Konstrüksiyon Ev Yapımı",
  "Çim Biçme",
  "Çim Çit",
  "Çim Halı",
  "Çimstone Mutfak Tezgahı",
  "Çimstone Tezgah",
  "Çit",
  "Clipin Asma Tavan",
  "Daire Boyama",
  "Daire İçi ve Bina İçi Doğalgaz Tesisatı",
  "Daire Su Tesisatı Döşeme",
  "Demirci",
  "Demir Doğrama",
  "Demir Kapı",
  "Demir Kaynak",
  "Demir Merdiven Yapımı",
  "Demir Pencere Korkuluk",
  "Deprem Testi",
  "Derz Yenileme",
  "Desenli Bahçe Duvarı",
  "Duvar Dekorasyonu",
  "Duvar Kağıdı Döşeme",
  "Duvar Örme",
  "Duşakabin",
  "Duşakabin Camı",
  "Duşakabin Montaj Dahil",
  "Duşakabin Montajı",
  "Emlak Danışmanlığı",
  "Epoksi Zemin Kaplama",
  "Ev Dekorasyon",
  "Ev Tadilat",
  "Ev Tesisat",
  "Ferforje Balkon Korkuluğu",
  "Ferforje Merdiven Korkuluğu",
  "Fiber Havuz Yapımı",
  "Fayans Boyama",
  "Fayans Döşeme",
  "Fayans Ustası",
  "Feng Shui Danışmanlığı",
  "Ferforje Kapı",
  "Gergi Tavan",
  "Giyotin Cam Balkon",
  "Gölgelik Yapımı",
  "Granit Merdiven Basamak",
  "Granit Tezgah",
  "Hazır Beton",
  "İç Kapı",
  "İç Mimar",
  "İç Mekan Tasarımı",
  "İç Mekan Yenileme",
  "İnşaat Sonrası Temizlik",
  "İnşaat Yapımı",
  "Isı Yalıtım",
  "Izgara Yapımı",
  "Japonya Duvar Kağıdı",
  "Kartela Duvar Kağıdı",
  "Katlanır Cam Balkon",
  "Kaya Bahçesi",
  "Kaya Tuzlu Boya",
  "Kepenk",
  "Kompozit Deck",
  "Kompozit Kaplama",
  "Kompozit Tavan",
  "Kömürlük Yapımı",
  "Korkuluk",
  "Köşe Süpürgelik",
  "Köşk Yapımı",
  "Kule Vinç Kiralama",
  "Küvet Montaj",
  "Lambiri Kaplama",
  "Laminat Parke",
  "Mantolama",
  "Merdiven Kaplama",
  "Merdiven Yapımı",
  "Mermer Basamak",
  "Mermer Cilalama",
  "Mermer Kesim",
  "Mermer Silim",
  "Metal Asma Tavan",
  "Mezar Yapımı",
  "Mutfak Dolabı",
  "Mutfak Dolabı Boyama",
  "Mutfak Dolabı Kapak Değişimi",
  "Mutfak Dekorasyon",
  "Mutfak Fayans Döşeme",
  "Mutfak Tezgahı",
  "Mutfak Yapımı",
  "Nakliye Hizmetleri",
  "OSB Duvar Kaplama",
  "Parke Döşeme",
  "Parke Laminat Döşeme",
  "Parke Sistre Cila",
  "Parmaklık",
  "Pergola",
  "Perlitli Sıva",
  "Peyzaj Mimarı",
  "Pimapen",
  "Pimapen Tamiri",
  "Pire İlaçlama",
  "Prefabrik Ev Yapımı",
  "Prefabrik Ofis",
  "Proje Çizim",
  "Radyatör Petek Temizleme",
  "Saten Alçı",
  "Seramik Boyama",
  "Seramik Döşeme",
  "Seramik Ustası",
  "Şömine Yapımı",
  "Sineklik",
  "Sıva Ustası",
  "Sunta Kaplama",
  "Süpürgelik Döşeme",
  "Tadilat",
  "Tadilat Danışmanlığı",
  "Tamir Hizmetleri",
  "Teras Kapama",
  "Teras Kapatma",
  "Tesisat",
  "Tuğla Duvar",
  "Tuğla Örme",
  "Tüm Ev Tadilatı",
  "Usta Arıyorum",
  "Villa Tadilatı",
  "Vinil Zemin Kaplama",
  "Yalıtım",
  "Yer Fayans Döşeme",
  "Zemin Etüdü",
  "Zemin Kaplama",
  "Zemin Onarım",
];

export const SERVICE_GROUP_SCHEMAS: ServiceGroupSchema[] = [
  {
    id: "building-common",
    label: "Bina Ortak Alan Temizliği",
    services: ["Apartman Temizliği", "Merdiven Temizliği", "Bina Ortak Alan Temizliği", "Çöp Alanı Temizliği"],
    summaryHint: "Apartman ve site ortak alanları için kapsamlı temizlik planı oluşturun.",
    modules: [
      {
        id: "core",
        title: "Temel Bilgiler",
        presets: [
          {
            label: "Küçük Bina (≤12 daire)",
            suggestedValues: { unitCount: 12, scope: ["staircase", "entrance"] },
          },
          {
            label: "Orta Bina (13-24 daire)",
            suggestedValues: { unitCount: 18, scope: ["staircase", "entrance", "elevator"] },
          },
          {
            label: "Büyük Bina (25+ daire)",
            suggestedValues: {
              unitCount: 32,
              scope: ["staircase", "entrance", "elevator", "parking"],
              frequency: "weekly",
            },
          },
        ],
        requiredFields: [
          {
            id: "frequency",
            label: "Hizmet Sıklığı",
            type: "choice",
            required: true,
            options: [
              { value: "once", label: "Tek seferlik" },
              { value: "weekly", label: "Haftalık" },
              { value: "biweekly", label: "15 günde bir" },
              { value: "monthly", label: "Aylık" },
            ],
          },
          {
            id: "unitCount",
            label: "Daire Sayısı",
            type: "stepper",
            min: 2,
            max: 120,
            step: 1,
            required: true,
          },
          {
            id: "floorCount",
            label: "Kat Sayısı",
            type: "stepper",
            min: 1,
            max: 40,
            step: 1,
            required: true,
          },
          {
            id: "hasElevator",
            label: "Asansör",
            type: "toggle",
            trueLabel: "Var",
            falseLabel: "Yok",
            defaultValue: true,
          },
          {
            id: "scope",
            label: "Temizlik Kapsamı",
            type: "chips",
            required: true,
            options: [
              { value: "staircase", label: "Merdiven & sahanlık" },
              { value: "entrance", label: "Giriş holü" },
              { value: "elevator", label: "Asansör içi" },
              { value: "windows", label: "Camlar" },
              { value: "garbage", label: "Çöp alanı" },
              { value: "parking", label: "Otopark" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "floorMaterial",
            label: "Zemin Tipi",
            type: "choice",
            options: [
              { value: "marble", label: "Mermer" },
              { value: "ceramic", label: "Seramik" },
              { value: "granite", label: "Granit" },
              { value: "epoxy", label: "Epoksi" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "extraServices",
            label: "Ek Hizmetler",
            type: "chips",
            options: [
              { value: "deep-clean", label: "Derin temizlik" },
              { value: "disinfection", label: "Dezenfeksiyon" },
              { value: "pressure-wash", label: "Basınçlı yıkama" },
              { value: "handrail", label: "Korkuluk parlatma" },
              { value: "storage", label: "Depo / sığınak" },
              { value: "garden", label: "Bahçe / teras" },
            ],
          },
          {
            id: "materialPreference",
            label: "Temizlik Malzemesi",
            type: "choice",
            options: [
              { value: "provider", label: "Malzeme CanadaWork profesyonelinden" },
              { value: "client", label: "Malzeme müşteriden" },
              { value: "eco", label: "Eko / hipoalerjenik ürünler" },
            ],
          },
          {
            id: "accessNotes",
            label: "Erişim & Kurallar",
            type: "chips",
            options: [
              { value: "key-drop", label: "Anahtar teslim" },
              { value: "caretaker", label: "Kapıcı / görevli var" },
              { value: "security", label: "Güvenlik / izin gerekiyor" },
              { value: "noise", label: "Gürültü kısıt saatleri" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "home-general",
    label: "Ev & Ofis Genel Temizlik",
    services: [
      "Ev Temizliği",
      "Boş Ev Temizliği",
      "Ofis Temizliği",
      "Dükkan Temizliği",
      "İnşaat Sonrası Temizlik",
      "Buharlı Ev Temizliği",
      "Bilgisayar Temizliği",
      "Kuru Temizleme",
    ],
    modules: [
      {
        id: "core",
        title: "Temel Bilgiler",
        presets: [
          {
            label: "1+1 Daire",
            suggestedValues: { roomCount: 1, bathCount: 1, occupancy: "occupied" },
          },
          {
            label: "3+1 Daire",
            suggestedValues: { roomCount: 3, bathCount: 2, occupancy: "occupied", scope: ["kitchen", "windows"] },
          },
          {
            label: "120 m² Ofis",
            suggestedValues: { areaSqm: 120, occupancy: "business", scope: ["desks", "meeting", "kitchen"] },
          },
        ],
        requiredFields: [
          {
            id: "measurementMode",
            label: "Alan ölçüsü",
            type: "choice",
            options: [
              { value: "area", label: "Metrekare (m²)" },
              { value: "rooms", label: "Oda + banyo sayısı" },
            ],
            required: true,
          },
          {
            id: "areaSqm",
            label: "Alan (m²)",
            type: "number",
            min: 30,
            max: 2000,
            step: 10,
            helperText: "Tahmini metrekare",
          },
          {
            id: "roomCount",
            label: "Oda sayısı",
            type: "stepper",
            min: 1,
            max: 10,
            step: 1,
          },
          {
            id: "bathCount",
            label: "Banyo sayısı",
            type: "stepper",
            min: 1,
            max: 4,
            step: 1,
          },
          {
            id: "occupancy",
            label: "Doluluk durumu",
            type: "choice",
            required: true,
            options: [
              { value: "vacant", label: "Boş" },
              { value: "occupied", label: "Yaşanıyor" },
              { value: "business", label: "Ofis / İşyeri" },
            ],
          },
          {
            id: "soilLevel",
            label: "Kirlilik seviyesi",
            type: "choice",
            required: true,
            options: [
              { value: "light", label: "Hafif" },
              { value: "medium", label: "Orta" },
              { value: "heavy", label: "Ağır / İnşaat sonrası" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "scope",
            label: "Ek alanlar",
            type: "chips",
            options: [
              { value: "windows", label: "Camlar" },
              { value: "kitchen", label: "Mutfak + beyaz eşya" },
              { value: "balcony", label: "Balkon / teras" },
              { value: "inside-cabinets", label: "Dolap içleri" },
              { value: "carpet", label: "Halı / koltuk temizliği" },
            ],
          },
          {
            id: "materialPreference",
            label: "Malzeme tercihi",
            type: "choice",
            options: [
              { value: "provider", label: "Malzeme profesyonelden" },
              { value: "client", label: "Malzeme müşteriden" },
              { value: "eco", label: "Ekolojik ürünler" },
            ],
          },
          {
            id: "petPresence",
            label: "Evcil hayvan var mı?",
            type: "toggle",
            trueLabel: "Var",
            falseLabel: "Yok",
          },
          {
            id: "additionalNotes",
            label: "Ek notlar",
            type: "textarea",
            placeholder: "Özel talimatlar, hassas yüzeyler vb.",
          },
        ],
      },
    ],
  },
  {
    id: "glass-facade",
    label: "Cam ve Cephe Temizliği",
    services: [
      "Cam Silme",
      "Cam Temizliği",
      "Ev Cam Silme",
      "Ev Cam Temizliği",
      "Mağaza Cam Temizliği",
      "Dış Cephe Cam Silme",
    ],
    modules: [
      {
        id: "core",
        title: "Cam Bilgileri",
        requiredFields: [
          {
            id: "paneCount",
            label: "Pencere adedi",
            type: "stepper",
            min: 1,
            max: 400,
            step: 1,
          },
          {
            id: "glassArea",
            label: "Toplam cam alanı (m²)",
            type: "number",
            min: 5,
            max: 2000,
            step: 5,
          },
          {
            id: "heightLevel",
            label: "Kat yüksekliği",
            type: "choice",
            required: true,
            options: [
              { value: "ground", label: "Zemin / 1. kat" },
              { value: "mid", label: "2-5 kat" },
              { value: "high", label: "6+ kat" },
            ],
          },
          {
            id: "accessType",
            label: "Erişim yöntemi",
            type: "choice",
            required: true,
            options: [
              { value: "inside", label: "İçeriden erişim" },
              { value: "ladder", label: "Merdiven" },
              { value: "lift", label: "Sepet / platform" },
              { value: "rope", label: "İple erişim (endüstriyel)" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "extraScope",
            label: "Ek seçenekler",
            type: "chips",
            options: [
              { value: "removal", label: "Sökme / takma" },
              { value: "screens", label: "Sineklik temizliği" },
              { value: "shopfront", label: "Vitrin camı" },
              { value: "frames", label: "Çerçeve / pervaz temizliği" },
              { value: "afterhours", label: "Mesai dışı çalışma" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "soft-surface",
    label: "Yumuşak Yüzey Temizliği",
    services: [
      "Koltuk Yıkama",
      "Evde Koltuk Yıkama",
      "Yatak Yıkama",
      "Halı Yıkama",
      "Ofis Halı Yıkama",
      "Yerinde Araç Koltuk Yıkama",
      "Stor Perde Yıkama",
    ],
    modules: [
      {
        id: "core",
        title: "Yüzey Bilgileri",
        requiredFields: [
          {
            id: "pieceCount",
            label: "Adet / parça sayısı",
            type: "stepper",
            min: 1,
            max: 50,
            step: 1,
            required: true,
          },
          {
            id: "materialType",
            label: "Kumaş / yüzey tipi",
            type: "choice",
            required: true,
            options: [
              { value: "fabric", label: "Kumaş" },
              { value: "leather", label: "Deri / suni deri" },
              { value: "carpet", label: "Halı" },
              { value: "curtain", label: "Perde" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "stainLevel",
            label: "Leke durumu",
            type: "choice",
            required: true,
            options: [
              { value: "light", label: "Hafif" },
              { value: "medium", label: "Orta" },
              { value: "heavy", label: "Yoğun / kurumuş" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "serviceMode",
            label: "Hizmet şekli",
            type: "choice",
            options: [
              { value: "on-site", label: "Yerinde" },
              { value: "pickup", label: "Al götür" },
            ],
          },
          {
            id: "dryingNeeded",
            label: "Kurutma desteği",
            type: "toggle",
            trueLabel: "Gerekli",
            falseLabel: "Gerekli değil",
          },
          {
            id: "extraTreatment",
            label: "Ek uygulamalar",
            type: "chips",
            options: [
              { value: "antiallergic", label: "Antialerjen" },
              { value: "antibacterial", label: "Antibakteriyel" },
              { value: "deodorize", label: "Koku giderme" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "stone-surface",
    label: "Taş & Zemin İşlemleri",
    services: ["Mermer Cilalama", "Mermer Silim"],
    modules: [
      {
        id: "core",
        title: "Yüzey Bilgileri",
        requiredFields: [
          {
            id: "areaSqm",
            label: "Alan (m²)",
            type: "number",
            min: 10,
            max: 2000,
            step: 5,
            required: true,
          },
          {
            id: "stoneType",
            label: "Taş cinsi",
            type: "choice",
            required: true,
            options: [
              { value: "marble", label: "Mermer" },
              { value: "granite", label: "Granit" },
              { value: "travertine", label: "Traverten" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "wearLevel",
            label: "Aşınma / çizik seviyesi",
            type: "choice",
            options: [
              { value: "light", label: "Hafif" },
              { value: "medium", label: "Orta" },
              { value: "heavy", label: "Yoğun" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "polishType",
            label: "Cila / işlem tercihi",
            type: "choice",
            options: [
              { value: "crystal", label: "Kristal cila" },
              { value: "wax", label: "Parafin bazlı" },
              { value: "matte", label: "Mat bitiş" },
            ],
          },
          {
            id: "areaType",
            label: "Alan türü",
            type: "chips",
            options: [
              { value: "lobby", label: "Lobi" },
              { value: "stairs", label: "Merdiven" },
              { value: "corridor", label: "Koridor" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "pest-control",
    label: "İlaçlama",
    services: [
      "İlaçlama",
      "Ev İlaçlama",
      "Haşere İlaçlama",
      "Hamam Böceği İlaçlama",
      "Kalorifer Böceği İlaçlama",
      "Pire İlaçlama",
      "Tahta Kurusu İlaçlama",
      "Gümüş Böceği İlaçlama",
      "Fare İlaçlama",
      "Böcek İlaçlama",
    ],
    modules: [
      {
        id: "core",
        title: "Haşere Bilgileri",
        requiredFields: [
          {
            id: "areaSqm",
            label: "Alan (m²) / oda sayısı",
            type: "number",
            min: 20,
            max: 5000,
            step: 10,
            required: true,
          },
          {
            id: "pestType",
            label: "Haşere türü",
            type: "choice",
            required: true,
            options: [
              { value: "cockroach", label: "Hamam böceği" },
              { value: "silverfish", label: "Gümüş böceği" },
              { value: "mice", label: "Fare" },
              { value: "bedbug", label: "Tahta kurusu" },
              { value: "mosquito", label: "Sivrisinek / uçan haşere" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "infestationLevel",
            label: "Yoğunluk",
            type: "choice",
            options: [
              { value: "light", label: "Az" },
              { value: "medium", label: "Orta" },
              { value: "heavy", label: "Çok" },
            ],
          },
          {
            id: "hasPets",
            label: "Evcil hayvan / çocuk var mı?",
            type: "toggle",
            trueLabel: "Var",
            falseLabel: "Yok",
          },
        ],
        optionalFields: [
          {
            id: "chemicalPreference",
            label: "Kimyasal tercihi",
            type: "choice",
            options: [
              { value: "organic", label: "Organik / doğal" },
              { value: "standard", label: "Standart kimyasal" },
            ],
          },
          {
            id: "followUp",
            label: "Takip ziyareti",
            type: "choice",
            options: [
              { value: "none", label: "Gerekli değil" },
              { value: "optional", label: "Opsiyonel" },
              { value: "mandatory", label: "Şart" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "heating-cleaning",
    label: "Tesisat & Isı Sistemleri",
    services: ["Kombi Petek Temizleme", "Petek Temizleme", "Petek Temizliği", "Su Deposu Temizliği"],
    modules: [
      {
        id: "core",
        title: "Sistem Bilgileri",
        requiredFields: [
          {
            id: "radiatorCount",
            label: "Petek / radyatör sayısı",
            type: "stepper",
            min: 1,
            max: 30,
            step: 1,
          },
          {
            id: "systemType",
            label: "Sistem türü",
            type: "choice",
            options: [
              { value: "individual", label: "Bireysel kombi" },
              { value: "central", label: "Merkezi sistem" },
            ],
          },
          {
            id: "hasDrain",
            label: "Su deşarj imkanı",
            type: "toggle",
            trueLabel: "Var",
            falseLabel: "Yok",
          },
        ],
        optionalFields: [
          {
            id: "chemicalPreference",
            label: "Temizlik kimyasalı",
            type: "choice",
            options: [
              { value: "standard", label: "Standart" },
              { value: "eco", label: "Eko / kokusuz" },
            ],
          },
          {
            id: "warranty",
            label: "Garanti süresi tercihi",
            type: "choice",
            options: [
              { value: "none", label: "Garanti gerekmiyor" },
              { value: "3month", label: "3 ay" },
              { value: "6month", label: "6 ay" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "home-assistance",
    label: "Ev İçi Yardımcı Hizmetler",
    services: ["Evde Ütü Hizmeti", "Evde Yemek Pişirme", "Yaprak Sarma Yapımı"],
    modules: [
      {
        id: "core",
        title: "Hizmet Bilgileri",
        requiredFields: [
          {
            id: "durationHours",
            label: "Süre (saat)",
            type: "number",
            min: 1,
            max: 12,
            step: 1,
          },
          {
            id: "menuType",
            label: "Menü / ürün türü",
            type: "text",
            placeholder: "Örn. Sağlıklı açık büfe, ev yemekleri",
            required: true,
          },
          {
            id: "materialsProvided",
            label: "Malzemeleri kim sağlar?",
            type: "choice",
            required: true,
            options: [
              { value: "client", label: "Müşteri sağlar" },
              { value: "provider", label: "Profesyonel getirir" },
              { value: "mixed", label: "Kısmen müşteri / profesyonel" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "dietNotes",
            label: "Diyet / alerjen bilgisi",
            type: "textarea",
            placeholder: "Glütensiz, vegan, fıstık alerjisi vb.",
          },
          {
            id: "equipmentStatus",
            label: "Mutfak ekipmanı durumu",
            type: "choice",
            options: [
              { value: "standard", label: "Standart ev mutfağı" },
              { value: "limited", label: "Kısıtlı ekipman" },
              { value: "professional", label: "Profesyonel ekipman" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "equipment-rental",
    label: "Cihaz & Ekipman",
    services: ["Halı Yıkama Makinesi Kiralama"],
    modules: [
      {
        id: "core",
        title: "Cihaz Bilgileri",
        requiredFields: [
          {
            id: "deviceCount",
            label: "Cihaz / ekipman adedi",
            type: "stepper",
            min: 1,
            max: 200,
            step: 1,
          },
          {
            id: "rentalDays",
            label: "Kiralama süresi / hizmet günü",
            type: "number",
            min: 1,
            max: 14,
            step: 1,
          },
        ],
        optionalFields: [
          {
            id: "chemicalIncluded",
            label: "Kimyasal dahil olsun mu?",
            type: "toggle",
            trueLabel: "Evet",
            falseLabel: "Hayır",
          },
          {
            id: "deposit",
            label: "Depozito bilgisi",
            type: "text",
            placeholder: "Varsa depozito tutarı veya koşullar",
          },
        ],
      },
    ],
  },
  {
    id: "dry-cleaning",
    label: "Kuru Temizleme",
    services: ["Kuru Temizleme"],
    modules: [
      {
        id: "core",
        title: "Parça Bilgileri",
        requiredFields: [
          {
            id: "itemType",
            label: "Parça türü",
            type: "choice",
            options: [
              { value: "clothing", label: "Kıyafet" },
              { value: "coat", label: "Mont / kaban" },
              { value: "dress", label: "Elbise" },
              { value: "carpet", label: "HalI" },
              { value: "other", label: "Diğer" },
            ],
            required: true,
          },
          {
            id: "itemCount",
            label: "Parça adedi",
            type: "stepper",
            min: 1,
            max: 40,
            step: 1,
            required: true,
          },
        ],
        optionalFields: [
          {
            id: "stainTreatment",
            label: "Leke işlemi",
            type: "toggle",
            trueLabel: "Gerekiyor",
            falseLabel: "Gerekmiyor",
          },
          {
            id: "expressService",
            label: "Hızlı servis",
            type: "choice",
            options: [
              { value: "standard", label: "Standart teslim" },
              { value: "express24", label: "24 saat" },
              { value: "express48", label: "48 saat" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "renovation",
    label: "Tadilat & Yenileme",
    services: RENOVATION_SERVICE_NAMES.filter((service) => !OUTDOOR_SERVICE_NAMES.includes(service)),
    modules: [
      {
        id: "scope",
        title: "Proje Bilgileri",
        requiredFields: [
          {
            id: "projectType",
            label: "Proje türü",
            type: "choice",
            required: true,
            options: [
              { value: "kitchen", label: "Mutfak" },
              { value: "bathroom", label: "Banyo" },
              { value: "flooring", label: "Zemin" },
              { value: "painting", label: "Boya / Dekorasyon" },
              { value: "roof", label: "Çatı" },
              { value: "whole", label: "Tüm ev / işletme" },
            ],
          },
          {
            id: "areaSize",
            label: "Alan büyüklüğü (m²)",
            type: "number",
            min: 10,
            max: 800,
            step: 5,
            required: true,
          },
          {
            id: "timeline",
            label: "İstenen tamamlanma süresi",
            type: "choice",
            required: true,
            options: [
              { value: "urgent", label: "1 ay içinde" },
              { value: "midterm", label: "1-3 ay" },
              { value: "flexible", label: "Esnek / planlanacak" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "currentState",
            label: "Mevcut durum",
            type: "choice",
            options: [
              { value: "occupied", label: "Yaşanan alan" },
              { value: "vacant", label: "Boş alan" },
              { value: "under-construction", label: "İnşaat halinde" },
            ],
          },
          {
            id: "materialsProvided",
            label: "Malzemeleri kim sağlar?",
            type: "choice",
            options: [
              { value: "contractor", label: "Tüm malzeme firma tarafından" },
              { value: "client", label: "Malzemeyi ben alacağım" },
              { value: "mixed", label: "Kısmen ben, kısmen firma" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "outdoor",
    label: "Bahçe & Dış Mekan Hizmetleri",
    services: OUTDOOR_SERVICE_NAMES,
    modules: [
      {
        id: "outdoor-scope",
        title: "Dış Mekan Detayları",
        requiredFields: [
          {
            id: "outdoorCategory",
            label: "Hizmet türü",
            type: "choice",
            required: true,
            options: [
              { value: "tree-care", label: "Ağaç bakımı / kesimi" },
              { value: "landscape", label: "Peyzaj / bahçe düzenleme" },
              { value: "lawn", label: "Çim bakımı" },
              { value: "structure", label: "Pergola / gölgelik / çit" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "areaSize",
            label: "Alan büyüklüğü (m²)",
            type: "number",
            min: 0,
            step: 5,
          },
          {
            id: "treeCount",
            label: "Ağaç / bitki sayısı",
            type: "stepper",
            min: 0,
            max: 200,
            step: 1,
          },
        ],
        optionalFields: [
          {
            id: "access",
            label: "Araç ve ekipman erişimi",
            type: "choice",
            options: [
              { value: "easy", label: "Kolay (araç girebilir)" },
              { value: "medium", label: "Kısmi erişim" },
              { value: "difficult", label: "Zor / dar alan" },
            ],
          },
          {
            id: "debrisRemoval",
            label: "Çıkan atıklar taşınsın mı?",
            type: "toggle",
            trueLabel: "Evet, firma taşısın",
            falseLabel: "Hayır, ben hallederim",
          },
          {
            id: "safetyNotes",
            label: "Güvenlik notları",
            type: "textarea",
            placeholder: "Elektrik hatları, komşu binalar, izinler vb.",
          },
        ],
      },
    ],
  },
  {
    id: "moving",
    label: "Nakliyat & Taşıma",
    services: [
      "Evden Eve Nakliyat",
      "Ofis Taşıma",
      "Depolama",
      "Asansörlü Nakliyat",
      "Asansörlü Taşıma",
      "Şehirler arası Nakliyat",
      "Şehirler arası Eşya Taşıma",
      "Şehir İçi Nakliye",
      "Ev İçi Eşya Taşıma",
      "Ev Taşıma",
      "Eşya Taşıma",
      "Eşya Depolama",
      "Ev Eşyası Depolama",
      "Çeyiz Taşıma",
      "Bulaşık Makinesi Taşıma",
      "Çamaşır Makinesi Taşıma",
      "Buzdolabı Taşıma",
      "Koltuk Taşıma",
      "Yatak Taşıma",
      "Hamal",
      "Çöp Taşıma",
    ],
    modules: [
      {
        id: "moving-scope",
        title: "Taşınma Bilgileri",
        requiredFields: [
          {
            id: "moveType",
            label: "Taşınma tipi",
            type: "choice",
            required: true,
            options: [
              { value: "apartment", label: "Apartman dairesi" },
              { value: "house", label: "Müstakil ev" },
              { value: "office", label: "Ofis / işletme" },
              { value: "storage", label: "Depolama / parça eşya" },
            ],
          },
          {
            id: "rooms",
            label: "Oda sayısı",
            type: "stepper",
            min: 1,
            max: 10,
            step: 1,
            required: true,
          },
          {
            id: "hasElevator",
            label: "Asansör / taşıma kolaylığı",
            type: "toggle",
            trueLabel: "Var",
            falseLabel: "Yok",
          },
        ],
        optionalFields: [
          {
            id: "packaging",
            label: "Paketleme ihtiyacı",
            type: "chips",
            options: [
              { value: "packing", label: "Eşyaların paketlenmesi" },
              { value: "disassembly", label: "Mobilya demontaj" },
              { value: "assembly", label: "Kurulum / montaj" },
              { value: "storage", label: "Depolama hizmeti" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "plumbing",
    label: "Su Tesisatı & Kaçak",
    services: [
      "Su Tesisatı Tamiri",
      "Su Kaçağı Tespiti",
      "Alt Kata Su Sızması Tamiri",
      "Gider Açma",
      "Kanalizasyon Açma",
      "Bina Su Tesisatı Döşeme",
      "Doğalgaz Kaçağı Tespiti",
      "Doğalgaz Ocak Bağlatma",
      "Tuvalet Taşması",
      "Gömme Rezervuar Montajı",
      "Gömme Rezervuar Tamiri",
    ],
    modules: [
      {
        id: "plumbing-scope",
        title: "Tesisat Bilgileri",
        requiredFields: [
          {
            id: "issueType",
            label: "Sorun türü",
            type: "choice",
            required: true,
            options: [
              { value: "leak", label: "Su kaçağı" },
              { value: "clog", label: "Tıkanıklık" },
              { value: "installation", label: "Montaj / kurulum" },
              { value: "gas", label: "Doğalgaz" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "location",
            label: "Sorun nerede?",
            type: "text",
            placeholder: "Örn. banyo lavabosu, mutfak, kombi",
            required: true,
          },
          {
            id: "urgency",
            label: "Öncelik",
            type: "choice",
            required: true,
            options: [
              { value: "immediate", label: "Acil" },
              { value: "soon", label: "1-2 gün" },
              { value: "flexible", label: "Esnek" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "hasValve",
            label: "Vanalar kapatıldı mı?",
            type: "toggle",
            trueLabel: "Evet",
            falseLabel: "Hayır",
          },
          {
            id: "plumbingNotes",
            label: "Notlar",
            type: "textarea",
            placeholder: "Ek bilgiler, erişim notları vb.",
          },
        ],
      },
    ],
  },
  {
    id: "installation",
    label: "Montaj & Usta Hizmetleri",
    services: [
      "Avize Montaj",
      "Aynacı",
      "Dolap Montajı",
      "Dolap Sökme Takma",
      "Duşakabin Montajı",
      "Duşakabin Tamiri",
      "Duşakabin Cam Değişimi",
      "Duvara Raf Montajı",
      "Ankastre Ocak Mermer Kesimi",
      "IKEA Montaj",
      "Led Panel Montajı",
      "Amerikan Panel Kapı Montajı",
      "Ahşap Kapı Montajı",
      "Ahşap Kapı Tamiri",
      "PVC Kapı Tamiri",
      "Çelik Kapı Montajı",
      "Çelik Kapı Tamiri",
      "Gömme Rezervuar Montajı",
      "Dolap Kurulumu",
      "Kapı Camı Değişimi",
      "Camcı",
      "Stor Perde Motor Tamiri",
      "Baza Tamiri",
      "Dolap Sökme Takma",
      "Led Panel Montajı",
      "Çanak Anten Kurulumu",
      "Aynacı",
    ],
    modules: [
      {
        id: "installation-scope",
        title: "Montaj Detayları",
        requiredFields: [
          {
            id: "installationType",
            label: "Montaj türü",
            type: "text",
            required: true,
            placeholder: "Örn. avize montajı, duşakabin kurulumu",
          },
          {
            id: "quantity",
            label: "Adet",
            type: "stepper",
            min: 1,
            max: 20,
            step: 1,
            required: true,
          },
          {
            id: "locationNotes",
            label: "Montaj yeri",
            type: "text",
            placeholder: "Adres veya iç lokasyon",
          },
        ],
        optionalFields: [
          {
            id: "hardwareProvided",
            label: "Malzeme / aksesuar",
            type: "choice",
            options: [
              { value: "provided", label: "Malzeme hazır" },
              { value: "need", label: "Temin edilmesi gerekiyor" },
            ],
          },
          {
            id: "installationNotes",
            label: "Notlar",
            type: "textarea",
            placeholder: "Örn. tavan yüksekliği, mevcut altyapı",
          },
        ],
      },
    ],
  },
  {
    id: "electronics",
    label: "Elektronik & Bilgisayar",
    services: [
      "Bilgisayar Tamiri",
      "Bilgisayar Format Atma",
      "Bilgisayarcı",
      "Laptop Tamiri",
      "Masaüstü Bilgisayar Tamiri",
      "Notebook Tamiri",
      "Harddisk Veri Kurtarma",
      "Harici Harddisk Veri Kurtarma",
      "Fan Temizliği ve Termal Macun Değişimi",
      "Modem Kurulumu",
      "Router Kurulumu",
      "WiFi Çekim Güçlendirici",
      "Apple Servis",
      "iPhone Servisi",
      "iPhone Ekran Değişimi",
      "iPhone Batarya Değişimi",
      "iPhone Tamiri",
      "Televizyon Tamiri",
      "Televizyon Kurulum",
      "Ankastre Ocak Mermer Kesimi",
    ],
    modules: [
      {
        id: "electronics-scope",
        title: "Cihaz Bilgileri",
        requiredFields: [
          {
            id: "deviceType",
            label: "Cihaz türü",
            type: "choice",
            required: true,
            options: [
              { value: "laptop", label: "Laptop / notebook" },
              { value: "desktop", label: "Masaüstü" },
              { value: "phone", label: "Telefon / tablet" },
              { value: "tv", label: "TV" },
              { value: "network", label: "Modem / ağ" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "brandModel",
            label: "Marka / model",
            type: "text",
            placeholder: "Örn. Apple MacBook Pro, iPhone 12",
          },
          {
            id: "issue",
            label: "Sorun / ihtiyaç",
            type: "textarea",
            required: true,
            placeholder: "Yaşadığınız problemi kısaca anlatın",
          },
        ],
        optionalFields: [
          {
            id: "hasBackup",
            label: "Yedekleme durumu",
            type: "toggle",
            trueLabel: "Veriler yedeklendi",
            falseLabel: "Yedek yok",
          },
          {
            id: "electronicsNotes",
            label: "Ek notlar",
            type: "textarea",
            placeholder: "Örn. önce yapılan işlemler, aksesuarlar",
          },
        ],
      },
    ],
  },
  {
    id: "security",
    label: "Güvenlik & Alarm",
    services: [
      "Alarm Sistemleri",
      "Alarm Güvenlik Kamera",
      "Güvenlik Kamera Sistemleri",
      "Güvenlik Kamera Montajı",
      "Kamera Sistemleri",
      "Kamera Tamiri",
      "Video Kamera Montajı",
      "Görüntülü Diafon",
      "Diafon Sistemleri",
      "Zil Tesisatı",
      "Otomasyon Sistemleri",
    ],
    modules: [
      {
        id: "security-scope",
        title: "Sistem Bilgileri",
        requiredFields: [
          {
            id: "securityType",
            label: "Hizmet türü",
            type: "choice",
            required: true,
            options: [
              { value: "camera", label: "Kamera" },
              { value: "alarm", label: "Alarm" },
              { value: "intercom", label: "Diafon / zil" },
              { value: "automation", label: "Otomasyon" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "installationArea",
            label: "Kurulum yapılacak alan",
            type: "text",
            placeholder: "Örn. daire, dükkan, site",
          },
          {
            id: "deviceCount",
            label: "Cihaz sayısı",
            type: "stepper",
            min: 1,
            max: 50,
            step: 1,
          },
        ],
        optionalFields: [
          {
            id: "remoteMonitoring",
            label: "Uzaktan izleme",
            type: "toggle",
            trueLabel: "Evet",
            falseLabel: "Hayır",
          },
          {
            id: "securityNotes",
            label: "Notlar",
            type: "textarea",
            placeholder: "Örn. mevcut sistem, özel talepler",
          },
        ],
      },
    ],
  },
  {
    id: "locksmith",
    label: "Çilingir & Kapı Hizmetleri",
    services: [
      "Çilingir",
      "Çilingir Kapı Açma",
      "Çelik Kapı Kilit Değiştirme",
      "Kapı Kilidi Değiştirme",
      "Kapı Camı Değişimi",
    ],
    modules: [
      {
        id: "locksmith-scope",
        title: "Çilingir Bilgileri",
        requiredFields: [
          {
            id: "lockServiceType",
            label: "Hizmet türü",
            type: "choice",
            required: true,
            options: [
              { value: "emergency", label: "Acil kapı açma" },
              { value: "lock-change", label: "Kilit değişimi" },
              { value: "installation", label: "Kilit montajı" },
            ],
          },
          {
            id: "urgency",
            label: "Acil durum",
            type: "choice",
            required: true,
            options: [
              { value: "now", label: "Hemen" },
              { value: "same-day", label: "Bugün içinde" },
              { value: "flexible", label: "Esnek" },
            ],
          },
          {
            id: "lockLocation",
            label: "Lokasyon",
            type: "text",
            placeholder: "Adres / mahalle",
            required: true,
          },
        ],
        optionalFields: [
          {
            id: "doorType",
            label: "Kapı tipi",
            type: "choice",
            options: [
              { value: "steel", label: "Çelik kapı" },
              { value: "wood", label: "Ahşap kapı" },
              { value: "pvc", label: "PVC" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "locksmithNotes",
            label: "Notlar",
            type: "textarea",
            placeholder: "Örn. mevcut kilit marka/model",
          },
        ],
      },
    ],
  },
  {
    id: "vehicle-transport",
    label: "Araç & Ekipman Taşıma",
    services: [
      "Araç Taşıma",
      "Şehirler Arası Araç Taşıma",
      "Uluslararası Nakliyat",
      "Uluslararası Evden Eve Nakliyat",
      "Uluslararası Ev Taşıma",
      "Karavan Çekme",
      "Tekne Taşıma",
      "Motosiklet Taşıma",
      "Motosiklet Nakliye",
      "Motosiklet Çekici",
      "Motosiklet Taşıma",
      "Motosiklet Çekici",
      "Oto Çekici",
      "Oto Kurtarma",
      "Doblo Nakliye",
      "Minivan Nakliye",
      "Pikap Nakliye",
      "Kamyonet Nakliye",
      "Kamyonet Kiralama",
      "Şoförsüz Kiralık Kamyonet",
      "Panelvan Nakliye",
      "Karavan Çekme",
      "Vito Kiralama",
      "Minibüs Kiralama",
      "Otobüs Kiralama",
    ],
    modules: [
      {
        id: "vehicle-info",
        title: "Taşınacak Araç Bilgileri",
        requiredFields: [
          {
            id: "vehicleType",
            label: "Araç türü",
            type: "choice",
            required: true,
            options: [
              { value: "car", label: "Otomobil" },
              { value: "motorcycle", label: "Motosiklet" },
              { value: "van", label: "Minivan / panelvan" },
              { value: "truck", label: "Kamyonet / kamyon" },
              { value: "boat", label: "Tekne / deniz taşıtı" },
              { value: "caravan", label: "Karavan" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "vehicleCondition",
            label: "Araç çalışır durumda mı?",
            type: "toggle",
            trueLabel: "Evet",
            falseLabel: "Hayır",
          },
          {
            id: "pickupLocation",
            label: "Alım lokasyonu",
            type: "text",
            placeholder: "Şehir / adres",
            required: true,
          },
          {
            id: "deliveryLocation",
            label: "Teslim lokasyonu",
            type: "text",
            placeholder: "Şehir / adres",
            required: true,
          },
        ],
        optionalFields: [
          {
            id: "transportDate",
            label: "Planlanan tarih",
            type: "date",
          },
          {
            id: "additionalNotes",
            label: "Notlar",
            type: "textarea",
            placeholder: "Özel talimatlar, araç boyutları vb.",
          },
        ],
      },
    ],
  },
  {
    id: "courier-delivery",
    label: "Kurye & Teslimat",
    services: [
      "Kurye",
      "Kurye Çağır",
      "Moto Kurye",
      "Koli Taşıma",
      "Ambar Kargo",
      "Yurtdışı Kargo",
      "Yurtdışına Ev Taşıma",
      "Şehir İçi Nakliye",
      "Şehirler Arası Yük Taşıma",
      "Şehirler Arası Nakliye",
      "Şehirler Arası Eşya Taşıma",
      "Yük Taşıma",
      "Paletli Yük Taşıma",
      "Pikap Nakliye",
      "Kamyonet Nakliye",
      "Panelvan Nakliye",
      "Doblo Nakliye",
    ],
    modules: [
      {
        id: "delivery-scope",
        title: "Gönderi Bilgileri",
        requiredFields: [
          {
            id: "deliveryType",
            label: "Gönderi türü",
            type: "choice",
            required: true,
            options: [
              { value: "documents", label: "Evrak / doküman" },
              { value: "parcel", label: "Paket / koli" },
              { value: "freight", label: "Yük / palet" },
              { value: "special", label: "Özel eşya" },
            ],
          },
          {
            id: "pickupArea",
            label: "Alım noktası",
            type: "text",
            required: true,
            placeholder: "Şehir veya ilçe",
          },
          {
            id: "deliveryArea",
            label: "Teslim noktası",
            type: "text",
            required: true,
            placeholder: "Şehir veya ilçe",
          },
          {
            id: "deliveryUrgency",
            label: "Teslimat süresi",
            type: "choice",
            required: true,
            options: [
              { value: "express", label: "Acil / aynı gün" },
              { value: "standard", label: "1-3 gün" },
              { value: "flexible", label: "Esnek" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "packageWeight",
            label: "Tahmini ağırlık (kg)",
            type: "number",
            min: 0,
          },
          {
            id: "fragile",
            label: "Kırılacak eşya",
            type: "toggle",
            trueLabel: "Evet",
            falseLabel: "Hayır",
          },
          {
            id: "deliveryNotes",
            label: "Teslimat notları",
            type: "textarea",
            placeholder: "Özel talimatlar, çalışma saatleri vb.",
          },
        ],
      },
    ],
  },
  {
    id: "freight-transport",
    label: "Ticari & Lojistik",
    services: [
      "Yük Taşıma",
      "Paletli Yük Taşıma",
      "Şehirler Arası Yük Taşıma",
      "Uluslararası Nakliyat",
      "Uluslararası Ev Taşıma",
      "Uluslararası Evden Eve Nakliyat",
      "Uluslararası Ev Taşıma",
      "Yurtdışına Ev Taşıma",
      "Depo Kiralama",
      "Ev Eşyası Depolama",
      "Eşya Depolama",
      "Yurtdışı Kargo",
      "Transfer",
    ],
    modules: [
      {
        id: "freight-scope",
        title: "Yük Detayları",
        requiredFields: [
          {
            id: "freightType",
            label: "Yük türü",
            type: "choice",
            required: true,
            options: [
              { value: "household", label: "Ev eşyası" },
              { value: "commercial", label: "Ticari yük" },
              { value: "industrial", label: "Endüstriyel" },
              { value: "international", label: "Uluslararası taşıma" },
            ],
          },
          {
            id: "origin",
            label: "Çıkış noktası",
            type: "text",
            required: true,
            placeholder: "Şehir / ülke",
          },
          {
            id: "destination",
            label: "Varış noktası",
            type: "text",
            required: true,
            placeholder: "Şehir / ülke",
          },
        ],
        optionalFields: [
          {
            id: "palletCount",
            label: "Paket / palet adedi",
            type: "stepper",
            min: 1,
            max: 200,
            step: 1,
          },
          {
            id: "totalWeight",
            label: "Toplam ağırlık (kg)",
            type: "number",
            min: 0,
          },
          {
            id: "equipment",
            label: "Gerekli ekipman",
            type: "chips",
            options: [
              { value: "lift", label: "Lift / asansör" },
              { value: "crane", label: "Vinç" },
              { value: "packing", label: "Paketleme" },
              { value: "customs", label: "Gümrük desteği" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "storage-services",
    label: "Depolama & Kiralama",
    services: [
      "Depo Kiralama",
      "Eşya Depolama",
      "Ev Eşyası Depolama",
      "Evden Eve Nakliyat",
    ],
    modules: [
      {
        id: "storage-scope",
        title: "Depolama Bilgileri",
        requiredFields: [
          {
            id: "storageDuration",
            label: "Depolama süresi",
            type: "choice",
            required: true,
            options: [
              { value: "short", label: "1 aydan kısa" },
              { value: "medium", label: "1-6 ay" },
              { value: "long", label: "6 aydan uzun" },
            ],
          },
          {
            id: "storageType",
            label: "Depolama türü",
            type: "choice",
            required: true,
            options: [
              { value: "household", label: "Ev eşyası" },
              { value: "commercial", label: "Ticari" },
              { value: "documents", label: "Evrak / özel" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "storageLocation",
            label: "Tercih ettiğiniz bölge",
            type: "text",
            placeholder: "Şehir / semt",
          },
          {
            id: "storageNotes",
            label: "Notlar",
            type: "textarea",
            placeholder: "Özel koşullar, erişim talebi vb.",
          },
        ],
      },
    ],
  },
  {
    id: "pet-transport",
    label: "Evcil Hayvan Taşıma",
    services: [
      "Pet Taksi",
      "Kedi Taşıma",
      "Köpek Taşıma",
    ],
    modules: [
      {
        id: "pet-info",
        title: "Evcil Hayvan Bilgileri",
        requiredFields: [
          {
            id: "petType",
            label: "Hayvan türü",
            type: "choice",
            required: true,
            options: [
              { value: "cat", label: "Kedi" },
              { value: "dog", label: "Köpek" },
              { value: "bird", label: "Kuş" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "petCount",
            label: "Adet",
            type: "stepper",
            min: 1,
            max: 5,
            step: 1,
            required: true,
          },
          {
            id: "petPickup",
            label: "Alım noktası",
            type: "text",
            required: true,
            placeholder: "Şehir / adres",
          },
          {
            id: "petDelivery",
            label: "Teslim noktası",
            type: "text",
            required: true,
            placeholder: "Şehir / adres",
          },
        ],
        optionalFields: [
          {
            id: "requiresCarrier",
            label: "Taşıma çantası gerekiyor mu?",
            type: "toggle",
            trueLabel: "Evet",
            falseLabel: "Hayır",
          },
          {
            id: "petNotes",
            label: "Notlar",
            type: "textarea",
            placeholder: "Sağlık durumu, özel talepler vb.",
          },
        ],
      },
    ],
  },
  {
    id: "passenger-transfer",
    label: "Transfer & Şoför Hizmetleri",
    services: [
      "Havaalanı Transfer",
      "Vip Transfer",
      "Personel Servisi",
      "Düğün Servisi",
      "Düğün Servis Kiralama",
      "Şehirler Arası Taksi",
      "Taksi",
      "Özel Şoför",
      "Şöförlü Araç Kiralama",
      "Özel Ambulans",
      "Transfer",
      "Minibüs Kiralama",
      "Vito Kiralama",
      "Otobüs Kiralama",
      "Havaalanı Transfer",
      "Vip Transfer",
      "Havaalanı Transfer",
    ],
    modules: [
      {
        id: "transfer-scope",
        title: "Transfer Bilgileri",
        requiredFields: [
          {
            id: "transferType",
            label: "Hizmet türü",
            type: "choice",
            required: true,
            options: [
              { value: "airport", label: "Havaalanı transfer" },
              { value: "corporate", label: "Kurumsal / personel" },
              { value: "event", label: "Etkinlik / düğün" },
              { value: "vip", label: "VIP / özel" },
            ],
          },
          {
            id: "passengerCount",
            label: "Yolcu sayısı",
            type: "stepper",
            min: 1,
            max: 60,
            step: 1,
            required: true,
          },
          {
            id: "transferDate",
            label: "Tarih",
            type: "date",
            required: true,
          },
        ],
        optionalFields: [
          {
            id: "vehiclePreference",
            label: "Araç tercihi",
            type: "choice",
            options: [
              { value: "sedan", label: "Sedan" },
              { value: "van", label: "Minivan" },
              { value: "bus", label: "Otobüs" },
              { value: "luxury", label: "Lüks / VIP" },
            ],
          },
          {
            id: "transferNotes",
            label: "Notlar",
            type: "textarea",
            placeholder: "Uçuş bilgisi, özel talepler vb.",
          },
        ],
      },
    ],
  },
  {
    id: "repair",
    label: "Tamir & Teknik Servis",
    services: [
      "Elektrikçi",
      "Su Tesisatçısı",
      "Kombi Servisi",
      "Beyaz Eşya Tamiri",
      "Klima Bakımı",
    ],
    modules: [
      {
        id: "repair-scope",
        title: "Arıza Bilgileri",
        requiredFields: [
          {
            id: "systemType",
            label: "Sistem / cihaz tipi",
            type: "choice",
            required: true,
            options: [
              { value: "electrical", label: "Elektrik" },
              { value: "plumbing", label: "Su tesisatı" },
              { value: "heating", label: "Isıtma / kombi" },
              { value: "appliance", label: "Beyaz eşya" },
              { value: "cooling", label: "Klima / soğutma" },
            ],
          },
          {
            id: "urgency",
            label: "Öncelik durumu",
            type: "choice",
            required: true,
            options: [
              { value: "urgent", label: "Acil (aynı gün)" },
              { value: "soon", label: "1-3 gün içinde" },
              { value: "flexible", label: "Esnek" },
            ],
          },
          {
            id: "issueDescription",
            label: "Sorun tarifi",
            type: "textarea",
            required: true,
            placeholder: "Örn. Kombi su kaçırıyor, çamaşır makinesi çalışmıyor...",
          },
        ],
        optionalFields: [
          {
            id: "brand",
            label: "Marka / model",
            type: "text",
            placeholder: "Örn. Bosch, Arçelik",
          },
        ],
      },
    ],
  },
  {
    id: "education",
    label: "Özel Ders & Eğitim",
    services: [
      "İlkokul Özel Ders",
      "Lise Matematik",
      "Dil Kursu",
      "Online Özel Ders",
      "Sınav Hazırlık",
    ],
    modules: [
      {
        id: "lesson-scope",
        title: "Ders Bilgileri",
        requiredFields: [
          {
            id: "subject",
            label: "Ders konusu",
            type: "choice",
            required: true,
            options: [
              { value: "math", label: "Matematik" },
              { value: "science", label: "Fen / bilim" },
              { value: "language", label: "Dil" },
              { value: "exam", label: "Sınav hazırlık" },
              { value: "other", label: "Diğer" },
            ],
          },
          {
            id: "level",
            label: "Seviye",
            type: "choice",
            required: true,
            options: [
              { value: "primary", label: "İlkokul" },
              { value: "secondary", label: "Ortaokul / lise" },
              { value: "university", label: "Üniversite" },
              { value: "adult", label: "Yetişkin" },
            ],
          },
          {
            id: "lessonMode",
            label: "Ders şekli",
            type: "choice",
            required: true,
            options: [
              { value: "in-person", label: "Yüz yüze" },
              { value: "online", label: "Online" },
              { value: "hybrid", label: "Hibrit" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "sessionFrequency",
            label: "Ders sıklığı",
            type: "choice",
            options: [
              { value: "once", label: "Tek seferlik" },
              { value: "weekly", label: "Haftalık" },
              { value: "custom", label: "İhtiyaca göre" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "event",
    label: "Organizasyon & Etkinlik",
    services: [
      "Düğün Organizasyonu",
      "Kurumsal Etkinlik",
      "Doğum Günü",
      "Catering Hizmeti",
      "Fotoğraf & Video",
    ],
    modules: [
      {
        id: "event-scope",
        title: "Etkinlik Bilgileri",
        requiredFields: [
          {
            id: "eventType",
            label: "Etkinlik türü",
            type: "choice",
            required: true,
            options: [
              { value: "wedding", label: "Düğün" },
              { value: "corporate", label: "Kurumsal" },
              { value: "party", label: "Parti / özel gün" },
              { value: "catering", label: "Catering" },
              { value: "photo", label: "Fotoğraf / video" },
            ],
          },
          {
            id: "guestCount",
            label: "Yaklaşık misafir sayısı",
            type: "stepper",
            min: 10,
            max: 2000,
            step: 10,
            required: true,
          },
          {
            id: "eventDateFlex",
            label: "Tarih esnekliği",
            type: "choice",
            required: true,
            options: [
              { value: "fixed", label: "Kesin tarih" },
              { value: "flexible", label: "Esnek tarih aralığı" },
              { value: "undecided", label: "Tarih belirlenmedi" },
            ],
          },
        ],
        optionalFields: [
          {
            id: "servicesNeeded",
            label: "Hizmet ihtiyaçları",
            type: "chips",
            options: [
              { value: "venue", label: "Mekan" },
              { value: "catering", label: "Yiyecek / içecek" },
              { value: "music", label: "Müzik / DJ" },
              { value: "decor", label: "Dekorasyon" },
              { value: "photo", label: "Fotoğraf / video" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "other",
    label: "Diğer Hizmetler",
    services: [
      "Danışmanlık",
      "Dijital Hizmetler",
      "Özel Proje",
      "Destek Talebi",
    ],
    modules: [
      {
        id: "other-scope",
        title: "Talep Bilgileri",
        requiredFields: [
          {
            id: "category",
            label: "Hizmet kategorisi",
            type: "text",
            required: true,
            placeholder: "Örn. danışmanlık, dijital hizmet...",
          },
          {
            id: "description",
            label: "Talep açıklaması",
            type: "textarea",
            required: true,
            placeholder: "İhtiyacınızı kısaca anlatın",
          },
        ],
        optionalFields: [
          {
            id: "timeline",
            label: "Zaman planı",
            type: "choice",
            options: [
              { value: "urgent", label: "1 hafta içinde" },
              { value: "short", label: "1 ay içinde" },
              { value: "long", label: "Daha uzun vadeli" },
            ],
          },
        ],
      },
    ],
  },
];

export function findGroupByService(serviceName: string) {
  return SERVICE_GROUP_SCHEMAS.find((group) => group.services.includes(serviceName));
}

