/**
 * Otomatik Çeviri Servisi
 * Arka planda sürekli çalışarak eksik çevirileri tespit eder ve tamamlar
 * Öncelik: İngilizce (en) ve Fransızca (fr) → Sonra diğer diller
 */

import { type SupportedLanguage } from "../localization/commonTranslations";
import translations from "../localization/commonTranslations";

type TranslationPriority = {
  language: SupportedLanguage;
  priority: number;
};

const TRANSLATION_PRIORITIES: TranslationPriority[] = [
  { language: "en", priority: 1 }, // En yüksek öncelik
  { language: "fr", priority: 2 }, // İkinci öncelik
  { language: "it", priority: 3 },
  { language: "es", priority: 4 },
  { language: "ar", priority: 5 },
  { language: "fa", priority: 6 },
  { language: "zh", priority: 7 },
  { language: "ja", priority: 8 },
  { language: "hi", priority: 9 },
  { language: "he", priority: 10 },
];

interface MissingTranslation {
  key: string;
  language: SupportedLanguage;
  turkishValue: string;
  currentValue: string;
  priority: number;
  pagePath?: string; // Sayfa yolu (e.g., "/uye-paneli")
}

class AutoTranslationService {
  private isRunning = false;
  private intervalId: number | null = null;
  private checkInterval = 30000; // 30 saniyede bir kontrol et
  private translationQueue: MissingTranslation[] = [];
  private processingLanguage: SupportedLanguage | null = null;

  /**
   * Servisi başlat
   */
  start() {
    if (this.isRunning) {
      console.log("🔄 Çeviri servisi zaten çalışıyor");
      return;
    }

    try {
      console.log("🚀 Otomatik çeviri servisi başlatılıyor...");
      this.isRunning = true;

      // İlk kontrolü hemen yap (async, hata yakalama ile)
      setTimeout(() => {
        this.checkAndTranslatePrivate().catch((error) => {
          console.error("❌ İlk çeviri kontrolü hatası:", error);
        });
      }, 2000); // 2 saniye bekle, sayfa tam yüklensin

      // Periyodik kontrol
      this.intervalId = window.setInterval(() => {
        this.checkAndTranslatePrivate().catch((error) => {
          console.error("❌ Periyodik çeviri kontrolü hatası:", error);
        });
      }, this.checkInterval);
    } catch (error) {
      console.error("❌ Çeviri servisi başlatılamadı:", error);
      this.isRunning = false;
    }
  }

