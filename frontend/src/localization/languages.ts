export type LanguageOption = {
  code: string;
  label: string;
  badge: string;
  locale: string;
  flag: string;
  direction?: "ltr" | "rtl";
  fallback?: string;
};

export const DEFAULT_LANGUAGE = "en";

export const primaryLanguages: LanguageOption[] = [
  { code: "en", label: "English", badge: "EN", locale: "en-CA", flag: "🇨🇦" },
  { code: "fr", label: "Français", badge: "FR", locale: "fr-CA", flag: "🇨🇦" },
  { code: "tr", label: "Türkçe", badge: "TR", locale: "tr-TR", flag: "🇹🇷" },
];

export const secondaryLanguages: LanguageOption[] = [
  { code: "zh", label: "中文", badge: "ZH", locale: "zh-CN", flag: "🇨🇳", fallback: DEFAULT_LANGUAGE },
  { code: "ar", label: "العربية", badge: "AR", locale: "ar-SA", flag: "🇸🇦", direction: "rtl", fallback: DEFAULT_LANGUAGE },
  { code: "fa", label: "فارسی", badge: "FA", locale: "fa-IR", flag: "🇮🇷", direction: "rtl", fallback: DEFAULT_LANGUAGE },
  { code: "es", label: "Español", badge: "ES", locale: "es-MX", flag: "🇲🇽", fallback: DEFAULT_LANGUAGE },
  { code: "hi", label: "हिन्दी", badge: "HI", locale: "hi-IN", flag: "🇮🇳", fallback: DEFAULT_LANGUAGE },
  { code: "ja", label: "日本語", badge: "JA", locale: "ja-JP", flag: "🇯🇵", fallback: DEFAULT_LANGUAGE },
  { code: "he", label: "עברית", badge: "HE", locale: "he-IL", flag: "🇮🇱", direction: "rtl", fallback: DEFAULT_LANGUAGE },
  { code: "ru", label: "Русский", badge: "RU", locale: "ru-RU", flag: "🇷🇺", fallback: DEFAULT_LANGUAGE },
  { code: "ku", label: "Kurdî", badge: "KU", locale: "ku-TR", flag: "🇹🇷", fallback: DEFAULT_LANGUAGE },
];

export const allLanguages: LanguageOption[] = [...primaryLanguages, ...secondaryLanguages];

export const languageMap: Record<string, LanguageOption> = allLanguages.reduce((acc, lang) => {
  acc[lang.code] = lang;
  return acc;
}, {} as Record<string, LanguageOption>);


