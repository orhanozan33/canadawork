import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

// Kanada eyaletleri
const PROVINCES = [
  "Ontario",
  "Quebec",
  "British Columbia",
  "Alberta",
  "Manitoba",
  "Saskatchewan",
  "Nova Scotia",
  "New Brunswick",
  "Newfoundland and Labrador",
  "Prince Edward Island",
  "Northwest Territories",
  "Yukon",
  "Nunavut",
];

// Hizmet bazlı ortalama fiyat aralıkları (CAD)
// Bu fiyatlar Kanada'daki gerçekçi ortalama fiyat aralıklarına dayanmaktadır (2024-2025 verileri)
const SERVICE_PRICES: Record<string, { base: number; min: number; max: number }> = {
  // Temizlik Hizmetleri - Kanada fiyatları (saatlik $25-35 CAD ortalama)
  "ev-temizligi": { base: 180, min: 120, max: 280 }, // 2-3 saat ortalama
  "ofis-temizligi": { base: 250, min: 180, max: 400 },
  "insaat-sonrasi-temizlik": { base: 450, min: 300, max: 700 },
  "derin-temizlik": { base: 350, min: 250, max: 550 },
  "halı-yikama": { base: 150, min: 100, max: 250 },
  "koltuk-yikama": { base: 200, min: 150, max: 350 },
  "pencere-temizligi": { base: 200, min: 150, max: 300 },
  "bina-temizligi": { base: 300, min: 200, max: 500 },

  // Böcek İlaçlama
  "bocek-ilaclama": { base: 280, min: 180, max: 450 },
  "fare-ilaclama": { base: 250, min: 180, max: 400 },
  "hamambocegi-ilaclama": { base: 220, min: 150, max: 350 },
  "karinca-ilaclama": { base: 180, min: 120, max: 280 },
  "tasma-kurusu-ilaclama": { base: 350, min: 250, max: 550 },

  // Tadilat ve Tamir - Kanada profesyonel ücretleri
  "boya-badana": { base: 800, min: 500, max: 1500 }, // Oda başına ortalama
  "mutfak-tadilat": { base: 5000, min: 3000, max: 10000 },
  "banyo-tadilat": { base: 4500, min: 2800, max: 9000 },
  "tesisat-tamiri": { base: 350, min: 200, max: 600 }, // Saatlik $70-120 CAD
  "elektrik-tamiri": { base: 300, min: 180, max: 650 }, // Saatlik $60-130 CAD
  "kapi-tamiri": { base: 200, min: 120, max: 350 },
  "pencere-tamiri": { base: 250, min: 150, max: 450 },
  "duvar-tamiri": { base: 400, min: 250, max: 700 },
  "cati-tamiri": { base: 800, min: 500, max: 1500 },
  "zemin-tamiri": { base: 600, min: 400, max: 1200 },

  // Tamir Hizmetleri
  "elektrikci": { base: 320, min: 200, max: 600 }, // Saatlik $65 CAD ortalama
  "tesisatci": { base: 340, min: 220, max: 650 }, // Saatlik $60 CAD ortalama
  "kombi-servisi": { base: 250, min: 150, max: 450 },

  // Bahçe ve Dış Mekan
  "bahce-bakimi": { base: 180, min: 100, max: 350 },
  "cim-bicme": { base: 100, min: 60, max: 180 },
  "agac-budama": { base: 250, min: 150, max: 450 },
  "kar-temizleme": { base: 120, min: 80, max: 220 },
  "bahce-tasarimi": { base: 800, min: 500, max: 1500 },

  // Nakliyat - Kanada fiyatları (yüksek)
  "evden-eve-nakliyat": { base: 1200, min: 800, max: 2000 }, // 1-2 yatak odalı ev
  "sehirler-arasi-nakliyat": { base: 1800, min: 1200, max: 3000 },
  "ev-tasima": { base: 1500, min: 1000, max: 2500 },
  "ofis-tasima": { base: 2000, min: 1500, max: 3500 },
  "esya-tasima": { base: 250, min: 150, max: 500 },
  "kucuk-nakliyat": { base: 180, min: 100, max: 350 },

  // Özel Ders - Kanada fiyatları
  "matematik-dersi": { base: 65, min: 50, max: 100 }, // Saatlik $50-80 CAD
  "ingilizce-ozel-ders": { base: 60, min: 45, max: 90 },
  "ingilizce-dersi": { base: 60, min: 45, max: 90 },
  "matematik-ozel-ders": { base: 65, min: 50, max: 100 },
  "muzik-dersi": { base: 75, min: 60, max: 120 },
  "spor-egitimi": { base: 80, min: 60, max: 150 },

  // Organizasyon Hizmetleri - Kanada fiyatları
  "abiye-dikimi": { base: 350, min: 200, max: 600 },
  "acilis-organizasyonu": { base: 2500, min: 1500, max: 5000 },
  "butik-pasta": { base: 180, min: 120, max: 300 },
  "cicekci": { base: 120, min: 80, max: 250 },
  "dansci-kiralama": { base: 400, min: 250, max: 800 },
  "davet-catering": { base: 450, min: 300, max: 800 }, // Kişi başı $30-50 CAD
  "dini-nikah-kiyma": { base: 300, min: 200, max: 500 },
  "dj": { base: 600, min: 400, max: 1200 },
  "dogum-gunu-animator": { base: 250, min: 150, max: 450 },
  "dogum-gunu-catering": { base: 350, min: 250, max: 600 },
  "dogum-gunu-mekanlari": { base: 800, min: 500, max: 1500 },
  "dogum-gunu-pastasi": { base: 120, min: 80, max: 250 },
  "dugun-catering": { base: 4500, min: 3000, max: 8000 }, // 50-100 kişi
  "dugun-organizasyon": { base: 5000, min: 3500, max: 10000 },
  "dugun-orkestrasi": { base: 1200, min: 800, max: 2000 },
  "dugun-salonu": { base: 3000, min: 2000, max: 6000 },
  "evde-nisan-organizasyonu": { base: 2000, min: 1500, max: 4000 },
  "evlilik-teklifi-organizasyon": { base: 800, min: 500, max: 1500 },
  "fasil-ekibi": { base: 800, min: 500, max: 1500 },
  "gelin-arabasi-kiralama": { base: 400, min: 250, max: 800 },
  "gelin-arabasi-susleme": { base: 150, min: 100, max: 300 },
  "gelinlik-dikimi": { base: 800, min: 500, max: 1500 },
  "hastane-odasi-susleme": { base: 200, min: 120, max: 400 },
  "imam-nikahi-kiyma": { base: 300, min: 200, max: 500 },
  "kemanci-kiralama": { base: 500, min: 300, max: 1000 },
  "kokteyl-catering": { base: 2500, min: 1500, max: 5000 },
  "nisan-mekanlari": { base: 1500, min: 1000, max: 3000 },
  "nisan-organizasyon": { base: 3000, min: 2000, max: 6000 },
  "nisan-pastasi": { base: 200, min: 120, max: 400 },
  "oyun-ablası": { base: 180, min: 120, max: 300 }, // Saatlik
  "palyaço": { base: 250, min: 150, max: 450 },
  "plastik-masa-sandalye-kiralama": { base: 300, min: 200, max: 600 },
  "ses-sistemi-kiralama": { base: 400, min: 250, max: 800 },
  "tabldot-yemek": { base: 180, min: 120, max: 300 },
  "yas-pasta": { base: 150, min: 100, max: 280 },
  "yat-kiralama": { base: 1500, min: 1000, max: 3000 },
  "fotografci": { base: 800, min: 500, max: 2000 }, // Saatlik veya paket

  // Genel (fallback)
  default: { base: 250, min: 150, max: 450 },
};

