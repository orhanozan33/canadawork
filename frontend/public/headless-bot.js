/**
 * Akıllı Çeviri ve Düzeltme Botu - Headless (Arka Plan) Versiyonu
 * 
 * Bu script herhangi bir UI göstermeden arka planda çalışır:
 * 1. Sayfadaki metinleri tarar
 * 2. Yazım hatalarını bulur ve düzeltir
 * 3. İstenirse içeriği hedef dile çevirir
 * 4. Değişiklikleri veritabanına kaydeder
 */

(function () {
    'use strict';

    // Konfigürasyon
    const CONFIG = {
        API_URL: '/api/v1', // Backend adresi (proxy üzerinden)
        AUTO_TRANSLATE: false,                 // Otomatik çeviri KAPALI - Sadece AI'ya rapor et (AI kalıcı olarak çevirecek)
        AUTO_SPELLCHECK: true,                 // Otomatik yazım denetimi açık - Hataları bul ve rapor et
        COMPREHENSIVE_SCAN: true,              // Kapsamlı tarama - Sayfanın en başından sonuna her satırı tara
        REPORT_TO_AI: true,                    // AI'ya rapor et (AI kalıcı olarak çevirecek)
        TARGET_LANG: (() => {
            // Tarayıcı dilini veya localStorage'dan al
            const stored = localStorage.getItem('language');
            if (stored) return stored;
            const browserLang = navigator.language.split('-')[0];
            return ['en', 'fr', 'it', 'es', 'ar', 'fa', 'zh', 'ja', 'hi', 'he', 'tr'].includes(browserLang) ? browserLang : 'en';
        })(),
        SOURCE_LANG: 'tr',                    // Kaynak dil (Varsayılan)
        IGNORE_TAGS: ['SCRIPT', 'STYLE', 'CODE', 'PRE', 'NOSCRIPT', 'IFRAME', 'TITLE', 'META'], // Yoksayılacak etiketler
        DEBOUNCE_MS: 100                      // API istekleri arasındaki bekleme süresi (daha hızlı tarama için)
    };

    console.log('🤖 Akıllı Çeviri ve Düzeltme Botu başlatılıyor...', CONFIG);

    // İşlenmiş elementleri takip etmek için Set
    let processedNodes = new WeakSet();
    // Maksimum kayıt sayısı (localStorage quota'sını aşmamak için)
    const MAX_PROCESSED_TEXTS = 3000; // ~1-2MB (ortalama metin uzunluğu 500 karakter)
    
    // processedTexts Set'ini localStorage'dan yükle (KALICI - sayfa değiştiğinde kaybolmasın)
    let processedTexts = (() => {
        try {
            const stored = localStorage.getItem(`processed_texts_${CONFIG.TARGET_LANG}`);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed)) {
                    // Eğer maksimum boyutu aştıysa, son N kaydı tut (en yeni kayıtlar)
                    let textsToLoad = parsed;
                    if (parsed.length > MAX_PROCESSED_TEXTS) {
                        textsToLoad = parsed.slice(-MAX_PROCESSED_TEXTS);
                        console.log(`📦 processedTexts boyut sınırı aşıldı: ${parsed.length} → ${textsToLoad.length} kayıt (eski kayıtlar silindi)`);
                        // Temizlenmiş veriyi localStorage'a kaydet
                        try {
                            localStorage.setItem(`processed_texts_${CONFIG.TARGET_LANG}`, JSON.stringify(textsToLoad));
                        } catch (e) {
                            console.warn('⚠️ Temizlenmiş processedTexts kaydedilemedi:', e);
                        }
                    }
                    console.log(`📦 ${textsToLoad.length} işlenmiş metin localStorage'dan yüklendi (${CONFIG.TARGET_LANG})`);
                    return new Set(textsToLoad);
                }
            }
        } catch (e) {
            console.warn('processedTexts yükleme hatası:', e);
        }
        return new Set();
    })();
    
    // processedTexts'i localStorage'a kaydet (her eklemede - KALICI - MUTLAKA KAYDET!)
    
    function saveProcessedTexts() {
        try {
            const key = `processed_texts_${CONFIG.TARGET_LANG}`;
            
            // Eğer kayıt sayısı maksimumu aştıysa, eski kayıtları temizle (FIFO)
            if (processedTexts.size > MAX_PROCESSED_TEXTS) {
                const textsArray = Array.from(processedTexts);
                // En eski %30'unu sil (son eklenenler korunsun)
                const removeCount = Math.floor(processedTexts.size * 0.3);
                const textsToKeep = textsArray.slice(removeCount);
                processedTexts = new Set(textsToKeep);
                console.log(`🧹 processedTexts temizlendi: ${textsArray.length} → ${processedTexts.size} kayıt (${removeCount} eski kayıt silindi)`);
            }
            
            const serialized = JSON.stringify(Array.from(processedTexts));
            
            // localStorage'a kaydet
            try {
                localStorage.setItem(key, serialized);
            } catch (quotaError) {
                // QuotaExceededError durumunda daha agresif temizlik yap
                if (quotaError.name === 'QuotaExceededError' || quotaError.message.includes('quota')) {
                    console.warn('⚠️ localStorage quota aşıldı, eski kayıtlar temizleniyor...');
                    
                    // Daha fazla temizlik yap (%50'yi sil)
                    const textsArray = Array.from(processedTexts);
                    const removeCount = Math.floor(processedTexts.size * 0.5);
                    const textsToKeep = textsArray.slice(removeCount);
                    processedTexts = new Set(textsToKeep);
                    
                    // Tekrar dene
                    const newSerialized = JSON.stringify(Array.from(processedTexts));
                    try {
                        localStorage.setItem(key, newSerialized);
                        console.log(`🧹 processedTexts temizlendi ve kaydedildi: ${textsArray.length} → ${processedTexts.size} kayıt`);
                    } catch (retryError) {
                        // Hala hata varsa, sadece son 1000 kaydı tut
                        console.warn('⚠️ Hala quota hatası, sadece son 1000 kayıt tutuluyor...');
                        const textsArray2 = Array.from(processedTexts);
                        const last1000 = textsArray2.slice(-1000);
                        processedTexts = new Set(last1000);
                        const minimalSerialized = JSON.stringify(Array.from(processedTexts));
                        localStorage.setItem(key, minimalSerialized);
                        console.log(`🧹 processedTexts minimal moda alındı: ${textsArray2.length} → ${processedTexts.size} kayıt`);
                    }
                } else {
                    throw quotaError; // Diğer hataları fırlat
                }
            }
            
            // Kayıt başarılı mı kontrol et (doğrulama - KALICI KAYIT İÇİN)
            const verify = localStorage.getItem(key);
            if (verify && verify === serialized) {
                console.log(`💾 processedTexts localStorage'a kaydedildi (DOĞRULANDI) (${processedTexts.size} metin, ${CONFIG.TARGET_LANG})`);
            } else {
                // Eğer serileştirilmiş veri değiştiyse (temizlik yapıldıysa), bu normal
                const verifyParsed = verify ? JSON.parse(verify) : [];
                if (verifyParsed.length === processedTexts.size) {
                    console.log(`💾 processedTexts localStorage'a kaydedildi (${processedTexts.size} metin, ${CONFIG.TARGET_LANG})`);
                } else {
                    console.warn(`⚠️ processedTexts kayıt boyutu değişti (temizlik yapıldı): ${processedTexts.size} metin`);
                }
            }
        } catch (e) {
            console.error('❌ processedTexts localStorage kayıt hatası:', e);
            // Storage hatası - devam et ama logla
            // Hatadan sonra en azından memory'de tutmaya devam et
        }
    }
    
    // Çevrilmiş metinleri tut (Türkçe metin -> çeviri)
    const translationCache = new Map(); // Memory cache
    let translationCacheLoaded = false; // DB'den yüklendi mi?

    // Kuyruk yönetimi (API'yi boğmamak için)
    let processingQueue = [];
    let isProcessing = false;
    
    /**
     * Çeviri cache'ini yükle (localStorage ve DB'den) - HEMEN, BEKLEMEDEN, KALICI
     */
    async function loadTranslationCache() {
        if (translationCacheLoaded && CONFIG.TARGET_LANG) {
            // Dil değiştiyse cache'i temizle ve processedTexts'i yeni dilden yükle
            const lastLang = localStorage.getItem('_bot_last_lang');
            if (lastLang && lastLang !== CONFIG.TARGET_LANG) {
                translationCache.clear();
                translationCacheLoaded = false;
                // Yeni dil için processedTexts'i yükle (KALICI)
                processedTexts = (() => {
                    try {
                        const stored = localStorage.getItem(`processed_texts_${CONFIG.TARGET_LANG}`);
                        if (stored) {
                            const parsed = JSON.parse(stored);
                            if (Array.isArray(parsed)) {
                                console.log(`📦 ${parsed.length} işlenmiş metin yeni dilden yüklendi (${CONFIG.TARGET_LANG})`);
                                return new Set(parsed);
                            }
                        }
                    } catch (e) {
                        console.warn('processedTexts yükleme hatası:', e);
                    }
                    return new Set();
                })();
                console.log(`🔄 Dil değişti (${lastLang} → ${CONFIG.TARGET_LANG}), cache temizlendi, ${processedTexts.size} işlenmiş metin yüklendi`);
            }
        }
        
        if (translationCacheLoaded) {
            console.log(`📦 Cache zaten yüklü (${translationCache.size} çeviri)`);
            return; // Zaten yüklendi
        }
        
        console.log(`📦 Çeviri cache yükleniyor (${CONFIG.TARGET_LANG})... (KALICI ÇEVİRİLER)`);
        
        // 1. localStorage'dan yükle (HEMEN, ASYNC DEĞİL, KALICI)
        try {
            let loadedFromStorage = 0;
            const startTime = performance.now();
            
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(`translation_mapping_${CONFIG.TARGET_LANG}_`)) {
                    try {
                        const stored = localStorage.getItem(key);
                        if (stored) {
                            const mapping = JSON.parse(stored);
                            if (mapping.original && mapping.translated && mapping.permanent) {
                                // KALICI çeviri - cache'e ekle
                                translationCache.set(mapping.original, mapping.translated);
                                loadedFromStorage++;
                            } else if (mapping.original && mapping.translated) {
                                // Eski format - yine de cache'e ekle (geriye dönük uyumluluk)
                                translationCache.set(mapping.original, mapping.translated);
                                // permanent işareti ekle
                                mapping.permanent = true;
                                localStorage.setItem(key, JSON.stringify(mapping));
                                loadedFromStorage++;
                            }
                        }
                    } catch (e) {
                        // Geçersiz entry - devam et
                    }
                }
            }
            
            const loadTime = (performance.now() - startTime).toFixed(2);
            if (loadedFromStorage > 0) {
                console.log(`  ✅ localStorage'dan ${loadedFromStorage} KALICI çeviri yüklendi (${loadTime}ms)`);
            } else {
                console.log(`  ℹ️ localStorage'da henüz çeviri yok`);
            }
            translationCacheLoaded = true; // localStorage yüklendi, hemen kullanılabilir
        } catch (e) {
            console.warn('localStorage yükleme hatası:', e);
        }
        
        // 2. DB'den yükle (ARKA PLANDA, ASYNC) - YENİ ÇEVİRİLER İÇİN
        // Not: Bu işlem asenkron olarak devam eder, cache zaten localStorage'dan yüklendi
        (async () => {
            try {
                const response = await fetch(`${CONFIG.API_URL}/translations/get?language=${CONFIG.TARGET_LANG}`);
                if (response.ok) {
                    const data = await response.json();
                    if (data.translations && Array.isArray(data.translations)) {
                        let dbLoaded = 0;
                        for (const trans of data.translations) {
                            if (trans.sourceText && trans.value) {
                                // Cache'de yoksa ekle (KALICI OLARAK)
                                if (!translationCache.has(trans.sourceText)) {
                                    translationCache.set(trans.sourceText, trans.value);
                                    // localStorage'a da KALICI olarak kaydet
                                    const textMappingKey = `translation_mapping_${CONFIG.TARGET_LANG}_${trans.sourceText.substring(0, 100)}`;
                                    try {
                                        localStorage.setItem(textMappingKey, JSON.stringify({
                                            original: trans.sourceText,
                                            translated: trans.value,
                                            key: trans.key || `page.unknown.${trans.sourceText.substring(0, 50).replace(/[^a-zA-Z0-9]/g, '_')}`,
                                            language: CONFIG.TARGET_LANG,
                                            timestamp: Date.now(),
                                            permanent: true // KALICI İŞARETİ
                                        }));
                                    } catch (e) {
                                        // Storage hatası - devam et
                                    }
                                    dbLoaded++;
                                }
                            }
                        }
                        if (dbLoaded > 0) {
                            console.log(`  ✅ DB'den ${dbLoaded} yeni çeviri yüklendi ve KALICI olarak cache'e eklendi`);
                            // DB'den yeni çeviriler geldi, sayfaya uygula
                            applyStoredTranslations();
                        }
                    }
                }
            } catch (error) {
                console.warn('DB yükleme hatası:', error);
            }
        })();
        
        // Son dili kaydet
        try {
            localStorage.setItem('_bot_last_lang', CONFIG.TARGET_LANG);
        } catch (e) {
            // Storage hatası - devam et
        }
        
        console.log(`📦 Toplam ${translationCache.size} KALICI çeviri cache'de (${CONFIG.TARGET_LANG}) - BİR DAHA ÇEVİRİ YAPILMAYACAK`);
    }

    /**
     * API İstek Yardımcısı
     */
    async function apiRequest(endpoint, data) {
        try {
            const response = await fetch(`${CONFIG.API_URL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                console.warn(`API Hatası (${endpoint}):`, response.status, response.statusText);
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error(`API Hatası (${endpoint}):`, error);
            return null;
        }
    }

    /**
     * Türkçe karakter kontrolü
     */
    function hasTurkishCharacters(text) {
        return /[çğıöşüÇĞIİÖŞÜ]/.test(text);
    }

    /**
     * Translation key kontrolü
     */
    function isTranslationKey(text) {
        return /^[a-zA-Z]+\.[a-zA-Z]+(\.[a-zA-Z]+)*$/.test(text.trim());
    }

    /**
     * Metin Düğümünü İşle
     */
    async function processTextNode(node) {
        if (!node || processedNodes.has(node)) return;

        const originalText = node.textContent.trim();
        if (!originalText || originalText.length < 2 || originalText.length > 500) return;

        // Translation key ise atla (bunlar zaten i18n sistemi tarafından çevriliyor)
        if (isTranslationKey(originalText)) {
            processedNodes.add(node);
            return;
        }

        // Türkçe karakter yoksa ve hedef dil Türkçe değilse çeviri yapmaya gerek yok
        if (!hasTurkishCharacters(originalText) && CONFIG.TARGET_LANG !== CONFIG.SOURCE_LANG) {
            // Ama eğer sayfada Türkçe görünüyorsa çeviri yapılabilir (hardcoded İngilizce metinler için)
            processedNodes.add(node);
            return;
        }

        // Eğer hedef dil Türkçe ise hiçbir şey yapma
        if (CONFIG.TARGET_LANG === CONFIG.SOURCE_LANG) {
            processedNodes.add(node);
            return;
        }

        // ===== ÖNCE CACHE KONTROLÜ - KALICI ÇEVİRİ VARSA HEMEN UYGULA (TEKRAR ÇEVİRİ YOK!) =====
        
        const textKey = originalText.substring(0, 100);
        
        // 0. ÖNCE processedTexts kontrolü (KALICI - localStorage'dan yüklendi - EN HIZLI KONTROL)
        if (processedTexts.has(textKey)) {
            // Bu metin daha önce işlenmiş - çeviri yapma, direkt çık!
            processedNodes.add(node);
            return;
        }
        
        // 1. Memory cache kontrolü (EN HIZLI)
        if (translationCache.has(originalText)) {
            const cachedTranslation = translationCache.get(originalText);
            if (cachedTranslation && cachedTranslation !== originalText) {
                // Cache'de çeviri var - HEMEN UYGULA (KALICI - TEKRAR ÇEVİRİ YAPMA!)
                if (document.contains(node)) {
                    node.textContent = cachedTranslation;
                    // Aynı metni içeren tüm node'ları HEMEN güncelle
                    applyTranslationToAllNodes(originalText, cachedTranslation);
                    processedNodes.add(node);
                    if (!processedTexts.has(textKey)) {
                        processedTexts.add(textKey); // İşlendi olarak işaretle
                        saveProcessedTexts(); // localStorage'a kaydet (KALICI)
                    }
                    console.log(`✅ Cache'den uygulandı (KALICI - tekrar çeviri yok): "${originalText.substring(0, 30)}..."`);
                    return; // Çeviri yapma, direkt çık!
                }
            }
        }
        
        // 2. localStorage kontrolü (KALICI KAYIT - CACHE HENÜZ YÜKLENMEDİYSE)
        const textMappingKey = `translation_mapping_${CONFIG.TARGET_LANG}_${originalText.substring(0, 100)}`;
        try {
            const stored = localStorage.getItem(textMappingKey);
            if (stored) {
                const mapping = JSON.parse(stored);
                if (mapping.original === originalText && mapping.translated && (mapping.permanent || mapping.permanent !== false)) {
                    // localStorage'da KALICI çeviri var - HEMEN UYGULA ve cache'e ekle!
                    const storedTranslation = mapping.translated;
                    if (storedTranslation !== originalText) {
                        // Cache'e ekle (bir daha localStorage okumaya gerek yok)
                        translationCache.set(originalText, storedTranslation);
                        // Hemen uygula
                        if (document.contains(node)) {
                            node.textContent = storedTranslation;
                            applyTranslationToAllNodes(originalText, storedTranslation);
                            processedNodes.add(node);
                            if (!processedTexts.has(textKey)) {
                                processedTexts.add(textKey); // İşlendi olarak işaretle
                                saveProcessedTexts(); // localStorage'a kaydet (KALICI)
                            }
                            console.log(`✅ localStorage'dan uygulandı (KALICI - tekrar çeviri yok): "${originalText.substring(0, 30)}..."`);
                            return; // Çeviri yapma, direkt çık!
                        }
                    }
                }
            }
        } catch (e) {
            // localStorage hatası - devam et
        }

        // İşlendi olarak işaretle (BİR DAHA İŞLEME!) ve localStorage'a kaydet
        processedTexts.add(textKey);
        saveProcessedTexts(); // localStorage'a kaydet (KALICI)

        // ÇEVİRİ YAPMA - SADECE RAPOR ET (AI kalıcı olarak yapacak)
        // Her zaman rapor et (AUTO_TRANSLATE false olsa bile - kapsamlı tarama için)
        const pagePath = window.location.pathname;
        
        try {
            // Yazım hatası kontrolü (AUTO_SPELLCHECK açıksa)
            let spellingErrors = [];
            if (CONFIG.AUTO_SPELLCHECK) {
                // Türkçe yazım hatalarını kontrol et (basit kontrol)
                const commonErrors = {
                    'çevırı': 'çeviri',
                    'cevırı': 'çeviri',
                    'cevırıyye': 'çeviriye',
                    'ıstedıgım': 'istediğim',
                    'gıbı': 'gibi',
                    'bır': 'bir',
                    'sorun': 'sorun',
                    'sorunu': 'sorunu',
                    'verıyorsun': 'veriyorsun',
                    'kladıgın': 'kaldığın',
                    'tamamla': 'tamamla',
                    'devam': 'devam',
                    'et': 'et',
                    'bıtır': 'bitir',
                    'sırasıyla': 'sırasıyla',
                    'soyletme': 'söyletme',
                    'sorma': 'sorma',
                    'nerede': 'nerede',
                    'cevırı': 'çeviri',
                    'yapılması': 'yapılması',
                    'gerekıyorsa': 'gerekiyorsa',
                    'yap': 'yap',
                    'tamamla': 'tamamla',
                    'sayfa': 'sayfa',
                    'ıcın': 'için',
                    'bır': 'bir',
                    'bot': 'bot',
                    'yap': 'yap',
                    'otomatık': 'otomatik',
                    'gordugu': 'gördüğü',
                    'yazım': 'yazım',
                    'hataları': 'hataları',
                    'hata': 'hata',
                    'cevırıyı': 'çeviriyi',
                    'yapsın': 'yapsın',
                    'tum': 'tüm',
                    'sıstemı': 'sistemi',
                    'tarayıp': 'tarayıp',
                    'tamamlasın': 'tamamlasın',
                    'kullanıcı': 'kullanıcı',
                    'dıl': 'dil',
                    'secımı': 'seçimi',
                    'yapınca': 'yapınca',
                    'devreye': 'devreye',
                    'gırıp': 'girip',
                    'cevırılerı': 'çevirileri',
                    'tamamlasın': 'tamamlasın',
                    'eksıksız': 'eksiksiz'
                };
                
                // Basit yazım hatası kontrolü
                const normalizedText = originalText.toLowerCase();
                for (const [error, correct] of Object.entries(commonErrors)) {
                    if (normalizedText.includes(error)) {
                        spellingErrors.push({
                            error: error,
                            correct: correct,
                            context: originalText
                        });
                    }
                }
            }
            
            // NOT: AUTO_TRANSLATE şu anda false - Bot sadece AI'ya rapor ediyor (AI kalıcı olarak çevirecek)
            // Otomatik çeviri KAPALI - Bu kod bloğu çalışmıyor, sadece raporlama yapılıyor
            if (false && CONFIG.AUTO_TRANSLATE) {
                // Backend'e çeviri isteği gönder
                const transResult = await apiRequest('/translations/auto-translate', {
                    language: CONFIG.TARGET_LANG,
                    missingTranslations: [
                        {
                            key: `page.${pagePath.replace(/\//g, '.').replace(/^\./, '')}.${originalText.substring(0, 50).replace(/[^a-zA-Z0-9]/g, '_')}`,
                            turkishText: originalText,
                            pagePath: pagePath
                        }
                    ],
                    priority: CONFIG.TARGET_LANG === 'en' || CONFIG.TARGET_LANG === 'fr'
                });

                if (transResult && transResult.success && transResult.translations) {
                    const translationKey = Object.keys(transResult.translations)[0];
                    const translatedText = transResult.translations[translationKey];
                    
                    if (translatedText && translatedText !== originalText && translatedText.trim().length > 0) {
                        console.log(`🌍 ÇEVİRİ YAPILDI (ANLIK - KALICI): "${originalText.substring(0, 30)}..." -> "${translatedText.substring(0, 30)}..." (${CONFIG.SOURCE_LANG} → ${CONFIG.TARGET_LANG})`);
                        
                        // ===== KALICI OLARAK KAYDET VE ANLIK UYGULA =====
                        
                        // 1. Memory cache'e HEMEN ekle
                        translationCache.set(originalText, translatedText);
                        
                        // 2. localStorage'a HEMEN kaydet (KALICI - MUTLAKA KAYDET!)
                        const textMappingKey = `translation_mapping_${CONFIG.TARGET_LANG}_${originalText.substring(0, 100)}`;
                        try {
                            const cacheEntry = {
                                original: originalText,
                                translated: translatedText,
                                key: translationKey,
                                language: CONFIG.TARGET_LANG,
                                timestamp: Date.now(),
                                permanent: true // Kalıcı işareti
                            };
                            localStorage.setItem(textMappingKey, JSON.stringify(cacheEntry));
                            // Kayıt başarılı mı kontrol et
                            const verify = localStorage.getItem(textMappingKey);
                            if (verify) {
                                console.log(`💾 KALICI kayıt başarılı: "${originalText.substring(0, 30)}..." → localStorage (doğrulandı)`);
                            } else {
                                console.error(`❌ KALICI kayıt başarısız: "${originalText.substring(0, 30)}..." → localStorage (doğrulama hatası)`);
                            }
                        } catch (e) {
                            console.error('❌ localStorage kayıt hatası:', e);
                        }
                        
                        // 3. sessionStorage'a da kaydet
                        try {
                            sessionStorage.setItem(textMappingKey, JSON.stringify({
                                original: originalText,
                                translated: translatedText,
                                key: translationKey,
                                timestamp: Date.now()
                            }));
                        } catch (e) {
                            // Storage hatası - devam et
                        }
                        
                        // 4. Runtime cache'e ekle
                        try {
                            if (window.addTranslationToCache && typeof window.addTranslationToCache === 'function') {
                                window.addTranslationToCache(CONFIG.TARGET_LANG, translationKey, translatedText);
                            }
                        } catch (error) {
                            console.warn('Runtime cache ekleme hatası:', error);
                        }
                        
                        // 5. İşlendi olarak işaretle ve localStorage'a kaydet (KALICI - MUTLAKA KAYDET!)
                        const textKey = originalText.substring(0, 100);
                        processedTexts.add(textKey); // MUTLAKA EKLE
                        saveProcessedTexts(); // MUTLAKA KAYDET (KALICI - HER ZAMAN ÇAĞIR!)
                        // Kayıt başarılı mı kontrol et
                        const verifyProcessed = localStorage.getItem(`processed_texts_${CONFIG.TARGET_LANG}`);
                        if (verifyProcessed) {
                            const parsed = JSON.parse(verifyProcessed);
                            const isInList = Array.isArray(parsed) && parsed.includes(textKey);
                            if (isInList) {
                                console.log(`💾 processedTexts'e eklendi ve localStorage'a kaydedildi (DOĞRULANDI): "${originalText.substring(0, 30)}..." (toplam: ${processedTexts.size})`);
                            } else {
                                console.error(`❌ processedTexts kayıt hatası: "${originalText.substring(0, 30)}..." localStorage'da bulunamadı!`);
                            }
                        } else {
                            console.error(`❌ processedTexts kayıt hatası: localStorage'da "processed_texts_${CONFIG.TARGET_LANG}" bulunamadı!`);
                        }
                        
                        // 6. DOM'a ANLIK UYGULA
                        if (document.contains(node)) {
                            node.textContent = translatedText;
                            
                            // Aynı Türkçe metni içeren TÜM node'ları HEMEN bul ve çevir (ANLIK)
                            applyTranslationToAllNodes(originalText, translatedText);
                            
                            // Event dispatch et (debounce ile)
                            clearTimeout(window._translationUpdateTimeout);
                            window._translationUpdateTimeout = setTimeout(() => {
                                window.dispatchEvent(new CustomEvent('translationsUpdated', {
                                    detail: { language: CONFIG.TARGET_LANG }
                                }));
                            }, 5000);
                        }
                        
                        console.log(`✅ Çeviri kaydedildi ve uygulandı - KALICI: "${originalText.substring(0, 30)}..." (processedTexts: ${processedTexts.size} metin)`);
                        processedNodes.add(node);
                        return; // Çeviri yapıldı, çık
                    }
                }
            }
            
            // ÇEVİRİ YAPMA - SADECE AI'YA RAPOR ET (AI kalıcı olarak çevirecek)
            // Bot sadece tespit edip rapor ediyor, çeviriyi AI yapacak
            const reportResult = await apiRequest('/translations/missing', {
                language: CONFIG.TARGET_LANG,
                missingKeys: [
                    `page.${pagePath.replace(/\//g, '.').replace(/^\./, '')}.${originalText.substring(0, 50).replace(/[^a-zA-Z0-9]/g, '_')}`
                ],
                missingTexts: [
                    {
                        text: originalText,
                        pagePath: pagePath,
                        context: node.parentElement?.tagName || 'unknown',
                        spellingErrors: spellingErrors.length > 0 ? spellingErrors : undefined
                    }
                ]
            });
            
            if (reportResult && reportResult.success) {
                console.log(`📝 Türkçe metin raporlandı (çeviri yapılamadı, AI çevirecek): "${originalText.substring(0, 30)}..." → Backend${spellingErrors.length > 0 ? ` (${spellingErrors.length} yazım hatası bulundu)` : ''}`);
                // Raporlandı, işlendi olarak işaretle (tekrar raporlama yapmasın - KALICI)
                const textKey = originalText.substring(0, 100);
                if (!processedTexts.has(textKey)) {
                    processedTexts.add(textKey);
                    saveProcessedTexts(); // localStorage'a kaydet (KALICI)
                    console.log(`💾 Raporlanan metin processedTexts'e eklendi: "${originalText.substring(0, 30)}..." (toplam: ${processedTexts.size})`);
                }
                processedNodes.add(node);
                return;
            }
            
            // Eski yöntem (fallback - artık kullanılmıyor - KAPALI)
            // Bu kod bloğu devre dışı bırakıldı, sadece raporlama yapılıyor
        } catch (error) {
            console.error("❌ Çeviri hatası:", error);
        }

        processedNodes.add(node);

        // API'yi yormamak için kısa bekleme (ama çok kısa - hızlı çeviri için)
        await new Promise(resolve => setTimeout(resolve, Math.min(CONFIG.DEBOUNCE_MS, 500)));
    }

    /**
     * Belirli bir Türkçe metni içeren TÜM node'ları bul ve çevir (ANLIK)
     */
    function applyTranslationToAllNodes(turkishText, translatedText) {
        if (!turkishText || !translatedText) return;
        
        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: function (node) {
                    const parent = node.parentElement;
                    if (parent && CONFIG.IGNORE_TAGS.includes(parent.tagName)) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    const text = node.textContent;
                    if (!text || text.length === 0) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    // Türkçe metni içeriyor mu?
                    if (text.includes(turkishText)) {
                        return NodeFilter.FILTER_ACCEPT;
                    }
                    return NodeFilter.FILTER_REJECT;
                }
            }
        );

        let updatedCount = 0;
        let node;
        while (node = walker.nextNode()) {
            const text = node.textContent;
            if (text.includes(turkishText)) {
                // Tam eşleşme veya içeriyor mu kontrol et
                if (text.trim() === turkishText.trim()) {
                    node.textContent = translatedText;
                    updatedCount++;
                } else if (text.includes(turkishText)) {
                    // Kısmi eşleşme - değiştir
                    node.textContent = text.replace(turkishText, translatedText);
                    updatedCount++;
                }
            }
        }
        
        if (updatedCount > 0) {
            console.log(`⚡ ${updatedCount} node anlık güncellendi: "${turkishText.substring(0, 30)}..." → "${translatedText.substring(0, 30)}..."`);
        }
    }

    /**
     * Sayfa yüklendiğinde tüm kaydedilmiş çevirileri uygula (KALICI - TEKRAR ÇEVİRİ YOK)
     */
    function applyStoredTranslations() {
        if (CONFIG.TARGET_LANG === CONFIG.SOURCE_LANG) return;
        
        // Cache'den çevirileri uygula (HIZLI - TEKRAR ÇEVİRİ YOK)
        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: function (node) {
                    const parent = node.parentElement;
                    if (parent && CONFIG.IGNORE_TAGS.includes(parent.tagName)) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    const text = node.textContent.trim();
                    if (!text || text.length < 2 || text.length > 500) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    // Türkçe karakter içeriyor mu?
                    if (/[çğıöşüÇĞIİÖŞÜ]/.test(text)) {
                        return NodeFilter.FILTER_ACCEPT;
                    }
                    return NodeFilter.FILTER_REJECT;
                }
            }
        );

        let appliedCount = 0;
        let node;
        while (node = walker.nextNode()) {
            const text = node.textContent.trim();
            if (!text) continue;
            
            // 1. Önce memory cache'den kontrol et (EN HIZLI)
            if (translationCache.has(text)) {
                const cachedTranslation = translationCache.get(text);
                if (cachedTranslation && cachedTranslation !== text) {
                    node.textContent = cachedTranslation;
                    appliedCount++;
                    processedNodes.add(node);
                    continue; // Bulundu, devam et
                }
            }
            
            // 2. localStorage'dan kontrol et (KALICI)
            let mapping = null;
            const textMappingKey = `translation_mapping_${CONFIG.TARGET_LANG}_${text.substring(0, 100)}`;
            try {
                const stored = localStorage.getItem(textMappingKey);
                if (stored) {
                    mapping = JSON.parse(stored);
                    if (mapping.original === text && mapping.translated) {
                        // Memory cache'e de ekle (bir daha localStorage okumaya gerek yok)
                        translationCache.set(text, mapping.translated);
                        node.textContent = mapping.translated;
                        appliedCount++;
                        processedNodes.add(node);
                    }
                }
            } catch (e) {
                // Storage hatası - devam et
            }
        }
        
        if (appliedCount > 0) {
            console.log(`📋 ${appliedCount} çeviri cache'den uygulandı (${CONFIG.TARGET_LANG}) - TEKRAR ÇEVİRİ YOK`);
        }
    }

    /**
     * Tüm kaydedilmiş çevirileri uygula (DB'den de yükle)
     */
    async function applyAllStoredTranslations() {
        // Önce storage'dan uygula
        applyStoredTranslations();
        
        // Sonra DB'den çevirileri yükle ve uygula
        try {
            const response = await fetch(`${CONFIG.API_URL}/translations/get?language=${CONFIG.TARGET_LANG}`);
            if (response.ok) {
                const data = await response.json();
                if (data.translations && Array.isArray(data.translations)) {
                    // DB'den gelen çevirileri sayfaya uygula
                    const dbTranslations = new Map();
                    for (const trans of data.translations) {
                        if (trans.key && trans.value) {
                            // Key'den Türkçe metni çıkar (key formatı: page.path.text)
                            // Veya backend'den sourceText geliyorsa onu kullan
                            if (trans.sourceText) {
                                dbTranslations.set(trans.sourceText, trans.value);
                            }
                        }
                    }
                    
                    // Sayfadaki Türkçe metinleri DB çevirileriyle eşleştir (CACHE'E EKLE)
                    const walker = document.createTreeWalker(
                        document.body,
                        NodeFilter.SHOW_TEXT,
                        {
                            acceptNode: function (node) {
                                const parent = node.parentElement;
                                if (parent && CONFIG.IGNORE_TAGS.includes(parent.tagName)) {
                                    return NodeFilter.FILTER_REJECT;
                                }
                                const text = node.textContent.trim();
                                if (!text || text.length < 2 || text.length > 500) {
                                    return NodeFilter.FILTER_REJECT;
                                }
                                // Sadece cache'de yoksa ve DB'de varsa işle
                                if (/[çğıöşüÇĞIİÖŞÜ]/.test(text) && !translationCache.has(text) && dbTranslations.has(text)) {
                                    return NodeFilter.FILTER_ACCEPT;
                                }
                                return NodeFilter.FILTER_REJECT;
                            }
                        }
                    );

                    let dbAppliedCount = 0;
                    let dbNode;
                    while (dbNode = walker.nextNode()) {
                        const text = dbNode.textContent.trim();
                        if (dbTranslations.has(text)) {
                            const translated = dbTranslations.get(text);
                            
                            // Memory cache'e ekle (TEKRAR ÇEVİRİ YAPMASIN)
                            translationCache.set(text, translated);
                            
                            // localStorage'a kaydet (KALICI)
                            const textMappingKey = `translation_mapping_${CONFIG.TARGET_LANG}_${text.substring(0, 100)}`;
                            try {
                                localStorage.setItem(textMappingKey, JSON.stringify({
                                    original: text,
                                    translated: translated,
                                    key: `page.${pagePath.replace(/\//g, '.').replace(/^\./, '')}.${text.substring(0, 50).replace(/[^a-zA-Z0-9]/g, '_')}`,
                                    timestamp: Date.now()
                                }));
                            } catch (e) {
                                // Storage hatası - devam et
                            }
                            
                            // Sayfaya uygula
                            dbNode.textContent = translated;
                            dbAppliedCount++;
                            processedNodes.add(dbNode);
                        }
                    }
                    
                    if (dbAppliedCount > 0) {
                        console.log(`💾 ${dbAppliedCount} çeviri DB'den uygulandı ve cache'e eklendi (${CONFIG.TARGET_LANG}) - TEKRAR ÇEVİRİ YOK`);
                    }
                }
            }
        } catch (error) {
            console.warn('DB çeviri uygulama hatası:', error);
        }
    }

    /**
     * DOM Tarayıcı
     */
    function scanDOM(root = document.body) {
        if (!root) return;

        const walker = document.createTreeWalker(
            root,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: function (node) {
                    // Yoksayılacak etiketlerin içindeyse atla
                    const parent = node.parentElement;
                    if (parent && CONFIG.IGNORE_TAGS.includes(parent.tagName)) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    // Zaten işlendiyse atla
                    if (processedNodes.has(node)) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    const text = node.textContent.trim();
                    if (!text || text.length < 2 || text.length > 500) {
                        return NodeFilter.FILTER_REJECT;
                    }

                    return NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        let node;
        while (node = walker.nextNode()) {
            // Kuyruğa ekle
            if (!processingQueue.includes(node)) {
                processingQueue.push(node);
            }
        }

        if (processingQueue.length > 0 && !isProcessing) {
            processQueue();
        }
    }

    /**
     * Kuyruk İşleyici
     */
    async function processQueue() {
        if (isProcessing || processingQueue.length === 0) return;

        isProcessing = true;

        while (processingQueue.length > 0) {
            const node = processingQueue.shift();

            // DOM'dan silinmişse atla
            if (!document.contains(node)) continue;

            await processTextNode(node);
        }

        isProcessing = false;
    }

    /**
     * Mutation Observer (Dinamik değişiklikleri izle)
     */
    const observer = new MutationObserver((mutations) => {
        let shouldScan = false;

        mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE && !CONFIG.IGNORE_TAGS.includes(node.tagName)) {
                        shouldScan = true;
                    } else if (node.nodeType === Node.TEXT_NODE) {
                        if (!processingQueue.includes(node)) {
                            processingQueue.push(node);
                            shouldScan = true;
                        }
                    }
                });
            } else if (mutation.type === 'characterData') {
                // Metin içeriği değişti
                if (mutation.target.nodeType === Node.TEXT_NODE) {
                    if (!processingQueue.includes(mutation.target)) {
                        processingQueue.push(mutation.target);
                        shouldScan = true;
                    }
                }
            }
        });

        if (shouldScan) {
            // Debounce scan
            clearTimeout(window._scanTimeout);
            window._scanTimeout = setTimeout(() => {
                if (processingQueue.length > 0) {
                    processQueue();
                } else {
                    scanDOM();
                }
            }, CONFIG.DEBOUNCE_MS);
        }
    });

    /**
     * Dil değişikliğini dinle
     */
    function setupLanguageListener() {
        // localStorage'dan dil değişikliklerini dinle
        const originalSetItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function(key, value) {
            originalSetItem.apply(this, arguments);
            if (key === 'canadawork_language' && value !== CONFIG.TARGET_LANG) {
                CONFIG.TARGET_LANG = value;
                console.log(`🌐 Bot dili güncellendi: ${value}`);
                // Yeni dil için işlenmiş metinleri temizle ve yeni dilden yükle
                processedTexts = (() => {
                    try {
                        const stored = localStorage.getItem(`processed_texts_${value}`);
                        if (stored) {
                            const parsed = JSON.parse(stored);
                            if (Array.isArray(parsed)) {
                                return new Set(parsed);
                            }
                        }
                    } catch (e) {
                        console.warn('processedTexts yükleme hatası:', e);
                    }
                    return new Set();
                })();
                processedNodes = new WeakSet(); // WeakSet'i sıfırla
                // Sayfayı yeniden tara ve çevirileri uygula
                setTimeout(async () => {
                    await applyAllStoredTranslations();
                    scanDOM();
                }, 500);
            }
        };

        // Custom event dinle
        window.addEventListener('languageChanged', (event) => {
            if (event.detail && event.detail.language !== CONFIG.TARGET_LANG) {
                CONFIG.TARGET_LANG = event.detail.language;
                console.log(`🌐 Bot dili güncellendi: ${event.detail.language}`);
                // Yeni dil için işlenmiş metinleri temizle ve yeni dilden yükle
                processedTexts = (() => {
                    try {
                        const stored = localStorage.getItem(`processed_texts_${event.detail.language}`);
                        if (stored) {
                            const parsed = JSON.parse(stored);
                            if (Array.isArray(parsed)) {
                                return new Set(parsed);
                            }
                        }
                    } catch (e) {
                        console.warn('processedTexts yükleme hatası:', e);
                    }
                    return new Set();
                })();
                processedNodes = new WeakSet(); // WeakSet'i sıfırla
                setTimeout(async () => {
                    await applyAllStoredTranslations();
                    scanDOM();
                }, 500);
            }
        });

        // Periyodik olarak localStorage'dan dil kontrolü
        setInterval(async () => {
            const currentLang = localStorage.getItem('canadawork_language') || 'en';
            if (currentLang !== CONFIG.TARGET_LANG) {
                CONFIG.TARGET_LANG = currentLang;
                console.log(`🌐 Bot dili güncellendi (periyodik kontrol): ${currentLang}`);
                // Yeni dil için işlenmiş metinleri temizle ve yeni dilden yükle
                processedTexts = (() => {
                    try {
                        const stored = localStorage.getItem(`processed_texts_${currentLang}`);
                        if (stored) {
                            const parsed = JSON.parse(stored);
                            if (Array.isArray(parsed)) {
                                return new Set(parsed);
                            }
                        }
                    } catch (e) {
                        console.warn('processedTexts yükleme hatası:', e);
                    }
                    return new Set();
                })();
                processedNodes = new WeakSet();
                setTimeout(async () => {
                    await applyAllStoredTranslations();
                    scanDOM();
                }, 500);
            }
        }, 2000); // Her 2 saniyede bir kontrol et
    }

    // Başlat
    function init() {
        // Dil listener'ı kur
        setupLanguageListener();

        // Cache'i HEMEN yükle (BEKLEMEDEN - localStorage'dan sync yükleme)
        loadTranslationCache();

        // İlk tarama (HEMEN, BEKLEMEDEN!)
        // 1. Önce kaydedilmiş çevirileri uygula (HEMEN - cache'den)
        applyStoredTranslations();
        
        // 2. KAPSAMLI TARAMA: Sayfanın en başından sonuna her satırı tara (cache'de olmayanlar için rapor et)
        setTimeout(() => {
            if (CONFIG.COMPREHENSIVE_SCAN) {
                console.log('🔍 KAPSAMLI TARAMA başlatılıyor: Sayfanın en başından sonuna her satırı tarıyor...');
                scanDOM(); // Tüm sayfayı tara
            } else {
                scanDOM(); // Normal tarama
            }
        }, 1000); // 1 saniye bekle (sayfa yüklensin - KAPSAMLI TARAMA İÇİN)

        // Periyodik olarak sayfadaki Türkçe metinleri kontrol et (KAPSAMLI TARAMA - HER SATIRI TARA)
        setInterval(() => {
            if (CONFIG.TARGET_LANG !== CONFIG.SOURCE_LANG && !isProcessing) {
                // Kaydedilmiş çevirileri uygula (cache'den - SESSİZCE)
                applyStoredTranslations();
                // KAPSAMLI TARAMA: Sayfadaki yeni Türkçe metinleri tara (cache'de olmayanlar için rapor et)
                if (CONFIG.COMPREHENSIVE_SCAN) {
                    scanDOM(); // Tüm sayfayı tara
                } else {
                    scanDOM(); // Normal tarama
                }
            }
        }, 5000); // Her 5 saniyede bir kontrol et (KAPSAMLI TARAMA için daha sık)

        // İzlemeyi başlat
        if (document.body) {
            observer.observe(document.body, {
                childList: true,
                subtree: true,
                characterData: true
            });
        }

        console.log('✅ Bot arka planda çalışıyor - Anlık ve kalıcı çeviri aktif (TEKRAR ÇEVİRİ YOK)');
    }

    // Sayfa yüklendiğinde başlat - HEMEN, BEKLEMEDEN!
    if (document.readyState === 'loading') {
        // Sayfa hala yükleniyor - DOMContentLoaded'i bekle
        document.addEventListener('DOMContentLoaded', init);
    } else if (document.readyState === 'interactive' || document.readyState === 'complete') {
        // Sayfa zaten yüklendi - HEMEN başlat!
        init();
    } else {
        // Güvenli tarafta ol - HEMEN başlat
        init();
    }
    
    // Ekstra güvence: window load event'inde de başlat (eğer kaçırdıysak)
    window.addEventListener('load', () => {
        if (!translationCacheLoaded) {
            loadTranslationCache();
            applyStoredTranslations();
        }
    }, { once: true });

    // Global erişim için export
    window.headlessBot = {
        scan: scanDOM,
        processQueue: processQueue,
        config: CONFIG,
        updateLanguage: function(newLang) {
            CONFIG.TARGET_LANG = newLang;
            console.log(`🌐 Bot dili güncellendi: ${newLang}`);
            // Yeni dil için processedTexts'i yükle (temizleme yok - KALICI)
            processedTexts = (() => {
                try {
                    const stored = localStorage.getItem(`processed_texts_${newLang}`);
                    if (stored) {
                        const parsed = JSON.parse(stored);
                        if (Array.isArray(parsed)) {
                            return new Set(parsed);
                        }
                    }
                } catch (e) {
                    console.warn('processedTexts yükleme hatası:', e);
                }
                return new Set();
            })();
            processedNodes = new WeakSet(); // WeakSet'i sıfırla
            setTimeout(async () => {
                // Yeni dil için tüm çevirileri uygula
                await applyAllStoredTranslations();
                scanDOM();
            }, 500);
        }
    };
})();

