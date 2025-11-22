/**
 * Arka Plan Çeviri Servisi
 * Sayfa yüklendiğinde otomatik olarak DOM'u tarar ve Türkçe metinleri çevirir
 * Bot paneli olmadan, sessizce çalışır
 */

interface TranslationCache {
  [key: string]: string;
}

class BackgroundTranslationService {
  private isRunning = false;
  private language = 'en';
  private processedTexts = new Set<string>();
  private translationCache: TranslationCache = {};
  private scanInterval: number | null = null;
  private SCAN_INTERVAL = 15000; // 15 saniyede bir tarama (daha az agresif - performans için)
  private IGNORE_TAGS = ['SCRIPT', 'STYLE', 'CODE', 'PRE', 'NOSCRIPT', 'IFRAME', 'TITLE', 'META', 'HEAD'];
  
  // Başlat
  start(language: string = 'en') {
    if (this.isRunning) {
      this.language = language;
      return;
    }
    
    this.isRunning = true;
    this.language = language;
    
    // Cache'i yükle
    this.loadCache();
    
    // İlk tarama (5 saniye sonra - daha az agresif)
    setTimeout(() => {
      this.scanAndTranslate();
    }, 5000);
    
    // Periyodik tarama (10 saniyede bir - daha az sıklık)
    this.scanInterval = window.setInterval(() => {
      this.scanAndTranslate();
    }, 10000);
    
    // DOM değişikliklerini izle (sadece önemli değişiklikler için)
    if (document.body) {
      let mutationTimeout: number | null = null;
      const observer = new MutationObserver(() => {
        // Debounce ile tarama yap (3 saniye bekle - daha az agresif)
        if (mutationTimeout) {
          clearTimeout(mutationTimeout);
        }
        mutationTimeout = window.setTimeout(() => {
          this.scanAndTranslate();
        }, 3000);
      });
      
      observer.observe(document.body, {
        childList: true,
        subtree: false, // Sadece direkt çocukları izle (daha performanslı)
        characterData: false, // Character data değişikliklerini izleme (gereksiz)
      });
    }
  }
  
  // Durdur
  stop() {
    this.isRunning = false;
    if (this.scanInterval) {
      window.clearInterval(this.scanInterval);
      this.scanInterval = null;
    }
  }
  
  // Dil değiştir
  setLanguage(language: string) {
    this.language = language;
    this.processedTexts.clear(); // Yeni dil için yeniden tarama yap
    this.translationCache = {};
  }
  