// Eyalet bazlı fiyat çarpanları (2024-2025 Kanada yaşam maliyeti verilerine göre)
// Büyük şehirler (Toronto, Vancouver, Montreal) daha pahalı
const PROVINCE_MULTIPLIERS: Record<string, number> = {
  "Ontario": 1.15, // Toronto (en pahalı şehirlerden biri)
  "Quebec": 1.05, // Montreal (Toronto'dan biraz daha ucuz)
  "British Columbia": 1.20, // Vancouver (en pahalı şehir)
  "Alberta": 1.0, // Calgary, Edmonton (orta seviye)
  "Manitoba": 0.95, // Winnipeg
  "Saskatchewan": 0.90, // Regina, Saskatoon
  "Nova Scotia": 0.95, // Halifax
  "New Brunswick": 0.90, // Fredericton, Moncton
  "Newfoundland and Labrador": 0.95, // St. John's
  "Prince Edward Island": 0.95, // Charlottetown
  "Northwest Territories": 1.25, // Uzak bölge, daha pahalı (ulaşım zorluğu)
  "Yukon": 1.25, // Whitehorse
  "Nunavut": 1.35, // En pahalı (en uzak bölge)
};

async function main() {
  console.log("Service prices seed başlatılıyor...");

  // Tüm aktif job servislerini al
  const jobServices = await prisma.jobService.findMany({
    where: { isPublished: true },
    select: { slug: true, name: true },
  });

  // Tüm aktif servisleri de al (Service tablosu)
  const services = await prisma.service.findMany({
    where: { isActive: true },
    select: { slug: true, title: true },
  });

  // Tüm slug'ları birleştir (unique)
  const allServiceSlugs = new Map<string, string>();
  
  for (const jobService of jobServices) {
    if (jobService.slug) {
      allServiceSlugs.set(jobService.slug, jobService.name || jobService.slug);
    }
  }
  
  for (const service of services) {
    if (service.slug) {
      allServiceSlugs.set(service.slug, service.title || service.slug);
    }
  }

  if (allServiceSlugs.size === 0) {
    console.warn("Hiç service bulunamadı. Önce services seed edin.");
    return;
  }

  let created = 0;
  let updated = 0;

  for (const [serviceSlug, serviceName] of allServiceSlugs.entries()) {

    // Hizmet için fiyat bilgisini bul
    const priceInfo = SERVICE_PRICES[serviceSlug] || SERVICE_PRICES.default;

    for (const province of PROVINCES) {
      // Eyalet çarpanını uygula
      const multiplier = PROVINCE_MULTIPLIERS[province] || 1.0;
      const basePrice = Math.round(priceInfo.base * multiplier);
      const minPrice = Math.round(priceInfo.min * multiplier);
      const maxPrice = Math.round(priceInfo.max * multiplier);

      try {
        const existing = await prisma.servicePriceByProvince.findUnique({
          where: {
            serviceSlug_province: {
              serviceSlug,
              province,
            },
          },
        });

        if (existing) {
          await prisma.servicePriceByProvince.update({
            where: {
              serviceSlug_province: {
                serviceSlug,
                province,
              },
            },
            data: {
              basePrice: new Prisma.Decimal(basePrice),
              minPrice: new Prisma.Decimal(minPrice),
              maxPrice: new Prisma.Decimal(maxPrice),
              isActive: true,
            },
          });
          updated++;
        } else {
          await prisma.servicePriceByProvince.create({
            data: {
              serviceSlug,
              province,
              basePrice: new Prisma.Decimal(basePrice),
              minPrice: new Prisma.Decimal(minPrice),
              maxPrice: new Prisma.Decimal(maxPrice),
              currency: "CAD",
              isActive: true,
            },
          });
          created++;
        }
      } catch (error) {
        console.error(`Hata: ${serviceSlug} - ${province}`, error);
      }
    }
  }

  console.log(`✅ ${created} yeni fiyat kaydı oluşturuldu`);
  console.log(`✅ ${updated} fiyat kaydı güncellendi`);
  console.log(`✅ Toplam ${allServiceSlugs.size * PROVINCES.length} fiyat kaydı işlendi`);
}

main()
  .catch((error) => {
    console.error("Seed hatası:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

