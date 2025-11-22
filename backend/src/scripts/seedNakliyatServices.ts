import { Prisma } from "@prisma/client";
import { prisma } from "../core/prisma";
import { SERVICE_SCHEMA_BY_SLUG } from "../modules/services/serviceSchema.data";

const SERVICE_NAMES = [
  "Asansörlü Nakliyat",
  "Bulaşık Makinesi Taşıma",
  "Buzdolabı Taşıma",
  "Çamaşır Makinesi Taşıma",
  "Çöp Taşıma",
  "Depo Kiralama",
  "Eşya Depolama",
  "Eşya Taşıma",
  "Evden Eve Nakliyat",
  "Ev Eşyası Depolama",
  "Ev İçi Eşya Taşıma",
  "Ev Taşıma",
  "Havaalanı Transfer",
  "Kamyonet Kiralama",
  "Karavan Çekme",
  "Kısa Mesafe Nakliye",
  "Koli Taşıma",
  "Koltuk Taşıma",
  "Köpek Taşıma Gezdirme",
  "Kurye Çağır",
  "Minibüs Kiralama",
  "Minivan Nakliye",
  "Motorlu Kurye",
  "Nakliye",
  "Otobüs Kiralama",
  "Oto Çekici",
  "Özel Ambulans",
  "Özel Şoför",
  "Personel Servisi",
  "Pet Taksi",
  "Şehir İçi Nakliye",
  "Şehirler Arası Araç Taşıma",
  "Şehirler Arası Eşya Taşıma",
  "Şehirler Arası Motosiklet Taşıma",
  "Şehirler Arası Nakliye",
  "Şehirler Arası Taksi",
  "Şehirler Arası Yük Taşıma",
  "Şöförlü Araç Kiralama",
  "Şoförsüz Kiralık Kamyonet",
  "Tekne Taşıma",
  "Uluslararası Ev Taşıma",
  "Uluslararası Nakliyat",
  "Yatak Taşıma",
  "Yük Taşıma",
  "Yurtdışı Kargo",
  "Eyalet Dışına Ev Taşıma",
];

function slugify(value: string) {
  return value
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .toLocaleLowerCase("tr-TR")
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  const category = await prisma.serviceCategory.findFirst({
    where: { slug: "nakliyat" },
  });

  if (!category) {
    throw new Error('Kategori "nakliyat" bulunamadı.');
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

  console.log(`Nakliyat hizmetleri senkronize edildi. Yeni: ${created}, Güncellenen: ${updated}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


