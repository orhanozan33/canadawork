import { prisma } from "../core/prisma";
import { slugify } from "../utils/slug";

// categoryServiceData.ts'den alınan organizasyon hizmetleri listesi
const ORGANIZASYON_SERVICES = [
  "Abiye Dikimi",
  "Açılış Organizasyonu",
  "Butik Pasta",
  "Çiçekçi",
  "Danscı Kiralama",
  "Davet Catering",
  "Dini Nikah Kıyma",
  "DJ",
  "Doğum Günü Animatör",
  "Doğum Günü Catering",
  "Doğum Günü Mekanları",
  "Doğum Günü Pastası",
  "Düğün Catering",
  "Düğün Organizasyon",
  "Düğün Orkestrası",
  "Düğün Salonu",
  "Evde Nişan Organizasyonu",
  "Evlilik Teklifi Organizasyon",
  "Fasıl Ekibi",
  "Gelin Arabası Kiralama",
  "Gelin Arabası Süsleme",
  "Gelinlik Dikimi",
  "Hastane Odası Süsleme",
  "İmam Nikahı Kıyma",
  "Kemancı Kiralama",
  "Kokteyl Catering",
  "Nişan Mekanları",
  "Nişan Organizasyon",
  "Nişan Pastası",
  "Oyun Ablası",
  "Palyaço",
  "Plastik Masa Sandalye Kiralama",
  "Ses Sistemi Kiralama",
  "Tabldot Yemek",
  "Yaş Pasta",
  "Yat Kiralama",
];

async function main() {
  console.log("🔄 Organizasyon hizmetleri senkronize ediliyor...");

  // JobGroup'u bul veya oluştur
  const groupSlug = "organizasyon";
  let jobGroup = await prisma.jobGroup.findUnique({
    where: { slug: groupSlug },
  });

  if (!jobGroup) {
    jobGroup = await prisma.jobGroup.create({
      data: {
        slug: groupSlug,
        name: "Organizasyon",
        isActive: true,
      },
    });
    console.log(`✅ JobGroup oluşturuldu: ${jobGroup.name}`);
  } else {
    console.log(`✅ JobGroup bulundu: ${jobGroup.name}`);
  }

  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const serviceName of ORGANIZASYON_SERVICES) {
    const slug = slugify(serviceName);

    // Mevcut servisi kontrol et
    const existing = await prisma.jobService.findUnique({
      where: { slug },
    });

    if (existing) {
      // Eğer grup farklıysa güncelle
      if (existing.groupId !== jobGroup.id) {
        await prisma.jobService.update({
          where: { id: existing.id },
          data: {
            groupId: jobGroup.id,
            name: serviceName,
            isPublished: true,
          },
        });
        updated += 1;
        console.log(`  🔄 Güncellendi: ${serviceName}`);
      } else {
        skipped += 1;
        console.log(`  ⏭️  Zaten var: ${serviceName}`);
      }
    } else {
      // Yeni servis oluştur
      await prisma.jobService.create({
        data: {
          groupId: jobGroup.id,
          slug,
          name: serviceName,
          isPublished: true,
          // Varsayılan form şeması jobService.service.ts'deki generateDefaultFieldsSchema'dan gelecek
        },
      });
      created += 1;
      console.log(`  ✅ Oluşturuldu: ${serviceName}`);
    }
  }

  console.log("\n" + "=".repeat(60));
  console.log(`✅ Organizasyon hizmetleri senkronize edildi!`);
  console.log(`   📊 Yeni: ${created}`);
  console.log(`   🔄 Güncellenen: ${updated}`);
  console.log(`   ⏭️  Atlanan: ${skipped}`);
  console.log(`   📦 Toplam: ${ORGANIZASYON_SERVICES.length}`);
  console.log("=".repeat(60));
}

main()
  .catch((error) => {
    console.error("❌ Hata:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

