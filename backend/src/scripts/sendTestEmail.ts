/**
 * Test email gönderme scripti
 * Kullanım: npm run send:test:email -- "T-202511-211917" "orhanozan33@hotmail.com"
 */

import { prisma } from "../core/prisma";
import { sendQuoteRequestEmailToProvider } from "../services/emailService";

async function sendTestEmail() {
  try {
    // Komut satırı argümanlarından tracking code ve email al
    const trackingCode = process.argv[2];
    const testEmail = process.argv[3] || "orhanozan33@hotmail.com";
    
    if (!trackingCode) {
      console.error("❌ Lütfen bir ilan numarası girin!");
      console.log("Kullanım: npm run send:test:email -- \"T-202511-211917\" \"orhanozan33@hotmail.com\"");
      process.exit(1);
    }

    console.log(`🔍 İlan aranıyor: ${trackingCode}...`);
    console.log(`📧 Test email gönderilecek: ${testEmail}`);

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
    const baseUrl = process.env.APP_URL || "https://canadawork.ca";
    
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
    const requestDate = quoteRequest.createdAt
      ? new Date(quoteRequest.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });

    // Email data hazırla
    const emailData = {
      providerName: "Test User",
      serviceTitle,
      categoryLabel,
      description: description || "A new job opportunity is available. Click below to view details and submit your offer.",
      location: location || "Not Specified",
      budget: budget || undefined,
      requestDate,
      trackingCode: quoteRequest.trackingCode,
      requestUrl: `${baseUrl}/ilan/${quoteRequest.trackingCode}`,
      baseUrl,
    };

    console.log("============================================================");
    console.log("📧 TEST E-POSTA GÖNDERİLİYOR");
    console.log("============================================================");
    console.log(`Alıcı: ${testEmail}`);
    console.log(`İlan No: ${quoteRequest.trackingCode}`);
    console.log(`Hizmet: ${serviceTitle}`);
    console.log(`Kategori: ${categoryLabel}`);
    console.log(`Konum: ${location || "Not Specified"}`);
    console.log(`Bütçe: ${budget || "Not Specified"}`);
    console.log(`Tarih: ${requestDate}`);
    console.log("============================================================");

    // Email gönder
    await sendQuoteRequestEmailToProvider(
      testEmail,
      "Test User",
      emailData
    );

    console.log("✅ Test email gönderildi!");
    console.log("============================================================");

  } catch (error) {
    console.error("❌ Hata:", error);
    throw error;
  }
}

sendTestEmail()
  .then(() => {
    console.log("\n✨ İşlem tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("💥 Kritik hata:", error);
    process.exit(1);
  });

