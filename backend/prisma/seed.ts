import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const jobGroups = [
    { slug: "temizlik", name: "Temizlik", orderNo: 1 },
    { slug: "tadilat", name: "Tadilat", orderNo: 2 },
    { slug: "nakliyat", name: "Nakliyat", orderNo: 3 },
    { slug: "tamir", name: "Tamir", orderNo: 4 },
    { slug: "ozel-ders", name: "Özel Ders", orderNo: 5 },
    { slug: "organizasyon", name: "Organizasyon", orderNo: 6 },
    { slug: "diger", name: "İş İlanları", orderNo: 7 },
  ];

  for (const group of jobGroups) {
    await prisma.jobGroup.upsert({
      where: { slug: group.slug },
      update: {
        name: group.name,
        orderNo: group.orderNo,
        isActive: true,
      },
      create: {
        slug: group.slug,
        name: group.name,
        orderNo: group.orderNo,
        description: group.description ?? null,
      },
    });
  }

  const temizlikGroup = await prisma.jobGroup.findUnique({ where: { slug: "temizlik" } });
  const nakliyatGroup = await prisma.jobGroup.findUnique({ where: { slug: "nakliyat" } });

  if (temizlikGroup) {
    await prisma.jobService.upsert({
      where: { slug: "ev-temizligi" },
      update: {
        name: "Ev Temizliği",
        fieldsSchema: [
          { key: "measureMode", label: "Alan Tipi", type: "select", options: ["Oda + Banyo", "Metrekare"], required: true },
          { key: "roomCount", label: "Oda Sayısı", type: "number", min: 1, showIf: { key: "measureMode", equals: "Oda + Banyo" } },
          { key: "bathroomCount", label: "Banyo Sayısı", type: "number", min: 1, showIf: { key: "measureMode", equals: "Oda + Banyo" } },
          { key: "area_m2", label: "Metrekare", type: "number", min: 10, showIf: { key: "measureMode", equals: "Metrekare" } },
          { key: "windows", label: "Cam Sayısı", type: "number", min: 0 },
          { key: "stairs", label: "Merdiven Var mı", type: "checkbox", defaultValue: false },
          {
            key: "extras",
            label: "Ek Hizmetler",
            type: "chips",
            options: ["Duvar silme", "Balkon temizliği", "Fırın içi", "Buzdolabı içi"],
          },
        ],
      },
      create: {
        groupId: temizlikGroup.id,
        slug: "ev-temizligi",
        name: "Ev Temizliği",
        templateKey: "home-cleaning",
        fieldsSchema: [
          { key: "measureMode", label: "Alan Tipi", type: "select", options: ["Oda + Banyo", "Metrekare"], required: true },
          { key: "roomCount", label: "Oda Sayısı", type: "number", min: 1, showIf: { key: "measureMode", equals: "Oda + Banyo" } },
          { key: "bathroomCount", label: "Banyo Sayısı", type: "number", min: 1, showIf: { key: "measureMode", equals: "Oda + Banyo" } },
          { key: "area_m2", label: "Metrekare", type: "number", min: 10, showIf: { key: "measureMode", equals: "Metrekare" } },
          { key: "windows", label: "Cam Sayısı", type: "number", min: 0 },
          { key: "stairs", label: "Merdiven Var mı", type: "checkbox", defaultValue: false },
          {
            key: "extras",
            label: "Ek Hizmetler",
            type: "chips",
            options: ["Duvar silme", "Balkon temizliği", "Fırın içi", "Buzdolabı içi"],
          },
        ],
      },
    });

    await prisma.jobService.upsert({
      where: { slug: "apartman-temizligi" },
      update: {
        name: "Apartman Temizliği",
        fieldsSchema: [
          { key: "frequency", label: "Sıklık", type: "select", options: ["Tek seferlik", "Haftalık", "15 günde bir", "Aylık"], required: true },
          { key: "unitCount", label: "Daire Sayısı", type: "number", min: 1 },
          { key: "floorCount", label: "Kat Sayısı", type: "number", min: 1 },
          { key: "hasElevator", label: "Asansör Var", type: "checkbox", defaultValue: false },
          {
            key: "scope",
            label: "Temizlenecek Alanlar",
            type: "chips",
            options: ["Merdiven", "Sahanlık", "Asansör", "Camlar", "Giriş Holü", "Otopark"],
          },
        ],
      },
      create: {
        groupId: temizlikGroup.id,
        slug: "apartman-temizligi",
        name: "Apartman Temizliği",
        templateKey: "building-cleaning",
        fieldsSchema: [
          { key: "frequency", label: "Sıklık", type: "select", options: ["Tek seferlik", "Haftalık", "15 günde bir", "Aylık"], required: true },
          { key: "unitCount", label: "Daire Sayısı", type: "number", min: 1 },
          { key: "floorCount", label: "Kat Sayısı", type: "number", min: 1 },
          { key: "hasElevator", label: "Asansör Var", type: "checkbox", defaultValue: false },
          {
            key: "scope",
            label: "Temizlenecek Alanlar",
            type: "chips",
            options: ["Merdiven", "Sahanlık", "Asansör", "Camlar", "Giriş Holü", "Otopark"],
          },
        ],
      },
    });
  }

  if (nakliyatGroup) {
    await prisma.jobService.upsert({
      where: { slug: "evden-eve-nakliyat" },
      update: {
        name: "Evden Eve Nakliyat",
        fieldsSchema: [
          { key: "originFloor", label: "Çıkış Katı", type: "number", min: 0 },
          { key: "originElevator", label: "Çıkışta Asansör", type: "select", options: ["Var", "Yok", "Bina Dışı Asansör"] },
          { key: "destFloor", label: "Varış Katı", type: "number", min: 0 },
          { key: "destElevator", label: "Varışta Asansör", type: "select", options: ["Var", "Yok", "Bina Dışı Asansör"] },
          { key: "roomCount", label: "Oda Sayısı", type: "select", options: ["1+1", "2+1", "3+1", "4+1"] },
          {
            key: "extras",
            label: "Ek Hizmetler",
            type: "chips",
            options: ["Paketleme", "Montaj / Demontaj", "Eşya Depolama"],
          },
        ],
      },
      create: {
        groupId: nakliyatGroup.id,
        slug: "evden-eve-nakliyat",
        name: "Evden Eve Nakliyat",
        templateKey: "moving",
        fieldsSchema: [
          { key: "originFloor", label: "Çıkış Katı", type: "number", min: 0 },
          { key: "originElevator", label: "Çıkışta Asansör", type: "select", options: ["Var", "Yok", "Bina Dışı Asansör"] },
          { key: "destFloor", label: "Varış Katı", type: "number", min: 0 },
          { key: "destElevator", label: "Varışta Asansör", type: "select", options: ["Var", "Yok", "Bina Dışı Asansör"] },
          { key: "roomCount", label: "Oda Sayısı", type: "select", options: ["1+1", "2+1", "3+1", "4+1"] },
          {
            key: "extras",
            label: "Ek Hizmetler",
            type: "chips",
            options: ["Paketleme", "Montaj / Demontaj", "Eşya Depolama"],
          },
        ],
      },
    });
  }

  console.log("Seed completed");
}

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
