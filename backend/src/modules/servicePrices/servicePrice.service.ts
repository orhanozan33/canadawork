import { Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";

export async function getEstimatedPrice(params: {
  serviceSlug: string;
  province: string;
  fields?: Record<string, unknown>;
}) {
  const { serviceSlug, province, fields } = params;

  // Kullanıcıların verdiği fiyatları kullanarak ortalama hesapla
  // QuoteRequest'lerden ve Offer'lerden ortalama fiyat al
  let quoteRequests: Array<{ offerPrice: unknown; address: unknown }> = [];
  let offers: Array<{ amount: unknown }> = [];
  
  try {
    // QuoteRequest'lerden fiyat al
    // Önce basit sorgu ile deneyelim (sadece offerPrice ve address)
    quoteRequests = await prisma.quoteRequest.findMany({
      where: {
        offerPrice: {
          not: null,
        },
        status: {
          in: ["ACCEPTED", "COMPLETED", "PENDING"],
        },
      },
      select: {
        offerPrice: true,
        address: true,
        service: {
          select: {
            slug: true,
          },
        },
        serviceRequest: {
          select: {
            service: {
              select: {
                slug: true,
              },
            },
          },
        },
      },
      take: 200,
      orderBy: {
        createdAt: "desc",
      },
    });
    
    // Frontend'de serviceSlug'a göre filtrele
    quoteRequests = quoteRequests.filter((qr) => {
      const serviceSlugMatch = qr.service?.slug === serviceSlug || 
                               qr.serviceRequest?.service?.slug === serviceSlug;
      return serviceSlugMatch;
    });
    
    console.log(`[getEstimatedPrice] Found ${quoteRequests.length} quoteRequests for serviceSlug ${serviceSlug}`);
  } catch (error) {
    console.warn(`[getEstimatedPrice] Error fetching quoteRequests (continuing without user prices):`, error instanceof Error ? error.message : String(error));
    if (error instanceof Error) {
      console.warn(`[getEstimatedPrice] Error stack:`, error.stack);
    }
    // Devam et, quoteRequests boş kalacak
    quoteRequests = [];
  }

  // Province'e göre filtrele (address JSON içinde)
  const filteredQuoteRequests = quoteRequests.filter((qr) => {
    if (!qr.address || typeof qr.address !== "object") return false;
    const addr = qr.address as Record<string, unknown>;
    return addr.province === province;
  });
  console.log(`[getEstimatedPrice] Filtered ${filteredQuoteRequests.length} quoteRequests for province ${province}`);

  try {
    // Offer'lerden de fiyat al
    // ServiceRequest'te service relation Service'e bağlı
    offers = await prisma.offer.findMany({
      where: {
        request: {
          service: {
            slug: serviceSlug,
          },
          status: {
            in: ["PUBLISHED", "CLOSED"],
          },
          // Province bilgisi ServiceRequest'te yok, city/district var
          // Bu yüzden province filtrelemesi yapamıyoruz
          // Tüm offer'leri alıp province filtrelemesi yapamayız
        },
        status: {
          in: ["APPROVED", "SUBMITTED"],
        },
      },
      select: {
        amount: true,
        request: {
          select: {
            city: true,
            district: true,
          },
        },
      },
      take: 200,
      orderBy: {
        submittedAt: "desc",
      },
    });
    console.log(`[getEstimatedPrice] Found ${offers.length} offers (province filtering not available for offers)`);
  } catch (error) {
    console.warn(`[getEstimatedPrice] Error fetching offers (continuing without user prices):`, error instanceof Error ? error.message : String(error));
    // Devam et, offers boş kalacak
  }
  
  // Offer'ler için province filtrelemesi yapamıyoruz çünkü ServiceRequest'te province field'ı yok
  // Sadece QuoteRequest fiyatlarını province'e göre kullanacağız

  // Kullanıcı fiyatlarından ortalama hesapla
  let userAveragePrice: number | undefined;
  const allUserPrices: number[] = [];
  
  // QuoteRequest fiyatlarını ekle (province'e göre filtrelenmiş)
  filteredQuoteRequests.forEach((qr) => {
    if (qr.offerPrice !== null) {
      allUserPrices.push(Number(qr.offerPrice));
    }
  });
  
  // Offer fiyatlarını ekle
  offers.forEach((offer) => {
    allUserPrices.push(Number(offer.amount));
  });
  
  if (allUserPrices.length > 0) {
    const total = allUserPrices.reduce((sum, price) => sum + price, 0);
    userAveragePrice = total / allUserPrices.length;
  }

  // Önce eyalet ve hizmet bazlı fiyatı bul
  console.log(`[getEstimatedPrice] Looking for price: serviceSlug=${serviceSlug}, province=${province}`);
  const priceRecord = await prisma.servicePriceByProvince.findFirst({
    where: {
      serviceSlug,
      province,
      isActive: true,
    },
  });

  console.log(`[getEstimatedPrice] Price record found:`, priceRecord ? {
    basePrice: Number(priceRecord.basePrice),
    minPrice: priceRecord.minPrice ? Number(priceRecord.minPrice) : null,
    maxPrice: priceRecord.maxPrice ? Number(priceRecord.maxPrice) : null,
  } : "NOT FOUND");

  let basePrice: number | undefined;
  let minPrice: number | undefined;
  let maxPrice: number | undefined;

  if (priceRecord) {
    basePrice = Number(priceRecord.basePrice);
    minPrice = priceRecord.minPrice ? Number(priceRecord.minPrice) : undefined;
    maxPrice = priceRecord.maxPrice ? Number(priceRecord.maxPrice) : undefined;
    console.log(`[getEstimatedPrice] Using price record: base=${basePrice}, min=${minPrice}, max=${maxPrice}`);
    
    // Kullanıcı fiyatları varsa, bunları da hesaba kat (weighted average)
    if (userAveragePrice !== undefined) {
      // %70 sistem fiyatı, %30 kullanıcı ortalaması (en az 5 kullanıcı fiyatı varsa)
      if (allUserPrices.length >= 5) {
        basePrice = basePrice * 0.7 + userAveragePrice * 0.3;
        if (minPrice !== undefined) {
          minPrice = minPrice * 0.7 + userAveragePrice * 0.85 * 0.3; // Kullanıcı ortalamasından %15 düşük
        }
        if (maxPrice !== undefined) {
          maxPrice = maxPrice * 0.7 + userAveragePrice * 1.15 * 0.3; // Kullanıcı ortalamasından %15 yüksek
        }
      }
    }
  } else {
    console.log(`[getEstimatedPrice] No price record found, trying fallback sources`);
    
    // Province bazlı çarpanları tanımla (seed script'i ile aynı)
    const PROVINCE_MULTIPLIERS: Record<string, number> = {
      "Ontario": 1.15,
      "Quebec": 1.05,
      "British Columbia": 1.20,
      "Alberta": 1.0,
      "Manitoba": 0.95,
      "Saskatchewan": 0.90,
      "Nova Scotia": 0.95,
      "New Brunswick": 0.90,
      "Newfoundland and Labrador": 0.95,
      "Prince Edward Island": 0.95,
      "Northwest Territories": 1.25,
      "Yukon": 1.25,
      "Nunavut": 1.35,
    };
    
    const provinceMultiplier = PROVINCE_MULTIPLIERS[province] || 1.0;
    console.log(`[getEstimatedPrice] Province multiplier for ${province}: ${provinceMultiplier}`);
    
    // Fallback: ServiceOffering veya Service'ten estimated cost bilgisini al
    const serviceOffering = await prisma.serviceOffering.findFirst({
      where: {
        slug: serviceSlug,
        isActive: true,
      },
      select: {
        estimatedCostMinCad: true,
        estimatedCostMaxCad: true,
      },
    });

    if (serviceOffering) {
      if (serviceOffering.estimatedCostMinCad !== null && serviceOffering.estimatedCostMaxCad !== null) {
        minPrice = Number(serviceOffering.estimatedCostMinCad) * provinceMultiplier;
        maxPrice = Number(serviceOffering.estimatedCostMaxCad) * provinceMultiplier;
        basePrice = (minPrice + maxPrice) / 2;
        console.log(`[getEstimatedPrice] Using ServiceOffering fallback with multiplier: base=${basePrice}, min=${minPrice}, max=${maxPrice}`);
      } else if (serviceOffering.estimatedCostMinCad !== null) {
        basePrice = Number(serviceOffering.estimatedCostMinCad) * provinceMultiplier;
        console.log(`[getEstimatedPrice] Using ServiceOffering fallback (min only) with multiplier: base=${basePrice}`);
      } else if (serviceOffering.estimatedCostMaxCad !== null) {
        basePrice = Number(serviceOffering.estimatedCostMaxCad) * provinceMultiplier;
        console.log(`[getEstimatedPrice] Using ServiceOffering fallback (max only) with multiplier: base=${basePrice}`);
      }
    }

    // Eğer hala fiyat bulunamadıysa, Service modelinden bak
    if (basePrice === undefined && minPrice === undefined && maxPrice === undefined) {
      const service = await prisma.service.findFirst({
        where: {
          slug: serviceSlug,
          isActive: true,
        },
        select: {
          estimatedCostMinCad: true,
          estimatedCostMaxCad: true,
          cost: true,
        },
      });

      if (service) {
        if (service.estimatedCostMinCad !== null && service.estimatedCostMaxCad !== null) {
          minPrice = Number(service.estimatedCostMinCad) * provinceMultiplier;
          maxPrice = Number(service.estimatedCostMaxCad) * provinceMultiplier;
          basePrice = (minPrice + maxPrice) / 2;
          console.log(`[getEstimatedPrice] Using Service fallback with multiplier: base=${basePrice}, min=${minPrice}, max=${maxPrice}`);
        } else if (service.estimatedCostMinCad !== null) {
          basePrice = Number(service.estimatedCostMinCad) * provinceMultiplier;
          console.log(`[getEstimatedPrice] Using Service fallback (min only) with multiplier: base=${basePrice}`);
        } else if (service.estimatedCostMaxCad !== null) {
          basePrice = Number(service.estimatedCostMaxCad) * provinceMultiplier;
          console.log(`[getEstimatedPrice] Using Service fallback (max only) with multiplier: base=${basePrice}`);
        } else if (service.cost !== null) {
          basePrice = Number(service.cost) * provinceMultiplier;
          console.log(`[getEstimatedPrice] Using Service fallback (cost) with multiplier: base=${basePrice}`);
        }
      }
    }
  }

  // Eğer hiç fiyat yoksa ama kullanıcı fiyatları varsa, onları kullan
  if (basePrice === undefined && minPrice === undefined && maxPrice === undefined) {
    if (userAveragePrice !== undefined && allUserPrices.length >= 3) {
      // En az 3 kullanıcı fiyatı varsa, bunları kullan
      basePrice = userAveragePrice;
      minPrice = userAveragePrice * 0.85;
      maxPrice = userAveragePrice * 1.15;
    } else {
      return null;
    }
  }

  // Eğer priceRecord yoksa ama basePrice varsa, min/max belirlenmemişse tahmin et
  if (!priceRecord && basePrice !== undefined) {
    // Fallback fiyatlar için min/max belirlenmemişse, basePrice'a göre tahmin et
    if (minPrice === undefined && maxPrice === undefined) {
      minPrice = basePrice * 0.8;
      maxPrice = basePrice * 1.2;
      console.log(`[getEstimatedPrice] Estimated min/max from base price: min=${minPrice}, max=${maxPrice}`);
    }
    
    // Kullanıcı fiyatları varsa ve yeterli sayıda ise, bunları da hesaba kat
    if (userAveragePrice !== undefined && allUserPrices.length >= 5) {
      const oldBasePrice = basePrice;
      basePrice = basePrice * 0.6 + userAveragePrice * 0.4;
      if (minPrice !== undefined) {
        minPrice = minPrice * 0.6 + userAveragePrice * 0.85 * 0.4;
      }
      if (maxPrice !== undefined) {
        maxPrice = maxPrice * 0.6 + userAveragePrice * 1.15 * 0.4;
      }
      console.log(`[getEstimatedPrice] Adjusted with user prices: base=${oldBasePrice} -> ${basePrice}`);
    }
  }

  // Field config varsa ve fields parametresi verilmişse, field bazlı fiyat hesapla
  const priceFieldConfig = priceRecord?.fieldConfig;
  if (fields && basePrice !== undefined) {
    try {
      let fieldConfig: Record<string, unknown> | null = null;
      
      // Önce priceRecord'dan fieldConfig'i al
      if (priceFieldConfig) {
        fieldConfig = priceFieldConfig as Record<string, unknown>;
      }
      
      // Her field için fiyat artışı hesapla
      Object.entries(fields).forEach(([key, value]) => {
        let additionalPrice: number | null = null;
        
        // Önce fieldConfig'ten kontrol et
        if (fieldConfig && fieldConfig[key]) {
          const fieldConfigValue = fieldConfig[key];
          if (fieldConfigValue && typeof fieldConfigValue === "object") {
            const config = fieldConfigValue as Record<string, unknown>;
            if (config.additionalPrice) {
              additionalPrice = Number(config.additionalPrice) || 0;
            }
          }
        }
        
        // Eğer fieldConfig'te yoksa, varsayılan fiyat eklemeleri kullan
        if (additionalPrice === null) {
          // Array değerler için (chips) - her seçim için $25-50 CAD
          if (Array.isArray(value) && value.length > 0) {
            additionalPrice = 30; // Ortalama $30 per chip
          }
          // Boolean değerler için (checkbox) - $40-80 CAD
          else if (typeof value === "boolean" && value) {
            additionalPrice = 50; // Ortalama $50 per checkbox
          }
          // Number değerler için - değerine göre (ör: oda sayısı, alan m²)
          else if (typeof value === "number" && value > 0) {
            // Alan (m²) veya sayı bazlı - her birim için küçük bir ekleme
            if (key.includes("area") || key.includes("m2") || key.includes("square")) {
              // Alan bazlı: her 10 m² için $10 ekle (max $100)
              additionalPrice = Math.min((value / 10) * 10, 100);
            } else if (key.includes("count") || key.includes("number") || key.includes("adet")) {
              // Sayı bazlı: her adet için $10 ekle (max $80)
              additionalPrice = Math.min(value * 10, 80);
            } else if (key.includes("floor") || key.includes("kat")) {
              // Kat sayısı: her kat için $20
              additionalPrice = value * 20;
            } else if (key.includes("room") || key.includes("oda")) {
              // Oda sayısı: her oda için $15
              additionalPrice = value * 15;
            } else {
              // Genel sayısal değerler: değere göre makul bir ekleme
              additionalPrice = Math.min(value * 5, 50);
            }
          }
          // String değerler için - seçenek bazlı eklemeler
          else if (typeof value === "string" && value.trim().length > 0) {
            // Özel seçenekler için farklı fiyatlar
            const lowerValue = value.toLowerCase();
            if (lowerValue.includes("yoğun") || lowerValue.includes("zor") || lowerValue.includes("difficult")) {
              additionalPrice = 80;
            } else if (lowerValue.includes("orta") || lowerValue.includes("medium")) {
              additionalPrice = 40;
            } else {
              additionalPrice = 30; // Varsayılan
            }
          }
        }
        
        // Hesaplanan ek fiyatı uygula
        if (additionalPrice !== null && additionalPrice > 0) {
          // Array değerler için: her seçim için ekle
          if (Array.isArray(value)) {
            basePrice = (basePrice || 0) + additionalPrice * value.length;
            if (minPrice !== undefined) minPrice += (additionalPrice * 0.8) * value.length;
            if (maxPrice !== undefined) maxPrice += (additionalPrice * 1.2) * value.length;
          } else {
            basePrice = (basePrice || 0) + additionalPrice;
            if (minPrice !== undefined) minPrice += additionalPrice * 0.8;
            if (maxPrice !== undefined) maxPrice += additionalPrice * 1.2;
          }
        }
      });
    } catch (error) {
      console.error("Error processing field config:", error);
      // Hata durumunda base price'ı kullan
    }
  }

  // Eğer basePrice undefined ise ama minPrice veya maxPrice varsa, basePrice'ı hesapla
  if (basePrice === undefined) {
    if (minPrice !== undefined && maxPrice !== undefined) {
      basePrice = (minPrice + maxPrice) / 2;
    } else if (minPrice !== undefined) {
      basePrice = minPrice;
    } else if (maxPrice !== undefined) {
      basePrice = maxPrice;
    }
  }

  // Eğer hala basePrice undefined ise, null döndür
  if (basePrice === undefined) {
    console.log(`[getEstimatedPrice] No price found for ${serviceSlug} in ${province}`);
    return null;
  }

  const finalPrice = {
    base: basePrice,
    min: minPrice,
    max: maxPrice,
  };
  
  console.log(`[getEstimatedPrice] ✅ Final price for ${serviceSlug} in ${province}:`, finalPrice);
  
  return finalPrice;
}

export async function createServicePriceByProvince(params: {
  serviceSlug: string;
  province: string;
  basePrice: number;
  minPrice?: number;
  maxPrice?: number;
  fieldConfig?: Record<string, unknown>;
}) {
  const { serviceSlug, province, basePrice, minPrice, maxPrice, fieldConfig } = params;

  return await prisma.servicePriceByProvince.upsert({
    where: {
      serviceSlug_province: {
        serviceSlug,
        province,
      },
    },
    create: {
      serviceSlug,
      province,
      basePrice: new Prisma.Decimal(basePrice),
      minPrice: minPrice !== undefined ? new Prisma.Decimal(minPrice) : null,
      maxPrice: maxPrice !== undefined ? new Prisma.Decimal(maxPrice) : null,
      fieldConfig: fieldConfig ? (fieldConfig as unknown) : null,
    },
    update: {
      basePrice: new Prisma.Decimal(basePrice),
      minPrice: minPrice !== undefined ? new Prisma.Decimal(minPrice) : null,
      maxPrice: maxPrice !== undefined ? new Prisma.Decimal(maxPrice) : null,
      fieldConfig: fieldConfig ? (fieldConfig as unknown) : null,
      isActive: true,
    },
  });
}

