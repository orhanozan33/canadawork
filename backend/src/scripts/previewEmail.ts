/**
 * E-posta template önizleme scripti
 * Kullanım: npm run preview:email -- "Service Title" "Category" "Description" "Location" "Budget" "Tracking Code"
 */

import { getQuoteRequestEmailTemplate, getQuoteRequestEmailSubject, QuoteRequestEmailData } from "../services/emailTemplates";
import * as fs from "fs";
import * as path from "path";

// Komut satırı argümanlarından veri al
const args = process.argv.slice(2);

// Varsayılan değerler veya komut satırından gelen değerler
const serviceTitle = args[0] || "Shop Cleaning";
const categoryLabel = args[1] || "Cleaning";
const description = args[2] || "Professional shop cleaning service required. Need deep cleaning of floors, windows, and all surfaces.";
const location = args[3] || "Toronto, ON";
const budget = args[4] || "500 CAD";
const trackingCode = args[5] || "CA-T-202511-123456";
const providerName = args[6] || "John Doe";

// E-posta verisi oluştur
const emailData: QuoteRequestEmailData = {
  providerName,
  serviceTitle,
  categoryLabel,
  description,
  location,
  budget,
  requestDate: new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }),
  trackingCode,
  requestUrl: `https://canadawork.ca/ilan/${trackingCode}`,
};

// E-posta template'ini oluştur
const html = getQuoteRequestEmailTemplate(emailData);
const subject = getQuoteRequestEmailSubject(emailData);

// Preview dosyasını oluştur
const previewPath = path.join(__dirname, "../services/emailPreview.html");
fs.writeFileSync(previewPath, html, "utf-8");

console.log("============================================================");
console.log("📧 E-POSTA ÖNİZLEME");
console.log("============================================================");
console.log(`Konu: ${subject}`);
console.log(`Alıcı: ${providerName}`);
console.log(`İlan No: ${trackingCode}`);
console.log(`Hizmet: ${serviceTitle}`);
console.log(`Kategori: ${categoryLabel}`);
console.log(`Konum: ${location}`);
console.log(`Bütçe: ${budget}`);
console.log("============================================================");
console.log(`✅ Önizleme dosyası oluşturuldu: ${previewPath}`);
console.log("============================================================");
console.log("\nÖnizlemeyi görmek için dosyayı tarayıcıda açın:");
console.log(`file://${previewPath.replace(/\\/g, "/")}`);