  /**
   * Servisi durdur
   */
  stop() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("⏹️ Otomatik çeviri servisi durduruldu");
  }

  /**
   * Public method: Dışarıdan çağrılabilir kontrol metodu
   */
  async checkAndTranslate() {
    return this.checkAndTranslatePrivate();
  }

  /**
   * Eksik çevirileri kontrol et ve çevir (private)
   */
  private async checkAndTranslatePrivate() {
    if (!this.isRunning) return;

    try {
      const currentPath = window.location.pathname;
      console.log(`🔍 Sayfa taranıyor: ${currentPath}`);

      // Öncelik sırasına göre dilleri işle
      const sortedLanguages = [...TRANSLATION_PRIORITIES].sort(
        (a, b) => a.priority - b.priority
      );

      // Önce öncelikli dilleri (en, fr) işle
      for (const { language } of sortedLanguages) {
        if (language !== "en" && language !== "fr") continue;

        // Hem commonTranslations'tan hem de sayfadan eksik çevirileri bul
        const missingFromTranslations = this.findMissingTranslations(language);
        const missingFromPage = this.findMissingTranslationsFromPage(language);
        
        // Sayfadan bulunan çevirilere pagePath ekle
        const missingFromPageWithPath = missingFromPage.map((item) => ({
          ...item,
          pagePath: currentPath,
        }));

        const allMissing = [...missingFromTranslations, ...missingFromPageWithPath];
        
        if (allMissing.length > 0) {
          console.log(
            `📝 ${language.toUpperCase()} için ${allMissing.length} eksik çeviri bulundu (Sayfa: ${missingFromPage.length}, Çeviriler: ${missingFromTranslations.length})`
          );
          
          await this.translateMissing(language, allMissing, true);
        } else {
          console.log(`✅ ${language.toUpperCase()} için tüm çeviriler tamamlandı`);
        }
      }

      // Öncelikli diller tamamlandıktan sonra diğer dilleri işle
      if (this.translationQueue.length > 0 && !this.processingLanguage) {
        await this.processTranslationQueue();
      }
    } catch (error) {
      console.error("❌ Çeviri kontrolü hatası:", error);
    }
  }

  /**
   * Sayfa içeriğinden eksik çevirileri bul (DOM'dan)
   * Hem Türkçe metinleri hem de translation key'lerini tespit eder
   */
  private findMissingTranslationsFromPage(
    language: SupportedLanguage
  ): MissingTranslation[] {
    const missing: MissingTranslation[] = [];
    const currentPath = window.location.pathname;
    const seenKeys = new Set<string>();

    try {
      // Translation key pattern: "forms.serviceSpecificInformation", "dashboard.welcome", etc.
      const translationKeyPattern = /^[a-zA-Z]+\.[a-zA-Z]+(\.[a-zA-Z]+)*$/;

      // Sayfadaki tüm text node'ları ve element'leri tara
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
        {
          acceptNode: (node) => {
            if (node.nodeType === Node.TEXT_NODE) {
              const text = node.textContent?.trim() || "";
              if (text.length === 0 || text.length > 200) return NodeFilter.FILTER_REJECT;
              
              // Translation key kontrolü (örn: "forms.serviceSpecificInformation")
              if (translationKeyPattern.test(text)) {
                return NodeFilter.FILTER_ACCEPT;
              }
              
              // Türkçe karakter kontrolü
              if (/[çğıöşüÇĞIİÖŞÜ]/.test(text)) {
                return NodeFilter.FILTER_ACCEPT;
              }
            }
            return NodeFilter.FILTER_SKIP;
          },
        }
      );

      const seenTexts = new Set<string>();
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent?.trim() || "";
          if (text && text.length > 0 && text.length <= 200 && !seenTexts.has(text)) {
            seenTexts.add(text);

            // Translation key tespit edildi (örn: "forms.serviceSpecificInformation")
            if (translationKeyPattern.test(text)) {
              const key = text;
              
              // Bu key zaten işlendi mi?
              if (seenKeys.has(key)) continue;
              seenKeys.add(key);

              // commonTranslations.ts'den Türkçe değerini bul
              const turkishValue = this.getTranslationValue(key, "tr");
              
              if (turkishValue) {
                // Bu key'in çevirisi eksik mi kontrol et
                const currentValue = this.getTranslationValue(key, language);
                
                if (!currentValue || currentValue === key || currentValue === turkishValue) {
                  missing.push({
                    key,
                    language,
                    turkishValue,
                    currentValue: currentValue || "",
                    priority: language === "en" || language === "fr" ? 1 : 2,
                  });
                }
              }
            }
            // Türkçe metin tespit edildi
            else if (!text.includes(".") && /[çğıöşüÇĞIİÖŞÜ]/.test(text)) {
              // Basit bir key oluştur
              const key = `page.${currentPath.replace(/\//g, ".").replace(/^\./, "")}.${text.substring(0, 30).replace(/[^a-zA-Z0-9]/g, "_")}`;
              missing.push({
                key,
                language,
                turkishValue: text,
                currentValue: "",
                priority: language === "en" || language === "fr" ? 1 : 2,
              });
            }
          }
        }
      }
    } catch (error) {
      console.error("❌ Sayfa tarama hatası:", error);
    }

    return missing;
  }

  /**
   * Translation key'den değer al (nested key'ler için)
   */
  private getTranslationValue(keyPath: string, language: SupportedLanguage): string | null {
    try {
      const langData = translations[language];
      if (!langData) return null;

      const keys = keyPath.split(".");
      let current: any = langData;

      for (const key of keys) {
        if (current && typeof current === "object" && key in current) {
          current = current[key];
        } else {
          return null;
        }
      }

      return typeof current === "string" ? current : null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Eksik çevirileri bul
   */
  private findMissingTranslations(
    language: SupportedLanguage
  ): MissingTranslation[] {
    try {
      const missing: MissingTranslation[] = [];
      const trData = translations.tr;
      const langData = translations[language];

      if (!trData || !langData) {
        return missing;
      }

    const priority = TRANSLATION_PRIORITIES.find((p) => p.language === language)
      ?.priority || 999;

      const checkTranslations = (
        trObj: any,
        currentObj: any,
        prefix = ""
      ) => {
        for (const key in trObj) {
          const fullKey = prefix ? `${prefix}.${key}` : key;
          const trValue = trObj[key];
          const currentValue = currentObj?.[key];

          if (typeof trValue === "object" && trValue !== null) {
            checkTranslations(trValue, currentValue, fullKey);
          } else if (typeof trValue === "string") {
            // Eksik veya boş çeviri kontrolü
            if (
              !currentValue ||
              currentValue.trim() === "" ||
              currentValue === fullKey ||
              currentValue === trValue // Türkçe ile aynıysa eksik say
            ) {
              missing.push({
                key: fullKey,
                language,
                turkishValue: trValue,
                currentValue: currentValue || "",
                priority,
              });
            }
          }
        }
      };

      checkTranslations(trData, langData);
      return missing;
    } catch (error) {
      console.error(`❌ ${language.toUpperCase()} çeviri kontrolü hatası:`, error);
      return [];
    }
  }

  /**
   * Eksik çevirileri çevir
   */
  private async translateMissing(
    language: SupportedLanguage,
    missing: MissingTranslation[],
    isPriority: boolean = false
  ) {
    if (missing.length === 0) return;

    this.processingLanguage = language;
    const currentPath = window.location.pathname;
    console.log(
      `🔄 ${language.toUpperCase()} çevirisi yapılıyor... (${missing.length} adet)`
    );

    try {
      // Backend'e gönder ve otomatik çeviri iste
      const response = await fetch("/api/v1/translations/auto-translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          language,
          missingTranslations: missing.map((m) => ({
            key: m.key,
            turkishText: m.turkishValue,
            pagePath: m.pagePath || currentPath,
          })),
          priority: isPriority,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        console.log(
          `✅ ${language.toUpperCase()} için ${result.translated || 0} çeviri tamamlandı`
        );
        
        // Çevrilen cümleleri göster
        if (result.translations && Object.keys(result.translations).length > 0) {
          console.group(`📝 ${language.toUpperCase()} - Çevrilen Cümleler:`);
          for (const [key, translatedText] of Object.entries(result.translations)) {
            const originalItem = missing.find((m) => m.key === key);
            if (originalItem) {
              console.log(
                `  🔹 ${key}\n     TR: "${originalItem.turkishValue}"\n     ${language.toUpperCase()}: "${translatedText}"`
              );
            }
          }
          console.groupEnd();
        }

        // Çevirileri runtime cache'e ekle ve sayfayı güncelle
        if (result.translated > 0 && result.translations) {
          console.log(`🔄 Çevirileri runtime cache'e ekleniyor...`);
          try {
            // Çevirileri cache'e manuel olarak ekle (hemen görünsün)
            const { addTranslationToCache, refreshTranslationsFromDB } = await import("../localization/commonTranslations");
            
            if (result.translations && typeof result.translations === "object") {
              let addedCount = 0;
              for (const [key, value] of Object.entries(result.translations)) {
                if (typeof value === "string") {
                  addTranslationToCache(language, key, value);
                  addedCount++;
                }
              }
              console.log(`  ➕ ${addedCount} çeviri cache'e eklendi`);
            }
            
            // Cache'i yeniden yükle (DB'den güncel çevirileri al)
            await refreshTranslationsFromDB(language);
            
            // Sayfayı güncelle (çevirilerin görünmesi için) - sayfa yenilemeden
            console.log(`✅ Çeviriler cache'e eklendi ve DB'den yüklendi, component'ler güncelleniyor...`);
            
            // Event dispatch et - tüm component'ler güncellenecek (sayfa yenilemeden, debounce ile)
            // Debounce: birden fazla çeviri yapıldığında sadece bir kez güncelle (titremeyi önlemek için)
            setTimeout(() => {
              window.dispatchEvent(new CustomEvent("translationsUpdated", { detail: { language } }));
            }, 500);
          } catch (error) {
            console.error("❌ Çeviri cache güncelleme hatası:", error);
            // Hata durumunda event dispatch et (sayfa yenilemeden)
            window.dispatchEvent(new CustomEvent("translationsUpdated", { detail: { language } }));
          }
        }
      } else {
        // 404 veya başka bir hata - localStorage'a kaydet ve devam et
        if (response.status === 404) {
          console.warn(
            `⚠️ ${language.toUpperCase()} çevirisi backend endpoint'i bulunamadı (404), localStorage'a kaydedildi`
          );
        } else {
          console.warn(
            `⚠️ ${language.toUpperCase()} çevirisi backend'de yapılamadı (${response.status}), localStorage'a kaydedildi`
          );
        }
        // localStorage'a kaydet
        this.saveToLocalStorage(language, missing);
      }
    } catch (error) {
      console.error(`❌ ${language.toUpperCase()} çeviri hatası:`, error);
      // Hata durumunda localStorage'a kaydet
      this.saveToLocalStorage(language, missing);
    } finally {
      this.processingLanguage = null;
    }
  }

  /**
   * Çeviri kuyruğunu işle
   */
  private async processTranslationQueue() {
    if (this.translationQueue.length === 0) return;

    // Dilleri grupla
    const byLanguage = new Map<SupportedLanguage, MissingTranslation[]>();
    for (const item of this.translationQueue) {
      if (!byLanguage.has(item.language)) {
        byLanguage.set(item.language, []);
      }
      byLanguage.get(item.language)!.push(item);
    }

    // Öncelik sırasına göre işle
    const sortedLanguages = Array.from(byLanguage.entries()).sort(
      (a, b) => {
        const priorityA = TRANSLATION_PRIORITIES.find(
          (p) => p.language === a[0]
        )?.priority || 999;
        const priorityB = TRANSLATION_PRIORITIES.find(
          (p) => p.language === b[0]
        )?.priority || 999;
        return priorityA - priorityB;
      }
    );

    for (const [language, items] of sortedLanguages) {
      await this.translateMissing(language, items, false);
      // Her dil arasında kısa bir bekleme
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    this.translationQueue = [];
  }

  /**
   * localStorage'a kaydet
   */
  private saveToLocalStorage(
    language: SupportedLanguage,
    missing: MissingTranslation[]
  ) {
    try {
      const key = `missing_translations_${language}`;
      const existing = localStorage.getItem(key);
      const existingData = existing ? JSON.parse(existing) : [];
      
      const newData = missing.map((m) => ({
        key: m.key,
        turkishValue: m.turkishValue,
        timestamp: new Date().toISOString(),
      }));

      localStorage.setItem(
        key,
        JSON.stringify([...existingData, ...newData])
      );
    } catch (error) {
      console.error("localStorage kayıt hatası:", error);
    }
  }

  /**
   * Durum raporu
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      queueLength: this.translationQueue.length,
      processingLanguage: this.processingLanguage,
    };
  }
}

// Singleton instance - güvenli başlatma
let serviceInstance: AutoTranslationService | null = null;

export const autoTranslationService = (() => {
  if (!serviceInstance) {
    try {
      serviceInstance = new AutoTranslationService();
    } catch (error) {
      console.error("❌ AutoTranslationService oluşturulamadı:", error);
      // Fallback: boş bir servis oluştur
      serviceInstance = {
        start: () => console.warn("⚠️ Çeviri servisi devre dışı"),
        stop: () => {},
        getStatus: () => ({ isRunning: false, queueLength: 0, processingLanguage: null }),
      } as AutoTranslationService;
    }
  }
  return serviceInstance;
})();

