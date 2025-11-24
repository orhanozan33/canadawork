export type RawOption = {
  value: string;
  label: string;
};

export type OptionSetMap = Record<string, RawOption[]>;

export const OPTION_SETS: OptionSetMap = {
  mekan_turu: [
    { value: "konut", label: "Residential" },
    { value: "ticari", label: "Commercial" },
    { value: "santiye", label: "Construction Site" },
    { value: "diger", label: "Other" },
  ],
  gunler: [
    { value: "hafta_ici", label: "Weekdays" },
    { value: "hafta_sonu", label: "Weekend" },
  ],
  saat_araliklari: [
    { value: "09_12", label: "09:00-12:00" },
    { value: "12_17", label: "12:00-17:00" },
    { value: "17_20", label: "17:00-20:00" },
  ],
  baslama_hedefi: [
    { value: "acil_48s", label: "Urgent (48 hours)" },
    { value: "3_7_gun", label: "3-7 days" },
    { value: "2_4_hafta", label: "2-4 weeks" },
    { value: "esnek", label: "Flexible" },
  ],
  butce_araligi: [
    { value: "0_25k", label: "0-25.000 ₺" },
    { value: "25_75k", label: "25.000-75.000 ₺" },
    { value: "75_200k", label: "75.000-200.000 ₺" },
    { value: "200k_plus", label: "200.000+ ₺" },
    { value: "bilmiyorum", label: "I don't know" },
  ],
  odeme_yontemi: [
    { value: "nakit", label: "Cash" },
    { value: "eft_havale", label: "Wire Transfer/EFT" },
    { value: "kredi_karti", label: "Credit Card" },
    { value: "faturali", label: "Invoiced" },
  ],
  ev_bolumleri: [
    { value: "salon", label: "Living Room" },
    { value: "mutfak", label: "Kitchen" },
    { value: "banyo", label: "Bathroom" },
    { value: "wc", label: "WC" },
    { value: "yatak_odasi", label: "Bedroom" },
    { value: "cocuk_odasi", label: "Children's Room" },
    { value: "hol_koridor", label: "Hallway/Corridor" },
    { value: "balkon_teras", label: "Balcony/Terrace" },
    { value: "dis_cephe", label: "Exterior" },
    { value: "diger", label: "Other" },
  ],
  ev_is_kalemi: [
    { value: "boya", label: "Paint" },
    { value: "alcipan", label: "Drywall/Partition" },
    { value: "asma_tavan", label: "Suspended Ceiling" },
    { value: "zemin_kaplama", label: "Flooring" },
    { value: "mutfak", label: "Kitchen" },
    { value: "banyo", label: "Bathroom" },
    { value: "kapi_pencere", label: "Door/Window" },
    { value: "elektrik_mekanik", label: "Electrical/Mechanical" },
    { value: "yalitim", label: "Insulation" },
    { value: "diger", label: "Other" },
  ],
  evrak_izin: [
    { value: "var", label: "Yes" },
    { value: "yok", label: "No" },
    { value: "emin_degilim", label: "Not sure" },
  ],
};

export type RawCondition = {
  field: string;
  operator?: "equals" | "includes";
  value?: string;
  equals?: string;
};

export type RawConditionGroup = {
  any?: RawCondition[];
  all?: RawCondition[];
};

export type ModuleFieldDefinition = {
  id: string;
  label: string;
  type: "text" | "textarea" | "number" | "select" | "multiselect" | "checkbox" | "radio";
  required?: boolean;
  options?: RawOption[];
  optionsRef?: keyof typeof OPTION_SETS;
  min?: number;
  max?: number;
  placeholder?: string;
  visibleWhen?: RawConditionGroup;
};

export type ModuleDefinition = {
  label: string;
  fields: ModuleFieldDefinition[];
};

