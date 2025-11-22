import "dotenv/config";
import { CategoryGroup } from "@prisma/client";
import { prisma } from "../core/prisma";

const RAW_CATEGORIES = [
  "Apartman Temizliği",
  "Banyo Tadilat",
  "Böcek İlaçlama",
  "Boş Ev Temizliği",
  "Boya Badana",
  "Buzdolabı Servisi",
  "Cam Balkon",
  "Cam Filmi",
  "Cam Temizliği",
  "Çamaşır Makinesi Tamiri",
  "Kombi Servisi",
  "Direksiyon Dersi",
  "Diyetisyen",
  "Duşakabin",
  "Duvar Dekorasyonu",
  "Elektrik",
  "Elektrikçi",
  "Eşya Taşıma",
  "Ev Cam Temizliği",
  "Ev Dekorasyon",
  "Ev Temizliği",
  "Evden Eve Nakliyat",
  "Fayans Döşeme",
  "Fotoğrafçı",
  "Halı Yıkama",
  "Taşımacı",
  "İç Kapı",
  "İç Mimar",
  "İngilizce Özel Dersİ",
  "Fransızca Özel Ders",
  "İnşaat Sonrası Temizlik",
  "Klima Montaj",
  "Klima Servisi",
  "Koltuk Taşıma",
  "Koltuk Yıkama",
  "Kombi Tamiri",
  "Matematik Özel Ders",
  "Mutfak Dekorasyon",
  "Mutfak Dolabı",
  "Mutfak Dolabı Yapımı",
  "Mutfak Tezgahı",
  "Nakliye",
  "Oda Kapısı",
  "Online Diyetisyen",
  "Online İngilizce Özel Ders",
  "Online Psikolog",
  "Organizasyon",
  "Oto Cam Filmi",
  "Özel Ders",
  "Parke",
  "Parke Laminat Döşeme",
  "Pastacı",
  "Pimapen",
  "Psikolog",
  "Şehirler Arası Nakliye",
  "Sineklik",
  "Tenis Dersi",
  "Yüzme Dersi",
];

const TURKISH_CHAR_MAP: Record<string, string> = {
  ı: "i",
  İ: "i",
  ğ: "g",
  Ğ: "g",
  ü: "u",
  Ü: "u",
  ş: "s",
  Ş: "s",
  ö: "o",
  Ö: "o",
  ç: "c",
  Ç: "c",
};

function normalizeTitle(value: string) {
  return value
    .split("")
    .map((char) => TURKISH_CHAR_MAP[char] ?? char)
    .join("");
}

function slugify(value: string) {
  return normalizeTitle(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

const GROUP_RULES: Array<{ keywords: string[]; group: CategoryGroup }> = [
  {
    group: "TEMIZLIK",
    keywords: ["temizlik", "temizliği", "koltuk", "halı", "cam", "böcek"],
  },
  {
    group: "TADILAT",
    keywords: ["tadilat", "boya", "duvar", "fayans", "mutfak", "dekor", "duşakabin", "pimapen"],
  },
  {
    group: "NAKLIYAT",
    keywords: ["nakliye", "nakliyat", "taşıma", "taşımacı"],
  },
  {
    group: "TAMIR",
    keywords: ["servisi", "tamir", "elektrik", "tesisat", "kombi", "klima", "buzdolabı", "çamaşır"],
  },
  {
    group: "OZEL_DERS",
    keywords: ["ders", "direksiyon", "psikolog", "diyetisyen", "ingilizce", "fransızca", "matematik"],
  },
  {
    group: "ORGANIZASYON",
    keywords: ["organizasyon", "fotoğraf", "pastacı"],
  },
];

const keywordMatchesGroup = (title: string, group: CategoryGroup) => {
  const lower = title.toLowerCase();
  const rule = GROUP_RULES.find((item) => item.group === group);
  return rule ? rule.keywords.some((keyword) => lower.includes(keyword)) : false;
};

function inferCategoryGroup(title: string): CategoryGroup {
  for (const { group } of GROUP_RULES) {
    if (keywordMatchesGroup(title, group)) {
      return group;
    }
  }
  return "DIGER";
}

async function main() {
  const uniqueTitles = Array.from(new Set(RAW_CATEGORIES.map((title) => title.trim()).filter(Boolean)));

  for (const title of uniqueTitles) {
    const slug = slugify(title);
    if (!slug) {
      console.warn(`Skipping category "${title}" because slug could not be generated.`);
      continue;
    }

    const imageUrl = `https://via.placeholder.com/600x400.png?text=${encodeURIComponent(title)}`;
    const categoryGroup = inferCategoryGroup(title);

    await prisma.serviceCategory.upsert({
      where: { slug },
      update: {
        title,
        imageUrl,
        isActive: true,
        categoryGroup,
      },
      create: {
        slug,
        title,
        imageUrl,
        isActive: true,
        categoryGroup,
      },
    });

    console.log(`✔️  Seeded category: ${title} (${slug})`);
  }

  console.log(`
Seeded ${uniqueTitles.length} service categories.`);
}

main()
  .catch((error) => {
    console.error("Failed to seed service categories", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

