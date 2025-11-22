import { useEffect, useRef } from "react";
import { useLanguage } from "../context/LanguageContext";
import { autoTranslationService } from "../services/autoTranslationService";

/**
 * Dil değiştiğinde ve sayfa değiştiğinde otomatik olarak eksik çevirileri tespit edip tamamlayan hook
 * Arka planda sürekli çalışır, öncelik: İngilizce ve Fransızca
 * Sayfa değişikliklerini de dinler ve yeni sayfadaki eksik çevirileri tespit eder
 */
export function useAutoTranslation() {
  const { language } = useLanguage();
  const previousLanguageRef = useRef<string | null>(null);
  const previousPathRef = useRef<string | null>(null);
  const serviceStartedRef = useRef(false);

  useEffect(() => {
    // Servisi başlat (sadece bir kez) - gecikmeli başlat, sayfa yüklendikten sonra
    if (!serviceStartedRef.current) {
      // Sayfa tam yüklendikten sonra başlat
      const timer = setTimeout(() => {
        try {
          if (typeof window !== "undefined" && window.setInterval) {
            autoTranslationService.start();
            serviceStartedRef.current = true;
            console.log("🚀 Otomatik çeviri servisi başlatıldı (Öncelik: EN, FR)");
            console.log("📄 Sayfa değişiklikleri dinleniyor...");
          }
        } catch (error) {
          console.error("❌ Çeviri servisi başlatılamadı:", error);
        }
      }, 2000); // 2 saniye bekle

      return () => {
        clearTimeout(timer);
      };
    }

    // Dil değiştiğinde log ve kontrol
    if (previousLanguageRef.current !== language && language) {
      console.log(`🌐 Dil değişti: ${previousLanguageRef.current} → ${language}`);
      previousLanguageRef.current = language;
      
      // Dil değiştiğinde hemen kontrol et
      setTimeout(() => {
        autoTranslationService.checkAndTranslate().catch((error) => {
          console.error("❌ Dil değişikliği sonrası çeviri kontrolü hatası:", error);
        });
      }, 1000);
    }

    // Cleanup
    return () => {
      // Servisi durdurma, arka planda çalışmaya devam etsin
    };
  }, [language]);

  // Sayfa değişikliklerini dinle
  useEffect(() => {
    const currentPath = window.location.pathname;

    // Sayfa değişti mi?
    if (previousPathRef.current !== currentPath) {
      console.log(`📄 Sayfa değişti: ${previousPathRef.current} → ${currentPath}`);
      previousPathRef.current = currentPath;

      // Sayfa değiştiğinde yeni sayfadaki eksik çevirileri kontrol et
      setTimeout(() => {
        autoTranslationService.checkAndTranslate().catch((error) => {
          console.error("❌ Sayfa değişikliği sonrası çeviri kontrolü hatası:", error);
        });
      }, 2000); // Sayfa yüklendikten 2 saniye sonra kontrol et
    }

    // Popstate event (geri/ileri butonları)
    const handlePopState = () => {
      setTimeout(() => {
        autoTranslationService.checkAndTranslate().catch((error) => {
          console.error("❌ Sayfa navigasyonu sonrası çeviri kontrolü hatası:", error);
        });
      }, 2000);
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []); // Sadece mount/unmount'ta çalış

  // Route değişikliklerini dinle (React Router kullanılıyorsa)
  useEffect(() => {
    const currentPath = window.location.pathname;
    
    // Her render'da path'i kontrol et
    if (previousPathRef.current !== currentPath) {
      previousPathRef.current = currentPath;
    }
  });
}

