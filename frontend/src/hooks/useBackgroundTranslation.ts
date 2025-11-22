import { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { backgroundTranslation } from '../services/backgroundTranslation';

/**
 * Arka plan çeviri hook'u
 * Sayfa yüklendiğinde otomatik olarak çeviri yapmaya başlar
 */
export function useBackgroundTranslation() {
  const { language } = useLanguage();
  
  useEffect(() => {
    // ✅ ARKA PLAN ÇEVİRİ BOTU AKTİF
    // Sayfa yüklendiğinde otomatik olarak tarama ve çeviri yapar
    if (language === 'en') {
      console.log("🤖 Arka plan çeviri botu başlatılıyor...");
      backgroundTranslation.start(language);
    } else {
      backgroundTranslation.stop();
    }
    
    // Dil değiştiğinde bot'u güncelle
    return () => {
      if (language !== 'en') {
        backgroundTranslation.stop();
      }
    };
  }, [language]);
  
  useEffect(() => {
    // Component unmount olduğunda durdur
    return () => {
      backgroundTranslation.stop();
    };
  }, []);
}



