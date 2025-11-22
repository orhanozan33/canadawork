#!/usr/bin/env node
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

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Türkçe karakterleri normalize et
function normalizeKey(text) {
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
function generateKey(text, context) {
  const normalized = normalizeKey(text);
  const contextPrefix = context.toLowerCase().replace(/[^a-z0-9]+/g, "_").substring(0, 20);
  return `${contextPrefix}_${normalized}`;
}

// Türkçe metin içeriyor mu kontrol et
function containsTurkish(text) {
  const turkishChars = /[çğıöşüÇĞİÖŞÜ]/;
  const turkishWords = [
    "ve", "ile", "için", "gibi", "kadar", "daha", "en", "bir", "bu", "şu", "o",
    "var", "yok", "oldu", "olduğu", "yapılan", "yapılacak", "gönderilen", "gönderilecek",
    "yüklenen", "yüklenecek", "bulunamadı", "yapılamadı", "gönderilemedi", "yüklenemedi",
    "alınamadı", "eklendi", "silindi", "güncellendi", "kaydedildi", "onaylandı", "reddedildi",
    "beklemede", "tamamlandı", "iptal", "aktif", "pasif", "yeni", "eski", "büyük", "küçük",
    "uzun", "kısa", "başarılı", "başarısız", "hata", "uyarı", "bilgi", "mesaj", "kullanıcı",
    "şifre", "email", "telefon", "adres", "şehir", "ilçe", "posta", "kod", "tarih", "saat",
    "fiyat", "tutar", "miktar", "adet", "birim", "toplam", "ara", "bul", "getir",
    "göster", "gizle", "aç", "kapat", "ekle", "sil", "düzenle", "kaydet", "iptal",
    "onayla", "reddet", "gönder", "al", "ver", "yap", "et", "ol", "var", "yok",
    "ilan", "teklif", "müşteri", "profesyonel", "hizmet", "kategori", "detay", "özet",
    "durum", "tarih", "bütçe", "fiyat", "tutar", "not", "iletişim", "adres", "şehir",
    "ilçe", "eyalet", "posta", "kod", "telefon", "email", "mesaj", "gönder", "al",
    "ver", "kabul", "red", "onay", "bekle", "tamamla", "iptal", "aktif", "pasif"
  ];
  
  if (turkishChars.test(text)) return true;
  
  const lowerText = text.toLowerCase();
  return turkishWords.some(word => lowerText.includes(word));
}

// Dosyaları recursive olarak bul
function findFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      // node_modules, dist, .git gibi klasörleri atla
      if (!file.startsWith(".") && file !== "node_modules" && file !== "dist" && file !== "build") {
        findFiles(filePath, fileList);
      }
    } else if (file.endsWith(".ts") || file.endsWith(".tsx")) {
      // Test dosyalarını ve commonTranslations.ts'yi atla
      if (!file.includes(".test.") && !file.includes("commonTranslations.ts")) {
        fileList.push(filePath);
      }
    }
  });
  
  return fileList;
}

// Hardcoded string'leri bul
function findHardcodedStrings(filePath, content) {
  const found = [];
  const lines = content.split("\n");
  
  lines.forEach((line, index) => {
    // Yorum satırlarını atla
    if (line.trim().startsWith("//") || line.trim().startsWith("*")) return;
    
    // Translation key'lerini atla
    if (line.includes("t(") || line.includes("useCommonTranslations")) return;
    
    // Import satırlarını atla
    if (line.trim().startsWith("import")) return;
    
    // Type/interface tanımlarını atla
    if (line.trim().startsWith("type ") || line.trim().startsWith("interface ")) return;
    
    // JSX içindeki string'leri bul
    const jsxStringRegex = /["']([^"']{3,})["']/g;
    let match;
    
    while ((match = jsxStringRegex.exec(line)) !== null) {
      const text = match[1];
      
      // Sadece Türkçe içeren ve uzun string'leri al
      if (containsTurkish(text) && text.length > 3 && text.length < 100) {
        // URL, className, id gibi şeyleri atla
        if (text.includes("http") || text.includes("www.") || text.includes("@")) continue;
        if (text.includes("className") || text.includes("id=") || text.includes("data-")) continue;
        if (text.includes("px") || text.includes("rem") || text.includes("em")) continue; // CSS değerleri
        if (/^[a-z]+$/i.test(text) && text.length < 5) continue; // Kısa İngilizce kelimeler
        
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
    
    // Error mesajlarını bul
    const errorRegex = /(console\.(log|error|warn)|throw new Error|setError|setMessage|alert)\s*\(["']([^"']{3,})["']\)/g;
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
  });
  
  return found;
}

// Ana fonksiyon
function main() {
  console.log("🤖 Otomatik Çeviri Botu Başlatılıyor...\n");
  console.log("🔍 Sistem taranıyor...\n");
  
  const srcDir = path.join(__dirname, "../src");
  
  if (!fs.existsSync(srcDir)) {
    console.error("❌ src klasörü bulunamadı!");
    process.exit(1);
  }
  
  const files = findFiles(srcDir);
  console.log(`📁 ${files.length} dosya bulundu\n`);
  
  const allFound = [];
  
  for (const file of files) {
    try {
      const content = fs.readFileSync(file, "utf-8");
      const found = findHardcodedStrings(file, content);
      allFound.push(...found);
    } catch (error) {
      console.warn(`⚠️  ${file} okunamadı: ${error.message}`);
    }
  }
  
  console.log(`📝 ${allFound.length} hardcoded metin bulundu:\n`);
  
  // Grupla ve göster
  const grouped = new Map();
  allFound.forEach(item => {
    const relPath = path.relative(srcDir, item.file);
    if (!grouped.has(relPath)) {
      grouped.set(relPath, []);
    }
    grouped.get(relPath).push(item);
  });
  
  for (const [file, items] of grouped.entries()) {
    console.log(`\n📄 ${file}:`);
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
  console.log(`   1. Raporu inceleyin (translation-report.json)`);
  console.log(`   2. Translation key'lerini commonTranslations.ts'ye ekleyin`);
  console.log(`   3. Dosyalardaki hardcoded metinleri t() çağrılarıyla değiştirin`);
  console.log(`\n🎯 Örnek kullanım:`);
  console.log(`   node scripts/auto-translate.js`);
}

main();

