export function translateJobServiceName(
  name: string,
  categoryLabel?: string,
  categorySlug?: string,
): string {
  const normalizedLabel = categoryLabel?.toLocaleLowerCase("tr-TR") ?? "";
  const normalizedSlug = categorySlug?.toLocaleLowerCase("tr-TR") ?? "";
  const shouldTranslate =
    normalizedLabel.includes("iş ilan") ||
    normalizedSlug.includes("is-ilan") ||
    normalizedSlug.includes("job");

  if (!shouldTranslate) {
    return name;
  }

  const trimmed = name.trim();
  if (!trimmed) {
    return name;
  }

  const lower = trimmed.toLocaleLowerCase("tr-TR");
  if (JOB_ROLE_EXACT[lower]) {
    return JOB_ROLE_EXACT[lower];
  }

  const tokens = trimmed
    .replace(/[-_/]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  if (!tokens.length) {
    return name;
  }

  const translated = tokens.map((token) => {
    const lookup = JOB_TOKEN_MAP[token.toLocaleLowerCase("tr-TR")];
    return lookup ?? token;
  });

  const joined = translated.join(" ");
  return toTitleCaseTr(joined);
}

const JOB_ROLE_EXACT: Record<string, string> = {
  "software engineer": "Yazılım Mühendisi",
  "software developer": "Yazılım Geliştiricisi",
  "frontend developer": "Ön Uç Geliştiricisi",
  "front end developer": "Ön Uç Geliştiricisi",
  "front-end developer": "Ön Uç Geliştiricisi",
  "backend developer": "Arka Uç Geliştiricisi",
  "back end developer": "Arka Uç Geliştiricisi",
  "back-end developer": "Arka Uç Geliştiricisi",
  "full stack developer": "Full Stack Geliştirici",
  "full-stack developer": "Full Stack Geliştirici",
  "mobile developer": "Mobil Geliştirici",
  "ios developer": "iOS Geliştiricisi",
  "android developer": "Android Geliştiricisi",
  "devops engineer": "DevOps Mühendisi",
  "qa engineer": "Kalite Güvence Mühendisi",
  "quality assurance engineer": "Kalite Güvence Mühendisi",
  "data analyst": "Veri Analisti",
  "data scientist": "Veri Bilimci",
  "business analyst": "İş Analisti",
  "product manager": "Ürün Yöneticisi",
  "project manager": "Proje Yöneticisi",
  "project coordinator": "Proje Koordinatörü",
  "customer service representative": "Müşteri Hizmetleri Temsilcisi",
  "customer support": "Müşteri Destek Uzmanı",
  "customer support specialist": "Müşteri Destek Uzmanı",
  "customer success manager": "Müşteri Başarı Müdürü",
  "account manager": "Müşteri Yöneticisi",
  "sales representative": "Satış Temsilcisi",
  "sales manager": "Satış Müdürü",
  "marketing manager": "Pazarlama Müdürü",
  "marketing specialist": "Pazarlama Uzmanı",
  "digital marketing specialist": "Dijital Pazarlama Uzmanı",
  "social media manager": "Sosyal Medya Müdürü",
  "social media specialist": "Sosyal Medya Uzmanı",
  "graphic designer": "Grafik Tasarımcı",
  "ui designer": "UI Tasarımcısı",
  "ux designer": "UX Tasarımcısı",
  "ui ux designer": "UI/UX Tasarımcısı",
  "product designer": "Ürün Tasarımcısı",
  "content writer": "İçerik Yazarı",
  "copywriter": "Metin Yazarı",
  "video editor": "Video Editörü",
  "photographer": "Fotoğrafçı",
  "videographer": "Video Çekim Uzmanı",
  "virtual assistant": "Sanal Asistan",
  "executive assistant": "Yönetici Asistanı",
  "office manager": "Ofis Müdürü",
  "office assistant": "Ofis Asistanı",
  "hr manager": "İK Müdürü",
  "hr specialist": "İK Uzmanı",
  "human resources manager": "İnsan Kaynakları Müdürü",
  "human resources specialist": "İnsan Kaynakları Uzmanı",
  "finance manager": "Finans Müdürü",
  "accountant": "Muhasebeci",
  "bookkeeper": "Muhasebe Elemanı",
  "legal advisor": "Hukuk Danışmanı",
  "lawyer": "Avukat",
  "teacher": "Öğretmen",
  "english teacher": "İngilizce Öğretmeni",
  "math teacher": "Matematik Öğretmeni",
  "turkish teacher": "Türkçe Öğretmeni",
  "french teacher": "Fransızca Öğretmeni",
  "german teacher": "Almanca Öğretmeni",
  "private tutor": "Özel Ders Öğretmeni",
  "fitness trainer": "Fitness Eğitmeni",
  "personal trainer": "Kişisel Antrenör",
  "yoga instructor": "Yoga Eğitmeni",
  "pilates instructor": "Pilates Eğitmeni",
  "nurse": "Hemşire",
  "doctor": "Doktor",
  "psychologist": "Psikolog",
  "physiotherapist": "Fizyoterapist",
  "dentist": "Diş Hekimi",
  "chef": "Şef",
  "cook": "Aşçı",
  "barista": "Barista",
  "waiter": "Garson",
  "waitress": "Garson",
  "bartender": "Barmen",
  "driver": "Şoför",
  "delivery driver": "Teslimat Şoförü",
  "truck driver": "Kamyon Şoförü",
  "taxi driver": "Taksi Şoförü",
  "bus driver": "Otobüs Şoförü",
  "warehouse worker": "Depo Çalışanı",
  "logistics specialist": "Lojistik Uzmanı",
  "security guard": "Güvenlik Görevlisi",
  "cleaner": "Temizlik Görevlisi",
  "housekeeper": "Ev Hizmetlisi",
  "caregiver": "Bakıcı",
  "babysitter": "Bakıcı",
  "pet sitter": "Evcil Hayvan Bakıcısı",
  "gardener": "Bahçıvan",
  "electrician": "Elektrikçi",
  "plumber": "Tesisatçı",
  "carpenter": "Marangoz",
  "welder": "Kaynakçı",
  "mechanic": "Tamirci",
  "technician": "Teknisyen",
  "it support": "BT Destek Uzmanı",
  "it support specialist": "BT Destek Uzmanı",
  "system administrator": "Sistem Yöneticisi",
  "network engineer": "Network Mühendisi",
  "translator": "Çevirmen",
  "interpreter": "Tercüman",
  "call center agent": "Çağrı Merkezi Temsilcisi",
  "call center representative": "Çağrı Merkezi Temsilcisi",
  "call center supervisor": "Çağrı Merkezi Süpervizörü",
};

const JOB_TOKEN_MAP: Record<string, string> = {
  software: "Yazılım",
  developer: "Geliştirici",
  engineer: "Mühendisi",
  frontend: "Ön Uç",
  front: "Ön",
  backend: "Arka Uç",
  back: "Arka",
  end: "Uç",
  mobile: "Mobil",
  full: "Full",
  stack: "Stack",
  devops: "DevOps",
  qa: "QA",
  quality: "Kalite",
  assurance: "Güvence",
  analyst: "Analisti",
  data: "Veri",
  business: "İş",
  product: "Ürün",
  manager: "Müdürü",
  coordinator: "Koordinatörü",
  specialist: "Uzmanı",
  representative: "Temsilcisi",
  success: "Başarı",
  customer: "Müşteri",
  sales: "Satış",
  marketing: "Pazarlama",
  digital: "Dijital",
  social: "Sosyal",
  media: "Medya",
  designer: "Tasarımcı",
  graphic: "Grafik",
  content: "İçerik",
  writer: "Yazarı",
  copywriter: "Metin Yazarı",
  video: "Video",
  editor: "Editörü",
  photographer: "Fotoğrafçı",
  assistant: "Asistanı",
  executive: "Yönetici",
  office: "Ofis",
  human: "İnsan",
  resources: "Kaynakları",
  finance: "Finans",
  accountant: "Muhasebeci",
  accounting: "Muhasebe",
  legal: "Hukuk",
  advisor: "Danışmanı",
  nurse: "Hemşire",
  teacher: "Öğretmen",
  tutor: "Öğretmeni",
  instructor: "Eğitmeni",
  trainer: "Eğitmeni",
  coach: "Koçu",
  fitness: "Fitness",
  personal: "Kişisel",
  yoga: "Yoga",
  pilates: "Pilates",
  caregiver: "Bakıcı",
  babysitter: "Bakıcı",
  nanny: "Bakıcı",
  cleaner: "Temizlikçi",
  cleaning: "Temizlik",
  driver: "Şoför",
  delivery: "Teslimat",
  truck: "Kamyon",
  taxi: "Taksi",
  security: "Güvenlik",
  guard: "Görevlisi",
  warehouse: "Depo",
  worker: "Çalışanı",
  logistics: "Lojistik",
  technician: "Teknisyen",
  mechanic: "Tamirci",
  electrician: "Elektrikçi",
  plumber: "Tesisatçı",
  carpenter: "Marangoz",
  welder: "Kaynakçı",
  translator: "Çevirmen",
  interpreter: "Tercüman",
  doctor: "Doktor",
  dentist: "Diş Hekimi",
  psychologist: "Psikolog",
  physiotherapist: "Fizyoterapist",
  chef: "Şef",
  cook: "Aşçı",
  waiter: "Garson",
  waitress: "Garson",
  bartender: "Barmen",
  barista: "Barista",
  hr: "İK",
  "teacher's": "Öğretmen",
  "assistant's": "Asistan",
};

function toTitleCaseTr(input: string): string {
  return input
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLocaleLowerCase("tr-TR");
      return lower.charAt(0).toLocaleUpperCase("tr-TR") + lower.slice(1);
    })
    .join(" ");
}
