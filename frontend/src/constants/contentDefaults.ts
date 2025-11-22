import type { CategoryGroup } from "../pages/categoryGroups";
import { FOOTER_SECTIONS } from "../pages/footerContent";

export type NavLink = { label: string; href: string };

export const NAV_LINKS_DEFAULT: NavLink[] = [
  { label: "Temizlik", href: "/temizlik" },
  { label: "Tadilat", href: "/tadilat" },
  { label: "Nakliyat", href: "/nakliyat" },
  { label: "Tamirat", href: "/tamirat" },
  { label: "Özel Ders", href: "/ozel-ders" },
  { label: "Organizasyon", href: "/organizasyon" },
  { label: "İş İlanları", href: "/is-ilanlari" },
];

export type LandingHeroContent = {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  offerButtonLabel: string;
};

export const LANDING_HERO_DEFAULT: LandingHeroContent = {
  title: "CanadaWork",
  subtitle: "İhtiyacın olan hizmeti bul, en uygun fiyatı seç, işini yaptır!",
  searchPlaceholder: "Hangi hizmeti arıyorsun? (örn: tadilat, temizlik, nakliye...)",
  offerButtonLabel: "Fiyat Teklifi Al",
};

export type LandingCategoryCard = {
  label: string;
  description: string;
  icon: string;
  group: CategoryGroup;
};

export const LANDING_CATEGORY_CARDS_DEFAULT: LandingCategoryCard[] = [
  { label: "Ev Temizliği", description: "Profesyonel temizlik hizmeti", icon: "🧹", group: "TEMIZLIK" },
  { label: "Tadilat & Tamirat", description: "Usta, elektrikçi, tesisatçı", icon: "🔨", group: "TADILAT" },
  { label: "Nakliye", description: "Ev ve ofis taşıma", icon: "🚚", group: "NAKLIYAT" },
  { label: "Özel Ders", description: "Her seviyede eğitim", icon: "📚", group: "OZEL_DERS" },
  { label: "Etkinlik & Organizasyon", description: "Düğün, parti organizasyonu", icon: "🎉", group: "ORGANIZASYON" },
  { label: "Tamirat & Teknik Servis", description: "Elektrik, tesisat ve araç bakımı", icon: "🔧", group: "TAMIR" },
  { label: "Güzellik & Bakım", description: "Kuaför, manikür, cilt bakımı", icon: "💅", group: "DIGER" },
  { label: "Evcil Hayvan", description: "Veteriner, pet bakımı", icon: "🐕", group: "DIGER" },
];

export type LandingStep = { title: string; description: string };

export const LANDING_STEPS_DEFAULT: LandingStep[] = [
  {
    title: "İşini Anlat",
    description: "İhtiyacın olan hizmeti seç ve detayları belirt. Birkaç dakika içinde talebini oluştur.",
  },
  {
    title: "Teklifleri Al",
    description: "Profesyonellerden fiyat teklifleri al. Profilleri ve yorumları incele.",
  },
  {
    title: "Hizmeti Seç",
    description: "En uygun teklifi seç, profesyonelle anlaş ve işini yaptır.",
  },
];

export type LandingStat = { value: string; label: string };

export const LANDING_STATS_DEFAULT: LandingStat[] = [
  { value: "1M+", label: "Mutlu Müşteri" },
  { value: "500+", label: "Hizmet Kategorisi" },
  { value: "50K+", label: "Profesyonel" },
  { value: "5M+", label: "Tamamlanan İş" },
];

export type CTAContent = {
  title: string;
  description: string;
};

export const LANDING_CTA_DEFAULT: CTAContent = {
  title: "Profesyonel misin? ",
  description: "CanadaWork'a katıl, yeni müşterilere ulaş ve işini büyüt!",
};

export const FOOTER_SECTIONS_DEFAULT = FOOTER_SECTIONS;

export type CategoryHeroContent = {
  tagline: string;
  title: string;
  description: string;
  ctaLabel: string;
};

export const CATEGORY_HERO_DEFAULTS: Record<CategoryGroup, CategoryHeroContent> = {
  TEMIZLIK: {
    tagline: "Hijyen Deneyimi",
    title: "Temizlik Hizmetleri",
    description: "Ev, ofis ve profesyonel temizlik hizmetlerini keşfedin. CanadaWork uzmanlarıyla tüm süreç zahmetsiz.",
    ctaLabel: "Temizlik talebi oluştur",
  },
  TADILAT: {
    tagline: "Daha iyi yaşam alanları",
    title: "Tadilat & Dekorasyon",
    description: "Boyadan mutfak yenilemeye, uzman tadilat profesyonellerini tek noktadan yönetin.",
    ctaLabel: "Tadilat teklifleri al",
  },
  NAKLIYAT: {
    tagline: "Planlı taşıma",
    title: "Nakliyat Hizmetleri",
    description: "Evden eve taşımadan parça eşya taşımaya tüm taşıma ihtiyaçlarınız için güvenilir uzmanlar.",
    ctaLabel: "Nakliyat talebi oluştur",
  },
  TAMIR: {
    tagline: "Kesintisiz yaşam",
    title: "Tamir & Teknik Servis",
    description: "Elektrik, tesisat, kombi, klima ve tüm teknik servis ihtiyaçlarınız için doğru profesyoneller.",
    ctaLabel: "Tamir talebi oluştur",
  },
  OZEL_DERS: {
    tagline: "Gelişime odaklan",
    title: "Eğitim & Danışmanlık",
    description: "Yabancı dil, direksiyon, akademik destek ve kişisel gelişim için uzman eğitmenler.",
    ctaLabel: "Hemen ders talep et",
  },
  ORGANIZASYON: {
    tagline: "Unutulmaz anlar",
    title: "Organizasyon & Etkinlik",
    description: "Düğünden kurumsal etkinliklere, profesyonel planlama ve yönetim desteği.",
    ctaLabel: "Organizasyon planla",
  },
  DIGER: {
    tagline: "Hayat kolaylaştıran çözümler",
    title: "İş İlanları",
    description: "Güzellik, evcil hayvan bakımı ve daha fazlası için sana uygun uzmanları bul.",
    ctaLabel: "Destek talep et",
  },
  TRANSFER: {
    tagline: "Konforlu ulaşım",
    title: "Transfer Hizmetleri",
    description: "Havaalanı, otel ve şehir içi ulaşım ihtiyaçlarınız için güvenilir transfer çözümlerini keşfedin.",
    ctaLabel: "Transfer talebi oluştur",
  },
};