export const MODULE_DEFINITIONS: Record<string, ModuleDefinition> = {
  tasarim_proje: {
    label: "Design / Project",
    fields: [
      {
        id: "proje_turu",
        label: "Project Type",
        type: "select",
        required: true,
        options: [
          { value: "konut", label: "Residential" },
          { value: "villa", label: "Villa" },
          { value: "ofis", label: "Office" },
          { value: "magaza", label: "Store" },
          { value: "kafe_restoran", label: "Cafe/Restaurant" },
          { value: "otel", label: "Hotel" },
          { value: "diger", label: "Other" },
        ],
      },
      { id: "alan_m2", label: "Area (m²)", type: "number", min: 1 },
      {
        id: "mevcut_plan",
        label: "Existing Plan",
        type: "select",
        options: [
          { value: "var", label: "DWG/PDF available" },
          { value: "yok", label: "No, measurement required" },
        ],
      },
      {
        id: "teslim_kapsami",
        label: "Deliverables",
        type: "multiselect",
        options: [
          { value: "model_3d", label: "3D model" },
          { value: "plan_2d", label: "2D plan" },
          { value: "render", label: "Render" },
          { value: "animasyon", label: "Animation" },
          { value: "sunum", label: "Presentation file" },
        ],
      },
      {
        id: "render_seviyesi",
        label: "Render Level",
        type: "select",
        options: [
          { value: "konsept", label: "Concept" },
          { value: "orta", label: "Medium" },
          { value: "fotogercekci", label: "Photorealistic" },
        ],
      },
      {
        id: "gorsel_adedi",
        label: "Number of Images",
        type: "select",
        options: [
          { value: "1_2", label: "1-2" },
          { value: "3_5", label: "3-5" },
          { value: "6_plus", label: "6+" },
        ],
      },
      {
        id: "revizyon",
        label: "Revisions",
        type: "select",
        options: [
          { value: "1", label: "1" },
          { value: "2", label: "2" },
          { value: "3", label: "3" },
          { value: "sinirsiz", label: "Unlimited" },
        ],
      },
      {
        id: "malzeme_secimi",
        label: "Material/Product Selection",
        type: "select",
        options: [
          { value: "musteri", label: "Customer provides" },
          { value: "tasarimci", label: "Designer suggests" },
        ],
      },
      {
        id: "teslim_suresi",
        label: "Delivery Time Target",
        type: "select",
        options: [
          { value: "1hf", label: "1 week" },
          { value: "2_3hf", label: "2-3 weeks" },
          { value: "1ay_plus", label: "1 month+" },
        ],
      },
    ],
  },
  yeni_yapi_konstruksiyon: {
    label: "New Construction / Main Structure",
    fields: [
      {
        id: "yapi_tipi",
        label: "Structure Type",
        type: "select",
        required: true,
        options: [
          { value: "ahsap", label: "Wood" },
          { value: "betonarme", label: "Reinforced Concrete" },
          { value: "celik", label: "Steel" },
          { value: "prefabrik", label: "Prefabricated" },
          { value: "bungalov", label: "Bungalow" },
          { value: "prefabrik_ofis", label: "Prefabricated Office" },
        ],
      },
      {
        id: "kat_sayisi",
        label: "Number of Floors",
        type: "select",
        options: [
          { value: "1", label: "1" },
          { value: "2", label: "2" },
          { value: "3_plus", label: "3+" },
        ],
      },
      { id: "toplam_alan", label: "Total Area (m²)", type: "number", min: 10 },
      {
        id: "kapsam",
        label: "Scope",
        type: "select",
        options: [
          { value: "anahtar_teslim", label: "Turnkey" },
          { value: "kaba_insaat", label: "Rough Construction" },
          { value: "ince_isler_dahil", label: "Including Finishing Work" },
        ],
      },
      {
        id: "projeler",
        label: "Project Disciplines",
        type: "multiselect",
        options: [
          { value: "mimari", label: "Architectural" },
          { value: "statik", label: "Structural" },
          { value: "elektrik", label: "Electrical" },
          { value: "mekanik", label: "Mechanical" },
        ],
      },
      { id: "ruhsat", label: "Permit", type: "select", optionsRef: "evrak_izin" },
      {
        id: "zemin_etudu",
        label: "Soil Survey",
        type: "select",
        options: [
          { value: "var", label: "Yes" },
          { value: "yok_istiyorum", label: "Yok (istiyorum)" },
        ],
      },
      {
        id: "temel_tipi",
        label: "Temel",
        type: "select",
        options: [
          { value: "radye", label: "Radye" },
          { value: "mustakil", label: "Detached" },
          { value: "kazikli", label: "Pile Foundation" },
          { value: "emin_degilim", label: "Not sure" },
        ],
      },
      {
        id: "cati_tipi",
        label: "Roof",
        type: "select",
        options: [
          { value: "besik", label: "Gable" },
          { value: "kirma", label: "Hipped" },
          { value: "teras", label: "Teras" },
        ],
      },
      {
        id: "dis_cephe",
        label: "Exterior",
        type: "multiselect",
        options: [
          { value: "mantolama", label: "Mantolama" },
          { value: "ahsap", label: "Wood" },
          { value: "kompozit", label: "Kompozit" },
          { value: "tugla", label: "Brick" },
          { value: "cam", label: "Cam" },
        ],
      },
      {
        id: "santiye_erisim",
        label: "Site Access",
        type: "multiselect",
        options: [
          { value: "vinc_girer", label: "Crane access" },
          { value: "dar_sokak", label: "Narrow street" },
          { value: "elektrik_su_var", label: "Electricity/Water available" },
        ],
      },
    ],
  },
  bina_guclendirme: {
    label: "Building Reinforcement",
    fields: [
      { id: "bina_yasi", label: "Building Age", type: "number", min: 0 },
      { id: "kat_sayisi", label: "Number of Floors", type: "number", min: 1 },
      {
        id: "mevcut_rapor",
        label: "Existing Project/Report",
        type: "multiselect",
        options: [
          { value: "statik_proje", label: "Structural project" },
          { value: "performans_analizi", label: "Performans analizi" },
        ],
      },
      {
        id: "guclendirme_yontemi",
        label: "Method Preference",
        type: "multiselect",
        options: [
          { value: "frp", label: "FRP karbon lif" },
          { value: "celik", label: "Steel reinforcement" },
          { value: "betonarme_mantolama", label: "Concrete cladding" },
          { value: "zemin_iyilestirme", label: "Soil improvement" },
          { value: "uzman_onerisi", label: "Expert recommendation" },
        ],
      },
      {
        id: "kullanim_devam",
        label: "Will Usage Continue?",
        type: "radio",
        options: [
          { value: "evet", label: "Evet" },
          { value: "hayir", label: "No" },
        ],
      },
      { id: "ruhsat_izin", label: "Permit/License", type: "select", optionsRef: "evrak_izin" },
    ],
  },
  cati: {
        label: "Roof",
    fields: [
      {
        id: "cati_tipi",
        label: "Roof Type",
        type: "select",
        options: [
          { value: "besik", label: "Gable" },
          { value: "kirma", label: "Hipped" },
          { value: "teras", label: "Teras" },
        ],
      },
      {
        id: "kaplama",
        label: "Covering",
        type: "select",
        options: [
          { value: "kiremit", label: "Kiremit" },
          { value: "shingle", label: "Shingle" },
          { value: "metal", label: "Metal" },
          { value: "membran", label: "Membran" },
          { value: "sandvic", label: "Sandwich Panel" },
        ],
      },
      {
        id: "sorun",
        label: "Sorun",
        type: "multiselect",
        options: [
          { value: "akma", label: "Akma" },
          { value: "kiremit_kirik", label: "Broken Tile" },
          { value: "isi_kaybi", label: "Heat Loss" },
          { value: "baca_dibi", label: "Chimney Base" },
          { value: "oluk_tikanikligi", label: "Gutter Blockage" },
        ],
      },
      { id: "alan_m2", label: "Area (m²)", type: "number", min: 1 },
      {
        id: "egim",
        label: "Slope",
        type: "select",
        options: [
          { value: "dusuk", label: "Low" },
          { value: "orta", label: "Medium" },
          { value: "yuksek", label: "High" },
        ],
      },
      {
        id: "kapsam",
        label: "Scope",
        type: "select",
        options: [
          { value: "lokal_onarim", label: "Local repair" },
          { value: "komple_yenileme", label: "Komple yenileme" },
        ],
      },
      {
        id: "izolasyon",
        label: "Insulation",
        type: "multiselect",
        options: [
          { value: "su", label: "Water" },
          { value: "isi", label: "Thermal" },
        ],
      },
      {
        id: "oluk",
        label: "Oluk/Dereler",
        type: "multiselect",
        options: [
          { value: "temizlik", label: "Cleaning" },
          { value: "degisim_pvc", label: "Replacement (PVC)" },
          { value: "degisim_aluminyum", label: "Replacement (Aluminum)" },
          { value: "degisim_bakir", label: "Replacement (Copper)" },
        ],
      },
      {
        id: "erisim",
        label: "Access",
        type: "multiselect",
        options: [
          { value: "iskele", label: "Scaffolding" },
          { value: "sepetli_vinc", label: "Basket crane" },
          { value: "kolay_erisim", label: "Easy roof access" },
        ],
      },
    ],
  },
  yalitim_mantolama: {
    label: "Insulation / Cladding",
    fields: [
      {
        id: "yalitim_turu",
        label: "Type",
        type: "multiselect",
        options: [
          { value: "isi", label: "Isı" },
          { value: "su", label: "Su" },
          { value: "ses", label: "Ses" },
        ],
      },
      {
        id: "bolge",
        label: "Area",
        type: "multiselect",
        options: [
          { value: "dis_cephe", label: "Exterior facade" },
          { value: "cati_teras", label: "Roof/terrace" },
          { value: "bodrum", label: "Bodrum" },
          { value: "ara_kat", label: "Ara kat" },
          { value: "islak_hacim", label: "Wet Area" },
        ],
      },
      {
        id: "malzeme",
        label: "Material",
        type: "multiselect",
        options: [
          { value: "eps", label: "EPS" },
          { value: "xps", label: "XPS" },
          { value: "tasyunu", label: "Rock wool" },
          { value: "camyunu", label: "Glass wool" },
          { value: "epdm", label: "EPDM" },
          { value: "bitum", label: "Bituminous membrane" },
          { value: "poliure", label: "Polyurethane" },
        ],
      },
      {
        id: "kalinlik_cm",
        label: "Thickness (cm)",
        type: "select",
        options: [
          { value: "2_4", label: "2-4" },
          { value: "5_8", label: "5-8" },
          { value: "10_12", label: "10-12" },
          { value: "14_plus", label: "14+" },
        ],
      },
      { id: "alan_m2", label: "Area (m²)", type: "number", min: 1 },
      {
        id: "cephe_erisim",
        label: "Facade Access",
        type: "select",
        options: [
          { value: "iskele", label: "Scaffolding" },
          { value: "vinc", label: "Crane" },
          { value: "yok", label: "No" },
        ],
      },
      {
        id: "mevcut_sorun",
        label: "Mevcut Sorun",
        type: "multiselect",
        options: [
          { value: "nem", label: "Nem" },
          { value: "kuf", label: "Mold" },
          { value: "isi_koprusu", label: "Thermal bridge" },
          { value: "su_sizintisi", label: "Water leakage" },
        ],
      },
    ],
  },
  ic_bolme_alci_asma: {
    label: "Interior Partition / Plaster / Suspended Ceiling",
    fields: [
      {
        id: "mekan",
        label: "Mekan",
        type: "multiselect",
        options: [
          { value: "salon", label: "Living Room" },
          { value: "oda", label: "Room" },
          { value: "ofis", label: "Ofis" },
          { value: "magaza", label: "Store" },
          { value: "koridor", label: "Koridor" },
          { value: "mutfak_banyo", label: "Mutfak/Banyo" },
        ],
      },
      {
        id: "uygulama",
        label: "Uygulama",
        type: "multiselect",
        options: [
          { value: "asma_tavan", label: "Asma tavan" },
          { value: "gergi_tavan", label: "Gergi tavan" },
          { value: "bolme_duvar", label: "Partition wall" },
          { value: "nis_tv", label: "Niche/TV unit" },
          { value: "siva", label: "Plaster" },
          { value: "alci", label: "Gypsum" },
          { value: "lambiri", label: "Wainscoting" },
          { value: "kose_supurgelik", label: "Corner baseboard" },
        ],
      },
      {
        id: "levha_tipi",
        label: "Levha",
        type: "select",
        options: [
          { value: "standart", label: "Standart" },
          { value: "neme_dayanikli", label: "Moisture resistant" },
          { value: "yangina_dayanikli", label: "Fire resistant" },
          { value: "akustik", label: "Akustik" },
        ],
      },
      {
        id: "tavan_formu",
        label: "Tavan Formu",
        type: "multiselect",
        options: [
          { value: "duz", label: "Düz" },
          { value: "kademeli", label: "Kademeli" },
          { value: "spot_led", label: "Spot/LED kanallı" },
          { value: "akustik", label: "Akustik" },
        ],
      },
      {
        id: "izolasyon",
        label: "Insulation",
        type: "multiselect",
        options: [
          { value: "ses", label: "Ses" },
          { value: "isi", label: "Isı" },
        ],
      },
      { id: "toplam_alan_m2", label: "Toplam (m²)", type: "number", min: 1 },
      {
        id: "boya_dahil",
        label: "Paint Included?",
        type: "radio",
        options: [
          { value: "evet", label: "Evet" },
          { value: "hayir", label: "No" },
        ],
      },
    ],
  },
  boya_duvar: {
    label: "Paint / Wall Covering / Wall Construction",
    fields: [
      {
        id: "kapsam",
        label: "Scope",
        type: "multiselect",
        options: [
          { value: "ic_cephe_boya", label: "Interior paint" },
          { value: "dis_cephe_boya", label: "Exterior paint" },
          { value: "duvar_kagidi", label: "Wallpaper" },
          { value: "dekoratif_kaplama", label: "Decorative covering" },
          { value: "duvar_orme", label: "Wall construction (brick/aerated concrete)" },
          { value: "siva", label: "Plaster" },
        ],
      },
      { id: "alan_m2", label: "Area (m²)", type: "number", min: 1 },
      {
        id: "renk_sayisi",
        label: "Renk sayısı",
        type: "select",
        options: [
          { value: "1", label: "1" },
          { value: "2_3", label: "2-3" },
          { value: "4_plus", label: "4+" },
        ],
      },
      {
        id: "yuzey_durumu",
        label: "Yüzey Durumu",
        type: "multiselect",
        options: [
          { value: "temiz", label: "Temiz" },
          { value: "catlak", label: "Çatlak" },
          { value: "kabaran", label: "Kabaran" },
          { value: "nem_kuf", label: "Nem/Küf" },
          { value: "eski_duvar_kagidi", label: "Eski duvar kağıdı" },
        ],
      },
      {
        id: "boya_kalitesi",
        label: "Boya Kalitesi",
        type: "select",
        options: [
          { value: "ekonomik", label: "Ekonomik" },
          { value: "orta", label: "Medium" },
          { value: "premium", label: "Premium" },
          { value: "musteri_saglar", label: "Customer provides" },
        ],
      },
      {
        id: "tavan_ahsap",
        label: "Tavan ve Ahşap Doğramalar",
        type: "select",
        options: [
          { value: "dahil", label: "Dahil" },
          { value: "haric", label: "Hariç" },
        ],
      },
      { id: "dis_cephe_kat", label: "Dış Cephe Kat Sayısı", type: "number", min: 0 },
      {
        id: "iskele",
        label: "İskele",
        type: "radio",
        options: [
          { value: "var", label: "Yes" },
          { value: "yok", label: "No" },
        ],
      },
    ],
  },
  zemin: {
    label: "Zemin (Laminat/Seramik/Epoksi vb.)",
    fields: [
      {
        id: "kaplama",
        label: "Covering",
        type: "multiselect",
        options: [
          { value: "laminat", label: "Laminat" },
          { value: "muhendislik_parke", label: "Mühendislik parke" },
          { value: "masif", label: "Masif" },
          { value: "seramik", label: "Seramik" },
          { value: "granit", label: "Granit" },
          { value: "lvt_pvc", label: "LVT/PVC" },
          { value: "hali", label: "Halı" },
          { value: "mermer", label: "Mermer" },
          { value: "epoksi", label: "Epoksi" },
        ],
      },
      { id: "alan_m2", label: "Area (m²)", type: "number", min: 1 },
      {
        id: "alt_zemin",
        label: "Alt Zemin",
        type: "select",
        options: [
          { value: "sap_hazir", label: "Şap hazır" },
          { value: "tesviye_gerek", label: "Tesviye gerek" },
          { value: "eski_sokum", label: "Eski söküm var" },
        ],
      },
      {
        id: "su_dayanimi",
        label: "Su Dayanımı",
        type: "select",
        options: [
          { value: "yuksek", label: "Yüksek" },
          { value: "normal", label: "Normal" },
        ],
      },
      {
        id: "epoksi_tipi",
        label: "Epoksi (varsa)",
        type: "multiselect",
        options: [
          { value: "self_leveling", label: "Self-leveling" },
          { value: "kaydirmaz", label: "Kaydırmaz" },
          { value: "antistatik", label: "Antistatik" },
        ],
      },
      {
        id: "epoksi_kalinlik_mm",
        label: "Epoksi Kalınlık (mm)",
        type: "number",
        min: 0,
        visibleWhen: {
          any: [{ field: "kaplama", operator: "includes", value: "epoksi" }],
        },
      },
      {
        id: "supurgelik",
        label: "Süpürgelik",
        type: "select",
        options: [
          { value: "dahil", label: "Dahil" },
          { value: "haric", label: "Hariç" },
        ],
      },
      {
        id: "derz_rengi",
        label: "Derz Rengi (Fayans)",
        type: "select",
        options: [
          { value: "acik", label: "Açık" },
          { value: "koyu", label: "Koyu" },
          { value: "ozel", label: "Özel" },
        ],
      },
    ],
  },
  mutfak: {
    label: "Kitchen",
    fields: [
      {
        id: "kapsam",
        label: "Scope",
        type: "multiselect",
        options: [
          { value: "komple_yenileme", label: "Komple yenileme" },
          { value: "yeni_kurulum", label: "Yeni kurulum" },
          { value: "sadece_dolap", label: "Sadece dolap" },
          { value: "kapak_degisim", label: "Kapak değişimi" },
          { value: "boyama", label: "Boyama" },
          { value: "tezgah_degisim", label: "Tezgah değişimi" },
          { value: "tezgah_arasi", label: "Tezgah arası (fayans/cam)" },
        ],
      },
      {
        id: "plan_tipi",
        label: "Plan Tipi",
        type: "select",
        options: [
          { value: "duz", label: "Düz" },
          { value: "l", label: "L" },
          { value: "u", label: "U" },
          { value: "paralel", label: "Paralel" },
          { value: "ada", label: "Ada" },
        ],
      },
      { id: "alan_m2", label: "Area (m²)", type: "number", min: 1 },
      {
        id: "dolap_malzeme",
        label: "Dolap Malzemesi",
        type: "select",
        options: [
          { value: "mdf", label: "MDF" },
          { value: "mdf_lam", label: "MDF-Lam" },
          { value: "lake", label: "Lake" },
          { value: "suntalam", label: "Suntalam" },
          { value: "masif", label: "Masif" },
        ],
      },
      {
        id: "kapak",
        label: "Kapak",
        type: "multiselect",
        options: [
          { value: "kulplu", label: "Kulplu" },
          { value: "kulpsuz", label: "Kulpsuz" },
          { value: "push_open", label: "Push-open" },
          { value: "yavas_kapanir", label: "Yavaş kapanır" },
        ],
      },
      {
        id: "tezgah",
        label: "Tezgah",
        type: "select",
        options: [
          { value: "laminat", label: "Laminat" },
          { value: "kuvars", label: "Kuvars/Çimstone" },
          { value: "granit", label: "Granit" },
          { value: "mermer", label: "Mermer" },
          { value: "kompakt", label: "Kompakt" },
        ],
      },
      {
        id: "tesisat",
        label: "Tesisat",
        type: "multiselect",
        options: [
          { value: "su_degisecek", label: "Su değişecek" },
          { value: "elektrik_degisecek", label: "Elektrik hatları değişecek" },
        ],
      },
      {
        id: "enkaz",
        label: "Demontaj/Enkaz",
        type: "select",
        options: [
          { value: "firma_alsin", label: "Firma alsın" },
          { value: "musteri_alir", label: "Müşteri alır" },
        ],
      },
    ],
  },
  banyo: {
    label: "Bathroom",
    fields: [
      {
        id: "kapsam",
        label: "Scope",
        type: "multiselect",
        options: [
          { value: "komple_tadilat", label: "Komple tadilat" },
          { value: "kismi", label: "Kısmi" },
          { value: "dusakabin", label: "Duşakabin" },
          { value: "kuvet_montaj", label: "Küvet montaj" },
          { value: "banyo_dolap", label: "Dolap" },
        ],
      },
      { id: "alan_m2", label: "Area (m²)", type: "number", min: 1 },
      {
        id: "su_yalitimi",
        label: "Su Yalıtımı",
        type: "radio",
        options: [
          { value: "evet", label: "Evet" },
          { value: "hayir", label: "No" },
        ],
      },
      {
        id: "seramik_ebati",
        label: "Seramik Ebatı",
        type: "select",
        options: [
          { value: "30x60", label: "30×60" },
          { value: "60x60", label: "60×60" },
          { value: "60x120", label: "60×120" },
          { value: "buyuk", label: "Büyük ebat" },
        ],
      },
      {
        id: "dusakabin_tipi",
        label: "Duşakabin Tipi",
        type: "multiselect",
        options: [
          { value: "surgulu", label: "Sürgülü" },
          { value: "menteseli", label: "Menteşeli" },
          { value: "kose", label: "Köşe" },
          { value: "oval", label: "Oval" },
        ],
      },
      {
        id: "dusakabin_cam",
        label: "Duşakabin Cam Kalınlığı",
        type: "select",
        options: [
          { value: "6", label: "6 mm" },
          { value: "8", label: "8 mm" },
          { value: "10", label: "10 mm" },
        ],
      },
      {
        id: "dusakabin_renk",
        label: "Cam Renk",
        type: "select",
        options: [
          { value: "seffaf", label: "Şeffaf" },
          { value: "fume", label: "Füme" },
        ],
      },
      {
        id: "armatur",
        label: "Armatür",
        type: "select",
        options: [
          { value: "degisecek", label: "Değişecek" },
          { value: "kalacak", label: "Kalacak" },
        ],
      },
      {
        id: "havalandirma",
        label: "Havalandırma",
        type: "select",
        options: [
          { value: "pencere", label: "Pencere" },
          { value: "aspirator", label: "Aspiratör" },
        ],
      },
      {
        id: "kirim",
        label: "Erişim/Kırım",
        type: "select",
        options: [
          { value: "kirim_var", label: "Kırım var" },
          { value: "kirim_yok", label: "Kırım yok" },
        ],
      },
      {
        id: "enkaz",
        label: "Enkaz",
        type: "select",
        options: [
          { value: "firma_alsin", label: "Firma alsın" },
          { value: "musteri", label: "Müşteri" },
        ],
      },
    ],
  },
  pencere_kapi_kepenk: {
    label: "Pencere / Kapı / Kepenk",
    fields: [
      {
        id: "urun",
        label: "Ürün",
        type: "select",
        options: [
          { value: "pimapen", label: "Pimapen (PVC)" },
          { value: "celik_kapi", label: "Çelik kapı" },
          { value: "kepenk_panjur", label: "Kepenk/Panjur" },
        ],
      },
      { id: "adet", label: "Adet", type: "number", min: 1 },
      {
        id: "olculer",
        label: "Ölçüler (mm ya da cm)",
        type: "text",
        placeholder: "Genişlik x Yükseklik (ör. 1200x1500 mm)",
      },
      {
        id: "pencere_acilim",
        label: "Pencere Açılım",
        type: "multiselect",
        options: [
          { value: "cift_acilim", label: "Çift açılım" },
          { value: "surme", label: "Sürme" },
          { value: "sabit", label: "Sabit" },
        ],
      },
      {
        id: "cam_tipi",
        label: "Cam",
        type: "select",
        options: [
          { value: "isicam", label: "Isıcam" },
          { value: "low_e", label: "Low‑E" },
          { value: "konfor", label: "Konfor" },
        ],
      },
      {
        id: "renk",
        label: "Renk",
        type: "select",
        options: [
          { value: "beyaz", label: "Beyaz" },
          { value: "antrasit", label: "Antrasit" },
          { value: "ahsap", label: "Wood" },
        ],
      },
      {
        id: "celik_kapi_olcu",
        label: "Çelik Kapı Ölçü",
        type: "select",
        options: [
          { value: "standart", label: "Standart" },
          { value: "ozel", label: "Özel" },
        ],
      },
      {
        id: "celik_kapi_yon",
        label: "Kapı Yönü",
        type: "select",
        options: [
          { value: "sag", label: "Sağ" },
          { value: "sol", label: "Sol" },
        ],
      },
      {
        id: "kilit",
        label: "Kilit",
        type: "select",
        options: [
          { value: "coklu", label: "Çoklu" },
          { value: "parmak_izi", label: "Parmak izi" },
        ],
      },
      {
        id: "kepenk_motor",
        label: "Kepenk",
        type: "select",
        options: [
          { value: "motorlu", label: "Motorlu" },
          { value: "manuel", label: "Manuel" },
        ],
      },
      {
        id: "kepenk_kullanim",
        label: "Kullanım",
        type: "select",
        options: [
          { value: "dukkan", label: "Dükkan" },
          { value: "garaj", label: "Garaj" },
        ],
      },
      {
        id: "kepenk_kumanda",
        label: "Kumanda",
        type: "select",
        options: [
          { value: "uzaktan", label: "Uzaktan" },
          { value: "buton", label: "Buton" },
        ],
      },
    ],
  },
  cam_balkon_kapatma: {
    label: "Cam Balkon / Balkon-Teras Kapatma",
    fields: [
      {
        id: "sistem",
        label: "Sistem",
        type: "multiselect",
        options: [
          { value: "katlanir", label: "Katlanır" },
          { value: "surme", label: "Sürme" },
          { value: "isicamli", label: "Isıcamlı" },
          { value: "tek_cam", label: "Tek cam" },
          { value: "cam_teras", label: "Cam teras" },
          { value: "kis_bahcesi", label: "Kış bahçesi" },
        ],
      },
      {
        id: "alan_tipi",
        label: "Alan",
        type: "select",
        options: [
          { value: "balkon", label: "Balkon" },
          { value: "teras", label: "Teras" },
        ],
      },
      { id: "olculer", label: "Ölçüler (En-Boy-Yükseklik)", type: "text", placeholder: "Örn: 4,2m x 1,5m x 2,6m" },
      { id: "yaklasik_m2", label: "Yaklaşık Alan (m²)", type: "number", min: 0 },
      {
        id: "cam_kalinligi",
        label: "Cam Kalınlığı",
        type: "select",
        options: [
          { value: "8mm", label: "8 mm" },
          { value: "10mm", label: "10 mm" },
          { value: "24mm_isicam", label: "24 mm (ısıcam)" },
        ],
      },
      {
        id: "aluminyum_renk",
        label: "Alüminyum Renk",
        type: "select",
        options: [
          { value: "beyaz", label: "Beyaz" },
          { value: "antrasit", label: "Antrasit" },
          { value: "ahsap_desen", label: "Ahşap desen" },
          { value: "ral", label: "RAL (özel)" },
        ],
      },
      {
        id: "aksesuar",
        label: "Aksesuar",
        type: "multiselect",
        options: [
          { value: "cocuk_kilidi", label: "Çocuk kilidi" },
          { value: "sineklik", label: "Sineklik" },
          { value: "kilit", label: "Kilit sistemi" },
        ],
      },
      { id: "kat_bilgi", label: "Kat", type: "text", placeholder: "Örn: 4. kat" },
      {
        id: "asansor",
        label: "Asansör",
        type: "radio",
        options: [
          { value: "var", label: "Yes" },
          { value: "yok", label: "No" },
        ],
      },
      { id: "site_izni", label: "Site İzni", type: "select", optionsRef: "evrak_izin" },
    ],
  },
  korkuluk_dograma: {
    label: "Korkuluk / Doğrama",
    fields: [
      {
        id: "tur",
        label: "Type",
        type: "select",
        options: [
          { value: "balkon", label: "Balkon" },
          { value: "merdiven", label: "Merdiven" },
          { value: "pencere", label: "Pencere" },
          { value: "bahce_kapisi", label: "Bahçe kapısı" },
        ],
      },
      {
        id: "malzeme",
        label: "Material",
        type: "select",
        options: [
          { value: "aluminyum", label: "Alüminyum" },
          { value: "demir", label: "Demir" },
          { value: "ferforje", label: "Ferforje" },
          { value: "paslanmaz", label: "Paslanmaz" },
          { value: "camli", label: "Camlı" },
        ],
      },
      {
        id: "tasarim",
        label: "Tasarım",
        type: "multiselect",
        options: [
          { value: "standart", label: "Standart" },
          { value: "ozel_desen", label: "Özel desen" },
          { value: "yatay", label: "Yatay" },
          { value: "dikey", label: "Dikey" },
        ],
      },
      { id: "metraj_m", label: "Metraj (m)", type: "number", min: 0 },
      { id: "yukseklik_cm", label: "Yükseklik (cm)", type: "number", min: 0 },
      {
        id: "montaj_yeri",
        label: "Montaj Yeri",
        type: "select",
        options: [
          { value: "ic", label: "İç" },
          { value: "dis", label: "Dış" },
        ],
      },
      {
        id: "kaplama",
        label: "Boya/Kaplama",
        type: "select",
        options: [
          { value: "statik_boya", label: "Statik boya" },
          { value: "galvaniz", label: "Galvaniz" },
          { value: "ral", label: "RAL (özel)" },
        ],
      },
    ],
  },
  bahce_peyzaj_budama: {
    label: "Bahçe / Peyzaj / Budama",
    fields: [
      { id: "alan_m2", label: "Alan (m²)", type: "number", min: 0 },
      {
        id: "zemin",
        label: "Mevcut Zemin",
        type: "select",
        options: [
          { value: "toprak", label: "Toprak" },
          { value: "cim", label: "Çim" },
          { value: "beton_tas", label: "Beton/taş" },
        ],
      },
      {
        id: "kapsam",
        label: "Scope",
        type: "multiselect",
        options: [
          { value: "cim_ekimi", label: "Çim ekimi" },
          { value: "rulo_cim", label: "Rulo çim" },
          { value: "budama", label: "Budama" },
          { value: "capalama", label: "Çapalama" },
          { value: "yabani_ot", label: "Yabani ot temizliği" },
          { value: "bitki_dikimi", label: "Bitki dikimi" },
          { value: "sulama_sistemi", label: "Sulama sistemi" },
          { value: "drenaj", label: "Drenaj" },
          { value: "peyzaj_projesi", label: "Peyzaj projesi" },
        ],
      },
      {
        id: "cit_tur",
        label: "Çit",
        type: "multiselect",
        options: [
          { value: "tel_cit_pvc", label: "Tel çit (PVC)" },
          { value: "tel_cit_galvaniz", label: "Tel çit (Galvaniz)" },
          { value: "ahsap", label: "Wood" },
          { value: "beton_duvar", label: "Beton duvar" },
          { value: "desenli_duvar", label: "Desenli duvar" },
        ],
      },
      { id: "cit_yukseklik", label: "Çit Yükseklik (cm)", type: "number", min: 0 },
      { id: "cit_metraj", label: "Çit Metraj (m)", type: "number", min: 0 },
      { id: "agac_turu", label: "Ağaç Türü", type: "text", placeholder: "Örn: Çam, Zeytin vb." },
      { id: "agac_adet", label: "Ağaç Adedi", type: "number", min: 0 },
      {
        id: "agac_yukseklik",
        label: "Ağaç Yükseklik",
        type: "select",
        options: [
          { value: "lt3", label: "<3 m" },
          { value: "3_6", label: "3-6 m" },
          { value: "6_9", label: "6-9 m" },
          { value: "gt9", label: "9 m+" },
        ],
      },
      {
        id: "agac_risk",
        label: "Risk",
        type: "multiselect",
        options: [
          { value: "hat_yakin", label: "Hat yakın" },
          { value: "yapi_yakin", label: "Yapı yakın" },
        ],
      },
      {
        id: "atik",
        label: "Atık/Enkaz",
        type: "select",
        options: [
          { value: "firma_alsin", label: "Firma alsın" },
          { value: "musteri", label: "Müşteri" },
        ],
      },
      {
        id: "golgelik",
        label: "Gölgelik/Pergola",
        type: "multiselect",
        options: [
          { value: "ahsap", label: "Wood" },
          { value: "aluminyum", label: "Alüminyum" },
          { value: "bioclimatic", label: "Bioclimatic" },
          { value: "tente", label: "Tente" },
        ],
      },
      { id: "golgelik_olcu", label: "Gölgelik Ölçü", type: "text", placeholder: "Örn: 3x4 m" },
    ],
  },
  su_tesisati: {
    label: "Su Tesisatı",
    fields: [
      {
        id: "kapsam",
        label: "Scope",
        type: "select",
        options: [
          { value: "komple", label: "Komple yenileme" },
          { value: "kismi", label: "Kısmi" },
          { value: "sizinti_tespiti", label: "Sızıntı tespiti" },
        ],
      },
      {
        id: "malzeme",
        label: "Material",
        type: "select",
        options: [
          { value: "pprc", label: "PPRC" },
          { value: "pex", label: "PEX" },
          { value: "bakir", label: "Bakır" },
        ],
      },
      {
        id: "uygulama",
        label: "Uygulama",
        type: "select",
        options: [
          { value: "siva_alti", label: "Sıva altı" },
          { value: "siva_ustu", label: "Sıva üstü" },
        ],
      },
      {
        id: "nokta_adedi",
        label: "Nokta Adedi",
        type: "multiselect",
        options: [
          { value: "lavabo", label: "Lavabo" },
          { value: "dus", label: "Duş" },
          { value: "klozet", label: "Klozet" },
          { value: "mutfak", label: "Kitchen" },
          { value: "camasir", label: "Çamaşır" },
        ],
      },
      {
        id: "kirim_onarim",
        label: "Kırım/Onarım",
        type: "select",
        options: [
          { value: "dahil", label: "Dahil" },
          { value: "haric", label: "Hariç" },
        ],
      },
    ],
  },
  zemin_etudu: {
    label: "Zemin Etüdü",
    fields: [
      { id: "parsel", label: "Parsel (İl/İlçe/ADA-PARSEL)", type: "text", required: true },
      {
        id: "insaat_turu",
        label: "İnşaat Türü",
        type: "select",
        options: [
          { value: "konut", label: "Residential" },
          { value: "ticari", label: "Commercial" },
          { value: "sanayi", label: "Sanayi" },
          { value: "tarih_tarim", label: "Tarımsal" },
        ],
      },
      {
        id: "sondaj_adedi",
        label: "Sondaj Adedi",
        type: "select",
        options: [
          { value: "1_2", label: "1-2" },
          { value: "3_5", label: "3-5" },
          { value: "6_plus", label: "6+" },
        ],
      },
      {
        id: "rapor",
        label: "Rapor",
        type: "multiselect",
        options: [
          { value: "jeolojik", label: "Jeolojik" },
          { value: "geoteknik", label: "Geoteknik (ruhsat)" },
        ],
      },
      {
        id: "arazi_egim",
        label: "Arazi Eğim/Erişim",
        type: "select",
        options: [
          { value: "duz", label: "Düz" },
          { value: "orta", label: "Medium" },
          { value: "dik", label: "Dik" },
        ],
      },
      { id: "izin", label: "İzin", type: "select", optionsRef: "evrak_izin" },
    ],
  },
  hazir_beton_beton_dokum: {
    label: "Hazır Beton / Beton Döküm",
    fields: [
      {
        id: "dokum_tipi",
        label: "Döküm",
        type: "multiselect",
        options: [
          { value: "temel", label: "Temel" },
          { value: "sap", label: "Şap" },
          { value: "zemin", label: "Zemin" },
          { value: "duvar", label: "Duvar" },
          { value: "yol", label: "Yol" },
        ],
      },
      { id: "hacim_m3", label: "Hacim (m³)", type: "number", min: 0 },
      {
        id: "sinif",
        label: "Beton Sınıfı",
        type: "select",
        options: [
          { value: "c20", label: "C20" },
          { value: "c25", label: "C25" },
          { value: "c30", label: "C30" },
          { value: "diger", label: "Other" },
        ],
      },
      {
        id: "pompa",
        label: "Pompa",
        type: "select",
        options: [
          { value: "gerekli", label: "Required" },
          { value: "gereksiz", label: "Not Required" },
        ],
      },
      {
        id: "katki",
        label: "Additive",
        type: "multiselect",
        options: [
          { value: "yavas_priz", label: "Slow Setting" },
          { value: "su_gecirimsiz", label: "Waterproof" },
          { value: "antifriz", label: "Antifriz" },
        ],
      },
      {
        id: "yuzey",
        label: "Surface",
        type: "select",
        options: [
          { value: "perdahli", label: "Smooth" },
          { value: "helikopter", label: "Helicopter" },
          { value: "puruzlu", label: "Rough" },
        ],
      },
      { id: "erisim_kisit", label: "Access/Hour Restriction", type: "text" },
    ],
  },
  ozel_somine: {
    label: "Şömine Yapımı",
    fields: [
      {
        id: "somine_turu",
        label: "Şömine",
        type: "select",
        options: [
          { value: "odunlu", label: "Odunlu" },
          { value: "dogalgaz", label: "Doğalgaz" },
          { value: "biyoetanol", label: "Biyoetanol" },
          { value: "elektrikli", label: "Elektrikli" },
        ],
      },
      {
        id: "baca",
        label: "Baca",
        type: "select",
        options: [
          { value: "var", label: "Yes" },
          { value: "yok", label: "No" },
        ],
      },
      {
        id: "tasarim",
        label: "Tasarım",
        type: "select",
        options: [
          { value: "modern", label: "Modern" },
          { value: "klasik", label: "Klasik" },
          { value: "gomme", label: "Gömme" },
          { value: "ada", label: "Ada" },
        ],
      },
    ],
  },
  ozel_mezar: {
    label: "Mezar Yapımı",
    fields: [
      {
        id: "olcu",
        label: "Ölçü",
        type: "select",
        options: [
          { value: "tekli", label: "Tekli" },
          { value: "aile", label: "Aile" },
        ],
      },
      {
        id: "malzeme",
        label: "Material",
        type: "select",
        options: [
          { value: "mermer", label: "Mermer" },
          { value: "granit", label: "Granit" },
          { value: "beton", label: "Beton" },
        ],
      },
      { id: "yazi_aksesuar", label: "Yazı/Aksesuar", type: "text" },
      { id: "mezarlik_izni", label: "Mezarlık İzinleri", type: "select", optionsRef: "evrak_izin" },
    ],
  },
  ozel_kule_vinc: {
    label: "Kule Vinç Kiralama",
    fields: [
      { id: "sure", label: "Süre", type: "text", placeholder: "Örn: 15 gün / 2 ay" },
      { id: "kapasite_ton", label: "Kapasite (ton)", type: "number", min: 0 },
      { id: "kol_boyu_m", label: "Kol Boyu (m)", type: "number", min: 0 },
      {
        id: "operator",
        label: "Operatör",
        type: "select",
        options: [
          { value: "dahil", label: "Dahil" },
          { value: "haric", label: "Hariç" },
        ],
      },
      {
        id: "montaj_demontaj",
        label: "Montaj/Demontaj",
        type: "select",
        options: [
          { value: "dahil", label: "Dahil" },
          { value: "haric", label: "Hariç" },
        ],
      },
      {
        id: "sigorta_izin",
        label: "Sigorta/İzin",
        type: "select",
        options: [
          { value: "var", label: "Yes" },
          { value: "gerekli", label: "Required" },
        ],
      },
    ],
  },
  tamir_tadilat_danismanlik: {
    label: "Tamir / Tadilat Danışmanlığı",
    fields: [
      {
        id: "tur",
        label: "Type",
        type: "multiselect",
        options: [
          { value: "kapi_pencere_ayari", label: "Kapı-pencere ayarı" },
          { value: "silikon_derz", label: "Silikon/derz yenileme" },
          { value: "catlak_tamiri", label: "Çatlak tamiri" },
          { value: "kucuk_su_kacagi", label: "Küçük su kaçağı" },
          { value: "dolap_tamiri", label: "Dolap tamiri" },
          { value: "diger", label: "Other" },
        ],
      },
      {
        id: "aciliyet",
        label: "Aciliyet",
        type: "select",
        options: [
          { value: "bugun_yarin", label: "Bugün-yarın" },
          { value: "3_7_gun", label: "3-7 days" },
          { value: "esnek", label: "Flexible" },
        ],
      },
    ],
  },
  balkon_filesi_sineklik: {
    label: "Balkon Filesi / Sineklik",
    fields: [
      {
        id: "urun",
        label: "Ürün",
        type: "multiselect",
        options: [
          { value: "balkon_filesi", label: "Balkon filesi" },
          { value: "kedi_filesi", label: "Kedi filesi" },
          { value: "sineklik", label: "Sineklik" },
        ],
      },
      { id: "olcu", label: "Ölçüler", type: "text", placeholder: "En x Boy (m veya cm)" },
      {
        id: "renk",
        label: "Renk",
        type: "select",
        options: [
          { value: "beyaz", label: "Beyaz" },
          { value: "antrasit", label: "Antrasit" },
          { value: "siyah", label: "Siyah" },
        ],
      },
      { id: "kat_bilgi", label: "Kat / Erişim", type: "text", placeholder: "Örn: 5. kat, iskele yok" },
    ],
  },
  ev_tadilat_genel: {
    label: "Genel Tadilat / Ev Dekorasyon",
    fields: [
      { id: "bolumler", label: "Bölümler", type: "multiselect", optionsRef: "ev_bolumleri" },
      { id: "is_kalemi", label: "İş Kalemleri", type: "multiselect", optionsRef: "ev_is_kalemi" },
      { id: "toplam_alan_m2", label: "Total Area (m²)", type: "number", min: 0 },
      {
        id: "kirim_enkaz",
        label: "Kırım/Enkaz",
        type: "select",
        options: [
          { value: "firma_alsin", label: "Firma alsın" },
          { value: "musteri", label: "Müşteri" },
        ],
      },
    ],
  },
  tamir_elektrik: {
    label: "Elektrik Arızaları / Montaj",
    fields: [
      {
        id: "ariza_turu",
        label: "Arıza Türü",
        type: "multiselect",
        options: [
          { value: "priz_anahtar", label: "Priz / anahtar" },
          { value: "aydinlatma", label: "Aydınlatma" },
          { value: "sigorta", label: "Sigorta / pano" },
          { value: "hat_cekme", label: "Hat çekme" },
          { value: "proje", label: "Proje / keşif" },
          { value: "otomasyon", label: "Otomasyon" },
          { value: "diger", label: "Other" },
        ],
        required: true,
      },
      {
        id: "konum",
        label: "Konum",
        type: "select",
        options: [
          { value: "konut", label: "Residential" },
          { value: "isyeri", label: "İşyeri" },
          { value: "bina_ortak", label: "Bina ortak alan" },
          { value: "dis_cephe", label: "Dış cephe" },
        ],
      },
      {
        id: "elektrik_kesilebilir",
        label: "Elektrik kesilebilir mi?",
        type: "select",
        options: [
          { value: "evet", label: "Evet" },
          { value: "hayir", label: "No" },
          { value: "emin_degilim", label: "Not sure" },
        ],
      },
      {
        id: "aciliyet",
        label: "Aciliyet",
        type: "select",
        options: [
          { value: "acil", label: "Acil (24 saat içinde)" },
          { value: "hafta_ici", label: "Weekdays Available" },
          { value: "hafta_sonu", label: "Weekend" },
          { value: "esnek", label: "Flexible" },
        ],
      },
      { id: "devre_sayisi", label: "Number of Circuit Breakers", type: "number", min: 0 },
      {
        id: "proje_var_mi",
        label: "Project / Survey File",
        type: "select",
        options: [
          { value: "var", label: "Yes" },
          { value: "yok", label: "No" },
          { value: "hazirlanacak", label: "To Be Prepared" },
        ],
      },
      {
        id: "ek_not",
        label: "Additional Notes",
        type: "textarea",
        placeholder: "Örn. tavan içinden kablo çekilecek...",
      },
    ],
  },
  tamir_tesisat: {
    label: "Su Tesisatı / Kanal Açma",
    fields: [
      {
        id: "tesisat_ariza",
        label: "Arıza / İşlem",
        type: "multiselect",
        options: [
          { value: "sızıntı", label: "Su sızıntısı" },
          { value: "tikaniklik", label: "Tıkanıklık" },
          { value: "petek", label: "Petek / radyatör" },
          { value: "kombi", label: "Kombi / sıcak su" },
          { value: "tesisat_degisim", label: "Tesisat değişimi" },
          { value: "montaj", label: "Montaj (armatür, termosifon vb.)" },
        ],
        required: true,
      },
      {
        id: "bolge",
        label: "Area",
        type: "select",
        options: [
          { value: "banyo", label: "Bathroom" },
          { value: "mutfak", label: "Kitchen" },
          { value: "salon", label: "Living Room" },
          { value: "bodrum", label: "Bodrum/otopark" },
          { value: "dis_alan", label: "Dış alan" },
        ],
      },
      {
        id: "su_kesilebilir",
        label: "Su kesilebilir mi?",
        type: "select",
        options: [
          { value: "evet", label: "Evet" },
          { value: "hayir", label: "No" },
          { value: "kismi", label: "Kısmen" },
        ],
      },
      {
        id: "boru_malzeme",
        label: "Boru malzemesi",
        type: "select",
        options: [
          { value: "pprc", label: "PPRC plastik" },
          { value: "bakir", label: "Bakır" },
          { value: "celik", label: "Steel" },
          { value: "diger", label: "Diğer / bilinmiyor" },
        ],
      },
      {
        id: "aciliyet",
        label: "Aciliyet",
        type: "select",
        options: [
          { value: "acil", label: "Acil" },
          { value: "24saat", label: "24 saat içinde" },
          { value: "esnek", label: "Flexible" },
        ],
      },
      {
        id: "gorusme_notu",
        label: "Ek Açıklama",
        type: "textarea",
        placeholder: "Sızıntının yeri, gider durumu vb.",
      },
    ],
  },
  tamir_appliance: {
    label: "Beyaz Eşya / Elektrikli Cihaz",
    fields: [
      {
        id: "cihaz_turu",
        label: "Cihaz Türü",
        type: "select",
        options: [
          { value: "buzdolabi", label: "Buzdolabı" },
          { value: "camasir", label: "Çamaşır makinesi" },
          { value: "bulasik", label: "Bulaşık makinesi" },
          { value: "kurutma", label: "Kurutma makinesi" },
          { value: "firin", label: "Fırın / ocak" },
          { value: "supurge", label: "Elektrikli süpürge" },
          { value: "termosifon", label: "Termosifon / şofben" },
          { value: "diger", label: "Other" },
        ],
        required: true,
      },
      { id: "marka", label: "Marka", type: "text" },
      { id: "model", label: "Model", type: "text" },
      {
        id: "sorun_detay",
        label: "Sorun Detayı",
        type: "textarea",
        placeholder: "Hata kodu, ses, su kaçırma vb.",
      },
      {
        id: "calisiyor_mu",
        label: "Cihaz çalışıyor mu?",
        type: "select",
        options: [
          { value: "calisiyor", label: "Evet, çalışıyor" },
          { value: "calismiyor", label: "Hayır, açılmıyor" },
          { value: "kismen", label: "Kısmen / arada" },
        ],
      },
      {
        id: "garanti_durumu",
        label: "Garanti Durumu",
        type: "select",
        options: [
          { value: "devam", label: "Devam ediyor" },
          { value: "bitti", label: "Süresi doldu" },
          { value: "emin_degilim", label: "Not sure" },
        ],
      },
      {
        id: "yerinde_servis",
        label: "Yerinde servis mümkün mü?",
        type: "select",
        options: [
          { value: "evet", label: "Evet" },
          { value: "hayir", label: "Hayır, alınabilir" },
        ],
      },
    ],
  },
  tamir_door_window: {
    label: "Kapı / Kilit / Cam",
    fields: [
      {
        id: "yapi_turu",
        label: "Kapı / Pencere Tipi",
        type: "select",
        options: [
          { value: "ahsap", label: "Ahşap kapı" },
          { value: "celik", label: "Çelik kapı" },
          { value: "pvc", label: "PVC kapı/pencere" },
          { value: "cam", label: "Cam / menfez" },
        ],
        required: true,
      },
      {
        id: "hizmet_kapsam",
        label: "Hizmet Kapsamı",
        type: "multiselect",
        options: [
          { value: "montaj", label: "Montaj" },
          { value: "tamir", label: "Tamir / ayar" },
          { value: "kilit_degisim", label: "Kilit değişimi" },
          { value: "cam_degisim", label: "Cam değişimi" },
          { value: "acil_acma", label: "Acil kapı açma" },
          { value: "menfez", label: "Menfez açma" },
        ],
      },
      { id: "adet", label: "Adet", type: "number", min: 1 },
      {
        id: "aciliyet",
        label: "Aciliyet",
        type: "select",
        options: [
          { value: "acil", label: "Acil" },
          { value: "bugun", label: "Bugün" },
          { value: "hafta_ici", label: "Weekdays" },
          { value: "esnek", label: "Flexible" },
        ],
      },
      {
        id: "dis_giris",
        label: "Dış giriş / güvenlik kapısı mı?",
        type: "select",
        options: [
          { value: "evet", label: "Evet" },
          { value: "hayir", label: "No" },
        ],
      },
      {
        id: "ek_not",
        label: "Additional Notes",
        type: "textarea",
        placeholder: "Ölçüler, mevcut kilit tipi, cam kalınlığı...",
      },
    ],
  },
  tamir_security: {
    label: "Güvenlik / Alarm / Kamera",
    fields: [
      {
        id: "sistem_turu",
        label: "Sistem Türü",
        type: "multiselect",
        options: [
          { value: "kamera", label: "Kamera sistemi" },
          { value: "alarm", label: "Alarm" },
          { value: "diafon", label: "Diafon / görüntülü interkom" },
          { value: "otomasyon", label: "Otomasyon" },
          { value: "izleme", label: "Uzaktan izleme" },
        ],
        required: true,
      },
      {
        id: "kamera_adedi",
        label: "Kamera / cihaz adedi",
        type: "number",
        min: 0,
      },
      {
        id: "mevcut_sistem",
        label: "Mevcut sistem var mı?",
        type: "select",
        options: [
          { value: "var", label: "Var (güncellenecek)" },
          { value: "yok", label: "Hayır" },
          { value: "kismi", label: "Kısmen" },
        ],
      },
      {
        id: "kayit_tipi",
        label: "Kayıt / depolama",
        type: "select",
        options: [
          { value: "nvr_dvr", label: "NVR / DVR kayıt" },
          { value: "bulut", label: "Bulut kayıt" },
          { value: "bilmiyorum", label: "Fikrim yok" },
        ],
      },
      {
        id: "uzaktan_erisimi",
        label: "Uzaktan izleme",
        type: "select",
        options: [
          { value: "evet", label: "Evet" },
          { value: "hayir", label: "No" },
          { value: "opsiyonel", label: "Opsiyonel" },
        ],
      },
      {
        id: "mulk_turu",
        label: "Mülk Türü",
        type: "select",
        options: [
          { value: "konut", label: "Residential" },
          { value: "site", label: "Site / apartman" },
          { value: "isyeri", label: "İşyeri" },
          { value: "depo", label: "Depo / fabrika" },
        ],
      },
      {
        id: "kablolama_durumu",
        label: "Kablolama durumu",
        type: "select",
        options: [
          { value: "hazir", label: "Hazır" },
          { value: "cekilecek", label: "Çekilecek" },
          { value: "kablosuz", label: "Kablosuz tercih" },
        ],
      },
    ],
  },
  tamir_furniture: {
    label: "Mobilya / Montaj / Avize",
    fields: [
      {
        id: "mobilya_turu",
        label: "Mobilya / Ürün Türü",
        type: "select",
        options: [
          { value: "dolap", label: "Dolap / gardrop" },
          { value: "raf", label: "Raf / panel" },
          { value: "avize", label: "Avize" },
          { value: "baza", label: "Baza / yatak" },
          { value: "stor_perde", label: "Stor perde mekanizması" },
          { value: "ikea", label: "Modüler / IKEA" },
          { value: "diger", label: "Other" },
        ],
        required: true,
      },
      {
        id: "islem",
        label: "İşlem",
        type: "multiselect",
        options: [
          { value: "montaj", label: "Montaj" },
          { value: "sokme", label: "Sökme" },
          { value: "tasima", label: "Sök-tak / taşıma" },
          { value: "tamir", label: "Tamir / güçlendirme" },
          { value: "yeniden_konum", label: "Yeniden konumlandırma" },
        ],
      },
      { id: "adet", label: "Adet", type: "number", min: 1 },
      {
        id: "yuzey_tipi",
        label: "Bağlanacağı yüzey",
        type: "select",
        options: [
          { value: "beton", label: "Beton" },
          { value: "tuğla", label: "Brick" },
          { value: "alcipan", label: "Alçıpan" },
          { value: "tavan", label: "Tavan" },
        ],
      },
      {
        id: "aksesuar",
        label: "Vida / aksesuar temini",
        type: "select",
        options: [
          { value: "ben", label: "Ben sağlayacağım" },
          { value: "usta", label: "Usta getirsin" },
          { value: "emin_degilim", label: "Not sure" },
        ],
      },
      {
        id: "ek_not",
        label: "Additional Notes",
        type: "textarea",
        placeholder: "Örn. tavan yüksekliği, elektrik bağlantısı...",
      },
    ],
  },
  tamir_hvac: {
    label: "İklimlendirme / Havalandırma",
    fields: [
      {
        id: "sistem_tipi",
        label: "Sistem Tipi",
        type: "multiselect",
        options: [
          { value: "split", label: "Split klima" },
          { value: "vrf", label: "VRF / VRV" },
          { value: "merkezi", label: "Merkezi sistem" },
          { value: "havalandirma", label: "Havalandırma" },
          { value: "fan_coil", label: "Fan-coil / chiller" },
        ],
      },
      {
        id: "hizmet_turu",
        label: "Hizmet Türü",
        type: "select",
        options: [
          { value: "bakim", label: "Periyodik bakım" },
          { value: "ariza", label: "Arıza giderme" },
          { value: "montaj", label: "Montaj / kurulum" },
          { value: "kesif", label: "Keşif / proje" },
        ],
      },
      {
        id: "alan_boyutu",
        label: "Alan Büyüklüğü",
        type: "select",
        options: [
          { value: "0_50", label: "0-50 m²" },
          { value: "50_150", label: "50-150 m²" },
          { value: "150_500", label: "150-500 m²" },
          { value: "500_plus", label: "500 m² +" },
        ],
      },
      {
        id: "mulk_turu",
        label: "Mülk Türü",
        type: "select",
        options: [
          { value: "konut", label: "Residential" },
          { value: "isyeri", label: "İşyeri" },
          { value: "endustriyel", label: "Endüstriyel" },
        ],
      },
      {
        id: "filtre_durumu",
        label: "Filtre / temizlik",
        type: "select",
        options: [
          { value: "degisecek", label: "Değişecek" },
          { value: "temizlenecek", label: "Temizlenecek" },
          { value: "bilmiyorum", label: "Not sure" },
        ],
      },
      {
        id: "aciklama",
        label: "Ek Açıklama",
        type: "textarea",
        placeholder: "Cihaz marka/model, arıza kodu...",
      },
    ],
  },
  tamir_network: {
    label: "İnternet / Ağ Kurulum",
    fields: [
      {
        id: "hizmet_kapsam",
        label: "Hizmet Kapsamı",
        type: "multiselect",
        options: [
          { value: "fiber", label: "Fiber kablo çekimi" },
          { value: "ethernet", label: "Ethernet kablo çekimi" },
          { value: "modem", label: "Modem kurulumu" },
          { value: "router", label: "Router / mesh kurulumu" },
          { value: "wifi", label: "WiFi güçlendirici" },
        ],
      },
      { id: "kat_sayisi", label: "Kat sayısı", type: "number", min: 0 },
      { id: "kablo_uzunluk", label: "Tahmini kablo uzunluğu (m)", type: "number", min: 0 },
      { id: "servis_saglayici", label: "Servis sağlayıcı", type: "text", placeholder: "Bell, Rogers vb." },
      {
        id: "altyapi",
        label: "Mevcut altyapı",
        type: "select",
        options: [
          { value: "hazir", label: "Hazır / aktif" },
          { value: "cekilecek", label: "Çekilecek" },
          { value: "emin_degilim", label: "Not sure" },
        ],
      },
      { id: "cihaz_adedi", label: "Bağlanacak cihaz sayısı", type: "number", min: 0 },
    ],
  },
  tamir_it: {
    label: "Bilgisayar / Mobil Cihaz Servisi",
    fields: [
      {
        id: "cihaz",
        label: "Cihaz",
        type: "select",
        options: [
          { value: "laptop", label: "Laptop / notebook" },
          { value: "pc", label: "Masaüstü PC" },
          { value: "tablet", label: "Tablet" },
          { value: "telefon", label: "Cep telefonu" },
          { value: "sunucu", label: "Sunucu / NAS" },
        ],
        required: true,
      },
      { id: "marka", label: "Marka / Model", type: "text", placeholder: "Örn: Dell XPS 13" },
      {
        id: "sorun",
        label: "Sorun",
        type: "multiselect",
        options: [
          { value: "acilmiyor", label: "Açılmıyor" },
          { value: "yavas", label: "Yavaş çalışma" },
          { value: "mavi_ekran", label: "Hata / mavi ekran" },
          { value: "sivi", label: "Sıvı teması" },
          { value: "sarj", label: "Şarj / batarya" },
          { value: "veri", label: "Veri kurtarma" },
          { value: "donanim", label: "Donanım yükseltme" },
        ],
      },
      {
        id: "veri_onemi",
        label: "Veri önem derecesi",
        type: "select",
        options: [
          { value: "kritik", label: "Çok önemli (yedek yok)" },
          { value: "onemli", label: "Önemli (yedek var)" },
          { value: "farketmez", label: "Farketmez / temiz kurulum" },
        ],
      },
      {
        id: "garanti",
        label: "Garanti durumu",
        type: "select",
        options: [
          { value: "devam", label: "Devam ediyor" },
          { value: "bitti", label: "Bitti" },
          { value: "emin_degilim", label: "Not sure" },
        ],
      },
      {
        id: "ek_not",
        label: "Additional Notes",
        type: "textarea",
        placeholder: "Yedekleme, parola, aksesuar vb.",
      },
    ],
  },
  tamir_banyo_dusakabin: {
    label: "Duşakabin / Cam / Termosifon",
    fields: [
      {
        id: "hizmet",
        label: "Hizmet",
        type: "select",
        options: [
          { value: "montaj", label: "Montaj" },
          { value: "tamir", label: "Tamir" },
          { value: "cam_degisim", label: "Cam değişimi" },
          { value: "silikon", label: "Silikon yenileme" },
          { value: "kart", label: "Kumanda / kart tamiri" },
        ],
      },
      { id: "genislik", label: "Genişlik (cm)", type: "number", min: 0 },
      { id: "yukseklik", label: "Yükseklik (cm)", type: "number", min: 0 },
      {
        id: "cam_turu",
        label: "Cam türü",
        type: "select",
        options: [
          { value: "seffaf", label: "Şeffaf" },
          { value: "fume", label: "Füme" },
          { value: "kumlu", label: "Kumlu" },
          { value: "bombeli", label: "Bombeli" },
        ],
      },
      {
        id: "kasa_malzeme",
        label: "Kasa / Profil",
        type: "select",
        options: [
          { value: "aluminyum", label: "Alüminyum" },
          { value: "pvc", label: "PVC" },
          { value: "paslanmaz", label: "Paslanmaz çelik" },
          { value: "yok", label: "Çerçevesiz" },
        ],
      },
      {
        id: "sizinti",
        label: "Su sızıntısı var mı?",
        type: "select",
        options: [
          { value: "evet", label: "Evet" },
          { value: "hayir", label: "No" },
        ],
      },
      {
        id: "ek_not",
        label: "Ek Bilgi",
        type: "textarea",
        placeholder: "Termosifon marka/model, mevcut duşakabin tipi vb.",
      },
    ],
  },
  tamir_asansor: {
    label: "Asansör / Lift Bakımı",
    fields: [
      {
        id: "yapi_tipi",
        label: "Structure Type",
        type: "select",
        options: [
          { value: "apartman", label: "Apartman" },
          { value: "rezidans", label: "Rezidans / site" },
          { value: "isyeri", label: "İşyeri / plaza" },
          { value: "sanayi", label: "Sanayi tesisi" },
        ],
      },
      {
        id: "asansor_sayisi",
        label: "Asansör sayısı",
        type: "number",
        min: 1,
      },
      {
        id: "durak_sayisi",
        label: "Durak sayısı",
        type: "number",
        min: 1,
      },
      {
        id: "hizmet_turu",
        label: "Hizmet Türü",
        type: "multiselect",
        options: [
          { value: "periyodik", label: "Periyodik bakım" },
          { value: "ariza", label: "Arıza giderme" },
          { value: "modernizasyon", label: "Modernizasyon" },
          { value: "acil_kurtarma", label: "Acil kurtarma planı" },
        ],
      },
      {
        id: "bakim_sozlesme",
        label: "Bakım sözleşmesi",
        type: "select",
        options: [
          { value: "var", label: "Var (yenilenecek)" },
          { value: "yok", label: "No" },
          { value: "gorusmek_istiyorum", label: "Görüşmek istiyorum" },
        ],
      },
      {
        id: "son_bakim",
        label: "Son bakım / kontrol tarihi",
        type: "text",
        placeholder: "GG.AA.YYYY",
      },
    ],
  },
  tamir_mermer_kesim: {
    label: "Ankastre / Mermer Kesimi",
    fields: [
      {
        id: "tezgah_malzeme",
        label: "Tezgah malzemesi",
        type: "select",
        options: [
          { value: "mermer", label: "Mermer" },
          { value: "granit", label: "Granit" },
          { value: "kuvars", label: "Kuvars / çimstone" },
          { value: "laminat", label: "Laminat" },
        ],
      },
      {
        id: "kesim_turu",
        label: "Kesim türü",
        type: "select",
        options: [
          { value: "ankastre_ocak", label: "Ankastre ocak" },
          { value: "evye", label: "Evye" },
          { value: "davlumbaz", label: "Davlumbaz çıkışı" },
          { value: "diger", label: "Other" },
        ],
      },
      { id: "adet", label: "Kesim adedi", type: "number", min: 1 },
      {
        id: "olcum_var_mi",
        label: "Ölçü / şablon var mı?",
        type: "select",
        options: [
          { value: "var", label: "Evet" },
          { value: "ustadan", label: "Usta ölçsün" },
        ],
      },
      {
        id: "cilalama",
        label: "Kenar cilalama",
        type: "select",
        options: [
          { value: "evet", label: "Evet" },
          { value: "hayir", label: "No" },
        ],
      },
      {
        id: "tasima",
        label: "Kesim yeri",
        type: "select",
        options: [
          { value: "yerinde", label: "Yerinde (ev / iş yeri)" },
          { value: "atolye", label: "Atölyeye götürülebilir" },
        ],
      },
    ],
  },
  nakliyat_ev_tasima: {
    label: "Ev Taşıma / Evden Eve",
    fields: [
      { id: "tasima_tarihi", label: "Taşıma Tarihi", type: "text", placeholder: "GG.AA.YYYY" },
      {
        id: "cikis_adres",
        label: "Çıkış Adresi",
        type: "textarea",
        placeholder: "Adres, şehir, posta kodu",
        required: true,
      },
      {
        id: "varis_adres",
        label: "Varış Adresi",
        type: "textarea",
        placeholder: "Adres, şehir, posta kodu",
        required: true,
      },
      {
        id: "oda_sayisi",
        label: "Oda Sayısı / Ev Tipi",
        type: "select",
        options: [
          { value: "1_1", label: "1+1 veya daha küçük" },
          { value: "2_1", label: "2+1" },
          { value: "3_1", label: "3+1" },
          { value: "4_1_plus", label: "4+1 ve üzeri" },
          { value: "müstakil", label: "Müstakil/Villa" },
        ],
      },
      {
        id: "cikis_kat",
        label: "Çıkış Katı",
        type: "select",
        options: [
          { value: "zemin", label: "Zemin" },
          { value: "1_3", label: "1-3" },
          { value: "4_7", label: "4-7" },
          { value: "8_plus", label: "8+" },
        ],
      },
      {
        id: "varis_kat",
        label: "Varış Katı",
        type: "select",
        options: [
          { value: "zemin", label: "Zemin" },
          { value: "1_3", label: "1-3" },
          { value: "4_7", label: "4-7" },
          { value: "8_plus", label: "8+" },
        ],
      },
      {
        id: "asansor_durumu",
        label: "Asansör Durumu",
        type: "multiselect",
        options: [
          { value: "cikis_var", label: "Çıkışta var" },
          { value: "varis_var", label: "Varışta var" },
          { value: "dis_asansor", label: "Dış asansör kurulmalı" },
        ],
      },
      {
        id: "ek_hizmetler",
        label: "Ek Hizmetler",
        type: "multiselect",
        options: [
          { value: "paketleme", label: "Paketleme" },
          { value: "demontaj_montaj", label: "Mobilya demontaj/montaj" },
          { value: "temizlik", label: "Temizlik" },
          { value: "depolama", label: "Depolama" },
        ],
      },
      {
        id: "kirilabilir",
        label: "Kırılabilir/Özel Eşyalar",
        type: "textarea",
        placeholder: "Piyano, büyük tablo, antika vb.",
      },
    ],
  },
  nakliyat_parca_esya: {
    label: "Parça Eşya / Kısa Mesafe Nakliye",
    fields: [
      {
        id: "esya_turu",
        label: "Taşınacak Eşyalar",
        type: "multiselect",
        options: [
          { value: "beyaz_esya", label: "Beyaz eşya" },
          { value: "mobilya", label: "Mobilya" },
          { value: "koli", label: "Koli/ paket" },
          { value: "agir_esya", label: "Ağır eşyalar" },
          { value: "ofis", label: "Ofis ekipmanı" },
          { value: "diger", label: "Other" },
        ],
      },
      { id: "adet", label: "Yaklaşık Adet", type: "number", min: 1 },
      { id: "agirlik_toplam", label: "Toplam Ağırlık Tahmini (kg)", type: "number", min: 0 },
      {
        id: "boyut_bilgisi",
        label: "Boyut Bilgisi",
        type: "text",
        placeholder: "Örn: 2 adet 120x80x60 cm koli",
      },
      {
        id: "pickup_adres",
        label: "Alım Adresi",
        type: "textarea",
        placeholder: "Alınacak konum ve erişim bilgisi",
        required: true,
      },
      {
        id: "delivery_adres",
        label: "Teslim Adresi",
        type: "textarea",
        placeholder: "Teslim konumu ve erişim bilgisi",
        required: true,
      },
      {
        id: "paketleme_durumu",
        label: "Paketleme Durumu",
        type: "select",
        options: [
          { value: "hazir", label: "Hazır paketli" },
          { value: "firma_paketesin", label: "Firma paketlesin" },
          { value: "kismi", label: "Kısmi paketleme lazım" },
        ],
      },
      {
        id: "tasima_tarihi",
        label: "Teslim Tarihi/Aralığı",
        type: "text",
        placeholder: "Örn: 10-12 Mart arası",
      },
    ],
  },
  nakliyat_arac_tasima: {
    label: "Araç / Tekne / Karavan Taşıma",
    fields: [
      {
        id: "tasit_turu",
        label: "Taşınacak Varlık",
        type: "select",
        options: [
          { value: "otomobil", label: "Otomobil" },
          { value: "motosiklet", label: "Motosiklet" },
          { value: "karavan", label: "Karavan" },
          { value: "tekne", label: "Tekne" },
          { value: "diger", label: "Other" },
        ],
        required: true,
      },
      { id: "calisir_durumu", label: "Çalışır Durumda mı?", type: "select", options: [
        { value: "calisir", label: "Evet" },
        { value: "calismaz", label: "Hayır, çekici gerekir" },
        { value: "kisman", label: "Kısmen (detaylarda)" },
      ] },
      {
        id: "olcu_agirlik",
        label: "Uzunluk / Ağırlık Bilgisi",
        type: "text",
        placeholder: "Örn: 6 metre, 2.5 ton",
      },
      {
        id: "pickup_sehir",
        label: "Alım Şehri / Ülke",
        type: "text",
        placeholder: "Toronto, Kanada",
        required: true,
      },
      {
        id: "delivery_sehir",
        label: "Teslim Şehri / Ülke",
        type: "text",
        placeholder: "Montreal, Kanada",
        required: true,
      },
      {
        id: "yukleme_yontemi",
        label: "Yükleme Yöntemi",
        type: "multiselect",
        options: [
          { value: "ramp", label: "Rampa" },
          { value: "vinç", label: "Vinç" },
          { value: "firma_opsiyon", label: "Firma belirlesin" },
        ],
      },
      {
        id: "sigorta",
        label: "Sigorta İhtiyacı",
        type: "checkbox",
      },
      {
        id: "notlar",
        label: "Additional Notes",
        type: "textarea",
        placeholder: "Çekici erişimi, özel talimatlar vb.",
      },
    ],
  },
  nakliyat_transfer: {
    label: "Transfer / Şoförlü Hizmet",
    fields: [
      { id: "tarih_saat", label: "Transfer Tarih & Saat", type: "text", placeholder: "GG.AA.YYYY - SS:DD" },
      {
        id: "yolcu_sayisi",
        label: "Yolcu Sayısı",
        type: "number",
        min: 1,
        required: true,
      },
      {
        id: "bagaj_sayisi",
        label: "Bagaj",
        type: "select",
        options: [
          { value: "az", label: "Az (0-2)" },
          { value: "orta", label: "Orta (3-5)" },
          { value: "cok", label: "Çok (6+)" },
        ],
      },
      {
        id: "arac_tercih",
        label: "Araç Tercihi",
        type: "select",
        options: [
          { value: "sedan", label: "Sedan" },
          { value: "suv", label: "SUV" },
          { value: "minivan", label: "Minivan" },
          { value: "vip", label: "VIP / Lüks" },
          { value: "otobus", label: "Otobüs / Midibüs" },
        ],
      },
      {
        id: "pickup_nokta",
        label: "Alınacak Nokta",
        type: "textarea",
        placeholder: "Adres, terminal, kapı numarası",
        required: true,
      },
      {
        id: "drop_nokta",
        label: "Bırakılacak Nokta",
        type: "textarea",
        placeholder: "Adres veya konum bilgisi",
        required: true,
      },
      {
        id: "ek_hizmetler",
        label: "Ek Talepler",
        type: "multiselect",
        options: [
          { value: "bebek_koltugu", label: "Bebek koltuğu" },
          { value: "kar_gerecleri", label: "Kış ekipmanı" },
          { value: "karavan", label: "Karavan bağlantısı" },
          { value: "hosgeldin_pankart", label: "Karşılama pankartı" },
        ],
      },
      {
        id: "ucus_numarasi",
        label: "Uçuş / Etkinlik Numarası",
        type: "text",
        placeholder: "Opsiyonel",
      },
      {
        id: "para_birimi",
        label: "Para Birimi",
        type: "select",
        options: [
          { value: "try", label: "Türkiye – Türk Lirası (TRY, ₺)" },
          { value: "eur", label: "Euro Bölgesi – Euro (EUR, €)" },
          { value: "gbp", label: "Birleşik Krallık – İngiliz Sterlini (GBP, £)" },
          { value: "chf", label: "İsviçre – İsviçre Frangı (CHF, Fr)" },
          { value: "rub", label: "Rusya – Rus Rublesi (RUB, ₽)" },
          { value: "sek", label: "İsveç – İsveç Kronu (SEK, kr)" },
          { value: "nok", label: "Norveç – Norveç Kronu (NOK, kr)" },
          { value: "dkk", label: "Danimarka – Danimarka Kronu (DKK, kr)" },
          { value: "pln", label: "Polonya – Polonya Zlotisi (PLN, zł)" },
          { value: "huf", label: "Macaristan – Macar Forinti (HUF, Ft)" },
          { value: "czk", label: "Çekya – Çek Korunası (CZK, Kč)" },
          { value: "uah", label: "Ukrayna – Ukrayna Grivnası (UAH, ₴)" },
          { value: "isk", label: "İzlanda – İzlanda Kronu (ISK, kr)" },
          { value: "all", label: "Arnavutluk – Arnavutluk Leki (ALL, L)" },
          { value: "rsd", label: "Sırbistan – Sırp Dinarı (RSD, дин.)" },
          { value: "jpy", label: "Japonya – Japon Yeni (JPY, ¥)" },
          { value: "cny", label: "Çin – Çin Yuanı (CNY, ¥)" },
          { value: "inr", label: "Hindistan – Hint Rupisi (INR, ₹)" },
          { value: "krw", label: "Güney Kore – Güney Kore Wonu (KRW, ₩)" },
          { value: "sar", label: "Suudi Arabistan – Suudi Arabistan Riyali (SAR, ﷼)" },
          { value: "aed", label: "BAE – Birleşik Arap Emirlikleri Dirhemi (AED, د.إ)" },
          { value: "sgd", label: "Singapur – Singapur Doları (SGD, $)" },
          { value: "hkd", label: "Hong Kong – Hong Kong Doları (HKD, $)" },
          { value: "ils", label: "İsrail – İsrail Yeni Şekeli (ILS, ₪)" },
          { value: "thb", label: "Tayland – Tayland Bahtı (THB, ฿)" },
          { value: "myr", label: "Malezya – Malezya Ringgiti (MYR, RM)" },
          { value: "idr", label: "Endonezya – Endonezya Rupiahı (IDR, Rp)" },
          { value: "php", label: "Filipinler – Filipin Pezosu (PHP, ₱)" },
          { value: "qar", label: "Katar – Katar Riyali (QAR, ﷼)" },
          { value: "irr", label: "İran – İran Riyali (IRR, ﷼)" },
          { value: "kzt", label: "Kazakistan – Kazakistan Tengesi (KZT, ₸)" },
          { value: "brl", label: "Brezilya – Brezilya Reali (BRL, R$)" },
          { value: "ars", label: "Arjantin – Arjantin Pezosu (ARS, $)" },
          { value: "cop", label: "Kolombiya – Kolombiya Pezosu (COP, $)" },
          { value: "clp", label: "Şili – Şili Pezosu (CLP, $)" },
          { value: "pen", label: "Peru – Peru Solü (PEN, S/)" },
          { value: "ves", label: "Venezuela – Venezuela Bolivarı (VES, Bs.)" },
          { value: "uyu", label: "Uruguay – Uruguay Pezosu (UYU, $U)" },
          { value: "zar", label: "Güney Afrika – Güney Afrika Randı (ZAR, R)" },
          { value: "ngn", label: "Nijerya – Nijerya Nairası (NGN, ₦)" },
          { value: "egp", label: "Mısır – Mısır Lirası (EGP, £)" },
          { value: "kes", label: "Kenya – Kenya Şilini (KES, KSh)" },
          { value: "ghs", label: "Gana – Gana Cedisi (GHS, ₵)" },
          { value: "etb", label: "Etiyopya – Etiyopya Birri (ETB, Br)" },
          { value: "mad", label: "Fas – Fas Dirhemi (MAD, د.م.)" },
          { value: "dzd", label: "Cezayir – Cezayir Dinarı (DZD, د.ج)" },
          { value: "tzs", label: "Tanzanya – Tanzanya Şilini (TZS, TSh)" },
          { value: "cdf", label: "Kongo DC – Kongo Frangı (CDF, FC)" },
          { value: "aud", label: "Avustralya – Avustralya Doları (AUD, $)" },
          { value: "nzd", label: "Yeni Zelanda – Yeni Zelanda Doları (NZD, $)" },
          { value: "fjd", label: "Fiji – Fiji Doları (FJD, $)" },
          { value: "pgk", label: "Papua Yeni Gine – Papua Yeni Gine Kinası (PGK, K)" },
          { value: "wst", label: "Samoa – Samoa Talası (WST, T)" }
        ],
      },
      {
        id: "ek_hizmetler",
        label: "Ek Talepler",
        type: "multiselect",
        options: [
          { value: "bebek_koltugu", label: "Bebek koltuğu" },
          { value: "kar_gerecleri", label: "Kış ekipmanı" },
          { value: "karavan", label: "Karavan bağlantısı" },
          { value: "hosgeldin_pankart", label: "Karşılama pankartı" },
        ],
      },
      {
        id: "ucus_numarasi",
        label: "Uçuş / Etkinlik Numarası",
        type: "text",
        placeholder: "Opsiyonel",
      },
    ],
  },
  nakliyat_para_transfer: {
    label: "Para Transferi",
    fields: [
      {
        id: "gonderen_ulke",
        label: "Gönderen Ülke",
        type: "text",
        placeholder: "Örn. Türkiye",
        required: true,
      },
      {
        id: "alici_ulke",
        label: "Alıcı Ülke",
        type: "text",
        placeholder: "Örn. Kanada",
        required: true,
      },
      {
        id: "gonderilecek_tutar",
        label: "Gönderilecek Tutar",
        type: "number",
        min: 1,
        required: true,
      },
      {
        id: "para_birimi",
        label: "Para Birimi",
        type: "select",
        required: true,
        options: [
          { value: "try", label: "Türkiye – Türk Lirası (TRY, ₺)" },
          { value: "eur", label: "Euro Bölgesi – Euro (EUR, €)" },
          { value: "gbp", label: "Birleşik Krallık – İngiliz Sterlini (GBP, £)" },
          { value: "usd", label: "ABD – Amerikan Doları (USD, $)" },
          { value: "cad", label: "Kanada – Kanada Doları (CAD, $)" },
          { value: "aud", label: "Avustralya – Avustralya Doları (AUD, $)" },
          { value: "nzd", label: "Yeni Zelanda – Yeni Zelanda Doları (NZD, $)" },
          { value: "chf", label: "İsviçre – İsviçre Frangı (CHF, Fr)" },
          { value: "rub", label: "Rusya – Rus Rublesi (RUB, ₽)" },
          { value: "cny", label: "Çin – Çin Yuanı (CNY, ¥)" },
          { value: "jpy", label: "Japonya – Japon Yeni (JPY, ¥)" },
          { value: "inr", label: "Hindistan – Hint Rupisi (INR, ₹)" },
          { value: "sar", label: "Suudi Arabistan – Suudi Arabistan Riyali (SAR, ﷼)" },
          { value: "aed", label: "BAE Dirhemi (AED, د.إ)" },
          { value: "usd_oth", label: "Diğer – Dönüştürülecek" },
        ],
      },
      {
        id: "transfer_turu",
        label: "Transfer Türü",
        type: "select",
        required: true,
        options: [
          { value: "banka", label: "Banka havalesi" },
          { value: "nakit", label: "Nakit teslim" },
          { value: "kapidan", label: "Kapıdan teslim" },
          { value: "diger", label: "Other" },
        ],
      },
      {
        id: "gonderen_adi",
        label: "Gönderen Adı / Kurumu",
        type: "text",
        placeholder: "Gönderen kişi veya kurum",
        required: true,
      },
      {
        id: "gonderen_iletisim",
        label: "Gönderen İletişim",
        type: "text",
        placeholder: "Telefon veya e-posta",
        required: true,
      },
      {
        id: "alici_adi",
        label: "Alıcı Adı",
        type: "text",
        placeholder: "Parayı alacak kişi",
        required: true,
      },
      {
        id: "alici_iletisim",
        label: "Alıcı İletişim",
        type: "text",
        placeholder: "Telefon veya e-posta",
        required: true,
      },
      {
        id: "teslimat_zamanlamasi",
        label: "Teslimat Zamanlaması",
        type: "select",
        options: [
          { value: "24s", label: "24 saat içinde" },
          { value: "48s", label: "48 saat" },
          { value: "3_5_gun", label: "3-5 gün" },
          { value: "esnek", label: "Flexible" },
        ],
      },
      {
        id: "notlar",
        label: "Özel Notlar",
        type: "textarea",
        placeholder: "Ek talimatlar, güvenlik önlemleri vb.",
      },
    ],
  },
  nakliyat_kurye: {
    label: "Kurye / Ekspres Taşıma",
    fields: [
      {
        id: "paket_turu",
        label: "Paket Türü",
        type: "select",
        required: true,
        options: [
          { value: "evrak", label: "Evrak" },
          { value: "paket", label: "Küçük paket" },
          { value: "koli", label: "Koli" },
          { value: "kırılabilir", label: "Kırılabilir" },
          { value: "sicak_yiyecek", label: "Sıcak yiyecek" },
        ],
      },
      { id: "agirlik", label: "Ağırlık (kg)", type: "number", min: 0 },
      {
        id: "pickup_adres",
        label: "Alım Noktası",
        type: "textarea",
        placeholder: "Adres ve iletişim bilgisi",
        required: true,
      },
      {
        id: "delivery_adres",
        label: "Teslim Noktası",
        type: "textarea",
        placeholder: "Adres ve iletişim bilgisi",
        required: true,
      },
      {
        id: "teslim_suresi",
        label: "Teslim Süresi",
        type: "select",
        options: [
          { value: "acil", label: "Acil (0-2 saat)" },
          { value: "aynı_gun", label: "Aynı gün" },
          { value: "ertesi_gun", label: "Ertesi gün" },
          { value: "esnek", label: "Flexible" },
        ],
      },
      {
        id: "odeme_sekli",
        label: "Ödeme",
        type: "select",
        options: [
          { value: "gonderen", label: "Gönderen öder" },
          { value: "alici", label: "Alıcı öder" },
          { value: "kapida_tahsilat", label: "Kapıda tahsilat" },
        ],
      },
      {
        id: "fragile",
        label: "Kırılabilir / Değerli Paket",
        type: "checkbox",
      },
    ],
  },
  nakliyat_depolama: {
    label: "Depolama / Depo Kiralama",
    fields: [
      {
        id: "hacim",
        label: "Alan İhtiyacı",
        type: "select",
        options: [
          { value: "0_5", label: "0-5 m³" },
          { value: "5_10", label: "5-10 m³" },
          { value: "10_20", label: "10-20 m³" },
          { value: "20_plus", label: "20 m³ ve üzeri" },
        ],
      },
      {
        id: "süre",
        label: "Depolama Süresi",
        type: "select",
        options: [
          { value: "1_hafta", label: "1 week" },
          { value: "1_ay", label: "1 ay" },
          { value: "3_ay", label: "3 ay" },
          { value: "6_ay_plus", label: "6 ay ve üzeri" },
        ],
      },
      {
        id: "iklim_kontrolu",
        label: "İklim Kontrollü Alan",
        type: "checkbox",
      },
      {
        id: "erisim_sikligi",
        label: "Erişim Sıklığı",
        type: "select",
        options: [
          { value: "sik", label: "Sık (ayda 1+)" },
          { value: "arada", label: "Arada sırada" },
          { value: "depolama_bitince", label: "Depolama bitince teslim" },
        ],
      },
      {
        id: "tasima_hizmeti",
        label: "Depoya Taşıma Hizmeti",
        type: "select",
        options: [
          { value: "firma_yapsin", label: "Firma yapsın" },
          { value: "kendim", label: "Kendim getireceğim" },
        ],
      },
      {
        id: "esya_listesi",
        label: "Depolanacak Eşyalar",
        type: "textarea",
        placeholder: "Mobilya, beyaz eşya, arşiv vb.",
      },
    ],
  },
  nakliyat_international: {
    label: "Uluslararası / Eyalet Dışı Taşıma",
    fields: [
      {
        id: "cikis_ulke",
        label: "Çıkış Şehri / Ülke",
        type: "text",
        placeholder: "Örn: İstanbul / Türkiye",
      },
      {
        id: "varis_ulke",
        label: "Varış Şehri / Ülke",
        type: "text",
        placeholder: "Örn: Vancouver / Kanada",
        required: true,
      },
      {
        id: "tasima_turu",
        label: "Taşıma Türü",
        type: "multiselect",
        options: [
          { value: "deniz", label: "Denizyolu" },
          { value: "hava", label: "Havayolu" },
          { value: "kara", label: "Karayolu" },
        ],
      },
      {
        id: "gumruk_belgeleri",
        label: "Gümrük Belgeleri",
        type: "multiselect",
        options: [
          { value: "fatura_packing", label: "Fatura & paket listesi" },
          { value: "sigorta", label: "Sigorta belgesi" },
          { value: "vize", label: "Vize / çalışma izni" },
          { value: "firma_saglasin", label: "Firma yönlendirsin" },
        ],
      },
      {
        id: "teslim_suresi_tercihi",
        label: "Teslim Süresi Tercihi",
        type: "select",
        options: [
          { value: "en_hizli", label: "En hızlı olsun" },
          { value: "ekonomik", label: "Ekonomik çözüm" },
          { value: "esnek", label: "Flexible" },
        ],
      },
      {
        id: "beyan_detay",
        label: "Taşınacak Yük Açıklaması",
        type: "textarea",
        placeholder: "İthalat/ihracat, kişisel eşya vb.",
      },
    ],
  },
  nakliyat_pet: {
    label: "Evcil Hayvan Taşıma",
    fields: [
      {
        id: "hayvan_turu",
        label: "Hayvan Türü",
        type: "select",
        options: [
          { value: "kopek", label: "Köpek" },
          { value: "kedi", label: "Kedi" },
          { value: "kus", label: "Kuş" },
          { value: "diger", label: "Other" },
        ],
        required: true,
      },
      { id: "hayvan_sayisi", label: "Adet", type: "number", min: 1, required: true },
      {
        id: "agirlik_araligi",
        label: "Ağırlık Aralığı",
        type: "select",
        options: [
          { value: "0_5", label: "0-5 kg" },
          { value: "5_15", label: "5-15 kg" },
          { value: "15_30", label: "15-30 kg" },
          { value: "30_plus", label: "30+ kg" },
        ],
      },
      {
        id: "tasima_turu",
        label: "Taşıma Türü",
        type: "select",
        options: [
          { value: "karayolu", label: "Karayolu" },
          { value: "hava", label: "Havayolu" },
          { value: "eslik", label: "Eşlik edilerek" },
        ],
      },
      {
        id: "kafes_ihtiyaci",
        label: "Kafes / Taşıma Çantası",
        type: "select",
        options: [
          { value: "benim_var", label: "Bende var" },
          { value: "firma_temp", label: "Firmadan temin edilmeli" },
        ],
      },
      {
        id: "asi_durum",
        label: "Aşı / Sağlık Durumu",
        type: "multiselect",
        options: [
          { value: "asi_tam", label: "Aşılar tam" },
          { value: "kimlik_var", label: "Mikroçip / kimlik var" },
          { value: "doktor_raporu", label: "Veteriner raporu mevcut" },
        ],
      },
      {
        id: "ozel_talimat",
        label: "Özel Talimatlar",
        type: "textarea",
        placeholder: "Beslenme, ilaç, hassasiyetler...",
      },
    ],
  },
  nakliyat_appliance: {
    label: "Beyaz Eşya / Büyük Parça Taşıma",
    fields: [
      {
        id: "urun_tipi",
        label: "Ürün Tipi",
        type: "select",
        options: [
          { value: "buzdolabi", label: "Buzdolabı" },
          { value: "camasir", label: "Çamaşır makinesi" },
          { value: "bulasik", label: "Bulaşık makinesi" },
          { value: "kurutma", label: "Kurutma makinesi" },
          { value: "firin", label: "Fırın" },
          { value: "koltuk", label: "Koltuk / kanepe" },
          { value: "yatak", label: "Yatak / baza" },
          { value: "diger", label: "Other" },
        ],
        required: true,
      },
      { id: "adet", label: "Adet", type: "number", min: 1, required: true },
      {
        id: "olcu_bilgisi",
        label: "Ölçü / Model Bilgisi",
        type: "text",
        placeholder: "Örn: 185 cm NoFrost, 3 kişilik koltuk",
      },
      {
        id: "pickup_kat",
        label: "Alım Katı",
        type: "select",
        options: [
          { value: "zemin", label: "Zemin" },
          { value: "1_3", label: "1-3" },
          { value: "4_7", label: "4-7" },
          { value: "8_plus", label: "8+" },
        ],
      },
      {
        id: "elevator",
        label: "Asansör Durumu",
        type: "select",
        options: [
          { value: "var", label: "Asansör var" },
          { value: "yok", label: "Asansör yok" },
          { value: "tasima_asansoru", label: "Taşıma asansörü kurulmalı" },
        ],
      },
      {
        id: "pickup_adres",
        label: "Alım Adresi",
        type: "textarea",
        placeholder: "Adres ve erişim bilgisi",
        required: true,
      },
      {
        id: "delivery_adres",
        label: "Teslim Adresi",
        type: "textarea",
        placeholder: "Adres ve erişim bilgisi",
        required: true,
      },
      {
        id: "kurulum",
        label: "Kurulum / Bağlantı Hizmeti",
        type: "checkbox",
      },
    ],
  },
  nakliyat_special_load: {
    label: "Özel / Ağır Yük Taşıma",
    fields: [
      {
        id: "yuk_tanimi",
        label: "Yük Tanımı",
        type: "textarea",
        placeholder: "Paletli ürün, inşaat atığı, sanayi makinesi, çöp vb.",
        required: true,
      },
      { id: "agirlik", label: "Yaklaşık Ağırlık (kg)", type: "number", min: 0 },
      { id: "adet", label: "Palet / Paket Adedi", type: "number", min: 0 },
      {
        id: "yukleme_ekipman",
        label: "Yükleme Ekipmanı",
        type: "multiselect",
        options: [
          { value: "forklift", label: "Forklift gerekir" },
          { value: "vinç", label: "Vinç gerekir" },
          { value: "manuel", label: "Manuel (personel)" },
          { value: "firma_getirsin", label: "Firma getirsin" },
        ],
      },
      {
        id: "tehlikeli_madde",
        label: "Tehlikeli Madde / Atık",
        type: "checkbox",
      },
      {
        id: "pickup_adres",
        label: "Alım Adresi",
        type: "textarea",
        placeholder: "Konum ve erişim bilgisi",
        required: true,
      },
      {
        id: "delivery_adres",
        label: "Teslim Adresi",
        type: "textarea",
        placeholder: "Konum ve erişim bilgisi",
        required: true,
      },
      {
        id: "teslim_zaman",
        label: "Teslim Zamanı",
        type: "select",
        options: [
          { value: "mesai_ici", label: "Mesai içi" },
          { value: "mesai_disi", label: "Mesai dışı / gece" },
          { value: "hafta_sonu", label: "Weekend" },
        ],
      },
    ],
  },
  organizasyon_genel: {
    label: "Etkinlik Genel Bilgileri",
    fields: [
      {
        id: "etkinlik_turu",
        label: "Etkinlik türü",
        type: "select",
        required: true,
        options: [
          { value: "dugun", label: "Düğün" },
          { value: "nisan", label: "Nişan" },
          { value: "dogum_gunu", label: "Doğum günü" },
          { value: "evlilik_teklifi", label: "Evlilik teklifi" },
          { value: "acilis", label: "Açılış / gala" },
          { value: "kurumsal", label: "Kurumsal etkinlik" },
          { value: "dini", label: "Dini / kültürel" },
          { value: "diger", label: "Other" },
        ],
      },
      {
        id: "etkinlik_tarihi",
        label: "Etkinlik tarihi",
        type: "text",
        placeholder: "GG.AA.YYYY",
      },
      {
        id: "baslangic_saati",
        label: "Başlangıç saati",
        type: "text",
        placeholder: "Örn. 19:30",
      },
      {
        id: "etkinlik_suresi",
        label: "Etkinlik süresi",
        type: "select",
        options: [
          { value: "2_saat", label: "0-2 saat" },
          { value: "4_saat", label: "2-4 saat" },
          { value: "6_saat", label: "4-6 saat" },
          { value: "tam_gun", label: "Tam gün" },
          { value: "birden_fazla_gun", label: "Birden fazla gün" },
        ],
      },
      {
        id: "misafir_sayisi",
        label: "Misafir sayısı (tahmini)",
        type: "number",
        min: 1,
      },
      {
        id: "organizasyon_tipi",
        label: "Organizasyonun kapsamı",
        type: "multiselect",
        options: [
          { value: "planlama", label: "Planlama / koordinasyon" },
          { value: "kurulum", label: "Kurulum / hazırlık" },
          { value: "yonetim", label: "Etkinlik günü yönetimi" },
          { value: "danismanlik", label: "Danışmanlık" },
        ],
      },
      {
        id: "mekan_durumu",
        label: "Mekan durumu",
        type: "select",
        options: [
          { value: "hazir", label: "Mekan hazır" },
          { value: "mekan_araniyor", label: "Mekan aranıyor" },
          { value: "evde", label: "Ev / özel alan" },
          { value: "dis_mekan", label: "Açık alan / bahçe" },
        ],
      },
      {
        id: "sehir_ilce",
        label: "Şehir / ilçe",
        type: "text",
        placeholder: "Örn. İstanbul, Kadıköy",
      },
      {
        id: "adres_detay",
        label: "Adres / konum detayı",
        type: "textarea",
        placeholder: "Mekan adı, adres linki, giriş bilgileri",
      },
      {
        id: "butce_araligi",
        label: "Hedef bütçe aralığı",
        type: "select",
        optionsRef: "butce_araligi",
      },
      {
        id: "ozel_notlar",
        label: "Özel istekler",
        type: "textarea",
        placeholder: "Konsept, tema, planlama notları",
      },
    ],
  },
  organizasyon_catering: {
    label: "Yiyecek & İçecek",
    fields: [
      {
        id: "catering_turu",
        label: "Catering türü",
        type: "multiselect",
        options: [
          { value: "kokteyl", label: "Kokteyl" },
          { value: "tabldot", label: "Tabldot / set menü" },
          { value: "acik_bufe", label: "Açık büfe" },
          { value: "kahvalti", label: "Kahvaltı / brunch" },
          { value: "ogun", label: "Öğün (öğle / akşam)" },
          { value: "tatli", label: "Tatlı & atıştırmalık" },
          { value: "icecek_bar", label: "İçecek barı" },
        ],
      },
      {
        id: "servis_stili",
        label: "Servis stili",
        type: "select",
        options: [
          { value: "garson", label: "Garson servis" },
          { value: "self_servis", label: "Self servis / buffet" },
          { value: "paket", label: "Paket / teslim" },
        ],
      },
      {
        id: "ogun_zamani",
        label: "Hangi öğünler",
        type: "multiselect",
        options: [
          { value: "kahvalti", label: "Kahvaltı" },
          { value: "ogle", label: "Öğle" },
          { value: "aksam", label: "Akşam" },
          { value: "ara_ikram", label: "Ara ikram" },
        ],
      },
      {
        id: "diyet_istekleri",
        label: "Diyet / özel istekler",
        type: "multiselect",
        options: [
          { value: "vegan", label: "Vegan" },
          { value: "vejetaryen", label: "Vejetaryen" },
          { value: "glutensiz", label: "Glütensiz" },
          { value: "laktozsuz", label: "Laktozsuz" },
          { value: "helal", label: "Helal" },
          { value: "cocuk_menu", label: "Çocuk menüsü" },
        ],
      },
      {
        id: "ekipman_ihtiyaci",
        label: "Ekipman / hizmet",
        type: "multiselect",
        options: [
          { value: "mutfak_ekibi", label: "Şef & mutfak ekibi" },
          { value: "servis_personeli", label: "Servis personeli" },
          { value: "masa_sandalye", label: "Masa & sandalye" },
          { value: "servis_seti", label: "Tabak / çatal bıçak" },
          { value: "icecek_bar", label: "Barmen / içecek barı" },
        ],
      },
      {
        id: "personel_ihtiyaci",
        label: "İstenen servis personeli sayısı",
        type: "number",
        min: 0,
      },
      {
        id: "sunum_notu",
        label: "Menü / sunum notları",
        type: "textarea",
        placeholder: "Tercih edilen menü, servis süresi, demo tadım vb.",
      },
    ],
  },
  organizasyon_pasta: {
    label: "Pasta / Tatlı Detayları",
    fields: [
      {
        id: "pasta_turu",
        label: "Pasta türü",
        type: "select",
        options: [
          { value: "dugun_pastasi", label: "Düğün pastası" },
          { value: "nisan_pastasi", label: "Nişan pastası" },
          { value: "dogum_gunu", label: "Doğum günü pastası" },
          { value: "butik_pasta", label: "Butik pasta / konsept" },
          { value: "cupcake", label: "Cupcake / mini tatlı" },
          { value: "yas_pasta", label: "Yaş pasta" },
        ],
      },
      {
        id: "kisi_sayisi",
        label: "Kaç kişilik",
        type: "number",
        min: 1,
      },
      {
        id: "kat_sayisi",
        label: "Kat sayısı",
        type: "select",
        options: [
          { value: "tek", label: "Tek kat" },
          { value: "iki", label: "2 kat" },
          { value: "uc", label: "3 kat" },
          { value: "dort_plus", label: "4 kat +" },
        ],
      },
      {
        id: "tat_tercihi",
        label: "Tat / içerik tercihi",
        type: "multiselect",
        options: [
          { value: "cikolata", label: "Çikolatalı" },
          { value: "meyveli", label: "Meyveli" },
          { value: "kremali", label: "Kremalı" },
          { value: "vegan", label: "Vegan" },
          { value: "sekersiz", label: "Şekersiz / fit" },
        ],
      },
      {
        id: "ozel_tasarim",
        label: "Özel tasarım / tema",
        type: "select",
        options: [
          { value: "evet", label: "Evet, tasarım yapılacak" },
          { value: "hayir", label: "Hayır, klasik" },
        ],
      },
      {
        id: "teslimat_adresi",
        label: "Teslimat adresi / detay",
        type: "text",
        placeholder: "Adres, teslim saati, kurulum ihtiyacı",
      },
      {
        id: "teslim_tarihi",
        label: "Teslim tarihi",
        type: "text",
        placeholder: "GG.AA.YYYY",
      },
      {
        id: "alerji_notu",
        label: "Alerji / hassasiyet bilgisi",
        type: "textarea",
        placeholder: "Kuruyemiş, glüten, yumurta vb.",
      },
    ],
  },
  organizasyon_muzik: {
    label: "Müzik / Eğlence",
    fields: [
      {
        id: "muzik_turu",
        label: "Müzik / performans türü",
        type: "multiselect",
        options: [
          { value: "dj", label: "DJ" },
          { value: "orkestra", label: "Orkestra / grup" },
          { value: "fasil", label: "Fasıl / klasik" },
          { value: "keman", label: "Keman / yaylılar" },
          { value: "canli_sanatci", label: "Canlı sanatçı" },
        ],
      },
      {
        id: "ekip_buyuklugu",
        label: "Ekip büyüklüğü",
        type: "select",
        options: [
          { value: "solo", label: "Solo" },
          { value: "duo", label: "Duo" },
          { value: "trio", label: "Trio" },
          { value: "quartet", label: "Quartet" },
          { value: "tam_orkestra", label: "Tam orkestra (5+)" },
        ],
      },
      {
        id: "performans_suresi",
        label: "Performans süresi",
        type: "select",
        options: [
          { value: "60dk", label: "60 dk" },
          { value: "90dk", label: "90 dk" },
          { value: "120dk", label: "120 dk" },
          { value: "gece_boyu", label: "Gece boyunca" },
        ],
      },
      {
        id: "sahne_ihtiyaci",
        label: "Sahne / ekipman ihtiyacı",
        type: "multiselect",
        options: [
          { value: "ses_sistemi", label: "Ses sistemi" },
          { value: "isık", label: "Işık sistemi" },
          { value: "sahne_platform", label: "Sahne / platform" },
          { value: "mikrofon", label: "Mikrofon" },
          { value: "dj_setup", label: "DJ ekipmanı" },
        ],
      },
      {
        id: "mekan_tipi",
        label: "Performans alanı",
        type: "select",
        options: [
          { value: "kapali", label: "Kapalı alan" },
          { value: "acik", label: "Açık alan" },
          { value: "her_ikisi", label: "Her ikisi" },
        ],
      },
      {
        id: "sarki_listesi",
        label: "Özel şarkı / program notları",
        type: "textarea",
        placeholder: "Giriş, ilk dans, özel parçalar vb.",
      },
      {
        id: "prova_ihtiyaci",
        label: "Prova gereksinimi",
        type: "select",
        options: [
          { value: "provasiz", label: "Provasız" },
          { value: "gun_ici", label: "Etkinlik günü kısa prova" },
          { value: "ayri_gun", label: "Etkinlikten ayrı gün prova" },
        ],
      },
    ],
  },
  organizasyon_performans: {
    label: "Gösteri / Performans",
    fields: [
      {
        id: "performans_turu",
        label: "Performans türü",
        type: "multiselect",
        options: [
          { value: "dansci", label: "Dansçı" },
          { value: "animator", label: "Animatör" },
          { value: "palyaço", label: "Palyaço / çocuk eğlence" },
          { value: "kemanci", label: "Kemancı" },
          { value: "gosterici", label: "Gösteri ekibi" },
        ],
      },
      {
        id: "performans_sayisi",
        label: "Performans sayısı",
        type: "select",
        options: [
          { value: "tek", label: "Tek gösteri" },
          { value: "iki", label: "2 gösteri" },
          { value: "uc", label: "3 gösteri" },
          { value: "surekli", label: "Süre boyunca" },
        ],
      },
      {
        id: "sahne_alani",
        label: "Sahne alanı",
        type: "text",
        placeholder: "Örn. 3x4 m sahne, dans pisti vb.",
      },
      {
        id: "kostum_ihtiyaci",
        label: "Kostüm / tema",
        type: "select",
        options: [
          { value: "firma_kostum", label: "Firma kostüm sağlayacak" },
          { value: "ben_saglayacagim", label: "Tarafımızdan sağlanacak" },
          { value: "ortak_belirlenecek", label: "Birlikte belirlenecek" },
        ],
      },
      {
        id: "teknik_ihtiyac",
        label: "Teknik ihtiyaç",
        type: "multiselect",
        options: [
          { value: "ses_sistemi", label: "Ses sistemi" },
          { value: "isık", label: "Işık sistemi" },
          { value: "projeksiyon", label: "Görüntü / projeksiyon" },
          { value: "sahne", label: "Sahne / platform" },
        ],
      },
      {
        id: "program_notu",
        label: "Program / içerik notu",
        type: "textarea",
        placeholder: "Açılış dansı, çocuk etkinlikleri, gösteri detayları",
      },
      {
        id: "etkinlik_yasi",
        label: "Hedef yaş grubu / kitle",
        type: "text",
        placeholder: "Örn. çocuklar 5-8 yaş, yetişkin, karışık",
      },
    ],
  },
  organizasyon_cocuk: {
    label: "Çocuk Etkinliği",
    fields: [
      {
        id: "cocuk_yas_araligi",
        label: "Çocukların yaş aralığı",
        type: "text",
        placeholder: "Örn. 4-7 yaş",
      },
      {
        id: "katilimci_cocuk",
        label: "Katılacak çocuk sayısı",
        type: "number",
        min: 1,
      },
      {
        id: "etkinlik_temas",
        label: "Tema / konsept",
        type: "text",
        placeholder: "Süper kahraman, prenses, okula dönüş...",
      },
      {
        id: "etkinlik_alani",
        label: "Etkinlik alanı",
        type: "select",
        options: [
          { value: "evde", label: "Evde" },
          { value: "mekanda", label: "Etkinlik mekanı" },
          { value: "acik_alan", label: "Açık alan / park" },
          { value: "okul", label: "Okul / kreş" },
        ],
      },
      {
        id: "malzeme_ihtiyaci",
        label: "Malzeme ihtiyacı",
        type: "select",
        options: [
          { value: "firma_saglasin", label: "Firma sağlasın" },
          { value: "ben_saglayacagim", label: "Ben sağlayacağım" },
          { value: "birlikte_belirleyecegiz", label: "Birlikte belirlenecek" },
        ],
      },
      {
        id: "ozel_ihtiyaclar",
        label: "Özel ihtiyaçlar / notlar",
        type: "textarea",
        placeholder: "Alerji, özel gereksinim, ebeveyn istekleri...",
      },
      {
        id: "ebeveyn_katilimi",
        label: "Ebeveyn katılımı",
        type: "select",
        options: [
          { value: "surekli", label: "Tüm etkinlik boyunca" },
          { value: "kismi", label: "Kısmi / bazı bölümlerde" },
          { value: "hayir", label: "Gerekli değil" },
        ],
      },
    ],
  },
  organizasyon_giyim: {
    label: "Giyim / Tasarım",
    fields: [
      {
        id: "urun_turu",
        label: "Ürün türü",
        type: "select",
        options: [
          { value: "gelinlik", label: "Gelinlik" },
          { value: "abiye", label: "Abiye" },
          { value: "damatlik", label: "Damatlık" },
          { value: "bindalli", label: "Bindallı / kaftan" },
          { value: "mezuniyet", label: "Mezuniyet elbisesi" },
        ],
      },
      {
        id: "tarz_tercihi",
        label: "Tarz / konsept",
        type: "multiselect",
        options: [
          { value: "klasik", label: "Klasik" },
          { value: "modern", label: "Modern" },
          { value: "bohem", label: "Bohem" },
          { value: "tesettur", label: "Tesettür" },
          { value: "minimal", label: "Minimal" },
        ],
      },
      {
        id: "beden_olcusu",
        label: "Beden ölçüsü / not",
        type: "text",
        placeholder: "Beden, ölçü alınması gereken tarih",
      },
      {
        id: "kumas_tercihi",
        label: "Kumaş tercihi",
        type: "multiselect",
        options: [
          { value: "saten", label: "Saten" },
          { value: "ipek", label: "İpek" },
          { value: "şifon", label: "Şifon" },
          { value: "tulle", label: "Tül" },
          { value: "dantel", label: "Dantel" },
          { value: "krep", label: "Krep" },
        ],
      },
      {
        id: "prova_sayisi",
        label: "Öngörülen prova sayısı",
        type: "select",
        options: [
          { value: "1", label: "1" },
          { value: "2", label: "2" },
          { value: "3", label: "3" },
          { value: "4_plus", label: "4+" },
        ],
      },
      {
        id: "teslim_tarihi",
        label: "Hedef teslim tarihi",
        type: "text",
        placeholder: "GG.AA.YYYY",
      },
      {
        id: "aksesuar_ihtiyaci",
        label: "Aksesuar",
        type: "multiselect",
        options: [
          { value: "duvak", label: "Duvak" },
          { value: "kemer", label: "Kemer / kuşak" },
          { value: "taç", label: "Taç / saç aksesuarı" },
          { value: "eldiven", label: "Eldiven" },
          { value: "ayakkabi", label: "Uyumlu ayakkabı" },
        ],
      },
      {
        id: "referans_gorsel",
        label: "Referans / ilham linki",
        type: "text",
        placeholder: "Pinterest, Instagram veya görsel bağlantısı",
      },
    ],
  },
  organizasyon_arac: {
    label: "Araç / Ulaşım",
    fields: [
      {
        id: "arac_turu",
        label: "Araç türü",
        type: "select",
        options: [
          { value: "gelin_arabasi", label: "Gelin arabası" },
          { value: "klasik_araba", label: "Klasik araba" },
          { value: "luks_sedan", label: "Lüks sedan" },
          { value: "minibus", label: "Minibüs / VIP" },
          { value: "yat", label: "Yat / tekne" },
        ],
      },
      {
        id: "surucu_durumu",
        label: "Sürücü",
        type: "select",
        options: [
          { value: "firma_surucusu", label: "Firma sürücüsü" },
          { value: "ben_kullanacagim", label: "Kendim kullanacağım" },
        ],
      },
      {
        id: "kullanim_suresi",
        label: "Kullanım süresi",
        type: "select",
        options: [
          { value: "2_saat", label: "0-2 saat" },
          { value: "4_saat", label: "2-4 saat" },
          { value: "gece_boyu", label: "Gece boyunca" },
          { value: "gunluk", label: "Günlük" },
        ],
      },
      {
        id: "süsleme",
        label: "Araç süslemesi",
        type: "select",
        options: [
          { value: "firma_yapsin", label: "Firma yapsın" },
          { value: "hazir_var", label: "Hazır süsleme var" },
          { value: "istenmiyor", label: "Süsleme istemiyorum" },
        ],
      },
      {
        id: "baslangic_noktasi",
        label: "Başlangıç / rota",
        type: "text",
        placeholder: "Alınacak adres, güzergah, duraklar",
      },
      {
        id: "saat_araligi",
        label: "Kullanım saat aralığı",
        type: "text",
        placeholder: "Örn. 18:00-23:00",
      },
      {
        id: "kapasite",
        label: "Yolcu kapasitesi",
        type: "number",
        min: 1,
      },
    ],
  },
  organizasyon_mekan: {
    label: "Mekan / Alan",
    fields: [
      {
        id: "mekan_tipi",
        label: "Tercih edilen mekan türü",
        type: "select",
        options: [
          { value: "dugun_salonu", label: "Düğün salonu" },
          { value: "otel", label: "Otel / balo salonu" },
          { value: "restoran", label: "Restoran" },
          { value: "kir_bahcesi", label: "Kır bahçesi" },
          { value: "tekne", label: "Tekne / yat" },
          { value: "evde", label: "Ev / özel alan" },
        ],
      },
      {
        id: "kapasite",
        label: "Kapasite",
        type: "select",
        options: [
          { value: "0_100", label: "0-100" },
          { value: "100_200", label: "100-200" },
          { value: "200_400", label: "200-400" },
          { value: "400_plus", label: "400+" },
        ],
      },
      {
        id: "acik_kapali",
        label: "Alan tipi",
        type: "select",
        options: [
          { value: "kapali", label: "Kapalı" },
          { value: "acik", label: "Açık" },
          { value: "acik_kapali", label: "Açık + kapalı" },
        ],
      },
      {
        id: "paket_icerik",
        label: "Paket içeriği",
        type: "select",
        options: [
          { value: "sadece_mekan", label: "Sadece mekan" },
          { value: "mekan_ve_servis", label: "Mekan + catering" },
          { value: "tum_hizmetler", label: "Tüm hizmetler dahil" },
        ],
      },
      {
        id: "ek_hizmetler",
        label: "Ek hizmetler",
        type: "multiselect",
        options: [
          { value: "ses_isik", label: "Ses & ışık" },
          { value: "foto_video", label: "Fotoğraf / video" },
          { value: "otopark", label: "Otopark" },
          { value: "vestiyer", label: "Vestiyer" },
          { value: "cocuk_alani", label: "Çocuk alanı" },
        ],
      },
      {
        id: "butce_araligi",
        label: "Mekan bütçesi",
        type: "select",
        optionsRef: "butce_araligi",
      },
    ],
  },
  organizasyon_susleme: {
    label: "Süsleme & Dekorasyon",
    fields: [
      {
        id: "tema",
        label: "Tema / konsept",
        type: "multiselect",
        options: [
          { value: "klasik", label: "Klasik" },
          { value: "rustik", label: "Rustik" },
          { value: "modern", label: "Modern" },
          { value: "bohem", label: "Bohem" },
          { value: "cocuk", label: "Çocuk teması" },
          { value: "kurumsal", label: "Kurumsal" },
        ],
      },
      {
        id: "renk_paleti",
        label: "Renk paleti",
        type: "text",
        placeholder: "Örn. beyaz & altın, pastel tonlar",
      },
      {
        id: "suslenecek_alanlar",
        label: "Süsleme yapılacak alanlar",
        type: "multiselect",
        options: [
          { value: "masa", label: "Masa / sandalye" },
          { value: "gelin_yolu", label: "Gelin yolu" },
          { value: "sahne", label: "Sahne" },
          { value: "giris", label: "Giriş alanı" },
          { value: "tavan", label: "Tavan / ışık düzeni" },
          { value: "foto_kosesi", label: "Fotoğraf köşesi" },
        ],
      },
      {
        id: "cicek_tercihi",
        label: "Çiçek tercihi",
        type: "select",
        options: [
          { value: "canli", label: "Canlı çiçek" },
          { value: "yapay", label: "Yapay çiçek" },
          { value: "her_ikisi", label: "Her ikisi" },
          { value: "ciceksiz", label: "Çiçeksiz" },
        ],
      },
      {
        id: "ek_malzeme",
        label: "Ek malzemeler",
        type: "multiselect",
        options: [
          { value: "balon", label: "Balon" },
          { value: "sikisik_isik", label: "LED ışık" },
          { value: "sise", label: "Şamdan / mum" },
          { value: "konfeti", label: "Konfeti / volkan" },
          { value: "masa_nosyon", label: "Masa numaralandırma" },
        ],
      },
      {
        id: "kurulum_saati",
        label: "Kurulum saati",
        type: "text",
        placeholder: "Kurulum başlangıç saati, süre",
      },
      {
        id: "cicek_detay",
        label: "Çiçek / materyal detayı",
        type: "textarea",
        placeholder: "Aranjman türü, buket sayısı, balon vs.",
      },
    ],
  },
  organizasyon_dini: {
    label: "Dini / Kültürel Hizmetler",
    fields: [
      {
        id: "hizmet_turu",
        label: "Talep edilen hizmet",
        type: "select",
        options: [
          { value: "imam_nikahi", label: "İmam nikahı" },
          { value: "dini_merasim", label: "Dini merasim" },
          { value: "ilahiler", label: "İlahi grubu / fasıl" },
          { value: "dua", label: "Dua / sohbet" },
        ],
      },
      {
        id: "katilimci_sayisi",
        label: "Katılımcı sayısı",
        type: "number",
        min: 1,
      },
      {
        id: "mekan",
        label: "Mekan",
        type: "select",
        options: [
          { value: "evde", label: "Ev / özel alan" },
          { value: "mekanda", label: "Organizasyon mekanı" },
          { value: "cami", label: "Cami / mescit" },
        ],
      },
      {
        id: "ek_hizmetler",
        label: "Ek hizmetler",
        type: "multiselect",
        options: [
          { value: "ses_sistemi", label: "Ses sistemi" },
          { value: "foto_video", label: "Fotoğraf / video" },
          { value: "ikram", label: "İkram / catering" },
          { value: "ilahi_grubu", label: "İlahi grubu" },
        ],
      },
      {
        id: "ozel_notlar",
        label: "Özel notlar",
        type: "textarea",
        placeholder: "Merasim akışı, konuşmacı, program detayları",
      },
    ],
  },
  organizasyon_ekipman: {
    label: "Ekipman / Kiralama",
    fields: [
      {
        id: "ekipman_turu",
        label: "Ekipman türü",
        type: "multiselect",
        options: [
          { value: "masa", label: "Masa" },
          { value: "sandalye", label: "Sandalye" },
          { value: "cadir", label: "Çadır / tente" },
          { value: "ses_sistemi", label: "Ses sistemi" },
          { value: "isik_sistemi", label: "Işık sistemi" },
          { value: "sahne", label: "Sahne / platform" },
        ],
      },
      {
        id: "adet",
        label: "Adet / ihtiyaç",
        type: "number",
        min: 1,
      },
      {
        id: "kurulum_ihtiyaci",
        label: "Kurulum / taşıma",
        type: "select",
        options: [
          { value: "firma_yapsin", label: "Firma kurulum yapsın" },
          { value: "kendim_hallederim", label: "Kendim hallederim" },
        ],
      },
      {
        id: "kiralama_suresi",
        label: "Kiralama süresi",
        type: "select",
        options: [
          { value: "gunluk", label: "Günlük" },
          { value: "haftalik", label: "Haftalık" },
          { value: "hafta_sonu", label: "Weekend" },
          { value: "uzun_donem", label: "Uzun dönem" },
        ],
      },
      {
        id: "teslim_alim",
        label: "Teslim / teslim alma",
        type: "select",
        options: [
          { value: "firma_teslim", label: "Firma getirsin" },
          { value: "kendim_alirim", label: "Kendim teslim alırım" },
        ],
      },
      {
        id: "ek_not",
        label: "Ek notlar",
        type: "textarea",
        placeholder: "Kurulum saati, alan bilgisi, özel talepler",
      },
    ],
  },
  auto_general: {
    label: "Araç Genel Bilgileri",
    fields: [
      {
        id: "arac_tipi",
        label: "Araç tipi",
        type: "select",
        options: [
          { value: "binek", label: "Binek" },
          { value: "suv", label: "SUV" },
          { value: "ticari", label: "Commercial" },
          { value: "motosiklet", label: "Motosiklet" },
          { value: "diger", label: "Other" }
        ]
      },
      {
        id: "marka_model",
        label: "Marka / model",
        type: "text",
        placeholder: "Örn. Volkswagen Passat"
      },
      {
        id: "model_yili",
        label: "Model yılı",
        type: "number",
        min: 1980
      },
      {
        id: "km",
        label: "Kilometre",
        type: "number",
        min: 0
      },
      {
        id: "plaka",
        label: "Plaka (opsiyonel)",
        type: "text",
        placeholder: "34 ABC 123"
      },
      {
        id: "vites_turu",
        label: "Vites",
        type: "select",
        options: [
          { value: "otomatik", label: "Otomatik" },
          { value: "manuel", label: "Manuel" },
          { value: "yarı_otomatik", label: "Yarı otomatik" }
        ]
      },
      {
        id: "yakit_turu",
        label: "Yakıt türü",
        type: "select",
        options: [
          { value: "benzin", label: "Benzin" },
          { value: "dizel", label: "Dizel" },
          { value: "lpg", label: "LPG" },
          { value: "hibrit", label: "Hibrit" },
          { value: "elektrik", label: "Electrical" }
        ]
      },
      {
        id: "kullanim_tipi",
        label: "Kullanım tipi",
        type: "select",
        options: [
          { value: "bireysel", label: "Bireysel" },
          { value: "ticari", label: "Ticari / filo" }
        ]
      },
      {
        id: "servis_il",
        label: "Hizmet alınacak il",
        type: "text",
        placeholder: "Örn. İstanbul"
      },
      {
        id: "servis_ilce",
        label: "İlçe",
        type: "text",
        placeholder: "Örn. Kadıköy"
      },
      {
        id: "adres_detay",
        label: "Adres / konum detayı",
        type: "textarea",
        placeholder: "Atölye adresi veya aracın bulunduğu lokasyon"
      },
      {
        id: "randevu_tercihi",
        label: "Randevu tarihi / saati",
        type: "text",
        placeholder: "GG.AA.YYYY – Saat"
      },
      {
        id: "ulasim_secenegi",
        label: "Aracı teslim etme yöntemi",
        type: "select",
        options: [
          { value: "kendim_getiririm", label: "Kendim getireceğim" },
          { value: "cekici", label: "Çekici / taşıma gerekiyor" },
          { value: "mobil_servis", label: "Mobil servis gelsin" }
        ]
      },
      {
        id: "sorun_tanimi",
        label: "Talep / sorun tanımı",
        type: "textarea",
        placeholder: "Yaşadığınız sorunu, istediğiniz işlemi detaylandırın"
      }
    ]
  },
  auto_mechanic: {
    label: "Mekanik & Bakım",
    fields: [
      {
        id: "bakim_turu",
        label: "İstenen bakım / işlem",
        type: "multiselect",
        options: [
          { value: "periyodik", label: "Periyodik bakım" },
          { value: "yag_degisim", label: "Yağ & filtre değişimi" },
          { value: "balata", label: "Fren balatası" },
          { value: "baski_balata", label: "Baskı balata" },
          { value: "klima", label: "Klima bakımı" },
          { value: "motor_ariza", label: "Motor arızası" },
          { value: "sanziman", label: "Şanzıman" }
        ]
      },
      {
        id: "parca_temini",
        label: "Parçayı kim temin edecek?",
        type: "select",
        options: [
          { value: "musteri", label: "Ben temin edeceğim" },
          { value: "servis", label: "Usta/servis temin etsin" }
        ]
      },
      {
        id: "aciliyet",
        label: "Aciliyet",
        type: "select",
        options: [
          { value: "acil", label: "Acil" },
          { value: "hafta_ici", label: "Bu hafta içinde" },
          { value: "esnek", label: "Flexible" }
        ]
      },
      {
        id: "hizmet_yeri",
        label: "Hizmet yeri",
        type: "select",
        options: [
          { value: "servis", label: "Serviste / ustanın yerinde" },
          { value: "mobil", label: "Mobil servis gelsin" }
        ]
      },
      {
        id: "garanti",
        label: "Garanti isteği",
        type: "select",
        options: [
          { value: "evet", label: "Garanti belgesi istiyorum" },
          { value: "hayir", label: "Gerekli değil" }
        ]
      }
    ]
  },
  auto_body: {
    label: "Kaporta / Kaplama",
    fields: [
      {
        id: "islem_turu",
        label: "İşlem türü",
        type: "multiselect",
        options: [
          { value: "folyo", label: "Folyo kaplama" },
          { value: "seramik", label: "Seramik kaplama" },
          { value: "boya", label: "Paint" },
          { value: "gocuk", label: "Boyasız göçük düzeltme" },
          { value: "cam_filmi", label: "Cam filmi" }
        ]
      },
      {
        id: "panel_sayisi",
        label: "İşlem yapılacak bölüm",
        type: "select",
        options: [
          { value: "kismi", label: "Kısmi / belirli panel" },
          { value: "tum_arac", label: "Tüm araç" }
        ]
      },
      {
        id: "renk_tercihi",
        label: "Renk / desen tercihi",
        type: "text",
        placeholder: "Örn. mat siyah, orijinal renk kodu"
      },
      {
        id: "hasar_durumu",
        label: "Hasar durumu",
        type: "multiselect",
        options: [
          { value: "cizik", label: "Çizik" },
          { value: "gocuk", label: "Göçük" },
          { value: "boya_atmasi", label: "Boya atması" },
          { value: "kaza", label: "Kaza hasarı" }
        ]
      },
      {
        id: "fotograf",
        label: "Fotoğraf paylaşımı",
        type: "select",
        options: [
          { value: "var", label: "Var, paylaşabilirim" },
          { value: "yok", label: "Şu an yok" }
        ]
      },
      {
        id: "teslim_suresi",
        label: "Beklenen teslim süresi",
        type: "select",
        options: [
          { value: "1_gun", label: "1 gün" },
          { value: "2_3_gun", label: "2-3 gün" },
          { value: "hafta", label: "1 hafta+" }
        ]
      }
    ]
  },
  auto_detailing: {
    label: "Detaylı Temizlik & Koruma",
    fields: [
      {
        id: "detay_paketi",
        label: "Paket / kapsam",
        type: "multiselect",
        options: [
          { value: "ic", label: "İç temizlik" },
          { value: "dis", label: "Dış temizlik" },
          { value: "detay", label: "Detaylı temizlik" },
          { value: "koltuk_yikama", label: "Koltuk yıkama" },
          { value: "motor_temizligi", label: "Motor temizliği" },
          { value: "ceramic_coating", label: "Seramik kaplama" }
        ]
      },
      {
        id: "koltuk_malzeme",
        label: "Koltuk malzemesi",
        type: "select",
        options: [
          { value: "kumaş", label: "Kumaş" },
          { value: "deri", label: "Deri" },
          { value: "alcantara", label: "Alcantara" }
        ]
      },
      {
        id: "leke_durumu",
        label: "Leke / kir durumu",
        type: "multiselect",
        options: [
          { value: "hafif", label: "Hafif" },
          { value: "orta", label: "Medium" },
          { value: "agir", label: "Ağır" }
        ]
      },
      {
        id: "koruma_ihtiyaci",
        label: "Ek koruma isteği",
        type: "multiselect",
        options: [
          { value: "seramik", label: "Seramik kaplama" },
          { value: "boya_koruma", label: "Boya koruma" },
          { value: "film", label: "Şeffaf film" }
        ]
      },
      {
        id: "bekleme_alani",
        label: "Bekleme alanı",
        type: "select",
        options: [
          { value: "gerekli", label: "Evet, fırsat olursa" },
          { value: "gerekli_degil", label: "Hayır" }
        ]
      },
      {
        id: "randevu_tarihi",
        label: "Randevu tarihi / saat",
        type: "text",
        placeholder: "GG.AA.YYYY – Saat"
      }
    ]
  },
  auto_tire: {
    label: "Lastik & Jant",
    fields: [
      {
        id: "lastik_ebat",
        label: "Lastik ebat",
        type: "text",
        placeholder: "Örn. 205/55 R16"
      },
      {
        id: "adet",
        label: "Adet",
        type: "number",
        min: 1
      },
      {
        id: "sezon",
        label: "Sezon",
        type: "select",
        options: [
          { value: "yaz", label: "Yaz" },
          { value: "kis", label: "Kış" },
          { value: "4_mevsim", label: "4 mevsim" }
        ]
      },
      {
        id: "jant_durumu",
        label: "Jant durumu",
        type: "select",
        options: [
          { value: "var", label: "Jantlar mevcut" },
          { value: "degisecek", label: "Jant değişecek" }
        ]
      },
      {
        id: "balans",
        label: "Balans ayarı",
        type: "select",
        options: [
          { value: "evet", label: "Evet yapılsın" },
          { value: "hayir", label: "Gerek yok" }
        ]
      },
      {
        id: "montaj_lokasyonu",
        label: "Montaj lokasyonu",
        type: "select",
        options: [
          { value: "serviste", label: "Serviste" },
          { value: "yerimde", label: "Adresimde mobil servis" }
        ]
      },
      {
        id: "depolama",
        label: "Lastik depolama",
        type: "select",
        options: [
          { value: "ihtiyac_var", label: "Depolama hizmeti istiyorum" },
          { value: "ihtiyac_yok", label: "Gerek yok" }
        ]
      }
    ]
  },
  auto_expert: {
    label: "Ekspertiz",
    fields: [
      {
        id: "paket",
        label: "Ekspertiz paketi",
        type: "select",
        options: [
          { value: "standart", label: "Standart" },
          { value: "premium", label: "Premium" },
          { value: "detayli", label: "Detaylı / kapsamlı" }
        ]
      },
      {
        id: "mobil_hizmet",
        label: "Mobil hizmet",
        type: "select",
        options: [
          { value: "evet", label: "Evet, mobil ekspertiz" },
          { value: "hayir", label: "Hayır, servise getirebilirim" }
        ]
      },
      {
        id: "rapor_talebi",
        label: "Rapor talebi",
        type: "select",
        options: [
          { value: "pdf", label: "PDF / dijital" },
          { value: "yazili", label: "Yazılı rapor" },
          { value: "ikisi", label: "Her ikisi" }
        ]
      },
      {
        id: "hizmet_lokasyonu",
        label: "Ekspertiz yapılacak lokasyon",
        type: "text",
        placeholder: "Adres veya bayii bilgisi"
      },
      {
        id: "plaka_bilgisi",
        label: "Araç plakası (opsiyonel)",
        type: "text",
        placeholder: "34 ABC 123"
      },
      {
        id: "alici_profili",
        label: "Alıcı profili",
        type: "select",
        options: [
          { value: "bireysel", label: "Bireysel" },
          { value: "galeri", label: "Galeri / bayi" },
          { value: "filo", label: "Filo" }
        ]
      },
    ]
  },
  auto_electric: {
    label: "Elektrik & Elektronik",
    fields: [
      {
        id: "elektrik_hizmet",
        label: "İstenen hizmetler",
        type: "multiselect",
        options: [
          { value: "aku", label: "Akü" },
          { value: "aydinlatma", label: "Far / aydınlatma" },
          { value: "marş", label: "Marş / şarj sistemi" },
          { value: "beyin", label: "Beyin / elektronik arıza" },
          { value: "klima", label: "Klima elektrik" }
        ]
      },
      {
        id: "ariza_durumu",
        label: "Arıza açıklaması",
        type: "textarea",
        placeholder: "Gösterge uyarısı, yaşanan sorunlar"
      },
      {
        id: "diagnostik",
        label: "Diagnostik cihaz bağlantısı",
        type: "select",
        options: [
          { value: "gerekli", label: "Required" },
          { value: "gerekli_degil", label: "Gerekli değil" }
        ]
      },
      {
        id: "uyari_lambasi",
        label: "Yanıp sönen uyarı lambası",
        type: "text",
        placeholder: "Örn. motor arıza, ABS, airbag"
      }
    ]
  },
  job_general: {
      label: "İş İlanı Genel Bilgiler",
      fields: [
        {
          id: "sirket_adi",
          label: "Şirket / İşveren adı",
          type: "text",
          placeholder: "Örn. KanadaWork"
        },
        {
          id: "lokasyon_sehir",
          label: "Şehir",
          type: "text",
          placeholder: "Örn. Toronto"
        },
        {
          id: "lokasyon_bolge",
          label: "Province / Region",
          type: "text",
          placeholder: "e.g. Ontario"
        },
        {
          id: "calisma_duzeni",
          label: "Work Arrangement",
          type: "select",
          options: [
            { value: "yerinde", label: "On-Site" },
            { value: "hibrit", label: "Hybrid" },
            { value: "uzaktan", label: "Remote" }
          ]
        },
        {
          id: "istihdam_turu",
          label: "Working Style",
          type: "select",
          options: [
            { value: "tam_zamanli", label: "Full-Time" },
            { value: "yari_zamanli", label: "Part-Time" },
            { value: "donemsel", label: "Seasonal / Temporary" },
            { value: "sozlesmeli", label: "Contract" },
            { value: "proje_bazli", label: "Project-Based" },
            { value: "staj", label: "Internship" }
          ]
        },
        {
          id: "baslangic_tarihi",
          label: "Start Date",
          type: "text",
          placeholder: "DD.MM.YYYY or Flexible"
        },
        {
          id: "ucret_tipi",
          label: "Salary Type",
          type: "select",
          options: [
            { value: "saatlik", label: "Hourly" },
            { value: "haftalik", label: "Weekly" },
            { value: "aylik", label: "Monthly" },
            { value: "yillik", label: "Yearly" }
          ]
        },
        {
          id: "ucret_min",
          label: "Salary (min)",
          type: "number",
          min: 0
        },
        {
          id: "ucret_max",
          label: "Salary (max)",
          type: "number",
          min: 0
        },
        {
          id: "para_birimi",
          label: "Currency",
          type: "select",
          options: [
            { value: "cad", label: "CAD" }
          ]
        },
        {
          id: "pozisyon_ozet",
          label: "Position Summary",
          type: "textarea",
          placeholder: "General purpose of the role"
        },
        {
          id: "sorumluluklar",
          label: "Key Responsibilities",
          type: "textarea",
          placeholder: "Expected tasks"
        },
        {
          id: "yan_haklar",
          label: "Benefits",
          type: "textarea",
          placeholder: "Paid leave, health insurance, etc."
        },
        {
          id: "iletisim_email",
          label: "Contact Email",
          type: "text",
          placeholder: "hr@example.com"
        },
        {
          id: "iletisim_telefon",
          label: "Contact Phone",
          type: "text",
          placeholder: "+1 416 ..."
        }
      ]
    },
    job_schedule: {
      label: "Working Hours",
      fields: [
        {
          id: "vardiya_turleri",
          label: "Vardiya türleri",
          type: "multiselect",
          options: [
            { value: "gunduz", label: "Gündüz" },
            { value: "gece", label: "Gece" },
            { value: "hafta_sonu", label: "Weekend" },
            { value: "tatil", label: "Resmi tatil" },
            { value: "esnek", label: "Flexible" }
          ]
        },
        {
          id: "calisma_gunleri",
          label: "Çalışma günleri",
          type: "multiselect",
          options: [
            { value: "pazartesi", label: "Pazartesi" },
            { value: "sali", label: "Salı" },
            { value: "carsamba", label: "Çarşamba" },
            { value: "persembe", label: "Perşembe" },
            { value: "cuma", label: "Cuma" },
            { value: "cumartesi", label: "Cumartesi" },
            { value: "pazar", label: "Pazar" }
          ]
        },
        {
          id: "fazla_mesai",
          label: "Fazla mesai",
          type: "select",
          options: [
            { value: "zorunlu", label: "Required" },
            { value: "opsiyonel", label: "Opsiyonel" },
            { value: "yok", label: "No" }
          ]
        },
        {
          id: "seyahat",
          label: "Seyahat sıklığı",
          type: "select",
          options: [
            { value: "yok", label: "Seyahat yok" },
            { value: "ayda_bir", label: "Ayda bir" },
            { value: "ayda_birkac", label: "Ayda birkaç kez" },
            { value: "sik", label: "Sık sık" }
          ]
        },
        {
          id: "vardiya_notu",
          label: "Vardiya notu",
          type: "textarea",
          placeholder: "Vardiya planı, rotasyon detayları"
        }
      ]
    },
  job_requirements: {
      label: "Requirements",
      fields: [
        {
          id: "deneyim_yili",
          label: "Minimum Experience (years)",
          type: "number",
          min: 0
        },
        {
          id: "egitim_durumu",
          label: "Education Level",
          type: "select",
          options: [
            { value: "lise", label: "High School" },
            { value: "onlisans", label: "Associate Degree" },
            { value: "lisans", label: "Bachelor's Degree" },
            { value: "yuksek_lisans", label: "Master's Degree" },
            { value: "doktora", label: "PhD" },
            { value: "sertifika", label: "Certificate / Trade License" }
          ]
        },
        {
          id: "sertifikalar",
          label: "Required Certifications",
          type: "textarea",
          placeholder: "Professional license, permit"
        },
        {
          id: "diller",
          label: "Required Languages",
          type: "multiselect",
          options: [
            { value: "turkce", label: "Turkish" },
            { value: "ingilizce", label: "English" },
            { value: "fransizca", label: "French" },
            { value: "ispanyolca", label: "Spanish" },
            { value: "diger", label: "Other" }
          ]
        },
        {
          id: "guvenlik_taramasi",
          label: "Security / Background Check",
          type: "select",
          options: [
            { value: "gerekli", label: "Required" },
            { value: "istege_bagli", label: "Optional" },
            { value: "gerekmiyor", label: "Not Required" }
          ]
        },
        {
          id: "beceriler",
          label: "Key Skills",
          type: "textarea",
          placeholder: "Technical and social skills"
        }
      ]
    },
  job_hospitality: {
      label: "Hospitality / Tourism",
      fields: [
        {
          id: "mekan_tipi",
          label: "Venue Type",
          type: "select",
          options: [
            { value: "restoran", label: "Restaurant" },
            { value: "otel", label: "Hotel" },
            { value: "kafe", label: "Cafe" },
            { value: "bar", label: "Bar / Nightclub" },
            { value: "etkinlik", label: "Event / Catering" }
          ]
        },
        {
          id: "servis_stili",
          label: "Service Style",
          type: "multiselect",
          options: [
            { value: "masa", label: "Table Service" },
            { value: "self_servis", label: "Self-Service" },
            { value: "buffet", label: "Buffet" },
            { value: "oda_servisi", label: "Room Service" }
          ]
        },
        {
          id: "alkol_yetkisi",
          label: "Alcohol Service License",
          type: "select",
          options: [
            { value: "zorunlu", label: "Required" },
            { value: "tercih", label: "Preferred" },
            { value: "gerekmiyor", label: "Not Required" }
          ]
        },
        {
          id: "pos_deneyimi",
          label: "POS / Cash Register Experience",
          type: "select",
          options: [
            { value: "zorunlu", label: "Required" },
            { value: "tercih", label: "Preferred" },
            { value: "gerekmiyor", label: "Not Required" }
          ]
        },
        {
          id: "uniform",
          label: "Uniform",
          type: "select",
          options: [
            { value: "sirket_saglar", label: "Company Provides" },
            { value: "calisan_saglar", label: "Employee Provides" }
          ]
        }
      ]
    },
  job_healthcare: {
      label: "Healthcare Services",
      fields: [
        {
          id: "kurum_turu",
          label: "Institution Type",
          type: "select",
          options: [
            { value: "hastane", label: "Hospital" },
            { value: "klinik", label: "Clinic" },
            { value: "bakim_evi", label: "Care Home" },
            { value: "evde_bakim", label: "Home Care" }
          ]
        },
        {
          id: "hasta_grubu",
          label: "Patient / Client Group",
          type: "multiselect",
          options: [
            { value: "yenidogan", label: "Newborn" },
            { value: "cocuk", label: "Children" },
            { value: "yetiskin", label: "Adult" },
            { value: "yasli", label: "Elderly" }
          ]
        },
        {
          id: "lisans_durumu",
          label: "License / Permit Status",
          type: "select",
          options: [
            { value: "gecerli", label: "Valid" },
            { value: "basvuru_asamasinda", label: "Application in Progress" },
            { value: "gerekmiyor", label: "Not Required" }
          ]
        },
        {
          id: "asilar",
          label: "Zorunlu aşılar",
          type: "select",
          options: [
            { value: "tamamlandi", label: "Tamamlandı" },
            { value: "planlaniyor", label: "Planlanıyor" },
            { value: "belirsiz", label: "Belirsiz" }
          ]
        },
        {
          id: "ozel_beceriler",
          label: "Özel beceriler",
          type: "textarea",
          placeholder: "Yoğun bakım, pediatri, fizyoterapi vb."
        }
      ]
    },
  job_trades: {
      label: "Usta / Teknik",
      fields: [
        {
          id: "calisma_alani",
          label: "Çalışma alanı",
          type: "select",
          options: [
            { value: "saha", label: "Saha / şantiye" },
            { value: "atolye", label: "Atölye / fabrika" },
            { value: "hizmet", label: "Hizmet / mobil" }
          ]
        },
        {
          id: "kullanilan_aletler",
          label: "Ana ekipman / aletler",
          type: "textarea",
          placeholder: "Örn. CNC, kaynak ekipmanı, el aletleri"
        },
        {
          id: "sertifika_secimi",
          label: "Zorunlu güvenlik / sertifika",
          type: "multiselect",
          options: [
            { value: "ustalik", label: "Ustalık belgesi" },
            { value: "journeyman", label: "Journeyman / Red Seal" },
            { value: "whmis", label: "WHMIS" },
            { value: "working_at_heights", label: "Working at Heights" }
          ]
        },
        {
          id: "sendika",
          label: "Sendika üyesi",
          type: "select",
          options: [
            { value: "evet", label: "Evet" },
            { value: "hayir", label: "No" },
            { value: "opsiyonel", label: "Opsiyonel" }
          ]
        }
      ]
    },
  job_transport: {
      label: "Ulaşım / Taşımacılık",
      fields: [
        {
          id: "arac_turu",
          label: "Araç türü",
          type: "multiselect",
          options: [
            { value: "binek", label: "Binek" },
            { value: "van", label: "Van" },
            { value: "kamyon", label: "Kamyon" },
            { value: "otobus", label: "Otobüs" },
            { value: "agir_vasita", label: "Ağır vasıta" }
          ]
        },
        {
          id: "ehliyet_sinifi",
          label: "Ehliyet sınıfı",
          type: "select",
          options: [
            { value: "b", label: "B" },
            { value: "c", label: "C" },
            { value: "d", label: "D" },
            { value: "g", label: "G" },
            { value: "az_bz", label: "AZ / BZ" }
          ]
        },
        {
          id: "rota_turu",
          label: "Rota türü",
          type: "select",
          options: [
            { value: "sehirici", label: "Şehir içi" },
            { value: "sehirdisi", label: "Şehir dışı" },
            { value: "uluslararasi", label: "Uluslararası" }
          ]
        },
        {
          id: "tasima_turu",
          label: "Taşıma tipi",
          type: "select",
          options: [
            { value: "yolcu", label: "Yolcu" },
            { value: "yuk", label: "Yük" },
            { value: "ozel", label: "Özel / VIP" }
          ]
        },
        {
          id: "surus_kaydi",
          label: "Sürüş kaydı",
          type: "select",
          options: [
            { value: "temiz", label: "Temiz" },
            { value: "ufak_cezalar", label: "Küçük ihlaller" },
            { value: "inceleme", label: "İncelenecek" }
          ]
        }
      ]
    },
  job_tech: {
      label: "Teknoloji / BT",
      fields: [
        {
          id: "tech_stack",
          label: "Teknoloji / yazılım stack",
          type: "textarea",
          placeholder: "Örn. React, Node.js, SQL"
        },
        {
          id: "yontemler",
          label: "Çalışma yöntemleri",
          type: "multiselect",
          options: [
            { value: "agile", label: "Agile" },
            { value: "scrum", label: "Scrum" },
            { value: "kanban", label: "Kanban" },
            { value: "waterfall", label: "Waterfall" }
          ]
        },
        {
          id: "devops",
          label: "DevOps / bulut araçları",
          type: "textarea",
          placeholder: "Örn. AWS, Docker, Jenkins"
        },
        {
          id: "uzak_iletisim",
          label: "Uzaktan çalışma araçları",
          type: "textarea",
          placeholder: "Örn. Slack, Jira"
        }
      ]
    },
  job_creative: {
      label: "Yaratıcı / Sanatsal",
      fields: [
        {
          id: "portfoy",
          label: "Portföy bağlantısı",
          type: "text",
          placeholder: "https://..."
        },
        {
          id: "kreatif_araclar",
          label: "Kullanılan araçlar",
          type: "multiselect",
          options: [
            { value: "adobe", label: "Adobe CC" },
            { value: "figma", label: "Figma / Sketch" },
            { value: "cad", label: "CAD" },
            { value: "kamera", label: "Profesyonel kamera" },
            { value: "muzik", label: "Müzik prodüksiyon" }
          ]
        },
        {
          id: "teslimatlar",
          label: "Beklenen teslimatlar",
          type: "textarea",
          placeholder: "Örn. sosyal medya görseli, kampanya görseli"
        }
      ]
    },
  job_office: {
      label: "Ofis / Yönetim",
      fields: [
        {
          id: "departman",
          label: "Departman",
          type: "select",
          options: [
            { value: "muhasebe", label: "Muhasebe" },
            { value: "ik", label: "İK" },
            { value: "pazarlama", label: "Pazarlama" },
            { value: "satis", label: "Satış" },
            { value: "destek", label: "Müşteri destek" }
          ]
        },
        {
          id: "raporlama",
          label: "Raporlama / yönetici",
          type: "text",
          placeholder: "Örn. Operasyon Müdürü"
        },
        {
          id: "ofis_araclari",
          label: "Ofis yazılımları",
          type: "textarea",
          placeholder: "ERP, CRM, MS Office vb."
        }
      ]
    },
  job_beauty: {
      label: "Güzellik & Bakım",
      fields: [
        {
          id: "hizmet_turleri",
          label: "Verilen hizmetler",
          type: "multiselect",
          options: [
            { value: "sac", label: "Saç" },
            { value: "makyaj", label: "Makyaj" },
            { value: "cilt", label: "Cilt / bakım" },
            { value: "masaj", label: "Masaj" },
            { value: "tirnak", label: "Manikür / pedikür" }
          ]
        },
        {
          id: "calisma_alani",
          label: "Çalışma alanı",
          type: "select",
          options: [
            { value: "salon", label: "Living Room" },
            { value: "mobil", label: "Mobil" },
            { value: "ev", label: "Ev" }
          ]
        },
        {
          id: "urun_tedariki",
          label: "Ürün tedariki",
          type: "select",
          options: [
            { value: "isveren", label: "İşveren sağlar" },
            { value: "calisan", label: "Çalışan sağlar" },
            { value: "ortak", label: "Paylaşımlı" }
          ]
        }
      ]
    },
  job_security: {
      label: "Güvenlik",
      fields: [
        {
          id: "guvenlik_seviyesi",
          label: "Güvenlik / izin düzeyi",
          type: "select",
          options: [
            { value: "yok", label: "No" },
            { value: "talep", label: "Talep edilecek" },
            { value: "var", label: "Yes" }
          ]
        },
        {
          id: "silah_ruhsati",
          label: "Silah ruhsatı",
          type: "select",
          options: [
            { value: "zorunlu", label: "Required" },
            { value: "tercih", label: "Preferred" },
            { value: "gerekmiyor", label: "Not Required" }
          ]
        },
        {
          id: "devriye_turu",
          label: "Devriye / görev türü",
          type: "multiselect",
          options: [
            { value: "yaya", label: "Yaya" },
            { value: "arac", label: "Araç" },
            { value: "cctv", label: "CCTV" },
            { value: "etkinlik", label: "Etkinlik" }
          ]
        }
      ]
    },
  job_childcare: {
    label: "Eğitim / Çocuk Bakımı",
    fields: [
      {
        id: "yas_gruplari",
        label: "Çalışılacak yaş grupları",
        type: "multiselect",
        options: [
          { value: "0_2", label: "0-2" },
          { value: "3_5", label: "3-5" },
          { value: "6_12", label: "6-12" },
          { value: "12_plus", label: "12+" }
        ]
      },
      {
        id: "sinif_buyuklugu",
        label: "Sınıf / grup büyüklüğü",
        type: "select",
        options: [
          { value: "kucuk", label: "0-10" },
          { value: "orta", label: "11-20" },
          { value: "buyuk", label: "20+" }
        ]
      },
      {
        id: "mufredat",
        label: "Müfredat / program",
        type: "textarea",
        placeholder: "Montessori, STEM, bireysel gelişim vb."
      },
      {
        id: "ilk_yardim",
        label: "İlk yardım / CPR",
        type: "select",
        options: [
          { value: "gecerli", label: "Geçerli" },
          { value: "planli", label: "Planlı" },
          { value: "gerekmiyor", label: "Not Required" }
        ]
      }
    ]
  },
  job_logistics: {
    label: "Depo / Lojistik",
    fields: [
      {
        id: "depo_turu",
        label: "Depo / çalışma alanı",
        type: "select",
        options: [
          { value: "kuru", label: "Kuru depo" },
          { value: "soguk", label: "Soğuk hava" },
          { value: "dis_saha", label: "Açık saha" }
        ]
      },
      {
        id: "agirlik_kaldirma",
        label: "Maksimum kaldırma kapasitesi",
        type: "select",
        options: [
          { value: "10kg", label: "10 kg" },
          { value: "25kg", label: "25 kg" },
          { value: "40kg", label: "40 kg" },
          { value: "daha_fazla", label: "40 kg üzeri" }
        ]
      },
      {
        id: "forklift_sertifika",
        label: "Forklift / ekipman sertifikası",
        type: "select",
        options: [
          { value: "var", label: "Yes" },
          { value: "yok", label: "No" },
          { value: "alinacak", label: "Alınabilir" }
        ]
      },
      {
        id: "envanter_sistemi",
        label: "Kullanılan envanter / ERP sistemi",
        type: "text",
        placeholder: "Örn. SAP, Oracle, Netsuite"
      },
      {
        id: "gece_vardiyasi",
        label: "Gece vardiyası",
        type: "select",
        options: [
          { value: "zorunlu", label: "Required" },
          { value: "opsiyonel", label: "Opsiyonel" },
          { value: "yok", label: "No" }
        ]
      }
    ]
  },
};


