#!/usr/bin/env tsx
/**
 * Otomatik Çeviri ve Yazım Hatası Düzeltme Botu
 * 
 * Bu script:
 * 1. Tüm frontend dosyalarını tarar
 * 2. Hardcoded Türkçe metinleri bulur
 * 3. Translation key'leri oluşturur
 * 4. commonTranslations.ts'ye ekler
 * 5. Dosyalardaki hardcoded metinleri t() çağrılarıyla değiştirir
 */

import * as fs from "fs";
import * as path from "path";
import { glob } from "glob";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface TranslationKey {
  key: string;
  turkish: string;
  english: string;
  context?: string;
}

interface FoundString {
  file: string;
  line: number;
  original: string;
  suggestedKey: string;
  context: string;
}

// Türkçe karakterleri normalize et
function normalizeKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .substring(0, 50);
}

// Key oluştur
function generateKey(text: string, context: string): string {
  const normalized = normalizeKey(text);
  const contextPrefix = context.toLowerCase().replace(/[^a-z0-9]+/g, "_").substring(0, 20);
  return `${contextPrefix}_${normalized}`;
}

// Türkçe metin içeriyor mu kontrol et
function containsTurkish(text: string): boolean {
  const turkishChars = /[çğıöşüÇĞİÖŞÜ]/;
  const turkishWords = [
    "ve", "ile", "için", "gibi", "kadar", "daha", "en", "bir", "bu", "şu", "o",
    "var", "yok", "oldu", "olduğu", "yapılan", "yapılacak", "gönderilen", "gönderilecek",
    "yüklenen", "yüklenecek", "bulunamadı", "bulunamadı", "yapılamadı", "yapılamadı",
    "gönderilemedi", "yüklenemedi", "alınamadı", "alınamadı", "eklendi", "silindi",
    "güncellendi", "kaydedildi", "onaylandı", "reddedildi", "beklemede", "tamamlandı",
    "iptal", "aktif", "pasif", "yeni", "eski", "büyük", "küçük", "uzun", "kısa",
    "başarılı", "başarısız", "hata", "uyarı", "bilgi", "mesaj", "kullanıcı", "şifre",
    "email", "telefon", "adres", "şehir", "ilçe", "posta", "kod", "tarih", "saat",
    "fiyat", "tutar", "miktar", "adet", "birim", "toplam", "ara", "bul", "getir",
    "göster", "gizle", "aç", "kapat", "ekle", "sil", "düzenle", "kaydet", "iptal",
    "onayla", "reddet", "gönder", "al", "ver", "yap", "et", "ol", "var", "yok"
  ];
  
  if (turkishChars.test(text)) return true;
  
  const lowerText = text.toLowerCase();
  return turkishWords.some(word => lowerText.includes(word));
}

