import { prisma } from "../core/prisma";

async function main() {
  const service = await prisma.jobService.findFirst({
    where: {
      name: {
        contains: "Foto",
        mode: "insensitive",
      },
    },
    include: {
      group: true,
    },
  });

  if (service) {
    console.log("Fotoğrafçı hizmeti bulundu:");
    console.log({
      name: service.name,
      slug: service.slug,
      group: service.group?.name,
      groupSlug: service.group?.slug,
      isPublished: service.isPublished,
    });
  } else {
    console.log("Fotoğrafçı hizmeti bulunamadı");
  }

  // Organizasyon kategorisindeki tüm hizmetleri listele
  const orgServices = await prisma.jobService.findMany({
    where: {
      group: {
        slug: "organizasyon",
      },
      isPublished: true,
    },
    include: {
      group: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  console.log(`\nOrganizasyon kategorisindeki hizmetler (${orgServices.length} adet):`);
  orgServices.forEach((s) => {
    console.log(`  - ${s.name} (${s.slug})`);
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

