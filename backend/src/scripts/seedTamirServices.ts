import { Prisma } from "@prisma/client";
import { prisma } from "../core/prisma";
import { SERVICE_SCHEMA_BY_SLUG } from "../modules/services/serviceSchema.data";

const SERVICE_NAMES = [
  "Ahşap Kapı Montajı",
  "Ahşap Kapı Tamiri",
  "Güvenlik Kamera",
  "Alarm Sistemleri",
  "Su Sızması Tamiri",
  "Ankastre Ocak Mermer Kesimi",
  "Cep Telefonu Servis",
  "Asansör Bakım",
  "Avize Montaj",
  "Baza Tamiri",
  "Beyaz Eşya Servisi",
  "Bilgisayar Tamiri",
  "Bina Elektrik Tesisatı",
  "Bina Su Tesisatı",
  "Bulaşık Makinesi Tamiri",
  "Buzdolabı Gaz Dolumu",
  "Buzdolabı Motor Değişimi",
  "Buzdolabı Servisi",
  "Cama Menfez Açma",
  "Çamaşır Makinesi Kart Tamiri",
  "Çamaşır Makinesi Su Kaçırıyor",
  "Çamaşır Makinesi Tamiri",
  "Çanak Anten Kurulumu",
  "Çelik Kapı Kilit Değiştirme",
  "Çilingir Kapı Açma",
  "Daire Elektrik Tesisatı",
  "Diafon Sistemleri",
  "Dolap Kurulumu",
  "Dolap Montajı",
  "Dolap Sökme Takma",
  "Duşakabin Cam Değişimi",
  "Duşakabin Montajı",
  "Duşakabin Tamiri",
  "Duvara Raf Montajı",
  "Elektrikçi",
  "Elektrik Hattı Çekme",
  "Elektrikli Panjur Tamiri",
  "Elektrikli Süpürge Tamiri",
  "Elektrik Montaj",
  "Elektrik Proje Çizimi",
  "Elektrik Tamiri",
  "Elektrik Tesisatı",
  "Fan Temizliği ve Termal Macun Değişimi",
  "Fiber Kablo Çekimi",
  "Fırın Tamiri",
  "Gardrop Montajı",
  "Su Gider Açma",
  "Görüntülü Diafon",
  "Güvenlik Kamera Sistemleri",
  "Harddisk Veri Kurtarma",
  "Havalandırma Sistemleri",
  "IKEA Montaj",
  "İnşaat Elektrik Tesisatı",
  "İnternet Kablosu Çekme",
  "Kanalizasyon Açma",
  "Kapı Camı Değişimi",
  "Kapı Kilidi Değiştirme",
  "Laptop Tamiri",
  "Merkezi İklimlendirme",
  "Modem Kurulumu",
  "Notebook Tamiri",
  "Otomasyon Sistemleri",
  "PVC Kapı Tamiri",
  "Router Kurulumu",
  "Stor Perde Motor Tamiri",
  "Su Tesisatı Tamiri",
  "Tadilat",
  "Televizyon Kurulum",
  "Televizyon Tamiri",
  "Termosifon Montajı",
  "Termosifon Tamiri",
  "Tesisatçı",
  "Video Kamera Montajı",
  "WiFi Çekim Güçlendirici",
  "Zil Tesisatı",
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
    where: { slug: "tamir" },
  });

  if (!category) {
    throw new Error('Kategori "tamir" bulunamadı.');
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

  console.log(`Tamir hizmetleri senkronize edildi. Yeni: ${created}, Güncellenen: ${updated}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


