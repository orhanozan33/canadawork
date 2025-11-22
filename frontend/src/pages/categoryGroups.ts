export type CategoryGroup =
  | "TEMIZLIK"
  | "TADILAT"
  | "NAKLIYAT"
  | "TRANSFER"
  | "TAMIR"
  | "OZEL_DERS"
  | "ORGANIZASYON"
  | "DIGER";

// Mapping from CategoryGroup to translation key in categories object
export const CATEGORY_GROUP_TO_TRANSLATION_KEY: Record<CategoryGroup, keyof { 
  cleaning: string;
  renovation: string;
  moving: string;
  transfer: string;
  repair: string;
  privateLessons: string;
  organization: string;
  jobListings: string;
}> = {
  TEMIZLIK: "cleaning",
  TADILAT: "renovation",
  NAKLIYAT: "moving",
  TRANSFER: "transfer",
  TAMIR: "repair",
  OZEL_DERS: "privateLessons",
  ORGANIZASYON: "organization",
  DIGER: "jobListings",
};

// Fallback labels (used when translations are not available)
export const CATEGORY_GROUP_OPTIONS: Array<{ value: CategoryGroup; label: string }> = [
  { value: "TEMIZLIK", label: "Temizlik" },
  { value: "TADILAT", label: "Tadilat" },
  { value: "NAKLIYAT", label: "Nakliyat" },
  { value: "TRANSFER", label: "Transfer" },
  { value: "TAMIR", label: "Tamirat" },
  { value: "OZEL_DERS", label: "Özel Ders" },
  { value: "ORGANIZASYON", label: "Organizasyon" },
  { value: "DIGER", label: "İş İlanları" },
];

// Fallback map (used when translations are not available)
export const CATEGORY_GROUP_LABEL_MAP = Object.fromEntries(
  CATEGORY_GROUP_OPTIONS.map(({ value, label }) => [value, label] as const),
) as Record<CategoryGroup, string>;

/**
 * Get translated category label using translation function
 * @param group - Category group
 * @param t - Translation function from useCommonTranslations hook
 * @returns Translated category label
 */
export function getCategoryLabel(
  group: CategoryGroup,
  t: (key: string) => string
): string {
  const translationKey = CATEGORY_GROUP_TO_TRANSLATION_KEY[group];
  if (!translationKey) {
    return CATEGORY_GROUP_LABEL_MAP[group] || group;
  }
  const translated = t(`categories.${translationKey}`);
  // Eğer çeviri key'i geri dönerse (çeviri bulunamadı demektir), fallback kullan
  if (translated === `categories.${translationKey}` || translated === `categories.undefined`) {
    return CATEGORY_GROUP_LABEL_MAP[group] || group;
  }
  return translated || CATEGORY_GROUP_LABEL_MAP[group] || group;
}

/**
 * Service icons configuration with translations
 * @param t - Translation function from useCommonTranslations hook (optional)
 * @returns Service icons object with translated names
 */
export function getServiceIcons(t?: (key: string) => string) {
  const getLabel = (group: CategoryGroup) => {
    if (t) {
      const translationKey = CATEGORY_GROUP_TO_TRANSLATION_KEY[group];
      return t(`categories.${translationKey}`) || CATEGORY_GROUP_LABEL_MAP[group];
    }
    return CATEGORY_GROUP_LABEL_MAP[group];
  };

  return {
    temizlik: { emoji: '🧹', name: getLabel('TEMIZLIK'), color: '#667eea' },
    tadilat: { emoji: '🔨', name: getLabel('TADILAT'), color: '#f59e0b' },
    nakliyat: { emoji: '🚚', name: getLabel('NAKLIYAT'), color: '#10b981' },
    transfer: { emoji: '🚗', name: getLabel('TRANSFER'), color: '#3b82f6' },
    tamirat: { emoji: '🔧', name: getLabel('TAMIR'), color: '#ef4444' },
    ozelDers: { emoji: '📚', name: getLabel('OZEL_DERS'), color: '#8b5cf6' },
    organizasyon: { emoji: '🎉', name: getLabel('ORGANIZASYON'), color: '#ec4899' },
    isIlanlari: { emoji: '💼', name: getLabel('DIGER'), color: '#6366f1' }
  };
}

// Default serviceIcons (without translations, using fallback labels)
export const serviceIcons = getServiceIcons();

