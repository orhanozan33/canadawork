import { useEffect, useState, useMemo } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useTranslations, type SupportedLanguage, refreshTranslationsFromDB } from "../localization/commonTranslations";

/**
 * Hook to use common translations in React components
 * Automatically uses the current language from LanguageContext
 * DB'den çevirileri yükler ve cache'ler
 * Çeviri güncellemelerini dinler ve sayfayı yeniler
 */
export function useCommonTranslations() {
  const { language } = useLanguage();
  const lang = (language || "tr") as SupportedLanguage;
  const [updateKey, setUpdateKey] = useState(0);
  
  // useTranslations'ı updateKey ile birlikte kullan (cache güncellendiğinde yeniden oluştur)
  const t = useMemo(() => {
    return useTranslations(lang);
  }, [lang, updateKey]);
  
  // DB'den çevirileri yükle (sadece bir kez)
  useEffect(() => {
    if (lang && lang !== "tr") {
      refreshTranslationsFromDB(lang).catch((error) => {
        console.warn("DB'den çeviri yükleme hatası:", error);
      });
    }
  }, [lang]);

  // Çeviri güncellemelerini dinle (debounce ile - titremeyi önlemek için - ARKA PLANDA, BELİRGİN OLMAYAN)
  useEffect(() => {
    let updateTimeout: NodeJS.Timeout | null = null;
    let lastUpdateTime = 0;
    const MIN_UPDATE_INTERVAL = 10000; // Minimum 10 saniye bekle (çok sık güncelleme yapma - DALGALANMAYI ÖNLE)
    
    const handleTranslationsUpdated = async (event: CustomEvent<{ language: SupportedLanguage }>) => {
      const updatedLanguage = event.detail.language;
      if (updatedLanguage === lang) {
        const now = Date.now();
        const timeSinceLastUpdate = now - lastUpdateTime;
        
        // Çok sık güncelleme yapma (arka planda sessizce çalış - DALGALANMAYI ÖNLE)
        if (timeSinceLastUpdate < MIN_UPDATE_INTERVAL) {
          return; // Çok yakın zamanda güncelleme yapıldı, atla
        }
        
        // Önceki timeout'u iptal et
        if (updateTimeout) {
          clearTimeout(updateTimeout);
        }
        
        // Debounce: 5000ms bekle, sonra güncelle (arka planda, belirgin olmayan - DALGALANMAYI ÖNLE)
        updateTimeout = setTimeout(async () => {
          lastUpdateTime = Date.now();
          // Cache'i arka planda sessizce yenile (console log yok, belirgin değil)
          await refreshTranslationsFromDB(lang).catch((error) => {
            // Hata olsa bile sessizce devam et
          });
          // Component'i yumuşak bir şekilde güncelle (sayfa yenilemesi yok, sadece re-render - DALGALANMAYI ÖNLE)
          setUpdateKey((prev) => prev + 1);
        }, 5000); // Daha uzun debounce (arka plan güncellemesi için - DALGALANMAYI ÖNLE)
      }
    };

    window.addEventListener("translationsUpdated", handleTranslationsUpdated as EventListener);
    return () => {
      if (updateTimeout) {
        clearTimeout(updateTimeout);
      }
      window.removeEventListener("translationsUpdated", handleTranslationsUpdated as EventListener);
    };
  }, [lang]);
  
  return t;
}





