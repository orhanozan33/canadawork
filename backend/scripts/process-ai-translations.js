/**
 * AI Çeviri İşleme Scripti
 * Backend'den çevirileri alır ve serviceTranslations.ts'ye ekler
 * Periyodik olarak çalışır (her 30 saniyede bir)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const BACKEND_URL = 'http://localhost:4000';
const SERVICE_TRANSLATIONS_PATH = path.join(
  __dirname,
  '..',
  '..',
  'frontend',
  'src',
  'pages',
  'serviceTranslations.ts'
);

const languages = ['en', 'fr', 'it', 'es', 'ar', 'fa', 'zh', 'ja', 'hi', 'he'];
const INTERVAL_MS = 30000; // 30 saniye
const processedTexts = new Set(); // İşlenen metinleri takip et

/**
 * Backend'den çevirileri al
 */
function fetchTranslations(language) {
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
 * Backend'in çeviri servisini kullanarak çeviri yap
 */
function translateViaBackend(text, targetLang) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      language: targetLang,
      missingTranslations: [{
        key: `service.${text.replace(/[^a-zA-Z0-9]/g, '_')}`,
        turkishText: text,
        pagePath: '/'
      }],
      priority: targetLang === 'en' || targetLang === 'fr'
    });
    
    const options = {
      hostname: 'localhost',
      port: 4000,
      path: '/api/v1/translations/auto-translate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          if (result.success && result.translations) {
            const key = Object.keys(result.translations)[0];
            resolve(result.translations[key] || text);
          } else {
            resolve(text); // Çeviri yapılamadı, orijinal metni döndür
          }
        } catch (e) {
          reject(e);
        }
      });
    });
    
    req.on('error', (err) => {
      reject(err);
    });
    
    req.write(postData);
    req.end();
  });
}

/**
 * serviceTranslations.ts'ye ekle
 */
function addToServiceTranslations(turkishText, translations) {
  if (!fs.existsSync(SERVICE_TRANSLATIONS_PATH)) {
    console.error(`❌ serviceTranslations.ts bulunamadı: ${SERVICE_TRANSLATIONS_PATH}`);
    return false;
  }

  let content = fs.readFileSync(SERVICE_TRANSLATIONS_PATH, 'utf-8');
  
  // Eğer zaten varsa atla
  if (content.includes(`"${turkishText}":`)) {
    return false; // Sessizce atla (zaten var)
  }
  
  // Son satırdan önce ekle
  const lastBraceIndex = content.lastIndexOf('};');
  if (lastBraceIndex === -1) {
    console.error(`❌ serviceTranslations.ts formatı hatalı`);
    return false;
  }
  
  // Çevirileri formatla
  const translationLines = [];
  translationLines.push(`  "${turkishText}": {`);
  for (const lang of languages) {
    const trans = translations[lang] || turkishText;
    translationLines.push(`    "${lang}": "${trans}",`);
  }
  // Son satırdaki virgülü kaldır
  const lastLine = translationLines[translationLines.length - 1];
  translationLines[translationLines.length - 1] = lastLine.replace(/,$/, '');
  translationLines.push(`  },`);
  
  // Dosyaya ekle
  const insertText = '\n' + translationLines.join('\n');
  content = content.slice(0, lastBraceIndex) + insertText + '\n' + content.slice(lastBraceIndex);
  
  // Yedek al
  const backupPath = `${SERVICE_TRANSLATIONS_PATH}.bak.${Date.now()}`;
  fs.copyFileSync(SERVICE_TRANSLATIONS_PATH, backupPath);
  
  // Dosyayı kaydet
  fs.writeFileSync(SERVICE_TRANSLATIONS_PATH, content, 'utf-8');
  
  console.log(`   ✅ "${turkishText}" serviceTranslations.ts'ye eklendi`);
  return true;
}

/**
 * Ana işleme fonksiyonu
 */
async function processTranslations() {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`🤖 AI ÇEVİRİ İŞLEME BAŞLATILDI`);
  console.log(`${'='.repeat(80)}\n`);
  
  let totalProcessed = 0;
  
  for (const lang of languages) {
    try {
      console.log(`\n${'='.repeat(80)}`);
      console.log(`🌐 ${lang.toUpperCase()} için çeviriler kontrol ediliyor...`);
      console.log(`${'='.repeat(80)}`);
      
      const result = await fetchTranslations(lang);
      
      if (result.success && result.count > 0) {
        console.log(`   📊 ${result.count} çeviri bulundu`);
        console.log(`   📁 Rapor: ${result.reportFile}`);
        
        if (result.translations && result.translations.length > 0) {
          for (const item of result.translations) {
            const turkishText = item.text;
            
            // Eğer zaten işlendiyse atla
            if (processedTexts.has(turkishText)) {
              continue;
            }
            
            console.log(`\n   📝 İşleniyor: "${turkishText}"`);
            
            // Tüm diller için çeviriyi yap
            const translations = {};
            for (const targetLang of languages) {
              try {
                const translatedText = await translateViaBackend(turkishText, targetLang);
                translations[targetLang] = translatedText;
                console.log(`      ${targetLang.toUpperCase()}: "${translatedText}"`);
                // API'yi yormamak için kısa bekleme
                await new Promise(resolve => setTimeout(resolve, 500));
              } catch (error) {
                console.error(`      ❌ ${targetLang.toUpperCase()} çeviri hatası:`, error.message);
                translations[targetLang] = turkishText; // Hata durumunda orijinal metni kullan
              }
            }
            
            if (addToServiceTranslations(turkishText, translations)) {
              processedTexts.add(turkishText);
              totalProcessed++;
            }
          }
        }
      } else {
        console.log(`   ℹ️  İşlenecek çeviri bulunamadı`);
      }
    } catch (error) {
      console.error(`   ❌ Hata (${lang}):`, error.message);
    }
  }
  
  console.log(`\n${'='.repeat(80)}`);
  console.log(`✅ İŞLEM TAMAMLANDI`);
  console.log(`${'='.repeat(80)}`);
  console.log(`   📊 Toplam işlenen: ${totalProcessed} çeviri`);
  console.log(`${'='.repeat(80)}\n`);
}

/**
 * Periyodik olarak çalıştır
 */
function startPeriodicProcessing() {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`🔄 PERİYODİK ÇEVİRİ İŞLEME BAŞLATILDI`);
  console.log(`${'='.repeat(80)}`);
  console.log(`   ⏰ Aralık: ${INTERVAL_MS / 1000} saniye`);
  console.log(`   🌐 Diller: ${languages.join(', ')}`);
  console.log(`${'='.repeat(80)}\n`);
  
  // İlk çalıştırma
  processTranslations().catch(console.error);
  
  // Periyodik çalıştırma
  setInterval(() => {
    processTranslations().catch(console.error);
  }, INTERVAL_MS);
}

// Çalıştır
if (require.main === module) {
  startPeriodicProcessing();
}

