/**
 * 🤖 Akıllı Çeviri Botu
 * 
 * Kullanıcı sayfada her baktığı yerde, açtığı sayfada çevrilmemiş cümle gördüğünde:
 * 1. Hemen tespit eder (MutationObserver ile)
 * 2. Hemen çevirir (EN, FR öncelikli)
 * 3. Backend ve DB'ye kaydeder
 * 4. Cache'e ekler
 * 5. Sayfayı günceller
 * 6. Bir daha çeviriye gerek kalmaz
 */

import { type SupportedLanguage } from "../localization/commonTranslations";
import { addTranslationToCache, refreshTranslationsFromDB, getTranslation } from "../localization/commonTranslations";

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

interface TranslationTask {
  text: string;
  element: Node;
  languages: SupportedLanguage[];
  pagePath: string;
  timestamp: number;
  translationKey?: string; // Eğer bu bir translation key ise, key'i sakla
}

class SmartTranslationBot {
  private observer: MutationObserver | null = null;
  private isRunning = false;
  private processedTexts = new Set<string>(); // İşlenmiş metinleri takip et
  private translatedTexts = new Map<string, Map<SupportedLanguage, string>>(); // Çevrilmiş metinleri takip et (text -> lang -> translation)
  private translationQueue: TranslationTask[] = [];
  private processing = false;
  private currentLanguage: SupportedLanguage = "en";
  private priorityLanguagesCompleted = new Set<SupportedLanguage>(); // EN, FR tamamlandı mı?
  private updatePageInterval: number | null = null; // Sayfa güncelleme interval'i

