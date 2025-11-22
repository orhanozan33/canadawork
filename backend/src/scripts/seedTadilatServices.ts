import { Prisma } from "@prisma/client";
import { prisma } from "../core/prisma";
import { SERVICE_SCHEMA_BY_SLUG } from "../modules/services/serviceSchema.data";

const SERVICE_NAMES = [
  "3D Mimari Modelleme",
  "Ağaç Budama",
  "Ahşap Ev Yapımı",
  "Alçıpan Asma Tavan",
  "Alçıpan Bölme Duvar",
  "Alçıpan Duvar Yapımı",
  "Alçıpan Oda Yapımı",
  "Alçıpan TV Ünitesi",
  "Alçı Ustası",
  "Alüminyum Asma Tavan",
  "Alüminyum Balkon Korkuluk",
  "Alüminyum Cam Balkon",
  "Alüminyum Merdiven Korkuluğu",
  "Asma Tavan",
  "Bahçe Bakımı",
  "Bahçe Çapalama",
  "Bahçe Çiti",
  "Bahçe Çit Teli",
  "Bahçe Düzenleme",
  "Bahçe Peyzaj",
  "Bahçe Temizliği",
  "Bahçıvan",
  "Balkon Filesi",
  "Balkon Kapatma",
  "Balkon Kedi Filesi",
  "Banyo Dolabı Yapımı",
  "Banyo Fayans Döşeme",
  "Banyo Tadilat",
  "Banyo Yenileme",
  "Betonarme Ev Yapımı",
  "Beton Bahçe Duvarı",
  "Beton Döküm",
  "Bina Güçlendirme",
  "Boya Badana",
  "Bungalov Ev Yapımı",
  "Cam Balkon",
  "Cam Teras Kapatma",
  "Çatı İzolasyon",
  "Çatı Oluk Temizleme",
  "Çatı Su Yalıtımı",
  "Çatı Tadilatı",
  "Çatı Tamiri",
  "Çatı Ustası",
  "Çelik Çatı",
  "Çelik Ev Yapımı",
  "Çelik Kapı",
  "Daire Boyama",
  "Daire Su Tesisatı Döşeme",
  "Demir Doğrama",
  "Demir Merdiven Yapımı",
  "Demir Pencere Korkuluk",
  "Desenli Bahçe Duvarı",
  "Duvar Dekorasyonu",
  "Duvar Kağıdı Döşeme",
  "Duvar Örme",
  "Duşakabin",
  "Duşakabin Camı",
  "Duşakabin Montajı",
  "Epoksi Zemin Kaplama",
  "Ev Dekorasyon",
  "Ev Tadilat",
  "Ferforje Balkon Korkuluğu",
  "Ferforje Merdiven Korkuluğu",
  "Fayans Ustası",
  "Ferforje Kapı",
  "Gergi Tavan",
  "Gölgelik Yapımı",
  "Hazır Beton",
  "İç Mimar",
  "İç Mekan Tasarımı",
  "Isı Yalıtım",
  "Katlanır Cam Balkon",
  "Kepenk",
  "Korkuluk",
  "Köşe Süpürgelik",
  "Kule Vinç Kiralama",
  "Küvet Montaj",
  "Lambiri Kaplama",
  "Laminat Parke",
  "Mantolama",
  "Metal Asma Tavan",
  "Mezar Yapımı",
  "Mutfak Dolabı",
  "Mutfak Dolabı Boyama",
  "Mutfak Dolabı Kapak Değişimi",
  "Mutfak Dekorasyon",
  "Mutfak Fayans Döşeme",
  "Mutfak Yapımı",
  "Parke Döşeme",
  "Peyzaj Mimarı",
  "Pimapen",
  "Prefabrik Ev Yapımı",
  "Prefabrik Ofis",
  "Proje Çizim",
  "Seramik Ustası",
  "Şömine Yapımı",
  "Sineklik",
  "Sıva Ustası",
  "Tadilat",
  "Tadilat Danışmanlığı",
  "Tamir Hizmetleri",
  "Teras Kapama",
  "Teras Kapatma",
  "Tüm Ev Tadilatı",
  "Yalıtım",
  "Yer Fayans Döşeme",
  "Zemin Etüdü",
  "Zemin Kaplama",
  "Zemin Onarım",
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
    where: { slug: "tadilat" },
  });

  if (!category) {
    throw new Error('Kategori "tadilat" bulunamadı.');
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

  console.log(`Tadilat hizmetleri senkronize edildi. Yeni: ${created}, Güncellenen: ${updated}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


