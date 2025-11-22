/**
 * MyMemory Public API Test Script
 * Ücretsiz çeviri servisini test eder
 */

const API_URL = "https://api.mymemory.translated.net/get";

async function testMyMemory() {
  console.log('\n' + '='.repeat(80));
  console.log('🧪 MYMEMORY PUBLIC API TEST');
  console.log('='.repeat(80));
  console.log(`📡 API URL: ${API_URL}`);
  console.log('='.repeat(80) + '\n');

  const testCases = [
    { text: "Merhaba dünya", source: "tr", target: "en", expected: "Hello world" },
    { text: "Hizmet yönetim paneli", source: "tr", target: "en", expected: "Service management panel" },
    { text: "Taslak kayıt", source: "tr", target: "en", expected: "Draft record" },
    { text: "Merhaba", source: "tr", target: "fr", expected: "Bonjour" },
    { text: "Çeviri botu", source: "tr", target: "en", expected: "Translation bot" },
  ];

  let successCount = 0;
  let failCount = 0;

  for (const testCase of testCases) {
    try {
      console.log(`🔄 Test: "${testCase.text}" (${testCase.source} → ${testCase.target})`);
      
      const url = `${API_URL}?q=${encodeURIComponent(testCase.text)}&langpair=${testCase.source}|${testCase.target}`;
      
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.responseStatus === 200 && data.responseData?.translatedText) {
        const translated = data.responseData.translatedText;
        // MyMemory bazen "MYMEMORY FOUND X TRANSLATIONS" gibi mesajlar döndürüyor
        if (translated && !translated.includes("MYMEMORY") && translated !== testCase.text) {
          console.log(`   ✅ Başarılı: "${translated}"`);
          successCount++;
        } else {
          console.log(`   ⚠️  Geçersiz çeviri: "${translated}"`);
          failCount++;
        }
      } else {
        console.log(`   ⚠️  Beklenmedik yanıt:`, data);
        failCount++;
      }
    } catch (error) {
      console.error(`   ❌ Hata:`, error instanceof Error ? error.message : error);
      failCount++;
    }
    
    // Rate limiting için bekleme (MyMemory ücretsiz ama yine de dikkatli olalım)
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('\n' + '='.repeat(80));
  console.log('📊 TEST SONUÇLARI');
  console.log('='.repeat(80));
  console.log(`   ✅ Başarılı: ${successCount}`);
  console.log(`   ❌ Başarısız: ${failCount}`);
  console.log(`   📊 Toplam: ${testCases.length}`);
  console.log('='.repeat(80) + '\n');

  if (successCount === testCases.length) {
    console.log('🎉 Tüm testler başarılı! MyMemory Public API çalışıyor ve ücretsiz!');
  } else if (successCount > 0) {
    console.log('⚠️  Bazı testler başarısız oldu. API kısmen çalışıyor olabilir.');
  } else {
    console.log('❌ Tüm testler başarısız. API çalışmıyor olabilir.');
  }
}

// Test'i çalıştır
testMyMemory().catch(console.error);