  // Tarama ve çeviri - Görüntülenen alanı takip et (viewport tracking)
  private async scanAndTranslate() {
    if (!this.isRunning || !document.body) return;
    
    // Admin panelinde çalışma
    if (window.location.pathname.startsWith('/admin')) {
      return;
    }
    
    const texts: string[] = [];
    const textNodes: Map<string, { node: Node; element: HTMLElement | null }> = new Map();
    
    // Görüntülenen alanı hesapla (viewport tracking)
    const viewport = {
      top: window.scrollY,
      left: window.scrollX,
      bottom: window.scrollY + window.innerHeight,
      right: window.scrollX + window.innerWidth,
    };
    
    // Fiyat teklifi sayfasında form alanlarını öncelikli olarak tara
    const isPriceOfferPage = window.location.pathname.includes('/fiyat-teklifi');
    
    // DOM'u tara - form alanlarına odaklan (her zaman body'den başla, form elementleri zaten querySelectorAll ile bulunacak)
    const rootElement = document.body;
    
    // Fiyat teklifi sayfasında: Form elementlerinin text content'ini direkt al
    if (isPriceOfferPage) {
      const formElements = rootElement.querySelectorAll('label, button, option, [class*="chip"], [class*="field"]');
      let foundTextCount = 0;
      let skippedCount = 0;
      let alreadyProcessedCount = 0;
      let alreadyTranslatedCount = 0;
      
      formElements.forEach((element) => {
        // Görüntülenen alanda mı kontrol et (viewport tracking)
        const rect = element.getBoundingClientRect();
        const isInViewport = (
          rect.top >= 0 &&
          rect.left >= 0 &&
          rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
          rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
        
        // Görüntülenen alanda değilse ve sayfa baştan taranmamışsa atla
        // (İlk taramada tüm sayfayı tara, sonra sadece görüntülenen alanı tara)
        if (!isInViewport && this.processedTexts.size > 0) {
          return; // İlk taramadan sonra sadece görüntülenen alanı tara
        }
        
        const text = (element.textContent || '').trim();
        
        // Boş veya çok kısa/uzun metinler
        if (text.length < 2 || text.length > 500) {
          skippedCount++;
          return;
        }
        
        // Copyright, email, URL gibi gereksiz metinleri atla
        if (
          text.includes('©') ||
          text.includes('@') ||
          text.includes('http') ||
          text.includes('.com') ||
          text.includes('.ca') ||
          text.match(/^\d{4}$/) || // Sadece yıl (2025)
          text === 'CanadaWork' ||
          text === 'All rights reserved' ||
          text.match(/^\d+$/) || // Sadece sayı
          text.match(/^[A-Z]{1,3}$/) // Sadece kısa büyük harf (örn: "CAD")
        ) {
          skippedCount++;
          return;
        }
        
        // Zaten çevrilmiş mi kontrol et (önce bu kontrol edilmeli)
        if (element.getAttribute('data-translated') === 'true') {
          alreadyTranslatedCount++;
          return;
        }
        
        // Zaten işlenmiş
        if (this.processedTexts.has(text)) {
          alreadyProcessedCount++;
          return;
        }
        
        // Cache'de varsa çeviriyi uygula
        if (this.translationCache[text]) {
          this.applyTranslationToElement(element as HTMLElement, text, this.translationCache[text]);
          this.processedTexts.add(text);
          return;
        }
        
        // Türkçe karakter kontrolü - form alanlarında çok gevşek (2+ karakter ise kabul et)
        const hasTurkishChars = /[çğıöşüÇĞIİÖŞÜ]/.test(text);
        const hasEnglishChars = /[a-zA-Z]/.test(text);
        
        // Eğer Türkçe karakter varsa veya İngilizce karakter + 2+ karakter ise kabul et
        if (hasTurkishChars || (hasEnglishChars && text.length >= 2)) {
          // İngilizce sadece tek kelime ise ve çok kısa ise atla (örn: "No", "Yes")
          if (!hasTurkishChars && text.length <= 3 && !text.match(/\s/)) {
            const shortWords = ['No', 'Yes', 'Ok', 'OK', 'Hi', 'Bye'];
            if (shortWords.includes(text)) {
              skippedCount++;
              return;
            }
          }
          
          foundTextCount++;
          texts.push(text);
          textNodes.set(text, { node: element.firstChild || element, element: element as HTMLElement });
        } else {
          skippedCount++;
        }
      });
      
      // Console log'ları kaldırıldı (sayfa performansı için)
    }
    
    // Normal text node taraması (diğer sayfalar için)
    const walker = document.createTreeWalker(
      rootElement,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          
          // Ignore edilen tag'ler
          if (this.IGNORE_TAGS.includes(parent.tagName)) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // Footer, header, nav gibi gereksiz alanları atla
          const parentClasses = parent.className || '';
          const parentId = parent.id || '';
          const parentTag = parent.tagName.toLowerCase();
          
          if (
            parentTag === 'footer' || 
            parentTag === 'header' || 
            parentTag === 'nav' ||
            parentClasses.includes('footer') ||
            parentClasses.includes('header') ||
            parentClasses.includes('nav') ||
            parentId.includes('footer') ||
            parentId.includes('header') ||
            parentId.includes('nav') ||
            parentClasses.includes('copyright') ||
            parentClasses.includes('logo')
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // Fiyat teklifi sayfasında: Zaten form elementlerini yukarıda işledik
          if (isPriceOfferPage) {
            return NodeFilter.FILTER_REJECT;
          }
          
          const text = (node.textContent || '').trim();
          
          // Boş veya çok kısa/uzun metinler
          if (text.length < 3 || text.length > 500) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // Copyright, email, URL gibi gereksiz metinleri atla
          if (
            text.includes('©') ||
            text.includes('@') ||
            text.includes('http') ||
            text.includes('.com') ||
            text.includes('.ca') ||
            text.match(/^\d{4}$/) || // Sadece yıl (2025)
            text === 'CanadaWork' ||
            text === 'All rights reserved'
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // Zaten işlenmiş
          if (this.processedTexts.has(text)) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // Cache'de varsa çeviriyi uygula
          if (this.translationCache[text]) {
            this.applyTranslation(node, text, this.translationCache[text]);
            this.processedTexts.add(text);
            return NodeFilter.FILTER_REJECT;
          }
          
          // Türkçe karakter kontrolü - form alanlarında daha gevşek
          const hasTurkishChars = /[çğıöşüÇĞIİÖŞÜ]/.test(text);
          if (!hasTurkishChars && text.length < 5) {
            return NodeFilter.FILTER_REJECT;
          }
          
          // Zaten çevrilmiş mi kontrol et
          if (parent.getAttribute('data-translated') === 'true') {
            return NodeFilter.FILTER_REJECT;
          }
          
          texts.push(text);
          textNodes.set(text, { node, element: parent });
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );
    
    // Tüm text node'ları topla (sadece fiyat teklifi sayfası dışında)
    if (!isPriceOfferPage) {
      while (walker.nextNode()) {}
    }
    
    // Eğer yeni metin bulunduysa, çevir
    if (texts.length > 0) {
      const uniqueTexts = Array.from(new Set(texts)).slice(0, 20); // Max 20 metin (daha az yük)
      try {
        await this.translateBatch(uniqueTexts, textNodes);
      } catch (error) {
        // Sessizce devam et, hataları console'a yazma (sayfa performansı için)
      }
    }
  }
  
  // Toplu çeviri - YAZIM HATASI DÜZELTME + ÇEVİRİ + KALICI KAYDETME
  private async translateBatch(
    texts: string[],
    textNodes: Map<string, { node: Node; element: HTMLElement | null }>
  ) {
    // Her metni tek tek işle (yazım hatası düzeltme + çeviri + kalıcı kaydetme)
    let appliedCount = 0;
    
    // Maksimum 10 metin işle (performans için)
    const textsToProcess = texts.slice(0, 10);
    
    for (const text of textsToProcess) {
      try {
        // Her metin için ayrı request (yazım hatası düzeltme + çeviri + kalıcı kaydetme)
        const response = await fetch('/api/v1/translations/translate-and-save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: text,
            language: this.language,
          }),
        });
        
        if (!response.ok) {
          // Başarısız çevirileri sessizce atla (sayfa performansı için)
          continue;
        }
        
        const data = await response.json();
        
        if (data.success && data.translatedText && data.translatedText.trim() !== '') {
          const translated = data.translatedText.trim();
          
          // Prefix temizle
          let cleanTranslated = translated;
          if (translated.startsWith('[') || translated.startsWith('(EN)') || translated.startsWith('(FR)')) {
            cleanTranslated = translated.replace(/^\[?\(?(EN|FR)\)?\]?\s*/i, '').trim() || translated;
          }
          
          // Cache'e ekle
          this.translationCache[text] = cleanTranslated;
          
          // Text node'u bul ve çevir
          const textNodeData = textNodes.get(text);
          
          if (textNodeData) {
            if (textNodeData.element && (textNodeData.node === textNodeData.element.firstChild || textNodeData.node === textNodeData.element)) {
              this.applyTranslationToElement(textNodeData.element, text, cleanTranslated);
            } else {
              this.applyTranslation(textNodeData.node, text, cleanTranslated);
            }
            appliedCount++;
          }
          
          // AYNI METNİ TÜM DOM'DA BUL VE ÇEVİR (kalıcı olarak)
          this.applyTranslationToAllOccurrences(text, cleanTranslated);
          this.processedTexts.add(text);
          
          // Her çeviri arasında bekleme (rate limiting)
          await new Promise(resolve => setTimeout(resolve, 300));
        }
      } catch (error) {
        // Hataları sessizce atla (sayfa performansı için)
      }
    }
    
    if (appliedCount > 0) {
      // Global event fırlat (PriceOfferPage dinleyebilir)
      window.dispatchEvent(new CustomEvent('translation-applied', {
        detail: { count: appliedCount }
      }));
      
      // Cache'i kaydet
      this.saveCache();
    }
  }
  
