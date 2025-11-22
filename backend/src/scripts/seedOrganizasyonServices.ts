import { Prisma } from "@prisma/client";
import { prisma } from "../core/prisma";
import { SERVICE_SCHEMA_BY_SLUG } from "../modules/services/serviceSchema.data";

const SERVICE_NAMES = [
  "Abiye Dikimi",
  "Açılış Organizasyonu",
  "Butik Pasta",
  "Catering",
  "Çiçekçi",
  "Danscı Kiralama",
  "Davet Catering",
  "Dini Nikah Kıyma",
  "DJ",
  "Doğum Günü Animatör",
  "Doğum Günü Catering",
  "Doğum Günü Mekanları",
  "Doğum Günü Organizasyonu",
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
  "Organizasyon",
  "Oyun Ablası",
  "Palyaço",
  "Plastik Masa Sandalye Kiralama",
  "Ses Sistemi Kiralama",
  "Tabldot Yemek",
  "Yaş Pasta",
  "Yat Kiralama",
];

function slugify(value: string) {
  return value
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .toLocaleLowerCase("tr-TR")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\\s-]/g, "")
    .replace(/\\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  const category = await prisma.serviceCategory.findFirst({
    where: { slug: "organizasyon" },
  });

  if (!category) {
    throw new Error('Kategori "organizasyon" bulunamadı.');
  }

  let created = 0;
  let updated = 0;

  for (const [index, name] of SERVICE_NAMES.entries()) {
    const slug = slugify(name);
    const schema = SERVICE_SCHEMA_BY_SLUG[slug] ?? [];
    const schemaJson = schema.length ? (schema as unknown as Prisma.InputJsonValue) : Prisma.JsonNull;

    const existing = await prisma.service.findFirst({
      where: {
        OR: [{ slug }, { title: name }],
      },
    });

    if (existing) {
      await prisma.service.update({
        where: { id: existing.id },
        data: {
          slug,
          title: name,
          categoryId: category.id,
          description: existing.description ?? null,
          isActive: true,
          sortOrder: index + 1,
          fieldsSchema: schemaJson,
        },
      });
      updated += 1;
    } else {
      await prisma.service.create({
        data: {
          slug,
          title: name,
          categoryId: category.id,
          description: null,
          isActive: true,
          sortOrder: index + 1,
          fieldsSchema: schemaJson,
        },
      });
      created += 1;
    }
  }

  console.log(`Organizasyon hizmetleri senkronize edildi. Yeni: ${created}, Güncellenen: ${updated}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


