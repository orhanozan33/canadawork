import { prisma } from "../../core/prisma";
import { translationService } from "../../services/translationService";
import fs from "fs";
import path from "path";

interface MissingTranslation {
  key: string;
  language: string;
  reportedAt: Date;
}

/**
 * Translation servisi
 * Eksik çevirileri yönetir ve otomatik çeviri yapar
 */
export const translationsService = {
  /**
   * Eksik çevirileri kaydet
   */
  async saveMissingTranslations(language: string, missingKeys: string[]) {
    // Basit bir dosya tabanlı sistem kullanabiliriz veya veritabanı
    // Şimdilik console'a loglayalım ve dosyaya yazalım
    const fs = require("fs");
    const path = require("path");

    const reportPath = path.join(
      process.cwd(),
      "translations-reports",
      `${language}-missing-${Date.now()}.json`
    );

    // Klasör yoksa oluştur
    const dir = path.dirname(reportPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const report = {
      language,
      missingKeys,
      reportedAt: new Date().toISOString(),
      count: missingKeys.length,
    };

    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf-8");

    console.log(`📝 Eksik çeviriler kaydedildi: ${reportPath}`);
    console.log(`   Dil: ${language}, Eksik key sayısı: ${missingKeys.length}`);

    return report;
  },

  /**
   * Eksik metinleri kaydet (AI için - kalıcı çeviri için)
   */
  async saveMissingTexts(language: string, missingTexts: Array<{ text: string; pagePath?: string; context?: string }>) {
    const reportPath = path.join(
      process.cwd(),
      "translations-reports",
      `${language}-missing-texts-${Date.now()}.json`
    );

    // Klasör yoksa oluştur
    const dir = path.dirname(reportPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const report = {
      language,
      missingTexts,
      reportedAt: new Date().toISOString(),
      count: missingTexts.length,
      note: "AI tarafından kalıcı olarak commonTranslations.ts'e eklenecek",
    };

    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf-8");

    // Terminal'de detaylı log göster
    console.log(`\n${'='.repeat(80)}`);
    console.log(`📝 EKSİK METİNLER KAYDEDİLDİ (AI ÇEVİRECEK)`);
    console.log(`${'='.repeat(80)}`);
    console.log(`   📁 Dosya: ${reportPath}`);
    console.log(`   🌐 Dil: ${language.toUpperCase()}`);
    console.log(`   📊 Eksik metin sayısı: ${missingTexts.length}`);
    console.log(`   📝 Metinler:`);
    missingTexts.forEach((t, index) => {
      console.log(`      ${index + 1}. "${t.text}"`);
      if (t.pagePath) console.log(`         📍 Sayfa: ${t.pagePath}`);
      if (t.context) console.log(`         🏷️  Kontekst: ${t.context}`);
    });
    console.log(`${'='.repeat(80)}\n`);

    return report;
  },

  /**
   * Eksik çevirileri getir
   */
  async getMissingTranslations(language: string): Promise<string[]> {
    const fs = require("fs");
    const path = require("path");

    const reportsDir = path.join(process.cwd(), "translations-reports");

    if (!fs.existsSync(reportsDir)) {
      return [];
    }

    // En son raporu bul
    const files = fs
      .readdirSync(reportsDir)
      .filter((file: string) => file.startsWith(`${language}-missing-`))
      .sort()
      .reverse();

    if (files.length === 0) {
      return [];
    }

    const latestReport = JSON.parse(
      fs.readFileSync(path.join(reportsDir, files[0]), "utf-8")
    );

    return latestReport.missingKeys || [];
  },

  /**
   * Otomatik çeviri yap - Gelişmiş çeviri servisi kullanır
   * Öncelikli diller (en, fr) için hızlı çeviri
   * Çevirileri hem JSON dosyasına hem de DB'ye kaydeder
   */
  async autoTranslate(
    language: string,
    missingTranslations: Array<{ key: string; turkishText: string; pagePath?: string }>,
    isPriority: boolean = false
  ) {
    console.log(
      `🔄 ${language.toUpperCase()} için ${missingTranslations.length} çeviri yapılıyor... (Öncelik: ${isPriority ? "Yüksek" : "Normal"})`
    );

    // Gelişmiş çeviri servisi ile toplu çeviri
    let translations: Record<string, string> = {};
    try {
      console.log(`📤 Çeviri servisine gönderiliyor: ${missingTranslations.length} metin (${language})`);
      
      // translateBatch fonksiyonunun beklediği formata çevir
      // translateBatch Array<{ key: string; turkishText: string }> bekliyor
      const textsToTranslate = missingTranslations.map(item => ({
        key: item.key,
        turkishText: item.turkishText || item.key
      }));
      
      translations = await translationService.translateBatch(
        textsToTranslate,
        language,
        "tr"
      ) || {};
      
      console.log(`✅ Çeviri servisi tamamlandı: ${Object.keys(translations).length} çeviri döndü`);
      
      if (Object.keys(translations).length === 0) {
        console.warn(`⚠️ Çeviri servisi 0 çeviri döndü! Muhtemelen tüm çeviriler atlandı veya hata oluştu.`);
        console.warn(`   Gönderilen metin sayısı: ${missingTranslations.length}`);
        console.warn(`   İlk 3 metin:`, missingTranslations.slice(0, 3).map(m => m.turkishText.substring(0, 50)));
      } else {
        console.log(`   İlk 3 çeviri:`, Object.entries(translations).slice(0, 3).map(([k, v]) => `${k}: "${v.substring(0, 30)}..."`));
      }
    } catch (error) {
      console.error(`\n${'='.repeat(80)}`);
      console.error(`❌ ÇEVİRİ BATCH HATASI`);
      console.error(`${'='.repeat(80)}`);
      console.error(`   Dil: ${language}`);
      console.error(`   Hata:`, error);
      if (error instanceof Error) {
        console.error(`   Mesaj: ${error.message}`);
        console.error(`   Stack: ${error.stack}`);
      }
      console.error(`${'='.repeat(80)}\n`);
      // Hata durumunda boş translations döndür ama akışı bozma
      translations = {};
    }

    // Çevirileri DB'ye kaydet (sadece gerçekten çevrilmiş olanları)
    const priorityValue = isPriority ? 1 : (language === "en" || language === "fr" ? 1 : 2);
    let savedToDb = 0;
    let skippedCount = 0;

    console.log(`\n${'='.repeat(80)}`);
    console.log(`💾 ÇEVİRİLERİ DB'YE KAYDETME BAŞLATILIYOR`);
    console.log(`${'='.repeat(80)}`);
    console.log(`   📊 Toplam çeviri sayısı (translations objesi): ${Object.keys(translations).length}`);
    console.log(`   📋 İlk 5 çeviri key:`, Object.keys(translations).slice(0, 5));
    console.log(`   📋 İlk 5 çeviri:`, Object.entries(translations).slice(0, 5).map(([k, v]) => `"${k.substring(0, 50)}...": "${v.substring(0, 30)}..."`));
    console.log(`   📋 MissingTranslations ilk 5:`, missingTranslations.slice(0, 5).map(m => ({ key: m.key?.substring(0, 50), turkishText: m.turkishText?.substring(0, 50) })));
    console.log(`${'='.repeat(80)}\n`);

    for (const [key, value] of Object.entries(translations)) {
      // Önce key ile eşleştir (translateBatch key olarak item.key kullanıyor)
      let originalItem = missingTranslations.find((item) => item.key === key);
      
      // Bulunamazsa turkishText ile eşleştir
      if (!originalItem) {
        originalItem = missingTranslations.find((item) => item.turkishText === key);
      }
      
      // Hala bulunamazsa, kısaltılmış key ile eşleştir
      if (!originalItem) {
        originalItem = missingTranslations.find((item) => 
          (item.key && item.key.startsWith(key)) || 
          (item.turkishText && item.turkishText.startsWith(key)) ||
          (key.startsWith(item.key || '')) ||
          (key.startsWith(item.turkishText || ''))
        );
      }
      
      if (!originalItem) {
        console.warn(`⚠️ Orijinal item bulunamadı (key: "${key.substring(0, 100)}...")`);
        console.warn(`   🔍 Aranan key: "${key}"`);
        console.warn(`   📋 MissingTranslations ilk 3:`, missingTranslations.slice(0, 3).map(m => ({
          key: m.key?.substring(0, 50),
          turkishText: m.turkishText?.substring(0, 50)
        })));
        skippedCount++;
        continue;
      }

      // Eğer çeviri aynıysa veya Türkçe karakter içeriyorsa kaydetme!
      if (value === originalItem.turkishText) {
        console.warn(`⚠️ Çeviri aynı, atlandı: "${originalItem.turkishText.substring(0, 50)}..." → "${value.substring(0, 50)}..."`);
        skippedCount++;
        continue;
      }
      
      if (language !== "tr" && /[çğıöşüÇĞIİÖŞÜ]/.test(value)) {
        console.warn(`⚠️ Çeviri Türkçe karakter içeriyor, atlandı: "${originalItem.turkishText.substring(0, 50)}..." → "${value.substring(0, 50)}..."`);
        skippedCount++;
        continue;
      }

      try {
        // Key olarak originalItem.key kullan (translateBatch'ten gelen key)
        // Eğer key çok uzunsa kısalt (DB limiti için)
        const translationKey = (originalItem.key || originalItem.turkishText).substring(0, 500); // Max 500 karakter
        await prisma.translation.upsert({
          where: {
            key_language: {
              key: translationKey,
              language,
            },
          },
          update: {
            value,
            pagePath: originalItem?.pagePath || null,
            sourceText: originalItem?.turkishText || null,
            priority: priorityValue,
            updatedAt: new Date(),
          },
          create: {
            key: translationKey,
            language,
            value,
            pagePath: originalItem?.pagePath || null,
            sourceText: originalItem?.turkishText || null,
            isAutoTranslated: true,
            priority: priorityValue,
          },
        });
        savedToDb++;
        const timestamp = new Date().toLocaleTimeString('tr-TR');
        console.log(`\n[${timestamp}] ${'='.repeat(70)}`);
        console.log(`✅ ÇEVİRİ KAYDEDİLDİ (DB) - ${savedToDb}/${Object.keys(translations).length}`);
        console.log(`${'='.repeat(70)}`);
        console.log(`   🌐 Dil: ${language.toUpperCase()}`);
        console.log(`   🔑 Key: "${translationKey}"`);
        console.log(`   📝 TR: "${originalItem.turkishText}"`);
        console.log(`   📝 ${language.toUpperCase()}: "${value}"`);
        if (originalItem?.pagePath) console.log(`   📍 Sayfa: ${originalItem.pagePath}`);
        console.log(`${'='.repeat(70)}`);
      } catch (error) {
        console.error(`❌ DB'ye kayıt hatası (${key}):`, error);
      }
    }

    console.log(`\n${'='.repeat(80)}`);
    console.log(`✅ DB'YE KAYDETME TAMAMLANDI`);
    console.log(`${'='.repeat(80)}`);
    console.log(`   ✅ Kaydedilen: ${savedToDb}`);
    console.log(`   ⏭️  Atlanan: ${skippedCount}`);
    console.log(`   📊 Toplam işlenen: ${savedToDb + skippedCount}`);
    console.log(`${'='.repeat(80)}\n`);

    if (skippedCount > 0) {
      console.warn(`⚠️ ${skippedCount} geçersiz çeviri atlandı (çeviri aynı veya Türkçe karakter içeriyor)`);
    }

    // Çevirileri JSON dosyasına da kaydet (yedek)
    const reportPath = path.join(
      process.cwd(),
      "translations-reports",
      `${language}-auto-translated-${Date.now()}.json`
    );

    const dir = path.dirname(reportPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const report = {
      language,
      translations,
      count: Object.keys(translations).length,
      priority: isPriority,
      savedToDb,
      translatedAt: new Date().toISOString(),
    };

    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf-8");

    console.log(
      `✅ ${language.toUpperCase()} için ${report.count} çeviri tamamlandı (DB: ${savedToDb}, JSON: ${reportPath})`
    );

    // Çevrilen cümleleri console'da göster
    console.group(`📝 ${language.toUpperCase()} - Çevrilen Cümleler:`);
    for (const [key, translatedText] of Object.entries(translations)) {
      const originalItem = missingTranslations.find((item) => item.key === key);
      if (originalItem) {
        console.log(
          `  🔹 ${key}\n     TR: "${originalItem.turkishText}"\n     ${language.toUpperCase()}: "${translatedText}"`
        );
      }
    }
    console.groupEnd();

    return {
      translated: report.count,
      savedToDb,
      skippedCount,
      language,
      priority: isPriority,
      filePath: reportPath,
      translations, // Çevirileri döndür (Record<string, string> formatında)
    };
  },

  /**
   * DB'den çevirileri getir
   */
  async getTranslationsFromDB(language: string) {
    try {
      console.log("🔍 Querying translations from DB for language:", language);
      const dbTranslations = await prisma.translation.findMany({
        where: {
          language,
        },
        select: {
          key: true,
          value: true,
          language: true,
          pagePath: true,
        },
        orderBy: {
          updatedAt: "desc",
        },
      });
      console.log("✅ Found translations:", dbTranslations.length);
      return dbTranslations;
    } catch (error) {
      console.error("❌ DB'den çeviri getirme hatası:", {
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        language,
      });
      throw error; // Hatayı yukarı fırlat ki controller yakalayabilsin
    }
  },

  /**
   * Çevirileri commonTranslations.ts dosyasına uygula
   */
  async applyTranslationsToFile(language: string) {
    try {
      // DB'den çevirileri getir
      const dbTranslations = await prisma.translation.findMany({
        where: {
          language,
        },
        select: {
          key: true,
          value: true,
        },
      });

      if (dbTranslations.length === 0) {
        return {
          applied: 0,
          message: "Uygulanacak çeviri bulunamadı",
        };
      }

      // commonTranslations.ts dosyasını oku
      const commonTranslationsPath = path.join(
        process.cwd(),
        "..",
        "frontend",
        "src",
        "localization",
        "commonTranslations.ts"
      );

      if (!fs.existsSync(commonTranslationsPath)) {
        throw new Error("commonTranslations.ts dosyası bulunamadı");
      }

      let content = fs.readFileSync(commonTranslationsPath, "utf-8");

      // Çevirileri uygula
      let appliedCount = 0;
      for (const trans of dbTranslations) {
        const keys = trans.key.split(".");
        if (keys.length < 2) continue;

        // Regex ile ilgili key'i bul ve güncelle
        const keyPattern = new RegExp(
          `(${keys.slice(0, -1).join("\\.")}\\.${keys[keys.length - 1]}:\\s*)"([^"]*)"`,
          "g"
        );

        if (keyPattern.test(content)) {
          content = content.replace(
            keyPattern,
            `$1"${trans.value.replace(/"/g, '\\"')}"`
          );
          appliedCount++;
        } else {
          // Key bulunamadı, ekle
          const parentKey = keys.slice(0, -1).join(".");
          const lastKey = keys[keys.length - 1];
          const parentPattern = new RegExp(
            `(${parentKey}:\\s*\\{[^}]*?)(\\s*\\})`,
            "s"
          );

          if (parentPattern.test(content)) {
            content = content.replace(
              parentPattern,
              `$1\n      ${lastKey}: "${trans.value.replace(/"/g, '\\"')}",$2`
            );
            appliedCount++;
          }
        }
      }

      // Yedek al
      const backupPath = path.join(
        process.cwd(),
        "translations-backups",
        `commonTranslations.ts.bak.${Date.now()}`
      );
      const backupDir = path.dirname(backupPath);
      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
      }
      fs.copyFileSync(commonTranslationsPath, backupPath);

      // Dosyayı kaydet
      fs.writeFileSync(commonTranslationsPath, content, "utf-8");

      console.log(
        `✅ ${language.toUpperCase()} için ${appliedCount} çeviri commonTranslations.ts'e uygulandı`
      );

      return {
        applied: appliedCount,
        total: dbTranslations.length,
        language,
        backupPath,
      };
    } catch (error) {
      console.error("Çeviri uygulama hatası:", error);
      throw error;
    }
  },

  /**
   * Toplu çevirileri DB'ye kaydet (Yeni GPT Bot için)
   */
  async saveBatchTranslations(
    language: string,
    translations: Array<{ key: string; turkishText: string; translatedText: string }>
  ): Promise<number> {
    let savedCount = 0;

    for (const trans of translations) {
      try {
        // Çeviri aynıysa veya Türkçe karakter içeriyorsa kaydetme
        if (trans.translatedText === trans.turkishText) {
          continue;
        }

        if (language !== "tr" && /[çğıöşüÇĞIİÖŞÜ]/.test(trans.translatedText)) {
          continue;
        }

        await prisma.translation.upsert({
          where: {
            key_language: {
              key: trans.key,
              language,
            },
          },
          update: {
            value: trans.translatedText,
            sourceText: trans.turkishText,
            updatedAt: new Date(),
          },
          create: {
            key: trans.key,
            language,
            value: trans.translatedText,
            sourceText: trans.turkishText,
            isAutoTranslated: true,
          },
        });

        savedCount++;
      } catch (error) {
        console.error(`❌ DB'ye kayıt hatası (${trans.key}):`, error);
      }
    }

    return savedCount;
  },

};