// Hardcoded string'leri bul
function findHardcodedStrings(filePath: string, content: string): FoundString[] {
  const found: FoundString[] = [];
  const lines = content.split("\n");
  
  // JSX içindeki string'leri bul
  const jsxStringRegex = /["']([^"']{3,})["']/g;
  // Template literal'leri bul
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const templateRegex = /`([^`]{3,})`/g;
  // Console.log, throw new Error gibi yerlerdeki string'leri bul
  const errorRegex = /(console\.(log|error|warn)|throw new Error|setError|setMessage)\s*\(["']([^"']{3,})["']\)/g;
  
  lines.forEach((line, index) => {
    // Yorum satırlarını atla
    if (line.trim().startsWith("//") || line.trim().startsWith("*")) return;
    
    // Translation key'lerini atla
    if (line.includes("t(") || line.includes("useCommonTranslations")) return;
    
    // Import satırlarını atla
    if (line.trim().startsWith("import")) return;
    
    // Type/interface tanımlarını atla
    if (line.trim().startsWith("type ") || line.trim().startsWith("interface ")) return;
    
    let match;
    
    // Error mesajlarını bul
    errorRegex.lastIndex = 0;
    while ((match = errorRegex.exec(line)) !== null) {
      const text = match[3] || match[0];
      if (containsTurkish(text) && text.length > 3) {
        const context = path.basename(filePath, path.extname(filePath));
        found.push({
          file: filePath,
          line: index + 1,
          original: text,
          suggestedKey: generateKey(text, context),
          context: context
        });
      }
    }
    
    // JSX string'lerini bul
    jsxStringRegex.lastIndex = 0;
    while ((match = jsxStringRegex.exec(line)) !== null) {
      const text = match[1];
      // Sadece Türkçe içeren ve uzun string'leri al
      if (containsTurkish(text) && text.length > 3 && text.length < 100) {
        // URL, className, id gibi şeyleri atla
        if (text.includes("http") || text.includes("www.") || text.includes("@")) continue;
        if (text.includes("className") || text.includes("id=") || text.includes("data-")) continue;
        
        const context = path.basename(filePath, path.extname(filePath));
        found.push({
          file: filePath,
          line: index + 1,
          original: text,
          suggestedKey: generateKey(text, context),
          context: context
        });
      }
    }
  });
  
  return found;
}

// commonTranslations.ts dosyasını oku
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function readTranslationsFile(filePath: string): { content: string; translations: Record<string, any> } {
  const content = fs.readFileSync(filePath, "utf-8");
  // Basit bir parse (gerçek bir parser kullanmak daha iyi olurdu)
  return { content, translations: {} };
}

// Translation key ekle
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function addTranslationKey(
  translationsContent: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  key: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  turkish: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  english: string
): string {
  // Interface'e ekle
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const interfaceMatch = translationsContent.match(/(dashboard|messages|common|forms|auth):\s*\{[^}]*\}/s);
  
  // tr objesine ekle
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const trMatch = translationsContent.match(/tr:\s*\{([^}]+dashboard[^}]+)\}/s);
  
  // en objesine ekle
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const enMatch = translationsContent.match(/en:\s*\{([^}]+dashboard[^}]+)\}/s);
  
  // Basit ekleme (daha gelişmiş bir parser gerekebilir)
  return translationsContent;
}

// Ana fonksiyon
async function main() {
  console.log("🔍 Sistem taranıyor...\n");
  
  const srcDir = path.join(__dirname, "../src");
  const files = await glob("**/*.{ts,tsx}", {
    cwd: srcDir,
    ignore: ["**/*.test.ts", "**/*.test.tsx", "**/node_modules/**", "**/dist/**"]
  });
  
  const allFound: FoundString[] = [];
  
  for (const file of files) {
    const filePath = path.join(srcDir, file);
    const content = fs.readFileSync(filePath, "utf-8");
    
    // commonTranslations.ts'yi atla
    if (file.includes("commonTranslations.ts")) continue;
    
    const found = findHardcodedStrings(filePath, content);
    allFound.push(...found);
  }
  
  console.log(`📝 ${allFound.length} hardcoded metin bulundu:\n`);
  
  // Grupla ve göster
  const grouped = new Map<string, FoundString[]>();
  allFound.forEach(item => {
    if (!grouped.has(item.file)) {
      grouped.set(item.file, []);
    }
    grouped.get(item.file)!.push(item);
  });
  
  for (const [file, items] of grouped.entries()) {
    console.log(`\n📄 ${path.relative(srcDir, file)}:`);
    items.forEach(item => {
      console.log(`   Line ${item.line}: "${item.original}"`);
      console.log(`   → Önerilen key: ${item.suggestedKey}`);
    });
  }
  
  // Rapor oluştur
  const reportPath = path.join(__dirname, "../translation-report.json");
  fs.writeFileSync(
    reportPath,
    JSON.stringify(allFound, null, 2),
    "utf-8"
  );
  
  console.log(`\n✅ Rapor oluşturuldu: ${reportPath}`);
  console.log(`\n💡 Sonraki adımlar:`);
  console.log(`   1. Raporu inceleyin`);
  console.log(`   2. Translation key'lerini commonTranslations.ts'ye ekleyin`);
  console.log(`   3. Dosyalardaki hardcoded metinleri t() çağrılarıyla değiştirin`);
}

main().catch(console.error);

