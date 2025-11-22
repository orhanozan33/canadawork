import type { CategoryGroup } from "./categoryGroups";

type FallbackCategory = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  categoryGroup: CategoryGroup;
};

const placeHolder = (text: string) => `https://via.placeholder.com/600x400.png?text=${encodeURIComponent(text)}`;

export const FALLBACK_CATEGORIES: FallbackCategory[] = [
  {
    id: "fallback-ev-temizligi",
    title: "Ev Temizliği Uzmanları",
    description: "Ev temizliği, cam silme ve koltuk yıkama hizmetleri için güvenilir profesyoneller.",
    imageUrl: placeHolder("Ev Temizliği"),
    categoryGroup: "TEMIZLIK",
  },
  {
    id: "fallback-ofis-temizligi",
    title: "Ofis ve Apartman Temizliği",
    description: "Ofis, apartman ve site temizlik ihtiyaçlarınız için düzenli hizmet.",
    imageUrl: placeHolder("Ofis Temizliği"),
    categoryGroup: "TEMIZLIK",
  },
  {
    id: "fallback-boya-badana",
    title: "Boya Badana Ustaları",
    description: "Profesyonel boya badana, duvar dekorasyonu ve iç tadilat hizmetleri.",
    imageUrl: placeHolder("Boya Badana"),
    categoryGroup: "TADILAT",
  },
  {
    id: "fallback-mutfak-banyo",
    title: "Mutfak ve Banyo Yenileme",
    description: "Mutfak dolabı yapımı, banyo tadilat ve fayans döşeme uzmanları.",
    imageUrl: placeHolder("Mutfak Tadilat"),
    categoryGroup: "TADILAT",
  },
  {
    id: "fallback-evden-eve",
    title: "Evden Eve Nakliyat",
    description: "Ev taşıma, parça eşya taşıma ve şehirler arası nakliyat çözümleri.",
    imageUrl: placeHolder("Evden Eve"),
    categoryGroup: "NAKLIYAT",
  },
  {
    id: "fallback-ofis-tasima",
    title: "Depo ve Ofis Taşıma",
    description: "Ofis ve depo taşımalarında hızlı ve sigortalı nakliyat desteği.",
    imageUrl: placeHolder("Nakliyat"),
    categoryGroup: "NAKLIYAT",
  },
  {
    id: "fallback-vip-transfer",
    title: "VIP Transfer ve Şoförlü Araç",
    description: "Havaalanı karşılamadan özel şoförlü araç kiralamaya kadar premium transfer çözümleri.",
    imageUrl: placeHolder("VIP Transfer"),
    categoryGroup: "NAKLIYAT",
  },
  {
    id: "fallback-havaalani-transfer",
    title: "Havaalanı ve Şehirler Arası Transfer",
    description: "Havaalanı, otel ve şehirler arası transfer ihtiyaçlarınız için güvenilir sürücüler.",
    imageUrl: placeHolder("Havaalanı Transfer"),
    categoryGroup: "NAKLIYAT",
  },
  {
    id: "fallback-beyaz-esya",
    title: "Beyaz Eşya Servisi",
    description: "Buzdolabı, çamaşır makinesi, klima ve kombi tamir-servis hizmetleri.",
    imageUrl: placeHolder("Teknik Servis"),
    categoryGroup: "TAMIR",
  },
  {
    id: "fallback-elektrik-tesisat",
    title: "Elektrik ve Tesisat Hizmetleri",
    description: "Elektrik arızaları, tesisat onarımı ve su kaçağı tespiti için uzman ustalar.",
    imageUrl: placeHolder("Tamir"),
    categoryGroup: "TAMIR",
  },
  {
    id: "fallback-dil-akademik",
    title: "Dil ve Akademik Dersler",
    description: "İngilizce, Fransızca ve matematik özel dersleri için öğretmenler.",
    imageUrl: placeHolder("Özel Ders"),
    categoryGroup: "OZEL_DERS",
  },
  {
    id: "fallback-surus-kisisel",
    title: "Sürüş ve Kişisel Gelişim",
    description: "Direksiyon eğitimi, psikolog ve diyetisyen gibi kişisel gelişim destekleri.",
    imageUrl: placeHolder("Koçluk"),
    categoryGroup: "OZEL_DERS",
  },
  {
    id: "fallback-etkinlik",
    title: "Etkinlik Yönetimi",
    description: "Düğün, davet ve kurumsal etkinlikler için organizasyon planlama.",
    imageUrl: placeHolder("Organizasyon"),
    categoryGroup: "ORGANIZASYON",
  },
  {
    id: "fallback-diger",
    title: "Öne Çıkan İş İlanları",
    description: "Serbest ve proje bazlı iş ilanlarını inceleyin, profesyonellerle buluşun.",
    imageUrl: placeHolder("İş İlanları"),
    categoryGroup: "DIGER",
  },
];

export function getFallbackCategoriesForGroup(group: CategoryGroup) {
  return FALLBACK_CATEGORIES.filter((item) => item.categoryGroup === group);
}

