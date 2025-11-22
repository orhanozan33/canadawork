import type { CategoryGroup } from "./categoryGroups";
import { slugify } from "../utils/slugify";

export type PriceOfferCategory = {
  slug: string;
  name: string;
  icon: string;
};

export type PriceOfferService = {
  slug: string;
  name: string;
};

export const CATEGORY_ICONS: Record<string, string> = {
  temizlik: "🪣🧹",
  tadilat: "🚧🧱",
  nakliyat: "🚛🚚",
  transfer: "💸✈",
  tamirat: "🧰🛠",
  "ozel-ders": "🎓📚",
  organizasyon: "🎉🥳",
  diger: "👷🚧",
  "is-ilanlari": "👷🚧",
  "brosur-afis-dagitimi": "📩📬",
  "evcil-hayvan": "🐈🐶",
};

export const FALLBACK_CATEGORIES: PriceOfferCategory[] = [
  { slug: "temizlik", name: "Temizlik", icon: CATEGORY_ICONS["temizlik"] },
  { slug: "tadilat", name: "Tadilat", icon: CATEGORY_ICONS["tadilat"] },
  { slug: "nakliyat", name: "Nakliyat", icon: CATEGORY_ICONS["nakliyat"] },
  { slug: "transfer", name: "Transfer", icon: CATEGORY_ICONS["transfer"] },
  { slug: "tamirat", name: "Tamirat", icon: CATEGORY_ICONS["tamirat"] },
  { slug: "ozel-ders", name: "Özel Ders", icon: CATEGORY_ICONS["ozel-ders"] },
  { slug: "organizasyon", name: "Organizasyon", icon: CATEGORY_ICONS["organizasyon"] },
  { slug: "is-ilanlari", name: "İş İlanları", icon: CATEGORY_ICONS["is-ilanlari"] },
  { slug: "brosur-afis-dagitimi", name: "Broşür Afiş Dağıtımı", icon: CATEGORY_ICONS["brosur-afis-dagitimi"] },
];

const rawFallbackServices: Record<string, string[]> = {};

export function getFallbackServicesForCategory(categorySlug: string): PriceOfferService[] {
  return (rawFallbackServices[categorySlug] ?? []).map((name) => ({
    name,
    slug: slugify(name),
  }));
}

export function mapCategoryGroupToSlug(group: CategoryGroup | null | undefined): string {
  switch (group) {
    case "TEMIZLIK":
      return "temizlik";
    case "TADILAT":
      return "tadilat";
    case "NAKLIYAT":
      return "nakliyat";
    case "TRANSFER":
      return "transfer";
    case "TAMIR":
      return "tamirat";
    case "OZEL_DERS":
      return "ozel-ders";
    case "ORGANIZASYON":
      return "organizasyon";
    default:
      return "diger";
  }
}

export const CATEGORY_GROUP_OPTIONS: Array<{ value: CategoryGroup; label: string }> = [
  { value: "TEMIZLIK", label: "Temizlik" },
  { value: "TADILAT", label: "Tadilat" },
  { value: "NAKLIYAT", label: "Nakliyat" },
  { value: "NAKLIYAT", label: "Transfer" },
  { value: "TAMIR", label: "Tamirat" },
  { value: "OZEL_DERS", label: "Özel Ders" },
  { value: "ORGANIZASYON", label: "Organizasyon" },
  { value: "DIGER", label: "İş İlanları" },
];




