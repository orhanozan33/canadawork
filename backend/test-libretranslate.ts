/**
 * LibreTranslate API Test Script
 * Ücretsiz çeviri servisini test eder
 */

// Farklı LibreTranslate URL'lerini test et
const API_URLS = [
  "https://libretranslate.de/translate",
  "https://libretranslate.com/translate",
  "https://translate.argosopentech.com/translate",
];

async function testLibreTranslate() {
  console.log('\n' + '='.repeat(80));
  console.log('🧪 LIBRETRANSLATE API TEST (Multiple URLs)');
  console.log('='.repeat(80));
  console.log(`📡 Test edilecek URL'ler: ${API_URLS.length}`);
  API_URLS.forEach((url, i) => console.log(`   ${i + 1}. ${url}`));
  console.log('='.repeat(80) + '\n');

  const testCases = [
    { text: "Merhaba dünya", source: "tr", target: "en", expected: "Hello world" },
  ];

  let successCount = 0;
  let failCount = 0;
  let workingUrl: string | null = null;

  // Her URL'yi test et
  for (const API_URL of API_URLS) {
    console.log(`\n🔍 Test ediliyor: ${API_URL}`);
    
    for (const testCase of testCases) {
      try {
        console.log(`   🔄 Test: "${testCase.text}" (${testCase.source} → ${testCase.target})`);
        
        const response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            q: testCase.text,
            source: testCase.source,
            target: testCase.target
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.log(`   ⚠️  HTTP ${response.status} yanıtı:`, errorText.substring(0, 200));
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const responseText = await response.text();
        console.log(`   📄 Ham yanıt (ilk 200 karakter):`, responseText.substring(0, 200));
        
        let data;
        try {
          data = JSON.parse(responseText);
        } catch (parseError) {
          console.log(`   ❌ JSON parse hatası - HTML dönüyor olabilir`);
          throw new Error(`JSON parse hatası: ${responseText.substring(0, 100)}`);
        }
        
        if (data.translatedText) {
          console.log(`   ✅ Başarılı: "${data.translatedText}"`);
          successCount++;
          if (!workingUrl) {
            workingUrl = API_URL;
            console.log(`   🎉 ÇALIŞAN URL BULUNDU: ${API_URL}`);
          }
          break; // Bu URL çalışıyor, diğerlerini test etme
        } else {
          console.log(`   ⚠️  Yanıt beklenmedik format:`, data);
          failCount++;
        }
      } catch (error) {
        console.log(`   ❌ Hata:`, error instanceof Error ? error.message.substring(0, 100) : error);
        failCount++;
      }
      
      // Rate limiting için bekleme
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (workingUrl) break; // Çalışan URL bulundu, dur
    }
    
    if (workingUrl) break; // Çalışan URL bulundu, dış döngüden çık
  }

  console.log('\n' + '='.repeat(80));
  console.log('📊 TEST SONUÇLARI');
  console.log('='.repeat(80));
  console.log(`   ✅ Başarılı: ${successCount}`);
  console.log(`   ❌ Başarısız: ${failCount}`);
  if (workingUrl) {
    console.log(`   🎉 ÇALIŞAN URL: ${workingUrl}`);
    console.log(`\n💡 ÖNERİ: Backend'deki LibreTranslate URL'ini şu şekilde güncelleyin:`);
    console.log(`   LIBRETRANSLATE_URL=${workingUrl}`);
  } else {
    console.log(`   ⚠️  Çalışan URL bulunamadı.`);
    console.log(`\n💡 ÖNERİ: MyMemory Public API kullanılabilir (ücretsiz, sınırsız)`);
  }
  console.log('='.repeat(80) + '\n');
}

// Test'i çalıştır
testLibreTranslate().catch(console.error);
