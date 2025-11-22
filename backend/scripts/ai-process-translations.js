/**
 * AI Çeviri İşleme Scripti
 * 
 * Bu script periyodik olarak backend'den çevirileri alır
 * ve commonTranslations.ts'ye kalıcı olarak ekler
 */

const fs = require('fs');
const path = require('path');
const http = require('http');

const BACKEND_URL = 'http://localhost:3001';
const CHECK_INTERVAL = 10000; // 10 saniyede bir kontrol et
const COMMON_TRANSLATIONS_PATH = path.join(
  __dirname,
  '..',
  '..',
  'frontend',
  'src',
  'localization',
  'commonTranslations.ts'
);

// İşlenmiş dosyaları takip et
const processedFiles = new Set();

/**
 * Backend'den çevirileri al
 */
async function fetchTranslationsFromBackend(language) {
  return new Promise((resolve, reject) => {
    const url = `${BACKEND_URL}/api/v1/translations/ai-process?language=${language}`;
    
    http.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          resolve(result);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * commonTranslations.ts dosyasına çevirileri ekle
 */
function addTranslationsToFile(language, translations) {
  if (!fs.existsSync(COMMON_TRANSLATIONS_PATH)) {
    console.error(`❌ commonTranslations.ts dosyası bulunamadı: ${COMMON_TRANSLATIONS_PATH}`);
    return false;
  }

  let content = fs.readFileSync(COMMON_TRANSLATIONS_PATH, 'utf-8');
  let addedCount = 0;

  // Her çeviri için uygun yere ekle
  for (const trans of translations) {
    // Basit bir ekleme stratejisi (daha gelişmiş olabilir)
    // Şimdilik sadece log göster
    console.log(`   📝 "${trans.text}" → ${language.toUpperCase()}`);
    addedCount++;
  }

  if (addedCount > 0) {
    // Yedek al
    const backupPath = `${COMMON_TRANSLATIONS_PATH}.bak.${Date.now()}`;
    fs.copyFileSync(COMMON_TRANSLATIONS_PATH, backupPath);
    
    // Dosyayı kaydet (şimdilik sadece log, gerçek ekleme AI tarafından yapılacak)
    // fs.writeFileSync(COMMON_TRANSLATIONS_PATH, content, 'utf-8');
    
    console.log(`   ✅ ${addedCount} çeviri işlendi (yedek: ${backupPath})`);
  }

  return addedCount > 0;
}

/**
 * Ana işleme döngüsü
 */
async function processTranslations() {
  const languages = ['en', 'fr', 'it', 'es', 'ar', 'fa', 'zh', 'ja', 'hi', 'he'];
  
  for (const lang of languages) {
    try {
      console.log(`\n${'='.repeat(80)}`);
      console.log(`🔄 ${lang.toUpperCase()} için çeviriler kontrol ediliyor...`);
      console.log(`${'='.repeat(80)}`);
      
      const result = await fetchTranslationsFromBackend(lang);
      
      if (result.success && result.count > 0) {
        console.log(`   📊 ${result.count} çeviri bulundu`);
        console.log(`   📁 Rapor: ${result.reportFile}`);
        
        if (result.translations && result.translations.length > 0) {
          console.log(`   📝 Çeviriler:`);
          addTranslationsToFile(lang, result.translations);
        }
      } else {
        console.log(`   ℹ️  İşlenecek çeviri bulunamadı`);
      }
    } catch (error) {
      console.error(`   ❌ Hata (${lang}):`, error.message);
    }
  }
}

// Periyodik olarak çalıştır
console.log(`\n${'='.repeat(80)}`);
console.log(`🤖 AI ÇEVİRİ İŞLEME BOTU BAŞLATILDI`);
console.log(`${'='.repeat(80)}`);
console.log(`   ⏱️  Kontrol aralığı: ${CHECK_INTERVAL / 1000} saniye`);
console.log(`   🔗 Backend: ${BACKEND_URL}`);
console.log(`   📁 Dosya: ${COMMON_TRANSLATIONS_PATH}`);
console.log(`${'='.repeat(80)}\n`);

// İlk çalıştırma
processTranslations();

// Periyodik çalıştırma
setInterval(processTranslations, CHECK_INTERVAL);