  // Çeviriyi DOM'a uygula (text node için)
  private applyTranslation(node: Node, original: string, translated: string) {
    try {
      // Eğer çeviri orijinal metinle aynıysa, uygulama
      if (translated === original || !translated || translated.trim() === '') {
        return;
      }
      
      // Prefix temizle (eğer varsa)
      let cleanTranslated = translated;
      if (translated.startsWith('[') || translated.startsWith('(EN)') || translated.startsWith('(FR)')) {
        cleanTranslated = translated.replace(/^\[?\(?(EN|FR)\)?\]?\s*/i, '').trim() || translated;
      }
      
      // Temizlenmiş çeviri de aynıysa, uygulama
      if (cleanTranslated === original) {
        return;
      }
      
      if (node.nodeType === Node.TEXT_NODE && node.textContent) {
        const currentText = node.textContent;
        if (currentText.includes(original)) {
          // Text node'un içeriğini güncelle
          node.textContent = currentText.replace(original, cleanTranslated);
          
          // Parent element'e işaret koy
          const parent = node.parentElement;
          if (parent) {
            parent.setAttribute('data-translated', 'true');
            // React state'i güncellemek için event fırlat
            parent.dispatchEvent(new CustomEvent('translation-applied', {
              detail: { original, translated: cleanTranslated }
            }));
          }
        }
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as HTMLElement;
        if (element.textContent && element.textContent.includes(original)) {
          // Element'in text content'ini güncelle
          element.textContent = element.textContent.replace(original, cleanTranslated);
          element.setAttribute('data-translated', 'true');
          // React state'i güncellemek için event fırlat
          element.dispatchEvent(new CustomEvent('translation-applied', {
            detail: { original, translated: cleanTranslated }
          }));
        }
      }
      
      // Global event fırlat (PriceOfferPage dinleyebilir)
      window.dispatchEvent(new CustomEvent('translation-applied', {
        detail: { original, translated: cleanTranslated }
      }));
    } catch (error) {
      // Hataları sessizce atla (sayfa performansı için)
    }
  }
  
