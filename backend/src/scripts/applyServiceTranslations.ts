import fs from "fs";
import path from "path";

/**
 * Service offering çevirilerini translations.ts dosyasına ekleyen script
 */

async function main() {
  const reportsDir = path.join(process.cwd(), "translations-reports");
  const translationsPath = path.join(process.cwd(), "src", "utils", "translations.ts");

  if (!fs.existsSync(reportsDir)) {
    console.log("❌ translations-reports klasörü bulunamadı");
    return;
  }

  if (!fs.existsSync(translationsPath)) {
    console.log(`❌ translations.ts dosyası bulunamadı: ${translationsPath}`);
    return;
  }

  // En son service-offerings çeviri dosyalarını bul
  const files = fs.readdirSync(reportsDir).filter((file) =>
    file.startsWith("service-offerings-") && file.endsWith(".json")
  );

  if (files.length === 0) {
    console.log("ℹ️ Service offering çeviri dosyası bulunamadı");
    return;
  }

  // Dil bazında en son dosyaları bul
  const latestByLang = new Map<string, { file: string; data: any }>();
  for (const file of files) {
    const match = file.match(/service-offerings-(\w+)-(.+)\.json/);
    if (match) {
      const [, lang, timestamp] = match;
      const filePath = path.join(reportsDir, file);
      const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      
      const existing = latestByLang.get(lang);
      const existingTimestamp = existing?.file.match(/service-offerings-\w+-(.+)\.json/)?.[1] || "";
      if (!existing || timestamp > existingTimestamp) {
        latestByLang.set(lang, { file, data });
      }
    }
  }

  console.log(`📝 ${latestByLang.size} dil için çeviri bulundu\n`);

  // translations.ts dosyasını oku
  let fileContent = fs.readFileSync(translationsPath, "utf-8");

  // Mevcut çevirileri topla
  const allTranslations: Record<string, Record<string, string>> = {};

  for (const [lang, { data }] of latestByLang.entries()) {
    console.log(`🔄 ${lang.toUpperCase()} çevirileri işleniyor... (${Object.keys(data.translations).length} adet)`);
    
    for (const [turkishText, translatedText] of Object.entries(data.translations)) {
      if (!allTranslations[turkishText]) {
        allTranslations[turkishText] = {
          tr: turkishText,
          en: turkishText, // Placeholder
          fr: turkishText, // Placeholder
          it: turkishText,
          es: turkishText,
          ar: turkishText,
          fa: turkishText,
          zh: turkishText,
          ja: turkishText,
          hi: turkishText,
          he: turkishText,
        };
      }
      
      // Çeviriyi ekle (sadece Türkçe karakter içermiyorsa)
      const translated = translatedText as string;
      if (translated && !/[çğıöşüÇĞIİÖŞÜ]/.test(translated)) {
        allTranslations[turkishText][lang] = translated;
      }
    }
  }

  // translations.ts dosyasına ekle
  let addedCount = 0;
  let updatedCount = 0;

  for (const [turkishText, translations] of Object.entries(allTranslations)) {
    // Mevcut çeviriyi kontrol et
    const escapedText = turkishText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const existingPattern = new RegExp(
      `"${escapedText}":\\s*\\{[^}]*\\}`,
      "s"
    );

    if (existingPattern.test(fileContent)) {
      // Mevcut çeviriyi güncelle
      for (const [lang, translatedText] of Object.entries(translations)) {
        if (lang === "tr") continue; // Türkçe zaten var
        
        const updatePattern = new RegExp(
          `("${escapedText}":\\s*\\{[^}]*?)${lang}:\\s*"[^"]*"`,
          "s"
        );
        if (updatePattern.test(fileContent)) {
          fileContent = fileContent.replace(
            updatePattern,
            `$1${lang}: "${translatedText.replace(/"/g, '\\"')}"`
          );
          updatedCount++;
        } else {
          // Dil eklenmemiş, ekle
          const addLangPattern = new RegExp(
            `("${escapedText}":\\s*\\{[^}]*?)(\\})`,
            "s"
          );
          if (addLangPattern.test(fileContent)) {
            fileContent = fileContent.replace(
              addLangPattern,
              `$1    ${lang}: "${translatedText.replace(/"/g, '\\"')}",\n  $2`
            );
            updatedCount++;
          }
        }
      }
    } else {
      // Yeni çeviri ekle
      const newTranslation = `  "${turkishText.replace(/"/g, '\\"')}": {\n${Object.entries(translations)
        .map(([l, text]) => `    ${l}: "${String(text).replace(/"/g, '\\"')}",`)
        .join("\n")}\n  },\n`;

      // translations objesinin sonuna ekle (};'den önce)
      const insertPattern = /(\n\};)/;
      if (insertPattern.test(fileContent)) {
        fileContent = fileContent.replace(insertPattern, `${newTranslation}$1`);
        addedCount++;
      }
    }
  }

  // Yedek oluştur
  const backupPath = `${translationsPath}.backup.${Date.now()}`;
  fs.writeFileSync(backupPath, fs.readFileSync(translationsPath, "utf-8"), "utf-8");
  console.log(`\n📦 Yedek oluşturuldu: ${backupPath}`);

  // Dosyayı güncelle
  fs.writeFileSync(translationsPath, fileContent, "utf-8");

  console.log("\n" + "=".repeat(60));
  console.log("✅ ÇEVİRİLER UYGULANDI!");
  console.log("=".repeat(60));
  console.log(`   📊 Yeni çeviri: ${addedCount}`);
  console.log(`   🔄 Güncellenen çeviri: ${updatedCount}`);
  console.log(`   📦 Toplam işlem: ${addedCount + updatedCount}`);
  console.log("=".repeat(60));
}

main().catch(console.error);

