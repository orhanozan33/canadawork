/**
 * İlan numarasına göre e-posta önizleme scripti
 * Kullanım: npm run preview:email:tracking -- "CA-T-202511-123456"
 */

import { getQuoteRequestEmailTemplateModern, getQuoteRequestEmailSubject, QuoteRequestEmailData } from "../services/emailTemplates";
import { prisma } from "../core/prisma";
import * as fs from "fs";
import * as path from "path";

async function previewEmailByTrackingCode() {
  try {
    // Komut satırı argümanından tracking code al
    const trackingCode = process.argv[2];
    
    if (!trackingCode) {
      console.error("❌ Lütfen bir ilan numarası girin!");
      console.log("Kullanım: npm run preview:email:tracking -- \"CA-T-202511-123456\"");
      process.exit(1);
    }

    console.log(`🔍 İlan aranıyor: ${trackingCode}...`);

    // Tracking code'dan # ve CA- prefix'ini kaldır
    let cleanTrackingCode = trackingCode.startsWith('#') ? trackingCode.substring(1) : trackingCode;
    cleanTrackingCode = cleanTrackingCode.startsWith('CA-') ? cleanTrackingCode.substring(3) : cleanTrackingCode;

    // Önce CA- prefix'i olmadan dene
    let quoteRequest = await prisma.quoteRequest.findUnique({
      where: { trackingCode: cleanTrackingCode },
      include: {
        serviceRequest: {
          include: {
            service: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    // Eğer bulunamadıysa, orijinal tracking code ile dene
    if (!quoteRequest && trackingCode !== cleanTrackingCode) {
      quoteRequest = await prisma.quoteRequest.findUnique({
        where: { trackingCode: trackingCode },
        include: {
          serviceRequest: {
            include: {
              service: {
                include: {
                  category: true,
                },
              },
            },
          },
        },
      });
    }

    if (!quoteRequest) {
      console.error(`❌ İlan bulunamadı: ${trackingCode}`);
      console.log(`Denenen tracking code'lar: ${cleanTrackingCode}, ${trackingCode}`);
      process.exit(1);
    }

    const serviceRequest = quoteRequest.serviceRequest;
    
    // Verileri hazırla - önce serviceRequest'ten, yoksa fieldsData'dan
    let serviceTitle = "New Job Request";
    let categoryLabel = "General";
    let description = "No description provided.";
    let location = "Location not specified";
    let budget: string | undefined;

    if (serviceRequest) {
      // ServiceRequest varsa ondan al
      serviceTitle = serviceRequest.title || serviceTitle;
      categoryLabel = serviceRequest.service?.category?.title || serviceRequest.service?.title || categoryLabel;
      description = serviceRequest.details || description;
      
      // Location bilgisini birleştir
      if (serviceRequest.city && serviceRequest.district) {
        location = `${serviceRequest.district}, ${serviceRequest.city}`;
      } else if (serviceRequest.city) {
        location = serviceRequest.city;
      } else if (serviceRequest.district) {
        location = serviceRequest.district;
      }
      
      // Budget bilgisini al (varsa)
      if (serviceRequest.budgetMin && serviceRequest.budgetMax) {
        budget = `${serviceRequest.budgetMin} - ${serviceRequest.budgetMax} CAD`;
      } else if (serviceRequest.budgetMin) {
        budget = `From ${serviceRequest.budgetMin} CAD`;
      } else if (serviceRequest.budgetMax) {
        budget = `Up to ${serviceRequest.budgetMax} CAD`;
      }
    } else {
      // ServiceRequest yoksa fieldsData'dan veya address'ten al
      const fieldsData = quoteRequest.fieldsData as any;
      const address = quoteRequest.address as any;
      
      if (fieldsData) {
        // fieldsData'dan başlık ve açıklama al
        if (fieldsData.title) serviceTitle = fieldsData.title;
        if (fieldsData.description) description = fieldsData.description;
        if (fieldsData.serviceTitle) serviceTitle = fieldsData.serviceTitle;
        
        // Budget bilgisi
        if (fieldsData.budget) budget = fieldsData.budget;
        if (fieldsData.budgetMin && fieldsData.budgetMax) {
          budget = `${fieldsData.budgetMin} - ${fieldsData.budgetMax} CAD`;
        }
      }
      
      // Address'ten location al
      if (address) {
        if (address.city && address.district) {
          location = `${address.district}, ${address.city}`;
        } else if (address.city) {
          location = address.city;
        } else if (address.district) {
          location = address.district;
        } else if (address.fullAddress) {
          location = address.fullAddress;
        }
      }
      
      // Offer price varsa budget olarak kullan
      if (!budget && quoteRequest.offerPrice) {
        budget = `${quoteRequest.offerPrice} CAD`;
      }
    }

    // Tarih formatla
    const requestDate = new Date(quoteRequest.createdAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // Base URL'i al (environment variable'dan veya default)
    const baseUrl = process.env.APP_URL || "http://localhost:5173";

    // E-posta verisi oluştur
    const emailData: QuoteRequestEmailData = {
      providerName: "Valued Professional", // Genel kullanıcı adı
      serviceTitle,
      categoryLabel,
      description,
      location,
      budget,
      requestDate,
      trackingCode: quoteRequest.trackingCode,
      requestUrl: `https://canadawork.ca/ilan/${quoteRequest.trackingCode}`,
      baseUrl,
    };

    // E-posta template'ini oluştur
    const html = getQuoteRequestEmailTemplateModern(emailData);
    const subject = getQuoteRequestEmailSubject(emailData);

    // Preview dosyasını oluştur
    const previewPath = path.join(__dirname, "../services/emailPreview.html");
    fs.writeFileSync(previewPath, html, "utf-8");

    console.log("============================================================");
    console.log("📧 E-POSTA ÖNİZLEME");
    console.log("============================================================");
    console.log(`Konu: ${subject}`);
    console.log(`İlan No: ${quoteRequest.trackingCode}`);
    console.log(`Hizmet: ${serviceTitle}`);
    console.log(`Kategori: ${categoryLabel}`);
    console.log(`Konum: ${location}`);
    if (budget) {
      console.log(`Bütçe: ${budget}`);
    }
    console.log(`Tarih: ${requestDate}`);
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
  } finally {
    await prisma.$disconnect();
  }
}

previewEmailByTrackingCode()
  .then(() => {
    console.log("\n✨ İşlem tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