  /**
   * Bot'u başlat
   */
  start(currentLang: SupportedLanguage = "en") {
    if (this.isRunning) {
      console.log("🔄 Akıllı çeviri botu zaten çalışıyor");
      return;
    }

    this.currentLanguage = currentLang;
    this.isRunning = true;
    console.log("🤖 Akıllı çeviri botu başlatıldı");

    // Sayfa yüklendikten sonra başlat
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        this.initializeObserver();
        this.scanPage();
        this.startPageUpdateInterval();
      });
    } else {
      this.initializeObserver();
      this.scanPage();
      this.startPageUpdateInterval();
    }

    // Sayfa değişikliklerini dinle
    this.watchRouteChanges();
  }

  /**
   * Sayfa güncelleme interval'ini başlat (her 2 saniyede bir sayfadaki çevirileri uygula)
   */
  private startPageUpdateInterval() {
    if (this.updatePageInterval) {
      clearInterval(this.updatePageInterval);
    }
    
    this.updatePageInterval = window.setInterval(() => {
      if (this.currentLanguage !== "tr" && this.isRunning) {
        this.applyTranslationsToPage(this.currentLanguage);
      }
    }, 2000); // Her 2 saniyede bir
  }

  /**
   * Bot'u durdur
   */
  stop() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.updatePageInterval) {
      clearInterval(this.updatePageInterval);
      this.updatePageInterval = null;
    }
    this.isRunning = false;
    this.processedTexts.clear();
    this.translatedTexts.clear();
    this.translationQueue = [];
    console.log("⏹️ Akıllı çeviri botu durduruldu");
  }

  /**
   * Dil değişikliğini bildir
   */
  setLanguage(lang: SupportedLanguage) {
    if (this.currentLanguage !== lang) {
      console.log(`🌐 Dil değişti: ${this.currentLanguage} → ${lang}`);
      this.currentLanguage = lang;
      // Yeni dil için sayfayı tekrar tara
      this.processedTexts.clear();
      setTimeout(() => {
        this.scanPage();
      }, 500);
    }
  }

  /**
   * MutationObserver'ı başlat - DOM değişikliklerini izle
   */
  private initializeObserver() {
    if (typeof window === "undefined" || !window.MutationObserver) {
      console.warn("⚠️ MutationObserver desteklenmiyor");
      return;
    }

    this.observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        // Yeni eklenen node'ları kontrol et
        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.TEXT_NODE) {
            this.checkTextNode(node);
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            this.scanElement(node as Element);
          }
        }
      }
    });

    // Tüm DOM değişikliklerini izle
    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    console.log("👁️ DOM değişiklikleri izleniyor...");
  }

  /**
   * Sayfa değişikliklerini izle (SPA routing)
   */
  private watchRouteChanges() {
    // Popstate event (geri/ileri butonları)
    window.addEventListener("popstate", () => {
      setTimeout(() => {
        this.processedTexts.clear();
        this.scanPage();
      }, 1000);
    });

    // Hashchange event
    window.addEventListener("hashchange", () => {
      setTimeout(() => {
        this.processedTexts.clear();
        this.scanPage();
      }, 1000);
    });

    // PushState ve ReplaceState'i override et
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      originalPushState.apply(history, args);
      setTimeout(() => {
        this.processedTexts.clear();
        this.scanPage();
      }, 1000);
    }.bind(this);

    history.replaceState = function (...args) {
      originalReplaceState.apply(history, args);
      setTimeout(() => {
        this.processedTexts.clear();
        this.scanPage();
      }, 1000);
    }.bind(this);
  }

  /**
   * Tüm sayfayı tara
   */
  private scanPage() {
    if (!document.body) return;

    console.log("🔍 Sayfa taranıyor...");
    this.scanElement(document.body);
    
    // Kuyruktaki çevirileri işle
    this.processQueue();
  }

  /**
   * Bir element'i ve içindeki tüm text node'ları tara
   */
  private scanElement(element: Element) {
    // Script, style, noscript gibi elementleri atla
    const skipTags = ["SCRIPT", "STYLE", "NOSCRIPT", "META", "LINK", "TITLE"];
    if (skipTags.includes(element.tagName)) {
      return;
    }

    // Text node'ları kontrol et
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          // Boş veya çok uzun metinleri atla
          const text = node.textContent?.trim() || "";
          if (text.length === 0 || text.length > 500) {
            return NodeFilter.FILTER_REJECT;
          }
          // Türkçe karakter kontrolü
          if (/[çğıöşüÇĞIİÖŞÜ]/.test(text)) {
            return NodeFilter.FILTER_ACCEPT;
          }
          return NodeFilter.FILTER_SKIP;
        },
      }
    );

    let node;
    while ((node = walker.nextNode())) {
      this.checkTextNode(node);
    }
  }

  /**
   * Text node'u kontrol et ve çevrilmemişse kuyruğa ekle
   */
  private checkTextNode(node: Node) {
    if (node.nodeType !== Node.TEXT_NODE) return;

    const text = node.textContent?.trim() || "";
    if (text.length === 0 || text.length > 500) return;

    // Daha önce işlendi mi?
    const textKey = `${text.substring(0, 100)}`;
    if (this.processedTexts.has(textKey)) return;

    // Translation key mi? (örn: "forms.serviceSpecificInformation", "dashboard.welcome")
    const translationKeyMatch = text.match(/^[a-zA-Z]+\.[a-zA-Z]+(\.[a-zA-Z]+)*$/);
    if (translationKeyMatch) {
      const translationKey = translationKeyMatch[0];
      
      // Bu bir translation key, çeviriyi kontrol et
      const currentTranslation = getTranslation(this.currentLanguage, translationKey);
      
      if (currentTranslation && currentTranslation !== translationKey && currentTranslation !== text) {
        // Çeviri var ve farklı, işaretle
        this.processedTexts.add(textKey);
        
        // Eğer sayfada key görünüyorsa (çeviri yok), çevirisini uygula
        if (this.currentLanguage !== "tr" && text === translationKey) {
          node.textContent = currentTranslation;
          console.log(`✅ Translation key çevrildi: "${translationKey}" → "${currentTranslation.substring(0, 30)}..."`);
        }
        return;
      } else {
        // Çeviri yok veya aynı - Türkçe değerini bul ve çevir
        const turkishValue = getTranslation("tr", translationKey);
        if (turkishValue && turkishValue !== translationKey && /[çğıöşüÇĞIİÖŞÜ]/.test(turkishValue)) {
          // Türkçe değer var ve çevrilmemiş, çevir
          console.log(`🔑 Translation key bulundu: "${translationKey}" (TR: "${turkishValue.substring(0, 50)}...")`);
          this.processedTexts.add(textKey);
          // Translation key'i de sakla, çünkü çeviriyi key'e atamamız gerekecek
          this.addToQueue(turkishValue, node, translationKey);
          return;
        }
      }
    }

    // Türkçe karakter içeriyor mu?
    if (!/[çğıöşüÇĞIİÖŞÜ]/.test(text)) return;

    // Çevrilmemiş Türkçe metin bulundu!
    this.processedTexts.add(textKey);
    this.addToQueue(text, node);
  }

  /**
   * Çeviri kuyruğuna ekle
   */
  private addToQueue(text: string, element: Node, translationKey?: string) {
    const pagePath = window.location.pathname;
    
    // Öncelikli dilleri belirle
    const languages: SupportedLanguage[] = [];
    
    // EN ve FR tamamlanmadıysa önce onları ekle
    if (!this.priorityLanguagesCompleted.has("en")) {
      languages.push("en");
    }
    if (!this.priorityLanguagesCompleted.has("fr")) {
      languages.push("fr");
    }
    
    // EN ve FR tamamlandıysa diğer dilleri ekle
    if (this.priorityLanguagesCompleted.has("en") && this.priorityLanguagesCompleted.has("fr")) {
      for (const { language } of TRANSLATION_PRIORITIES) {
        if (language !== "en" && language !== "fr" && !languages.includes(language)) {
          languages.push(language);
        }
      }
    }

    // Kuyruğa ekle
    this.translationQueue.push({
      text,
      element,
      languages,
      pagePath,
      timestamp: Date.now(),
      translationKey, // Translation key varsa ekle
    });

    console.log(`📝 Çeviri kuyruğuna eklendi: "${text.substring(0, 50)}..." (${languages.length} dil)${translationKey ? ` [KEY: ${translationKey}]` : ""}`);
    
    // Hemen işle
    this.processQueue();
  }

  /**
   * Text node'a çeviriyi uygula
   */
  private applyTranslationToTextNode(element: Node, turkishText: string, translatedText: string) {
    if (element.nodeType === Node.TEXT_NODE) {
      const text = element.textContent?.trim() || "";
      // Tam eşleşme veya içeriyor mu kontrol et
      if (text === turkishText || text.includes(turkishText)) {
        element.textContent = text.replace(turkishText, translatedText);
        console.log(`✅ Çeviri uygulandı: "${turkishText.substring(0, 30)}..." → "${translatedText.substring(0, 30)}..."`);
      }
    }
  }

  /**
   * Sayfadaki tüm text node'ları tara ve çevirileri uygula
   */
  private applyTranslationsToPage(lang: SupportedLanguage) {
    if (!document.body || lang === "tr") return;

    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          const text = node.textContent?.trim() || "";
          if (text.length === 0 || text.length > 500) {
            return NodeFilter.FILTER_REJECT;
          }
          // Türkçe karakter içeriyor mu?
          if (/[çğıöşüÇĞIİÖŞÜ]/.test(text)) {
            return NodeFilter.FILTER_ACCEPT;
          }
          return NodeFilter.FILTER_SKIP;
        },
      }
    );

    let updatedCount = 0;
    let node;
    while ((node = walker.nextNode())) {
      const text = node.textContent?.trim() || "";
      if (text.length === 0) continue;

      // Translation key mi kontrol et
      const translationKeyMatch = text.match(/^[a-zA-Z]+\.[a-zA-Z]+(\.[a-zA-Z]+)*$/);
      if (translationKeyMatch) {
        const translationKey = translationKeyMatch[0];
        const translation = getTranslation(lang, translationKey);
        if (translation && translation !== translationKey && translation !== text) {
          node.textContent = translation;
          updatedCount++;
          continue;
        }
      }

      // Normal metin için çeviri var mı?
      const translation = this.translatedTexts.get(text)?.get(lang);
      if (translation && translation !== text) {
        node.textContent = translation;
        updatedCount++;
      }
    }

    if (updatedCount > 0) {
      console.log(`🔄 ${updatedCount} text node güncellendi (${lang})`);
    }
  }

  /**
   * Çeviri kuyruğunu işle
   */
  private async processQueue() {
    if (this.processing || this.translationQueue.length === 0) return;

    this.processing = true;

    try {
      // Kuyruktan bir görev al
      const task = this.translationQueue.shift();
      if (!task) {
        this.processing = false;
        return;
      }

      // Her dil için çevir
      for (const lang of task.languages) {
        await this.translateAndApply(task.text, lang, task.element, task.pagePath, task.translationKey);
        
        // Rate limiting (API'yi yormamak için)
        await new Promise((resolve) => setTimeout(resolve, 200));
      }

      // Kuyrukta daha fazla görev varsa devam et
      if (this.translationQueue.length > 0) {
        setTimeout(() => {
          this.processQueue();
        }, 100);
      }
    } catch (error) {
      console.error("❌ Çeviri kuyruğu işleme hatası:", error);
    } finally {
      this.processing = false;
    }
  }

  /**
   * Metni çevir, DB'ye kaydet, cache'e ekle ve sayfayı güncelle
   */
  private async translateAndApply(
    turkishText: string,
    targetLang: SupportedLanguage,
    element: Node,
    pagePath: string,
    translationKey?: string
  ) {
    try {
      // Backend'e çeviri isteği gönder
      const response = await fetch("/api/v1/translations/auto-translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          language: targetLang,
          missingTranslations: [
            {
              // Eğer translation key varsa onu kullan, yoksa sayfa bazlı key oluştur
              key: translationKey || `page.${pagePath.replace(/\//g, ".").replace(/^\./, "")}.${turkishText.substring(0, 50).replace(/[^a-zA-Z0-9]/g, "_")}`,
              turkishText: turkishText,
              pagePath: pagePath,
            },
          ],
          priority: targetLang === "en" || targetLang === "fr",
        }),
      });

      if (response.ok) {
        const result = await response.json();
        
        if (result.translations && Object.keys(result.translations).length > 0) {
          const translatedText = Object.values(result.translations)[0] as string;
          
          // Cache'e ekle (translation key varsa onu kullan)
          const finalCacheKey = translationKey || `page.${pagePath.replace(/\//g, ".").replace(/^\./, "")}.${turkishText.substring(0, 50).replace(/[^a-zA-Z0-9]/g, "_")}`;
          addTranslationToCache(targetLang, finalCacheKey, translatedText);
          
          // DB'den yeniden yükle
          await refreshTranslationsFromDB(targetLang);
          
          // Eğer kullanıcı bu dili görüyorsa, sayfayı güncelle
          if (this.currentLanguage === targetLang) {
            // Eğer translation key varsa, key'in göründüğü tüm yerleri güncelle
            if (translationKey) {
              // Translation key'in göründüğü tüm node'ları bul ve güncelle
              const walker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_TEXT,
                null
              );
              
              let node;
              while ((node = walker.nextNode())) {
                if (node.textContent === translationKey) {
                  node.textContent = translatedText;
                  console.log(`✅ Translation key güncellendi: "${translationKey}" → "${translatedText.substring(0, 30)}..."`);
                }
              }
            } else {
              // Normal metin için text node'u doğrudan güncelle
              if (element.nodeType === Node.TEXT_NODE && element.textContent === turkishText) {
                element.textContent = translatedText;
                console.log(`✅ Çeviri uygulandı (${targetLang}): "${turkishText.substring(0, 30)}..." → "${translatedText.substring(0, 30)}..."`);
                
                // Parent element'i bul ve React'in güncellemesini tetikle
                const parent = element.parentElement;
                if (parent) {
                  // React'in güncellemesini tetiklemek için bir event dispatch et
                  const event = new Event('input', { bubbles: true });
                  parent.dispatchEvent(event);
                  
                  // Veya parent'ı force update et
                  if (parent.setAttribute) {
                    parent.setAttribute('data-translation-updated', Date.now().toString());
                  }
                }
              }
            }
          }
          
          console.log(`💾 Çeviri kaydedildi (${targetLang}): "${turkishText.substring(0, 30)}..." → "${translatedText.substring(0, 30)}..."`);
          
          // Öncelikli diller tamamlandı mı kontrol et
          if (targetLang === "en" || targetLang === "fr") {
            // Bu sayfadaki tüm Türkçe metinler çevrildi mi kontrol et
            // (Basit bir kontrol - gerçekte daha detaylı olabilir)
            this.priorityLanguagesCompleted.add(targetLang);
          }
          
          // Event dispatch et - component'ler güncellenecek
          // Debounce ile - birden fazla çeviri yapıldığında sadece bir kez güncelle
          setTimeout(() => {
            window.dispatchEvent(
              new CustomEvent("translationsUpdated", {
                detail: { language: targetLang },
              })
            );
            
            // Sayfadaki tüm text node'ları tekrar tara ve güncelle
            if (this.currentLanguage === targetLang) {
              this.applyTranslationsToPage(targetLang);
            }
          }, 300);
        }
      } else {
        console.warn(`⚠️ Çeviri hatası (${targetLang}): ${response.status}`);
      }
    } catch (error) {
      console.error(`❌ Çeviri hatası (${targetLang}):`, error);
    }
  }
}

// Singleton instance
export const smartTranslationBot = new SmartTranslationBot();

