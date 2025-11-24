/**
 * Akıllı çeviri botunu React hook olarak kullanmak için
 */

import { useEffect, useMemo } from "react";
import { useLanguage } from "../context/LanguageContext";
import { smartTranslationBot } from "../services/smartTranslationBot";
import type { SupportedLanguage } from "../localization/commonTranslations";

/**
 * Akıllı çeviri botunu başlat ve dil değişikliklerini dinle
 */
export function useSmartTranslationBot() {
  const { language } = useLanguage();

  // Geçerli bir SupportedLanguage olup olmadığını kontrol et
  const validLanguage: SupportedLanguage = useMemo(() => {
    const supportedLanguages: SupportedLanguage[] = ["tr", "en", "fr", "it", "es", "ar", "fa", "zh", "ja", "hi", "he"];
    return (language && supportedLanguages.includes(language as SupportedLanguage))
      ? (language as SupportedLanguage)
      : "en";
  }, [language]);

  useEffect(() => {
    // Bot'u başlat - ŞU ANDA DEVRE DIŞI
    // Kullanıcı komut verene kadar çalışmayacak
    // if (typeof window !== "undefined") {
    //   smartTranslationBot.start(validLanguage);
    // }

    // Cleanup - Bot'u durdur
    return () => {
      if (typeof window !== "undefined") {
        smartTranslationBot.stop();
      }
    };
  }, [validLanguage]);

  // Dil değişikliklerini dinle - ŞU ANDA DEVRE DIŞI
  // useEffect(() => {
  //   if (validLanguage) {
  //     smartTranslationBot.setLanguage(validLanguage);
  //   }
  // }, [validLanguage]);
}

