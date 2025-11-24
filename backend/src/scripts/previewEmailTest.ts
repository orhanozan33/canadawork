/**
 * Test verisi ile e-posta önizleme scripti
 * Kullanım: npm run preview:email:test
 */

import { getListingShareCard, getQuoteRequestEmailTemplateModern, getQuoteRequestEmailSubject, QuoteRequestEmailData } from "../services/emailTemplates";
import * as fs from "fs";
import * as path from "path";

async function previewEmailTest() {
  try {
    // Test verisi oluştur - localhost için base URL kullan
    const baseUrl = process.env.APP_URL || "http://localhost:5173";
    const emailData: QuoteRequestEmailData = {
      providerName: "John Doe",
      serviceTitle: "Garden Landscaping",
      categoryLabel: "Renovation",
      description: "I need help with landscaping my garden. Looking for professional services to design and implement a beautiful garden space.",
      location: "Montreal, Quebec",
      budget: "$2,000 - $5,000 CAD",
      requestDate: "November 22, 2025",
      trackingCode: "CA-T-202511-815397",
      requestUrl: `${baseUrl}/ilan/CA-T-202511-815397`,
      baseUrl: baseUrl, // Resimler için base URL
    };

    // Email template'ini oluştur (WANTED Poster style - Email için)
    let html = getQuoteRequestEmailTemplateModern(emailData);
    const subject = getQuoteRequestEmailSubject(emailData);


    // Preview dosyasını oluştur
    const previewPath = path.join(__dirname, "../services/emailPreview.html");
    fs.writeFileSync(previewPath, html, "utf-8");

    console.log("============================================================");
    console.log("📧 E-POSTA ÖNİZLEME (TEST VERİSİ)");
    console.log("============================================================");
    console.log(`Konu: ${subject}`);
    console.log(`İlan No: ${emailData.trackingCode}`);
    console.log(`Hizmet: ${emailData.serviceTitle}`);
    console.log(`Kategori: ${emailData.categoryLabel}`);
    console.log(`Konum: ${emailData.location}`);
    console.log(`Bütçe: ${emailData.budget}`);
    console.log(`Tarih: ${emailData.requestDate}`);
    console.log("============================================================");
    console.log(`✅ Önizleme dosyası oluşturuldu: ${previewPath}`);
    console.log("============================================================");
    console.log("\nÖnizlemeyi görmek için dosyayı tarayıcıda açın:");
    console.log(`file://${previewPath.replace(/\\/g, "/")}`);
    console.log("\nVeya tarayıcıda şu dosyayı açın:");
    console.log(previewPath);

  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  }
}

previewEmailTest()
  .then(() => {
    console.log("\n✨ İşlem tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

