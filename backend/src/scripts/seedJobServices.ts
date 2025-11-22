import { Prisma } from "@prisma/client";
import { prisma } from "../core/prisma";
import { SERVICE_SCHEMA_BY_SLUG } from "../modules/services/serviceSchema.data";

const SERVICE_NAMES = [
  "Waiter / Waitress",
  "Bartender",
  "Bellhop / Porter",
  "Receptionist",
  "Cleaner / Janitor",
  "Cashier",
  "Food Counter Attendant",
  "Nurse",
  "Physician",
  "Midwife",
  "Physiotherapist",
  "Personal Support Worker (PSW)",
  "Early Childhood Educator (ECE)",
  "Teacher",
  "Turner / Machinist",
  "Auto Body Technician",
  "Electrician",
  "Plumber",
  "Carpenter",
  "Welder",
  "Mechanic",
  "Graphic Designer",
  "Designer",
  "Fashion Designer",
  "Photographer",
  "Advertising / Marketing Specialist",
  "Music Teacher",
  "Software Developer",
  "Web Designer",
  "Data Analyst",
  "Driver / Chauffeur",
  "Truck Driver",
  "Warehouse Worker",
  "Construction Worker",
  "Restaurant Manager",
  "Hotel Manager",
  "Chef / Cook",
  "Baker",
  "Security Guard",
  "Accountant",
  "Human Resources Specialist",
  "Marketing Coordinator",
  "Sales Representative",
  "Customer Service Representative",
  "Electrician Helper",
  "HVAC Technician",
  "Painter / Decorator",
  "Mason / Bricklayer",
  "Landscaper / Groundskeeper",
  "Janitorial Supervisor",
  "Hairdresser / Hairstylist",
  "Cosmetologist / Beauty Therapist",
  "Massage Therapist",
  "IT Support Specialist",
];

function slugify(value: string) {
  return value
    .replace(/\//g, " ")
    .replace(/\(/g, " ")
    .replace(/\)/g, " ")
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
    where: { slug: "diger" },
  });

  if (!category) {
    throw new Error('Kategori "diger" bulunamadı.');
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

  console.log(`İş ilanı hizmetleri senkronize edildi. Yeni: ${created}, Güncellenen: ${updated}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
