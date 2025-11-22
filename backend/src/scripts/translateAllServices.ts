import { prisma } from "../core/prisma";
import { translationService } from "../services/translationService";
import fs from "fs";
import path from "path";

const TARGET_LANGUAGES = ["en", "fr"] as const; // İngilizce ve Fransızca çeviriler

async function main() {
  console.log("🔄 Tüm hizmetlerin çevirisi başlatılıyor...\n");

  // Tüm ServiceOffering'leri al
  const services = await prisma.serviceOffering.findMany({
    where: { isActive: true },
    orderBy: [{ categoryGroup: "asc" }, { sortOrder: "asc" }],
  });

  console.log(`📦 Toplam ${services.length} hizmet bulundu\n`);

  // Her dil için çevirileri topla
  const translationsByLang: Record<string, Record<string, string>> = {
    en: {},
    fr: {},
  };

  // Kategorilere göre grupla
  const servicesByCategory = new Map<string, typeof services>();
  for (const service of services) {
    const category = service.categoryGroup || "DIGER";
    if (!servicesByCategory.has(category)) {
      servicesByCategory.set(category, []);
    }
    servicesByCategory.get(category)!.push(service);
  }

  // Her kategori için çevirileri yap
  for (const [category, categoryServices] of servicesByCategory.entries()) {
    console.log(`\n📦 ${category} kategorisi (${categoryServices.length} hizmet)`);
    console.log("=".repeat(60));

    for (const lang of TARGET_LANGUAGES) {
      console.log(`\n🌐 ${lang.toUpperCase()} çevirileri yapılıyor...`);

      // Batch olarak çevir
      const textsToTranslate = categoryServices.map((s) => ({
        key: s.title,
        turkishText: s.title,
      }));

      try {
        const translated = await translationService.translateBatch(
          textsToTranslate,
          lang,
          "tr"
        );

        // Çevirileri kaydet
        for (const [key, translatedText] of Object.entries(translated)) {
          translationsByLang[lang][key] = translatedText;
        }

        console.log(`  ✅ ${Object.keys(translated).length}/${textsToTranslate.length} çeviri tamamlandı`);
      } catch (error) {
        console.error(`  ❌ ${lang} çevirisi hatası:`, error);
      }

      // Rate limiting için bekle
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  // Çevirileri JSON dosyasına kaydet
  const outputDir = path.join(process.cwd(), "translations-reports");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  
  for (const lang of TARGET_LANGUAGES) {
    const translations = translationsByLang[lang];
    const outputPath = path.join(
      outputDir,
      `service-offerings-${lang}-${timestamp}.json`
    );

    const report = {
      language: lang,
      translations,
      count: Object.keys(translations).length,
      priority: true,
      translatedAt: new Date().toISOString(),
    };

    fs.writeFileSync(outputPath, JSON.stringify(report, null, 2), "utf-8");
    console.log(`\n📄 ${lang.toUpperCase()} çevirileri kaydedildi: ${outputPath}`);
  }

  console.log("\n" + "=".repeat(60));
  console.log("✅ ÇEVİRİLER TAMAMLANDI!");
  console.log("=".repeat(60));
  for (const lang of TARGET_LANGUAGES) {
    console.log(`   📊 ${lang.toUpperCase()}: ${Object.keys(translationsByLang[lang]).length} çeviri`);
  }
  console.log(`\n📁 Çeviriler translations-reports klasörüne kaydedildi`);
  console.log("=".repeat(60));
}

main()
  .catch((error) => {
    console.error("❌ Hata:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

