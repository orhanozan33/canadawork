import fs from "fs";
import path from "path";

/**
 * Backend'deki translations.ts dosyasındaki çevirileri
 * frontend'deki serviceTranslations.ts dosyasına senkronize eder
 */

async function main() {
  const backendTranslationsPath = path.join(process.cwd(), "src", "utils", "translations.ts");
  const frontendTranslationsPath = path.join(
    process.cwd(),
    "..",
    "frontend",
    "src",
    "pages",
    "serviceTranslations.ts"
  );

  if (!fs.existsSync(backendTranslationsPath)) {
    console.log(`❌ Backend translations.ts bulunamadı: ${backendTranslationsPath}`);
    return;
  }

  if (!fs.existsSync(frontendTranslationsPath)) {
    console.log(`❌ Frontend serviceTranslations.ts bulunamadı: ${frontendTranslationsPath}`);
    return;
  }

  console.log("🔄 Çeviriler senkronize ediliyor...\n");

  // Backend translations.ts dosyasını oku
  const backendContent = fs.readFileSync(backendTranslationsPath, "utf-8");

  // translations objesini parse et
  const translationsMatch = backendContent.match(/const translations: Record<string, Record<SupportedLanguage, string>> = \{([\s\S]*?)\n\};/);
  if (!translationsMatch) {
    console.log("❌ Backend translations objesi bulunamadı");
    return;
  }

  const translationsContent = translationsMatch[1];

  // Her bir çeviri entry'sini bul
  const translationEntries: Array<{ key: string; translations: Record<string, string> }> = [];
  const entryPattern = /"([^"]+)":\s*\{([^}]+)\}/g;
  let match;

  while ((match = entryPattern.exec(translationsContent)) !== null) {
    const key = match[1];
    const translationsText = match[2];
    const translations: Record<string, string> = {};

    // Her dil çevirisini bul
    const langPattern = /(\w+):\s*"([^"]+)"/g;
    let langMatch;
    while ((langMatch = langPattern.exec(translationsText)) !== null) {
      const lang = langMatch[1];
      const text = langMatch[2].replace(/\\"/g, '"');
      translations[lang] = text;
    }

    if (Object.keys(translations).length > 0) {
      translationEntries.push({ key, translations });
    }
  }

  console.log(`📦 ${translationEntries.length} çeviri bulundu\n`);

  // Frontend dosyasını oku
  let frontendContent = fs.readFileSync(frontendTranslationsPath, "utf-8");

  // Mevcut SERVICE_TRANSLATIONS objesini bul
  const serviceTranslationsMatch = frontendContent.match(/export const SERVICE_TRANSLATIONS: Record<string, Record<string, string>> = \{([\s\S]*?)\n\};/);
  if (!serviceTranslationsMatch) {
    console.log("❌ Frontend SERVICE_TRANSLATIONS objesi bulunamadı");
    return;
  }

  let addedCount = 0;
  let updatedCount = 0;

  // Her çeviriyi frontend dosyasına ekle/güncelle
  for (const { key, translations } of translationEntries) {
    const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const existingPattern = new RegExp(
      `"${escapedKey}":\\s*\\{[^}]*\\}`,
      "s"
    );

    if (existingPattern.test(frontendContent)) {
      // Mevcut çeviriyi güncelle
      for (const [lang, text] of Object.entries(translations)) {
        if (lang === "tr") continue; // Türkçe zaten var

        const updatePattern = new RegExp(
          `("${escapedKey}":\\s*\\{[^}]*?)"${lang}":\\s*"[^"]*"`,
          "s"
        );
        if (updatePattern.test(frontendContent)) {
          frontendContent = frontendContent.replace(
            updatePattern,
            `$1"${lang}": "${text.replace(/"/g, '\\"')}"`
          );
          updatedCount++;
        } else {
          // Dil eklenmemiş, ekle
          const addLangPattern = new RegExp(
            `("${escapedKey}":\\s*\\{[^}]*?)(\\})`,
            "s"
          );
          if (addLangPattern.test(frontendContent)) {
            frontendContent = frontendContent.replace(
              addLangPattern,
              `$1    "${lang}": "${text.replace(/"/g, '\\"')}",\n  $2`
            );
            updatedCount++;
          }
        }
      }
    } else {
      // Yeni çeviri ekle
      const newTranslation = `  "${key.replace(/"/g, '\\"')}": {\n${Object.entries(translations)
        .map(([l, text]) => `    "${l}": "${String(text).replace(/"/g, '\\"')}",`)
        .join("\n")}\n  },\n`;

      // SERVICE_TRANSLATIONS objesinin sonuna ekle (};'den önce)
      const insertPattern = /(export const SERVICE_TRANSLATIONS: Record<string, Record<string, string>> = \{[\s\S]*?)(\n\};)/;
      if (insertPattern.test(frontendContent)) {
        frontendContent = frontendContent.replace(insertPattern, `$1${newTranslation}$2`);
        addedCount++;
      }
    }
  }

  // Yedek oluştur
  const backupPath = `${frontendTranslationsPath}.backup.${Date.now()}`;
  fs.writeFileSync(backupPath, fs.readFileSync(frontendTranslationsPath, "utf-8"), "utf-8");
  console.log(`📦 Yedek oluşturuldu: ${backupPath}`);

  // Dosyayı güncelle
  fs.writeFileSync(frontendTranslationsPath, frontendContent, "utf-8");

  console.log("\n" + "=".repeat(60));
  console.log("✅ ÇEVİRİLER SENKRONİZE EDİLDİ!");
  console.log("=".repeat(60));
  console.log(`   📊 Yeni çeviri: ${addedCount}`);
  console.log(`   🔄 Güncellenen çeviri: ${updatedCount}`);
  console.log(`   📦 Toplam işlem: ${addedCount + updatedCount}`);
  console.log("=".repeat(60));
}

main().catch(console.error);