export const SERVICE_MODULE_MAP: Record<string, string[]> = {
  "para-transferi": ["nakliyat_para_transfer"],
  "arac-bakim": ["auto_general", "auto_mechanic"],
  "arac-folyo-kaplama": ["auto_general", "auto_body"],
  "arac-kaplama": ["auto_general", "auto_body"],
  "arac-seramik-kaplama": ["auto_general", "auto_body", "auto_detailing"],
  "balata-degisimi": ["auto_general", "auto_mechanic"],
  "baski-balata-degisimi": ["auto_general", "auto_mechanic"],
  "boyasiz-gocuk-duzeltme": ["auto_general", "auto_body"],
  "cam-filmi": ["auto_general", "auto_detailing"],
  "detayli-arac-temizligi": ["auto_general", "auto_detailing"],
  "lastikci": ["auto_general", "auto_tire"],
  "lastik-degisimi": ["auto_general", "auto_tire"],
  "motor-yag-degisimi": ["auto_general", "auto_mechanic"],
  "oto-boya": ["auto_general", "auto_body"],
  "oto-cam-filmi": ["auto_general", "auto_detailing"],
  "oto-ekspertiz": ["auto_general", "auto_expert"],
  "oto-elektrik": ["auto_general", "auto_electric"],
  "oto-kaporta-boya": ["auto_general", "auto_body"],
  "oto-klima": ["auto_general", "auto_mechanic", "auto_electric"],
  "oto-lastik": ["auto_general", "auto_tire"],
  "oto-seramik-kaplama": ["auto_general", "auto_body", "auto_detailing"],
  "oto-tamir": ["auto_general", "auto_mechanic", "auto_electric"],
  "advertising-marketing-specialist": ["job_general", "job_schedule", "job_requirements", "job_office", "job_creative"],
  "accountant": ["job_general", "job_schedule", "job_requirements", "job_office"],
  "auto-body-technician": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "bartender": ["job_general", "job_schedule", "job_requirements", "job_hospitality"],
  "baker": ["job_general", "job_schedule", "job_requirements", "job_hospitality"],
  "bellhop-porter": ["job_general", "job_schedule", "job_requirements", "job_hospitality"],
  "cashier": ["job_general", "job_schedule", "job_requirements", "job_hospitality"],
  "chef-cook": ["job_general", "job_schedule", "job_requirements", "job_hospitality"],
  "cleaner-janitor": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "construction-worker": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "cosmetologist-beauty-therapist": ["job_general", "job_schedule", "job_requirements", "job_beauty"],
  "customer-service-representative": ["job_general", "job_schedule", "job_requirements", "job_office"],
  "data-analyst": ["job_general", "job_schedule", "job_requirements", "job_tech"],
  "designer": ["job_general", "job_schedule", "job_requirements", "job_creative"],
  "driver-chauffeur": ["job_general", "job_schedule", "job_requirements", "job_transport"],
  "early-childhood-educator-ece": ["job_general", "job_schedule", "job_requirements", "job_childcare"],
  "electrician": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "electrician-helper": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "fashion-designer": ["job_general", "job_schedule", "job_requirements", "job_creative"],
  "food-counter-attendant": ["job_general", "job_schedule", "job_requirements", "job_hospitality"],
  "graphic-designer": ["job_general", "job_schedule", "job_requirements", "job_creative"],
  "hairdresser-hairstylist": ["job_general", "job_schedule", "job_requirements", "job_beauty"],
  "hotel-manager": ["job_general", "job_schedule", "job_requirements", "job_hospitality", "job_office"],
  "human-resources-specialist": ["job_general", "job_schedule", "job_requirements", "job_office"],
  "hvac-technician": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "it-support-specialist": ["job_general", "job_schedule", "job_requirements", "job_tech"],
  "janitorial-supervisor": ["job_general", "job_schedule", "job_requirements", "job_trades", "job_office"],
  "landscaper-groundskeeper": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "marketing-coordinator": ["job_general", "job_schedule", "job_requirements", "job_office", "job_creative"],
  "massage-therapist": ["job_general", "job_schedule", "job_requirements", "job_beauty"],
  "mechanic": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "midwife": ["job_general", "job_schedule", "job_requirements", "job_healthcare"],
  "music-teacher": ["job_general", "job_schedule", "job_requirements", "job_creative", "job_childcare"],
  "nurse": ["job_general", "job_schedule", "job_requirements", "job_healthcare"],
  "physician": ["job_general", "job_schedule", "job_requirements", "job_healthcare"],
  "personal-support-worker-psw": ["job_general", "job_schedule", "job_requirements", "job_healthcare"],
  "photographer": ["job_general", "job_schedule", "job_requirements", "job_creative"],
  "physiotherapist": ["job_general", "job_schedule", "job_requirements", "job_healthcare"],
  "plumber": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "painter-decorator": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "mason-bricklayer": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "receptionist": ["job_general", "job_schedule", "job_requirements", "job_hospitality", "job_office"],
  "restaurant-manager": ["job_general", "job_schedule", "job_requirements", "job_hospitality", "job_office"],
  "sales-representative": ["job_general", "job_schedule", "job_requirements", "job_office"],
  "security-guard": ["job_general", "job_schedule", "job_requirements", "job_security"],
  "software-developer": ["job_general", "job_schedule", "job_requirements", "job_tech"],
  "teacher": ["job_general", "job_schedule", "job_requirements", "job_childcare"],
  "truck-driver": ["job_general", "job_schedule", "job_requirements", "job_transport", "job_logistics"],
  "turner-machinist": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "waiter-waitress": ["job_general", "job_schedule", "job_requirements", "job_hospitality"],
  "warehouse-worker": ["job_general", "job_schedule", "job_requirements", "job_logistics"],
  "web-designer": ["job_general", "job_schedule", "job_requirements", "job_tech", "job_creative"],
  "welder": ["job_general", "job_schedule", "job_requirements", "job_trades"],
  "carpenter": ["job_general", "job_schedule", "job_requirements", "job_trades"],
};


