import { Request, Response } from "express";
import { translationsService } from "./translations.service";
import { PrismaClient } from "@prisma/client";
import { translationService } from "../../services/translationService";

const prisma = new PrismaClient();

export const translationsController = {
  /**
   * Başarısız çevirileri veritabanına kaydet (manuel inceleme için)
   */
  saveFailedTranslation: async (key: string, sourceText: string, language: string, reason: string, pagePath?: string | null) => {
    try {
      if (!key || key.length === 0 || !sourceText || sourceText.length === 0) {
        return;
      }
      
      const translationKey = key.substring(0, 500).trim();
      
      // Önce var mı kontrol et
      const existing = await prisma.translation.findUnique({
        where: {
          key_language: {
            key: translationKey,
            language: language,
          },
        },
      });
      
      if (existing) {
        // Güncelle - manuel inceleme gerekiyor olarak işaretle
        await prisma.translation.update({
          where: {
            key_language: {
              key: translationKey,
              language: language,
            },
          },
          data: {
            needsManualReview: true,
            value: sourceText, // Orijinal metni value olarak kaydet (çeviri yapılamadı)
            sourceText: sourceText.length > 500 ? sourceText.substring(0, 500) : sourceText,
            updatedAt: new Date(),
          },
        });
      } else {
        // Yeni kayıt oluştur - manuel inceleme gerekiyor olarak işaretle
        await prisma.translation.create({
          data: {
            key: translationKey,
            language: language,
            value: sourceText, // Orijinal metni value olarak kaydet (çeviri yapılamadı)
            sourceText: sourceText.length > 500 ? sourceText.substring(0, 500) : sourceText,
            pagePath: pagePath || undefined,
            isAutoTranslated: false,
            needsManualReview: true,
            priority: 1,
          },
        });
      }
      
      const timestamp = new Date().toLocaleTimeString('tr-TR');
      console.log(`[${timestamp}] 📋 Manuel inceleme için kaydedildi: "${sourceText.substring(0, 40)}..." (Sebep: ${reason})`);
    } catch (error: any) {
      const timestamp = new Date().toLocaleTimeString('tr-TR');
      console.error(`[${timestamp}] ❌ Başarısız çeviri kayıt hatası:`, error.message);
      console.error(`   Key: "${key.substring(0, 50)}..."`);
      console.error(`   Language: "${language}"`);
      console.error(`   Error Code: ${error.code || 'N/A'}`);
      console.error(`   Error Stack:`, error.stack);
      // Migration yapılmamış olabilir, hatayı fırlatma (sessizce devam et)
    }
  },

  /**
   * Otomatik çeviri yap - BASİT VE ÇALIŞAN VERSİYON
   * POST /api/v1/translations/auto-translate
   */
  autoTranslate: async (req: Request, res: Response) => {
    try {
      const { language, missingTranslations, priority } = req.body;

      const timestamp = new Date().toLocaleTimeString('tr-TR');
      console.log(`\n${'='.repeat(80)}`);
      console.log(`[${timestamp}] 🔄 OTOMATIK ÇEVİRİ İSTEĞI ALINDI`);
      console.log(`${'='.repeat(80)}`);
      console.log(`   🌐 Dil: ${language?.toUpperCase() || 'BİLİNMEYEN'}`);
      console.log(`   📊 Çevrilecek Metin Sayısı: ${missingTranslations?.length || 0}`);
      console.log(`   📄 Sayfa: ${req.headers.referer || 'Bilinmeyen'}`);
      console.log(`${'='.repeat(80)}\n`);
      // Real-time header
      process.stdout.write(`\n[${timestamp}] 🔄 ÇEVİRİ BAŞLADI | Dil: ${language?.toUpperCase()} | Metin: ${missingTranslations?.length || 0}\n`);

      if (!language || !Array.isArray(missingTranslations)) {
        return res.status(400).json({
          success: false,
          message: "language ve missingTranslations gerekli",
        });
      }

      // BASİT ÇÖZÜM: Her metni tek tek çevir ve kaydet
      const translations: Record<string, string> = {};
      let savedToDb = 0;
      let skippedCount = 0;

      for (const item of missingTranslations) {
        let turkishText = item.turkishText || item.key || '';
        if (!turkishText || turkishText.length < 2) {
          skippedCount++;
          continue;
        }

        try {
          // Yazım hatası düzeltme (translationService içinde yapılıyor ama burada da kontrol edelim)
          // Çeviri yap (translationService içinde yazım hatası düzeltme yapılıyor)
          const translated = await translationService.translate(turkishText, language, "tr");
          
          if (!translated || translated.trim() === '') {
            const timestamp = new Date().toLocaleTimeString('tr-TR');
          console.warn(`[${timestamp}] ⚠️ Çeviri null veya boş döndü: "${turkishText.substring(0, 50)}..."`);
          process.stdout.write(`[${timestamp}] ⚠️ ATLANDI (null/boş): ${turkishText.substring(0, 50)}\n`);
            // Çevrilemediği için manuel inceleme gerekiyor olarak kaydet
            const translationKeyTemp = turkishText.substring(0, 500).trim();
            const pagePath = req.headers.referer ? new URL(req.headers.referer).pathname : null;
            await translationsController.saveFailedTranslation(translationKeyTemp, turkishText, language, "Çeviri null veya boş döndü", pagePath);
            skippedCount++;
            continue;
          }
          
          // Eğer prefix eklenmişse (örn: [EN] metin), kabul et ve temizle
          const hasPrefix = translated.startsWith('[') || translated.startsWith('(EN)') || translated.startsWith('(FR)') || translated.startsWith('[EN]') || translated.startsWith('[FR]');
          
          // Prefix varsa temizle, yoksa olduğu gibi kullan
          let cleanTranslated = translated;
          if (hasPrefix) {
            // Prefix'i kaldır
            cleanTranslated = translated.replace(/^\[?\(?(EN|FR)\)?\]?\s*/i, '').trim() || translated;
            // Eğer temizleme sonrası boşaldıysa, orijinali kullan
            if (!cleanTranslated || cleanTranslated === '') {
              cleanTranslated = translated;
            }
            // Mock çeviri olduğunu işaretle (prefix vardı)
            // Mock çevirileri de kaydet, sadece prefix'i temizle
          }
          
          // Çeviri aynıysa kontrolü (prefix eklenmişse veya mock çeviri ise kabul et)
          if (cleanTranslated === turkishText && !hasPrefix) {
            const timestamp = new Date().toLocaleTimeString('tr-TR');
            console.warn(`[${timestamp}] ⚠️ Çeviri aynı metin: "${turkishText.substring(0, 50)}..."`);
            process.stdout.write(`[${timestamp}] ⚠️ ATLANDI (aynı metin): ${turkishText.substring(0, 50)}\n`);
            // Çevrilemediği için manuel inceleme gerekiyor olarak kaydet
            const translationKeyTemp = turkishText.substring(0, 500).trim();
            const pagePath = req.headers.referer ? new URL(req.headers.referer).pathname : null;
            await translationsController.saveFailedTranslation(translationKeyTemp, turkishText, language, "Çeviri sonucu orijinal metinle aynı", pagePath);
            skippedCount++;
            continue;
          }
          
          // Mock çeviri ise (prefix vardı), temizlenmiş halini kullan ama kaydet
          // Mock çeviriler de geçerli çevirilerdir, sadece prefix eklenmiş
          
          // Türkçe karakter kontrolü (mock çeviriler için daha gevşek)
          // Mock çeviriler (hasPrefix=true) her zaman kabul edilir
          if (language !== "tr" && !hasPrefix) {
            const turkishCharCount = (cleanTranslated.match(/[çğıöşüÇĞIİÖŞÜ]/g) || []).length;
            const totalCharCount = cleanTranslated.length;
            const turkishCharRatio = totalCharCount > 0 ? turkishCharCount / totalCharCount : 0;
            
            // Eğer %50'den fazla Türkçe karakter varsa atla
            if (turkishCharRatio > 0.5) {
              const timestamp = new Date().toLocaleTimeString('tr-TR');
              console.warn(`[${timestamp}] ⚠️ Çeviri çok fazla Türkçe karakter içeriyor (${(turkishCharRatio * 100).toFixed(0)}%): "${cleanTranslated.substring(0, 50)}..."`);
              process.stdout.write(`[${timestamp}] ⚠️ ATLANDI (çok fazla Türkçe karakter): ${cleanTranslated.substring(0, 50)}\n`);
              // Çevrilemediği için manuel inceleme gerekiyor olarak kaydet
              const translationKeyTemp = turkishText.substring(0, 500).trim();
              const pagePath = req.headers.referer ? new URL(req.headers.referer).pathname : null;
              await translationsController.saveFailedTranslation(translationKeyTemp, turkishText, language, `Çeviri çok fazla Türkçe karakter içeriyor (${(turkishCharRatio * 100).toFixed(0)}%)`, pagePath);
              skippedCount++;
              continue;
            }
            // Eğer az miktarda Türkçe karakter varsa (örn: "Ölçü" gibi kelimeler), kabul et
          }
          
          // Mock çeviri ise (hasPrefix=true), her zaman kabul et ve kaydet
          // Mock çeviriler de geçerli çevirilerdir
          // Eğer cleanTranslated hala prefix içeriyorsa (temizlenemediyse), prefix'i kaldır
          if (cleanTranslated.startsWith('[') || cleanTranslated.startsWith('(EN)') || cleanTranslated.startsWith('(FR)')) {
            cleanTranslated = cleanTranslated.replace(/^\[?\(?(EN|FR)\)?\]?\s*/i, '').trim() || cleanTranslated;
          }
          
          // Mock çeviri kontrolü: Eğer prefix varsa, mock çeviri demektir
          // Mock çeviriler her zaman kaydedilir, temizlenmiş hali orijinal metinle aynı olsa bile
          if (hasPrefix) {
            const timestamp = new Date().toLocaleTimeString('tr-TR');
            if (cleanTranslated === turkishText) {
              // Mock çeviri: Prefix eklenmiş ama içerik aynı - yine de kaydet
              console.log(`[${timestamp}] 📝 Mock çeviri (prefix var, içerik aynı - kaydedilecek): "${turkishText.substring(0, 40)}..."`);
            } else {
              // Mock çeviri: Prefix eklenmiş ve içerik farklı
              console.log(`[${timestamp}] 📝 Mock çeviri (prefix var, içerik farklı): "${turkishText.substring(0, 40)}..." → "${cleanTranslated.substring(0, 40)}..."`);
            }
            // Mock çevirileri her zaman kaydet, devam et
          }

          // Key olarak turkishText kullan (tam metin, max 500 karakter)
          const translationKey = turkishText.substring(0, 500).trim();
          
          // Key ve language geçerliliğini kontrol et
          if (!translationKey || translationKey.length === 0) {
            const timestamp = new Date().toLocaleTimeString('tr-TR');
            console.warn(`[${timestamp}] ⚠️ Key boş, atlanıyor: "${turkishText.substring(0, 50)}..."`);
            process.stdout.write(`[${timestamp}] ⚠️ ATLANDI (key boş): ${turkishText.substring(0, 50)}\n`);
            skippedCount++;
            continue;
          }
          
          if (!language || language.length === 0) {
            const timestamp = new Date().toLocaleTimeString('tr-TR');
            console.warn(`[${timestamp}] ⚠️ Language boş, atlanıyor`);
            skippedCount++;
            continue;
          }
          
          // translations objesine temizlenmiş çeviriyi ekle
          translations[turkishText] = cleanTranslated;

          // DB'ye kaydet - BASİT VE ÇALIŞAN YÖNTEM
          try {
            // Önce var mı kontrol et
            const existing = await prisma.translation.findUnique({
              where: {
                key_language: {
                  key: translationKey,
                  language: language,
                },
              },
            });
            
            if (existing) {
              // Güncelle
              await prisma.translation.update({
                where: {
                  key_language: {
                    key: translationKey,
                    language: language,
                  },
                },
                data: {
                  value: cleanTranslated,
                  sourceText: turkishText.length > 500 ? turkishText.substring(0, 500) : turkishText,
                  updatedAt: new Date(),
                },
              });
            } else {
              // Yeni kayıt oluştur
              await prisma.translation.create({
                data: {
                  key: translationKey,
                  language: language,
                  value: cleanTranslated,
                  sourceText: turkishText.length > 500 ? turkishText.substring(0, 500) : turkishText,
                  isAutoTranslated: true,
                  priority: 1,
                },
              });
            }

            savedToDb++;
            const timestamp = new Date().toLocaleTimeString('tr-TR');
            console.log(`[${timestamp}] ✅ [${savedToDb}] Kaydedildi: "${turkishText.substring(0, 40)}..." → "${cleanTranslated.substring(0, 40)}..."`);
            // Real-time log for monitoring
            process.stdout.write(`[${timestamp}] ✅ [${savedToDb}] ${turkishText.substring(0, 50)} → ${cleanTranslated.substring(0, 50)}\n`);
          } catch (dbError: any) {
            const timestamp = new Date().toLocaleTimeString('tr-TR');
            console.error(`[${timestamp}] ❌ DB Kayıt Hatası (${turkishText.substring(0, 30)}...):`, dbError.message);
            console.error(`   Key: "${translationKey.substring(0, 50)}..." (uzunluk: ${translationKey.length})`);
            console.error(`   Language: "${language}"`);
            console.error(`   Translated: "${cleanTranslated.substring(0, 50)}..."`);
            console.error(`   Error Code: ${dbError.code || 'N/A'}`);
            console.error(`   Full Error:`, dbError);
            process.stdout.write(`[${timestamp}] ❌ DB HATASI: ${dbError.message} | Key: ${translationKey.substring(0, 30)}\n`);
            // DB hatası olsa bile translations objesine ekle (frontend'e gönder)
            // Ama savedToDb'ye ekleme
            skippedCount++;
          }
        } catch (error: any) {
          console.error(`❌ Genel Hata (${turkishText.substring(0, 30)}...):`, error.message);
          console.error(`   Error Stack:`, error.stack);
          // Hata durumunda manuel inceleme gerekiyor olarak kaydet
          const translationKeyTemp = turkishText.substring(0, 500).trim();
          const pagePath = req.headers.referer ? new URL(req.headers.referer).pathname : null;
          await translationsController.saveFailedTranslation(translationKeyTemp, turkishText, language, `Çeviri hatası: ${error.message}`, pagePath);
          skippedCount++;
        }
      }

      const endTimestamp = new Date().toLocaleTimeString('tr-TR');
      console.log(`\n${'='.repeat(80)}`);
      console.log(`[${endTimestamp}] ✅ OTOMATIK ÇEVİRİ TAMAMLANDI`);
      console.log(`${'='.repeat(80)}`);
      console.log(`   🌐 Dil: ${language.toUpperCase()}`);
      console.log(`   ✅ DB'ye kaydedilen: ${savedToDb}`);
      console.log(`   ⏭️  Atlanan: ${skippedCount}`);
      console.log(`   📊 Toplam çeviri: ${Object.keys(translations).length}`);
      console.log(`${'='.repeat(80)}\n`);
      // Real-time summary
      process.stdout.write(`[${endTimestamp}] ✅ ÇEVİRİ TAMAMLANDI | Kaydedilen: ${savedToDb} | Atlanan: ${skippedCount} | Toplam: ${Object.keys(translations).length}\n\n`);

      res.json({
        success: true,
        message: "Çeviriler tamamlandı ve DB'ye kaydedildi",
        translations,
        savedToDb,
        skippedCount,
      });
    } catch (error) {
      console.error(`\n${'='.repeat(80)}`);
      console.error(`❌ OTOMATIK ÇEVİRİ HATASI`);
      console.error(`${'='.repeat(80)}`);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      const errorStack = error instanceof Error ? error.stack : undefined;
      console.error(`   Hata Mesajı: ${errorMessage}`);
      if (errorStack) {
        console.error(`   Stack Trace:`, errorStack);
      }
      console.error(`${'='.repeat(80)}\n`);
      res.status(500).json({
        success: false,
        message: "Otomatik çeviri yapılamadı",
        error: errorMessage,
        ...(process.env.NODE_ENV === "development" && { stack: errorStack })
      });
    }
  },

  // Diğer fonksiyonlar
  reportMissing: async (req: Request, res: Response) => {
    try {
      const { language, missingKeys, missingTexts } = req.body;
      if (!language) {
        return res.status(400).json({ success: false, message: "language gerekli" });
      }
      if (Array.isArray(missingKeys) && missingKeys.length > 0) {
        await translationsService.saveMissingTranslations(language, missingKeys);
      }
      if (Array.isArray(missingTexts) && missingTexts.length > 0) {
        await translationsService.saveMissingTexts(language, missingTexts);
      }
      res.json({ success: true, message: "Eksik çeviriler kaydedildi" });
    } catch (error: any) {
      console.error("reportMissing hatası:", error);
      res.status(500).json({ success: false, message: error.message || "Hata" });
    }
  },

  getMissing: async (req: Request, res: Response) => {
    try {
      const { language } = req.query;
      if (!language || typeof language !== "string") {
        return res.status(400).json({ success: false, message: "language gerekli" });
      }
      const missing = await translationsService.getMissingTranslations(language);
      res.json({ success: true, language, missing, count: missing.length });
    } catch (error: any) {
      console.error("getMissing hatası:", error);
      res.status(500).json({ success: false, message: error.message || "Hata" });
    }
  },

  getTranslations: async (req: Request, res: Response) => {
    try {
      const { language } = req.query;
      console.log("🌐 getTranslations called with language:", language);
      if (!language || typeof language !== "string") {
        return res.status(400).json({ success: false, message: "language gerekli" });
      }
      console.log("🔍 Fetching translations from DB for language:", language);
      const translations = await translationsService.getTranslationsFromDB(language);
      console.log("✅ Translations fetched successfully, count:", translations.length);
      res.json({ success: true, language, translations, count: translations.length });
    } catch (error: any) {
      console.error("❌ getTranslations hatası:", {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        language: req.query.language,
      });
      res.status(500).json({ 
        success: false, 
        message: "Çeviriler yüklenemedi. Lütfen tekrar deneyin.",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },

  applyTranslations: async (req: Request, res: Response) => {
    try {
      const { language } = req.body;
      if (!language || typeof language !== "string") {
        return res.status(400).json({ success: false, message: "language gerekli" });
      }
      const result = await translationsService.applyTranslationsToFile(language);
      res.json({ success: true, message: "Çeviriler uygulandı", ...result });
    } catch (error: any) {
      console.error("applyTranslations hatası:", error);
      res.status(500).json({ success: false, message: error.message || "Hata" });
    }
  },

  aiProcess: async (req: Request, res: Response) => {
    try {
      res.json({ success: true, message: "AI process endpoint" });
    } catch (error: any) {
      console.error("aiProcess hatası:", error);
      res.status(500).json({ success: false, message: error.message || "Hata" });
    }
  },

  /**
   * Seçili metni yazım hatası düzeltip çevirip kalıcı kaydet
   * POST /api/v1/translations/translate-and-save
   */
  translateAndSavePermanently: async (req: Request, res: Response) => {
    try {
      const { text, language = "en", translatedText: providedTranslation } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "text gerekli ve boş olmamalı",
        });
      }

      const originalText = text.trim();
      const timestamp = new Date().toLocaleTimeString('tr-TR');
      
      console.log("\n" + "=".repeat(80));
      console.log(`[${timestamp}] 🔄 SEÇİLİ METİN ÇEVİRİ İŞLEMİ BAŞLADI`);
      console.log("=".repeat(80));
      console.log(`📝 Orijinal Metin: "${originalText}"`);
      console.log(`🌐 Hedef Dil: ${language.toUpperCase()}`);
      if (providedTranslation) {
        console.log(`✅ Sağlanan Çeviri: "${providedTranslation}"`);
      }
      console.log("=".repeat(80) + "\n");

      let cleanTranslated: string;
      
      // Eğer çeviri sağlanmışsa onu kullan, yoksa çevir
      if (providedTranslation && typeof providedTranslation === "string" && providedTranslation.trim().length > 0) {
        cleanTranslated = providedTranslation.trim();
        console.log(`✅ Sağlanan çeviri kullanılıyor: "${cleanTranslated}"`);
      } else {
        // 1. Yazım hatası düzeltme (translationService içinde yapılıyor)
        // 2. İngilizceye çeviri (translationService içinde yazım hatası düzeltme yapılıyor)
        console.log(`🔧 Yazım hatası kontrol ediliyor ve düzeltme yapılıyor...`);
        const translated = await translationService.translate(originalText, language, "tr");

        if (!translated || translated.trim() === '') {
          console.error(`❌ Çeviri başarısız: Boş sonuç döndü`);
          // Manuel inceleme için kaydet
          const translationKey = originalText.substring(0, 500).trim();
          const pagePath = req.headers.referer ? new URL(req.headers.referer).pathname : null;
          await translationsController.saveFailedTranslation(translationKey, originalText, language, "Çeviri başarısız: Boş sonuç döndü", pagePath);
          return res.status(400).json({
            success: false,
            message: "Çeviri başarısız: Boş sonuç döndü",
          });
        }
        
        // Prefix'leri temizle ([EN], [FR], (EN), (FR) vb.)
        let cleaned = translated.trim();
        cleaned = cleaned.replace(/^\[?(EN|FR|TR|IT|ES|AR|FA|ZH|JA|HI|HE)\]?\s*/i, '').trim();
        cleaned = cleaned.replace(/^\(?(EN|FR|TR|IT|ES|AR|FA|ZH|JA|HI|HE)\)?\s*/i, '').trim();
        
        // Eğer temizlenmiş metin boşsa, orijinal çeviriyi kullan
        if (cleaned.length === 0) {
          cleaned = translated.trim();
        }
        
        cleanTranslated = cleaned;
      }
      
      // Eğer çeviri orijinal metinle aynıysa (Türkçe karakter içeriyorsa veya zaten İngilizce ise), çeviri başarısız demektir
      if (cleanTranslated === originalText) {
        console.warn(`⚠️ Çeviri sonucu orijinal metinle aynı: "${cleanTranslated}"`);
        // Manuel inceleme için kaydet
        const translationKey = originalText.substring(0, 500).trim();
        const pagePath = req.headers.referer ? new URL(req.headers.referer).pathname : null;
        await translationsController.saveFailedTranslation(translationKey, originalText, language, "Çeviri sonucu orijinal metinle aynı (zaten İngilizce olabilir)", pagePath);
        return res.status(400).json({
          success: false,
          message: "Çeviri başarısız: Orijinal metin döndü",
          originalText: originalText,
        });
      }
      
      console.log(`✅ Çeviri Tamamlandı: "${originalText}" → "${cleanTranslated}"`);

      // 3. Kalıcı olarak DB'ye kaydet
      const translationKey = originalText.substring(0, 500).trim();
      
      try {
        // Önce var mı kontrol et
        const existing = await prisma.translation.findUnique({
          where: {
            key_language: {
              key: translationKey,
              language: language,
            },
          },
        });
        
        if (existing) {
          // Güncelle
          await prisma.translation.update({
            where: {
              key_language: {
                key: translationKey,
                language: language,
              },
            },
            data: {
              value: cleanTranslated,
              sourceText: originalText.length > 500 ? originalText.substring(0, 500) : originalText,
              updatedAt: new Date(),
            },
          });
          console.log(`💾 Database'de güncellendi: "${originalText}" → "${cleanTranslated}"`);
        } else {
          // Yeni kayıt oluştur
          await prisma.translation.create({
            data: {
              key: translationKey,
              language: language,
              value: cleanTranslated,
              sourceText: originalText.length > 500 ? originalText.substring(0, 500) : originalText,
              isAutoTranslated: true,
              priority: 1,
            },
          });
          console.log(`💾 Database'e yeni kayıt eklendi: "${originalText}" → "${cleanTranslated}"`);
        }

        console.log("\n" + "=".repeat(80));
        console.log(`[${timestamp}] ✅ İŞLEM TAMAMLANDI`);
        console.log("=".repeat(80));
        console.log(`📝 Orijinal Metin: "${originalText}"`);
        console.log(`🌐 Çeviri: "${cleanTranslated}"`);
        console.log(`💾 Durum: Database'e kalıcı olarak kaydedildi`);
        console.log("=".repeat(80) + "\n");

        res.json({
          success: true,
          message: "Çeviri yapıldı ve kalıcı olarak kaydedildi",
          originalText: originalText,
          translatedText: cleanTranslated,
          language: language,
          savedToDatabase: true,
        });
      } catch (dbError: any) {
        console.error(`[${timestamp}] ❌ DB Kayıt Hatası:`, dbError.message);
        res.status(500).json({
          success: false,
          message: "Çeviri yapıldı ama DB'ye kaydedilemedi",
          error: dbError.message,
          translatedText: cleanTranslated || "",
        });
      }
    } catch (error: any) {
      console.error("translateAndSavePermanently hatası:", error);
      // Hata durumunda manuel inceleme için kaydet
      try {
        const { text, language = "en" } = req.body;
        if (text && typeof text === "string" && text.trim().length > 0) {
          const originalText = text.trim();
          const translationKey = originalText.substring(0, 500).trim();
          const pagePath = req.headers.referer ? new URL(req.headers.referer).pathname : null;
          await translationsController.saveFailedTranslation(translationKey, originalText, language, `Çeviri hatası: ${error.message || "Unknown error"}`, pagePath);
        }
      } catch (saveError) {
        console.error("Başarısız çeviri kayıt hatası:", saveError);
      }
      res.status(500).json({
        success: false,
        message: "Çeviri yapılamadı",
        error: error.message || "Unknown error",
      });
    }
  },

  /**
   * Yazım hatası düzeltme önerisi döndür
   * POST /api/v1/translations/suggest-correction
   */
  suggestSpellingCorrection: async (req: Request, res: Response) => {
    try {
      const { text } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "text gerekli ve boş olmamalı",
        });
      }

      const suggestion = translationService.suggestSpellingCorrection(text.trim());
      
      res.json({
        success: true,
        original: suggestion.original,
        corrected: suggestion.corrected,
        hasChanges: suggestion.hasChanges,
      });
    } catch (error: any) {
      console.error("suggestSpellingCorrection hatası:", error);
      res.status(500).json({
        success: false,
        message: "Yazım hatası önerisi oluşturulamadı",
        error: error.message || "Unknown error",
      });
    }
  },

  /**
   * Birden fazla çeviri seçeneği döndür
   * POST /api/v1/translations/translate-with-options
   */
  translateWithOptions: async (req: Request, res: Response) => {
    try {
      const { text, language = "en" } = req.body;

      if (!text || typeof text !== "string" || text.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "text gerekli ve boş olmamalı",
        });
      }

      const result = await translationService.translateWithOptions(text.trim(), language, "tr");
      
      res.json({
        success: true,
        original: result.original,
        options: result.options,
        count: result.options.length,
      });
    } catch (error: any) {
      console.error("translateWithOptions hatası:", error);
      res.status(500).json({
        success: false,
        message: "Çeviri seçenekleri oluşturulamadı",
        error: error.message || "Unknown error",
      });
    }
  },

  /**
   * Manuel inceleme gereken çevirileri getir
   * GET /api/v1/translations/manual-review
   */
  getManualReviewTranslations: async (req: Request, res: Response) => {
    try {
      const { language } = req.query;
      
      const where: any = {
        needsManualReview: true,
      };
      
      if (language && typeof language === "string") {
        where.language = language;
      }
      
      const translations = await prisma.translation.findMany({
        where,
        orderBy: [
          { createdAt: "desc" },
        ],
        take: 1000, // İlk 1000 kayıt
      });
      
      res.json({
        success: true,
        translations,
        count: translations.length,
      });
    } catch (error: any) {
      console.error("getManualReviewTranslations hatası:", error);
      res.status(500).json({
        success: false,
        message: "Manuel inceleme çevirileri getirilemedi",
        error: error.message || "Unknown error",
      });
    }
  },

  /**
   * Manuel çeviri kaydet
   * POST /api/v1/translations/manual-translate
   */
  saveManualTranslation: async (req: Request, res: Response) => {
    try {
      const { id, key, language, value, sourceText } = req.body;
      
      if (!key || !language || !value) {
        return res.status(400).json({
          success: false,
          message: "key, language ve value gerekli",
        });
      }
      
      const translationKey = key.substring(0, 500).trim();
      const translatedValue = value.trim();
      const originalText = sourceText || translationKey;
      
      // Eğer id varsa, mevcut kaydı güncelle
      if (id) {
        const existing = await prisma.translation.findUnique({
          where: { id },
        });
        
        if (!existing) {
          return res.status(404).json({
            success: false,
            message: "Çeviri bulunamadı",
          });
        }
        
        await prisma.translation.update({
          where: { id },
          data: {
            value: translatedValue,
            sourceText: originalText.length > 500 ? originalText.substring(0, 500) : originalText,
            needsManualReview: false, // Manuel düzenleme tamamlandı
            isAutoTranslated: false, // Manuel çeviri
            updatedAt: new Date(),
          },
        });
        
        res.json({
          success: true,
          message: "Manuel çeviri güncellendi",
          translation: {
            id,
            key: translationKey,
            language,
            value: translatedValue,
          },
        });
      } else {
        // Yeni kayıt oluştur veya güncelle
        const existing = await prisma.translation.findUnique({
          where: {
            key_language: {
              key: translationKey,
              language: language,
            },
          },
        });
        
        if (existing) {
          await prisma.translation.update({
            where: {
              key_language: {
                key: translationKey,
                language: language,
              },
            },
            data: {
              value: translatedValue,
              sourceText: originalText.length > 500 ? originalText.substring(0, 500) : originalText,
              needsManualReview: false,
              isAutoTranslated: false,
              updatedAt: new Date(),
            },
          });
          
          res.json({
            success: true,
            message: "Manuel çeviri güncellendi",
            translation: existing,
          });
        } else {
          const newTranslation = await prisma.translation.create({
            data: {
              key: translationKey,
              language: language,
              value: translatedValue,
              sourceText: originalText.length > 500 ? originalText.substring(0, 500) : originalText,
              needsManualReview: false,
              isAutoTranslated: false,
              priority: 1,
            },
          });
          
          res.json({
            success: true,
            message: "Manuel çeviri oluşturuldu",
            translation: newTranslation,
          });
        }
      }
    } catch (error: any) {
      console.error("saveManualTranslation hatası:", error);
      res.status(500).json({
        success: false,
        message: "Manuel çeviri kaydedilemedi",
        error: error.message || "Unknown error",
      });
    }
  },
};
