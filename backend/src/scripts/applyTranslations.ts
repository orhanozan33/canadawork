/**
 * Çeviri raporlarını commonTranslations.ts dosyasına uygulayan script
 * 
 * Kullanım: npm run apply-translations
 * veya: ts-node src/scripts/applyTranslations.ts
 */

import fs from "fs";
import path from "path";

interface TranslationReport {
  language: string;
  translations: Record<string, string>;
  count: number;
  priority: boolean;
  translatedAt: string;
}

/**
 * Çeviri raporlarını bul ve uygula
 */
async function applyTranslations() {
  const reportsDir = path.join(process.cwd(), "translations-reports");
  const commonTranslationsPath = path.join(
    process.cwd(),
    "..",
    "frontend",
    "src",
    "localization",
    "commonTranslations.ts"
  );

  if (!fs.existsSync(reportsDir)) {
    console.log("❌ translations-reports klasörü bulunamadı");
    return;
  }

  if (!fs.existsSync(commonTranslationsPath)) {
    console.log(`❌ commonTranslations.ts dosyası bulunamadı: ${commonTranslationsPath}`);
    return;
  }

  // Tüm çeviri raporlarını bul
  const files = fs.readdirSync(reportsDir).filter((file) =>
    file.endsWith("-auto-translated.json")
  );

  if (files.length === 0) {
    console.log("ℹ️ Uygulanacak çeviri raporu bulunamadı");
    return;
  }

  console.log(`📝 ${files.length} çeviri raporu bulundu`);

  // Her dil için en son raporu al
  const latestReports = new Map<string, TranslationReport>();

  for (const file of files) {
    const filePath = path.join(reportsDir, file);
    const report: TranslationReport = JSON.parse(
      fs.readFileSync(filePath, "utf-8")
    );

    const existing = latestReports.get(report.language);
    if (!existing || new Date(report.translatedAt) > new Date(existing.translatedAt)) {
      latestReports.set(report.language, report);
    }
  }

  console.log(`✅ ${latestReports.size} dil için çeviri uygulanacak`);

  // commonTranslations.ts dosyasını oku
  let fileContent = fs.readFileSync(commonTranslationsPath, "utf-8");

  // Her dil için çevirileri uygula
  for (const [language, report] of latestReports.entries()) {
    console.log(`\n🔄 ${language.toUpperCase()} çevirileri uygulanıyor... (${report.count} adet)`);

    // Nested key path'leri parse et ve ekle
    for (const [keyPath, value] of Object.entries(report.translations)) {
      const keys = keyPath.split(".");
      const escapedValue = value.replace(/"/g, '\\"').replace(/\n/g, "\\n");

      // Dil objesini bul (örn: en: { ... })
      const langPattern = new RegExp(`(${language}:\\s*\\{)([^}]*)(\\})`, "s");
      const langMatch = fileContent.match(langPattern);

      if (!langMatch) {
        console.warn(`⚠️ ${language} dil objesi bulunamadı`);
        continue;
      }

      // Nested key path'i oluştur
      let nestedPath = "";
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        nestedPath += (i > 0 ? "." : "") + key;

        // Key'in var olup olmadığını kontrol et
        const keyPattern = new RegExp(
          `(\\s*)${key}:\\s*"([^"]*)"`,
          "g"
        );

        if (fileContent.match(keyPattern)) {
          // Mevcut key'i güncelle
          const updatePattern = new RegExp(
            `(\\s*)${key}:\\s*"([^"]*)"`,
            "g"
          );
          fileContent = fileContent.replace(
            updatePattern,
            `$1${key}: "${escapedValue}"`
          );
          break;
        } else if (i === keys.length - 1) {
          // Son key, yeni ekle
          const insertPattern = new RegExp(`(${language}:\\s*\\{)`, "s");
          fileContent = fileContent.replace(
            insertPattern,
            `$1\n      ${key}: "${escapedValue}",`
          );
        }
      }
    }
  }

  // Yedek oluştur
  const backupPath = `${commonTranslationsPath}.backup.${Date.now()}`;
  fs.writeFileSync(backupPath, fs.readFileSync(commonTranslationsPath, "utf-8"), "utf-8");
  console.log(`\n📦 Yedek oluşturuldu: ${backupPath}`);

  // Dosyayı güncelle
  fs.writeFileSync(commonTranslationsPath, fileContent, "utf-8");
  console.log(`✅ commonTranslations.ts dosyası güncellendi`);
}

// Script çalıştır
applyTranslations().catch(console.error);

