import { prisma } from "../core/prisma";
import { Prisma } from "@prisma/client";

async function main() {
  const now = new Date();
  const offerings: Array<{
    slug: string;
    title: string;
    group?: "TEMIZLIK" | "TADILAT" | "NAKLIYAT" | "TAMIR" | "OZEL_DERS" | "ORGANIZASYON" | "DIGER";
    detailUrl?: string | null;
    notes?: string | null;
    order?: number;
  }> = [
    { slug: "ev-temizligi", title: "Ev Temizliği", group: "TEMIZLIK", detailUrl: "https://canadawork.com/ev-temizligi", order: 10 },
    { slug: "insaat-sonrasi-temizlik", title: "İnşaat Sonrası Temizlik", group: "TEMIZLIK", detailUrl: "https://canadawork.com/insaat-sonrasi", order: 20 },
    { slug: "koltuk-yikama", title: "Koltuk Yıkama", group: "TEMIZLIK", detailUrl: "https://canadawork.com/koltuk-yikama", order: 30 },

    { slug: "boya-badana", title: "Boya Badana", group: "TADILAT", detailUrl: "https://canadawork.com/boya-badana", order: 10 },
    { slug: "mutfak-tadilat", title: "Mutfak Tadilatı", group: "TADILAT", order: 20 },
    { slug: "banyo-tadilat", title: "Banyo Tadilatı", group: "TADILAT", order: 30 },

    { slug: "evden-eve-nakliyat", title: "Evden Eve Nakliyat", group: "NAKLIYAT", order: 10 },
    { slug: "sehirler-arasi-nakliyat", title: "Şehirler Arası Nakliyat", group: "NAKLIYAT", order: 20 },

    { slug: "elektrikci", title: "Elektrikçi", group: "TAMIR", order: 10 },
    { slug: "tesisatci", title: "Tesisatçı", group: "TAMIR", order: 20 },
    { slug: "kombi-servisi", title: "Kombi Servisi", group: "TAMIR", order: 30 },

    { slug: "ingilizce-ozel-ders", title: "İngilizce Özel Ders", group: "OZEL_DERS", order: 10 },
    { slug: "matematik-ozel-ders", title: "Matematik Özel Ders", group: "OZEL_DERS", order: 20 },

    // Organizasyon hizmetleri
    { slug: "abiye-dikimi", title: "Abiye Dikimi", group: "ORGANIZASYON", order: 10 },
    { slug: "acilis-organizasyonu", title: "Açılış Organizasyonu", group: "ORGANIZASYON", order: 20 },
    { slug: "butik-pasta", title: "Butik Pasta", group: "ORGANIZASYON", order: 30 },
    { slug: "cicekci", title: "Çiçekçi", group: "ORGANIZASYON", order: 40 },
    { slug: "dansci-kiralama", title: "Danscı Kiralama", group: "ORGANIZASYON", order: 50 },
    { slug: "davet-catering", title: "Davet Catering", group: "ORGANIZASYON", order: 60 },
    { slug: "dini-nikah-kiyma", title: "Dini Nikah Kıyma", group: "ORGANIZASYON", order: 70 },
    { slug: "dj", title: "DJ", group: "ORGANIZASYON", order: 80 },
    { slug: "dogum-gunu-animator", title: "Doğum Günü Animatör", group: "ORGANIZASYON", order: 90 },
    { slug: "dogum-gunu-catering", title: "Doğum Günü Catering", group: "ORGANIZASYON", order: 100 },
    { slug: "dogum-gunu-mekanlari", title: "Doğum Günü Mekanları", group: "ORGANIZASYON", order: 110 },
    { slug: "dogum-gunu-pastasi", title: "Doğum Günü Pastası", group: "ORGANIZASYON", order: 120 },
    { slug: "dugun-catering", title: "Düğün Catering", group: "ORGANIZASYON", order: 130 },
    { slug: "dugun-organizasyon", title: "Düğün Organizasyon", group: "ORGANIZASYON", order: 140 },
    { slug: "dugun-orkestrasi", title: "Düğün Orkestrası", group: "ORGANIZASYON", order: 150 },
    { slug: "dugun-salonu", title: "Düğün Salonu", group: "ORGANIZASYON", order: 160 },
    { slug: "evde-nisan-organizasyonu", title: "Evde Nişan Organizasyonu", group: "ORGANIZASYON", order: 170 },
    { slug: "evlilik-teklifi-organizasyon", title: "Evlilik Teklifi Organizasyon", group: "ORGANIZASYON", order: 180 },
    { slug: "fasil-ekibi", title: "Fasıl Ekibi", group: "ORGANIZASYON", order: 190 },
    { slug: "gelin-arabasi-kiralama", title: "Gelin Arabası Kiralama", group: "ORGANIZASYON", order: 200 },
    { slug: "gelin-arabasi-susleme", title: "Gelin Arabası Süsleme", group: "ORGANIZASYON", order: 210 },
    { slug: "gelinlik-dikimi", title: "Gelinlik Dikimi", group: "ORGANIZASYON", order: 220 },
    { slug: "hastane-odasi-susleme", title: "Hastane Odası Süsleme", group: "ORGANIZASYON", order: 230 },
    { slug: "imam-nikahi-kiyma", title: "İmam Nikahı Kıyma", group: "ORGANIZASYON", order: 240 },
    { slug: "kemanci-kiralama", title: "Kemancı Kiralama", group: "ORGANIZASYON", order: 250 },
    { slug: "kokteyl-catering", title: "Kokteyl Catering", group: "ORGANIZASYON", order: 260 },
    { slug: "nisan-mekanlari", title: "Nişan Mekanları", group: "ORGANIZASYON", order: 270 },
    { slug: "nisan-organizasyon", title: "Nişan Organizasyon", group: "ORGANIZASYON", order: 280 },
    { slug: "nisan-pastasi", title: "Nişan Pastası", group: "ORGANIZASYON", order: 290 },
    { slug: "oyun-ablası", title: "Oyun Ablası", group: "ORGANIZASYON", order: 300 },
    { slug: "palyaço", title: "Palyaço", group: "ORGANIZASYON", order: 310 },
    { slug: "plastik-masa-sandalye-kiralama", title: "Plastik Masa Sandalye Kiralama", group: "ORGANIZASYON", order: 320 },
    { slug: "ses-sistemi-kiralama", title: "Ses Sistemi Kiralama", group: "ORGANIZASYON", order: 330 },
    { slug: "tabldot-yemek", title: "Tabldot Yemek", group: "ORGANIZASYON", order: 340 },
    { slug: "yas-pasta", title: "Yaş Pasta", group: "ORGANIZASYON", order: 350 },
    { slug: "yat-kiralama", title: "Yat Kiralama", group: "ORGANIZASYON", order: 360 },
    { slug: "fotografci", title: "Fotoğrafçı", group: "ORGANIZASYON", order: 370 },
  ];

  for (const o of offerings) {
    await prisma.serviceOffering.upsert({
      where: { slug: o.slug },
      update: {
        title: o.title,
        categoryGroup: o.group as any,
        detailUrl: o.detailUrl ?? null,
        notes: o.notes ?? null,
        sortOrder: o.order ?? 100,
        updatedAt: now,
      },
      create: {
        slug: o.slug,
        title: o.title,
        categoryGroup: o.group as any,
        detailUrl: o.detailUrl ?? null,
        notes: o.notes ?? null,
        sortOrder: o.order ?? 100,
      },
    });
    // eslint-disable-next-line no-console
    console.log(`✔ Offering: ${o.title}`);
  }

  // Optionally set some example prices
  const prices = [
    { serviceSlug: "ev-temizligi", province: "Ontario", basePrice: 150 },
    { serviceSlug: "boya-badana", province: "Ontario", basePrice: 500 },
    { serviceSlug: "evden-eve-nakliyat", province: "Ontario", basePrice: 1200 },
  ];
  for (const p of prices) {
    await prisma.servicePriceByProvince.upsert({
      where: { serviceSlug_province: { serviceSlug: p.serviceSlug, province: p.province } },
      update: { basePrice: new Prisma.Decimal(p.basePrice) },
      create: {
        serviceSlug: p.serviceSlug,
        province: p.province,
        basePrice: new Prisma.Decimal(p.basePrice),
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