  // Çeviriyi DOM'a uygula (element için - form alanları)
  // NOT: Form alanları React tarafından render edildiği için DOM manipülasyonu yerine
  // sadece event fırlatıyoruz. PriceOfferPage backendTranslations state'ini güncelleyecek
  private applyTranslationToElement(element: HTMLElement, original: string, translated: string) {
    try {
      // Eğer çeviri orijinal metinle aynıysa, uygulama
      if (translated === original || !translated || translated.trim() === '') {
        return;
      }
      
      // Prefix temizle (eğer varsa)
      let cleanTranslated = translated;
      if (translated.startsWith('[') || translated.startsWith('(EN)') || translated.startsWith('(FR)')) {
        cleanTranslated = translated.replace(/^\[?\(?(EN|FR)\)?\]?\s*/i, '').trim() || translated;
      }
      
      // Temizlenmiş çeviri de aynıysa, uygulama
      if (cleanTranslated === original) {
        return;
      }
      
      // Element'e işaret koy (tekrar işlenmesin)
      element.setAttribute('data-translated', 'true');
      element.setAttribute('data-original-text', original);
      element.setAttribute('data-translated-text', cleanTranslated);
      
      // React state'i güncellemek için event fırlat
      // PriceOfferPage bu event'i dinleyip backendTranslations state'ini güncelleyecek
      element.dispatchEvent(new CustomEvent('translation-applied', {
        detail: { original, translated: cleanTranslated }
      }));
      
      // Global event fırlat (PriceOfferPage dinleyebilir)
      window.dispatchEvent(new CustomEvent('translation-applied', {
        detail: { original, translated: cleanTranslated }
      }));
      
      // DOM manipülasyonu YAPMA - React state güncellenince otomatik render olacak
      // Sadece event fırlat, PriceOfferPage backendTranslations'ı güncelleyecek
    } catch (error) {
      // Hataları sessizce atla (sayfa performansı için)
    }
  }
  
  // Cache'i yükle
  private loadCache() {
    try {
      const cached = localStorage.getItem(`translation_cache_${this.language}`);
      if (cached) {
        this.translationCache = JSON.parse(cached);
      }
    } catch (error) {
      // Cache yükleme hatası - sessizce devam et
    }
  }
  
  // Cache'i kaydet
  private saveCache() {
    try {
      localStorage.setItem(`translation_cache_${this.language}`, JSON.stringify(this.translationCache));
    } catch (error) {
      // localStorage dolu olabilir, eski cache'i temizle
      try {
        const keys = Object.keys(localStorage);
        const cacheKeys = keys.filter(k => k.startsWith('translation_cache_'));
        if (cacheKeys.length > 5) {
          // En eskileri sil
          cacheKeys.slice(0, cacheKeys.length - 5).forEach(k => localStorage.removeItem(k));
        }
      } catch {}
    }
  }
  
  /**
   * Aynı metni DOM'da tüm yerlerde bul ve çevir (kalıcı olarak)
   * Bu fonksiyon, çeviri yapıldıktan sonra aynı metni içeren TÜM elementleri bulur ve çevirir
   */
  private applyTranslationToAllOccurrences(original: string, translated: string) {
    try {
      if (!document.body) return;
      
      // Prefix temizle
      let cleanTranslated = translated;
      if (translated.startsWith('[') || translated.startsWith('(EN)') || translated.startsWith('(FR)')) {
        cleanTranslated = translated.replace(/^\[?\(?(EN|FR)\)?\]?\s*/i, '').trim() || translated;
      }
      
      if (cleanTranslated === original) {
        return; // Çeviri aynıysa uygulama
      }
      
      // Sadece form elementlerinde ara (daha performanslı)
      const formElements = document.body.querySelectorAll('label, button, option, [class*="chip"], [class*="field"]');
      formElements.forEach((element) => {
        const text = (element.textContent || '').trim();
        
        // Eğer bu element zaten çevrilmişse atla
        if (element.getAttribute('data-translated') === 'true') {
          return;
        }
        
        // Metin eşleşiyorsa çevir
        if (text === original || text.includes(original)) {
          this.applyTranslationToElement(element as HTMLElement, original, cleanTranslated);
        }
      });
    } catch (error) {
      // Hataları sessizce atla (sayfa performansı için)
    }
  }
}

// Singleton instance
export const backgroundTranslation = new BackgroundTranslationService();

