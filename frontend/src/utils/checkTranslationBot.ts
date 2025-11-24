/**
 * Çeviri bot'unun durumunu kontrol etmek için yardımcı fonksiyon
 * Console'da çalıştırılabilir: checkTranslationBot()
 */

import { autoTranslationService } from "../services/autoTranslationService";

export function checkTranslationBot() {
  const status = autoTranslationService.getStatus();
  
  console.log("🤖 Çeviri Bot Durumu:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`✅ Çalışıyor: ${status.isRunning ? "Evet" : "Hayır"}`);
  console.log(`📋 Kuyruk: ${status.queueLength} çeviri bekliyor`);
  console.log(`🌐 İşlenen Dil: ${status.processingLanguage || "Yok"}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  if (!status.isRunning) {
    console.log("⚠️ Bot çalışmıyor! Başlatmak için: autoTranslationService.start()");
  } else {
    console.log("✅ Bot aktif ve çalışıyor!");
  }
  
  return status;
}

// Global olarak erişilebilir yap (development için)
if (typeof window !== "undefined") {
  (window as any).checkTranslationBot = checkTranslationBot;
  (window as any).autoTranslationService = autoTranslationService;
  console.log("💡 Bot durumunu kontrol etmek için: checkTranslationBot()");
  console.log("💡 Bot'u manuel başlatmak için: autoTranslationService.start()");
  console.log("💡 Bot'u durdurmak için: autoTranslationService.stop()");
}

