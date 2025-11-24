import { Prisma } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { slugify } from "../../utils/slug";

const jobServiceSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  icon: true,
  templateKey: true,
  fieldsSchema: true,
  isPublished: true,
  createdAt: true,
  updatedAt: true,
  group: {
    select: {
      id: true,
      slug: true,
      name: true,
    },
  },
} satisfies Prisma.JobServiceSelect;

export async function listPublicJobServices(groupSlug?: string | null) {
  const normalizedGroup = typeof groupSlug === "string" ? groupSlug.toLowerCase() : undefined;

  let services = await prisma.jobService.findMany({
    where: {
      isPublished: true,
      group: normalizedGroup ? { slug: normalizedGroup, isActive: true } : { isActive: true },
    },
    orderBy: { name: "asc" },
    select: jobServiceSelect,
  });

  // Eğer istenen grup için hiç servis yoksa, ServiceOffering'den migrate et
  if (normalizedGroup && services.length === 0) {
    const enumGroup = normalizedGroup.toUpperCase() as any;
    const offerings = await prisma.serviceOffering.findMany({
      where: { isActive: true, categoryGroup: enumGroup },
      orderBy: { sortOrder: "asc" },
    });
    // Bazı gruplarda ServiceOffering olmayabilir → küçük bir varsayılan liste kullan
    let fallbackTitles: string[] = [];
    if (offerings.length === 0) {
      if (normalizedGroup === "transfer") {
        fallbackTitles = [
          "Havalimanı Transfer",
          "Şehirlerarası Transfer",
          "VIP Transfer",
          "Personel Servisi",
          "Okul Servisi",
        ];
      } else if (normalizedGroup === "diger") {
        fallbackTitles = [
          "Günlük İş",
          "Part-time İş",
          "Tam Zamanlı İş",
          "Dönemsel İş",
          "Serbest Çalışma",
        ];
      }
    }

    if (offerings.length > 0 || fallbackTitles.length > 0) {
      const group = await prisma.jobGroup.upsert({
        where: { slug: normalizedGroup },
        create: { slug: normalizedGroup, name: normalizedGroup.charAt(0).toUpperCase() + normalizedGroup.slice(1) },
        update: {},
      });
      for (const off of offerings) {
        // slug benzersiz, varsa atla
        const exists = await prisma.jobService.findUnique({ where: { slug: off.slug } });
        if (!exists) {
          await prisma.jobService.create({
            data: {
              groupId: group.id,
              slug: off.slug,
              name: off.title,
              isPublished: true,
            },
          });
        }
      }
      // Fallback başlıklarını da ekle
      for (const title of fallbackTitles) {
        const s = slugify(title);
        const exists = await prisma.jobService.findUnique({ where: { slug: s } });
        if (!exists) {
          await prisma.jobService.create({
            data: {
              groupId: group.id,
              slug: s,
              name: title,
              isPublished: true,
            },
          });
        }
      }
      services = await prisma.jobService.findMany({
        where: { isPublished: true, group: { slug: normalizedGroup, isActive: true } },
        orderBy: { name: "asc" },
        select: jobServiceSelect,
      });
    }
  }

  // Duplicate slug'ları filtrele (aynı slug'a sahip hizmetlerden sadece birini al)
  const seenSlugs = new Set<string>();
  const uniqueServices = services.filter((service) => {
    if (seenSlugs.has(service.slug)) {
      return false;
    }
    seenSlugs.add(service.slug);
    return true;
  });

  // Duplicate name'leri de filtrele (aynı isme sahip hizmetlerden sadece birini al)
  const seenNames = new Set<string>();
  const finalServices = uniqueServices.filter((service) => {
    const normalizedName = service.name.trim().toLowerCase();
    if (seenNames.has(normalizedName)) {
      return false;
    }
    seenNames.add(normalizedName);
    return true;
  });

  // Kullanıcıların serviceExpertise'ına eklediği hizmetleri de listeye ekle
  if (normalizedGroup) {
    const groupKeyUpper = normalizedGroup.toUpperCase();
    const providers = await prisma.user.findMany({
      where: {
        role: "PROVIDER",
        isActive: true,
      },
      select: { serviceExpertise: true },
    });

    const userAddedServices = new Map<string, { name: string; slug: string }>();
    const existingSlugs = new Set(finalServices.map((s) => s.slug));
    const existingNames = new Set(finalServices.map((s) => s.name.trim().toLowerCase()));

    for (const prov of providers) {
      const expertise = (prov.serviceExpertise ?? {}) as Record<string, unknown>;
      const byLower = normalizedGroup ? (expertise as any)[normalizedGroup] : undefined;
      const byUpper = groupKeyUpper ? (expertise as any)[groupKeyUpper] : undefined;
      const rawList = Array.isArray(byLower)
        ? (byLower as unknown[])
        : Array.isArray(byUpper)
          ? (byUpper as unknown[])
          : [];

      for (const item of rawList) {
        if (typeof item !== "string" || !item.trim()) {
          continue;
        }
        const serviceName = item.trim();
        const serviceSlug = slugify(serviceName);
        const normalizedName = serviceName.toLowerCase();

        // Eğer bu hizmet zaten listede yoksa ekle
        if (
          !existingSlugs.has(serviceSlug) &&
          !existingNames.has(normalizedName) &&
          !userAddedServices.has(serviceSlug)
        ) {
          userAddedServices.set(serviceSlug, {
            name: serviceName,
            slug: serviceSlug,
          });
        }
      }
    }

    // Kullanıcıların eklediği hizmetleri finalServices'e ekle
    for (const [slug, service] of userAddedServices.entries()) {
      finalServices.push({
        id: 0, // Geçici ID (kullanıcı eklediği hizmetler için)
        slug,
        name: service.name,
        description: null,
        icon: null,
        templateKey: null,
        fieldsSchema: null,
        isPublished: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        group: finalServices[0]?.group ?? {
          id: 0,
          slug: normalizedGroup,
          name: normalizedGroup,
        },
      });
    }
  }

  // Enrich with memberCount by scanning providers' serviceExpertise
  const groupKey = normalizedGroup;
  const groupKeyUpper = groupKey ? groupKey.toUpperCase() : undefined;
  if (!groupKey) {
    // No specific group requested → return as is without counts to keep it light
    return finalServices;
  }

  // Fetch providers that have this group in serviceAreas (limits payload)
  const providers = await prisma.user.findMany({
    where: {
      role: "PROVIDER",
      isActive: true,
      // Bazı eski kayıtlarda serviceAreas boş olabilir, yine de expertise üzerinden sayım yap
    },
    select: { id: true, serviceExpertise: true, serviceAreas: true },
  });

  const countsBySlug = new Map<string, number>();
  const nameSlugByService = new Map<string, string>();
  // Önce mevcut servisleri ekle
  for (const svc of finalServices) {
    countsBySlug.set(svc.slug, 0);
    nameSlugByService.set(svc.slug, slugify(svc.name));
  }

  for (const prov of providers) {
    const expertise = (prov.serviceExpertise ?? {}) as Record<string, unknown>;
    const byLower = groupKey ? (expertise as any)[groupKey] : undefined;
    const byUpper = groupKeyUpper ? (expertise as any)[groupKeyUpper] : undefined;
    const rawList = Array.isArray(byLower)
      ? (byLower as unknown[])
      : Array.isArray(byUpper)
        ? (byUpper as unknown[])
        : [];

    // Normalize expertise entries to slugs to match JobService.slug
    const normalized = rawList
      .map((v) => (typeof v === "string" ? v.trim() : ""))
      .filter(Boolean)
      .map((v) => {
        const s = slugify(v);
        // Some entries might already be slug; prefer slugified
        return s || v;
      });

    // Eğer bu grupta uzmanlık listesi boşsa, bu provider'ı sayma (yanlış sayılara neden olur)
    // Sadece serviceExpertise'da belirtilen servisler için say
    if (!normalized || normalized.length === 0) {
      continue;
    }

    for (const key of normalized) {
      // 1) direct match to slug (exact match)
      if (countsBySlug.has(key)) {
        countsBySlug.set(key, (countsBySlug.get(key) ?? 0) + 1);
        continue;
      }
      // 2) slugify and match (exact match after slugification)
      const k2 = slugify(key);
      if (countsBySlug.has(k2)) {
        countsBySlug.set(k2, (countsBySlug.get(k2) ?? 0) + 1);
        continue;
      }
      // 3) Try matching against service name slugs (exact match only)
      // Slugify the key and try to find exact match in name slugs
      const keySlug = slugify(key);
      for (const [svcSlug, nameSlug] of nameSlugByService.entries()) {
        // Only match if the slugified key exactly equals the name slug
        if (nameSlug && keySlug === nameSlug) {
          countsBySlug.set(svcSlug, (countsBySlug.get(svcSlug) ?? 0) + 1);
          break;
        }
      }
    }
  }

  return finalServices.map((svc) => ({
    ...svc,
    // attach memberCount (used by UI as "üye" sayısı)
    memberCount: countsBySlug.get(svc.slug) ?? 0,
  }));
}

export type JobServiceListParams = {
  search?: string;
  groupSlug?: string;
  isPublished?: boolean;
};

export async function listAdminJobServices(params: JobServiceListParams) {
  const { search, groupSlug, isPublished } = params;

  const where: Prisma.JobServiceWhereInput = {};
  if (typeof search === "string" && search.trim().length) {
    const term = search.trim();
    where.OR = [
      { name: { contains: term, mode: "insensitive" } },
      { slug: { contains: term, mode: "insensitive" } },
      { description: { contains: term, mode: "insensitive" } },
    ];
  }

  if (groupSlug) {
    where.group = { slug: groupSlug };
  }

  if (typeof isPublished === "boolean") {
    where.isPublished = isPublished;
  }

  return prisma.jobService.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: jobServiceSelect,
  });
}

export type CreateJobServiceInput = {
  groupId?: number | null;
  groupSlug?: string | null;
  name: string;
  slug?: string | null;
  description?: string | null;
  icon?: string | null;
  templateKey?: string | null;
  fieldsSchema?: unknown;
  isPublished?: boolean | null;
};

export type UpdateJobServiceInput = Partial<CreateJobServiceInput>;

async function resolveGroupId(groupId?: number | null, groupSlug?: string | null) {
  if (groupId && Number.isFinite(groupId)) {
    const existing = await prisma.jobGroup.findUnique({ where: { id: groupId } });
    if (existing) {
      return existing.id;
    }
  }
  if (groupSlug && groupSlug.trim().length) {
    const existing = await prisma.jobGroup.findUnique({ where: { slug: groupSlug.trim() } });
    if (existing) {
      return existing.id;
    }
  }
  throw new Error("Geçerli bir iş grubu belirtin");
}

async function ensureUniqueSlug(name: string, providedSlug?: string | null, currentId?: number) {
  const base = providedSlug?.trim() || slugify(name);
  let candidate = base || `service-${Date.now()}`;
  let counter = 1;

  while (true) {
    const existing = await prisma.jobService.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === currentId) {
      return candidate;
    }
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

function normalizeFieldsSchema(value: unknown) {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  if (value && typeof value === "object") {
    return value;
  }
  return [];
}

function generateDefaultFieldsSchema(groupSlug?: string | null): unknown[] {
  // Grup bazlı varsayılan form şemaları
  const defaultSchemas: Record<string, unknown[]> = {
    "temizlik": [
      { key: "mekan_turu", label: "Mekan Türü", type: "select", required: true, options: [
        { value: "ev", label: "Ev" },
        { value: "ofis", label: "Ofis" },
        { value: "dükkan", label: "Dükkan" },
        { value: "apartman", label: "Apartman" },
      ]},
      { key: "alan", label: "Alan (m²)", type: "number", required: true, min: 1 },
      { key: "oda_sayisi", label: "Oda Sayısı", type: "number", required: true, min: 1 },
      { key: "tekrar_sikligi", label: "Tekrar Sıklığı", type: "select", required: true, options: [
        { value: "tek_sefer", label: "Tek Sefer" },
        { value: "haftalik", label: "Haftalık" },
        { value: "aylik", label: "Aylık" },
      ]},
    ],
    "tadilat": [
      { key: "is_turu", label: "İş Türü", type: "select", required: true, options: [
        { value: "duvar", label: "Duvar" },
        { value: "zemin", label: "Zemin" },
        { value: "boya", label: "Boya" },
        { value: "tesisat", label: "Tesisat" },
      ]},
      { key: "alan", label: "Alan (m²)", type: "number", required: true, min: 1 },
      { key: "detaylar", label: "Detaylar", type: "textarea", required: false },
    ],
    "nakliyat": [
      { key: "cikis_adresi", label: "Çıkış Adresi", type: "text", required: true },
      { key: "varis_adresi", label: "Varış Adresi", type: "text", required: true },
      { key: "esya_turu", label: "Eşya Türü", type: "select", required: true, options: [
        { value: "ev_esyasi", label: "Ev Eşyası" },
        { value: "ofis_esyasi", label: "Ofis Eşyası" },
        { value: "parca", label: "Parça Eşya" },
      ]},
    ],
    "tamirat": [
      { key: "cihaz_turu", label: "Cihaz Türü", type: "select", required: true, options: [
        { value: "elektronik", label: "Elektronik" },
        { value: "beyaz_esyasi", label: "Beyaz Eşya" },
        { value: "klima", label: "Klima" },
        { value: "makine", label: "Makine" },
      ]},
      { key: "sorun", label: "Sorun", type: "textarea", required: true },
    ],
    "ozel-ders": [
      { key: "ders_konusu", label: "Ders Konusu", type: "text", required: true },
      { key: "seviye", label: "Seviye", type: "select", required: true, options: [
        { value: "baslangic", label: "Başlangıç" },
        { value: "orta", label: "Orta" },
        { value: "ileri", label: "İleri" },
      ]},
      { key: "saat_sayisi", label: "Saat Sayısı", type: "number", required: true, min: 1 },
    ],
    "organizasyon": [
      { key: "etkinlik_turu", label: "Etkinlik Türü", type: "select", required: true, options: [
        { value: "dogum_gunu", label: "Doğum Günü" },
        { value: "dugun", label: "Düğün" },
        { value: "toplanti", label: "Toplantı" },
        { value: "ozel_etkinlik", label: "Özel Etkinlik" },
      ]},
      { key: "kisi_sayisi", label: "Kişi Sayısı", type: "number", required: true, min: 1 },
      { key: "tarih", label: "Tarih", type: "text", required: true },
    ],
    "transfer": [
      { key: "nereden", label: "Nereden", type: "text", required: true },
      { key: "nereye", label: "Nereye", type: "text", required: true },
      { key: "kisi_sayisi", label: "Kişi Sayısı", type: "number", required: true, min: 1 },
      { key: "arac_turu", label: "Araç Türü", type: "select", required: true, options: [
        { value: "ekonomi", label: "Ekonomi" },
        { value: "standard", label: "Standard" },
        { value: "luks", label: "Lüks" },
      ]},
    ],
    "diger": [
      { key: "is_turu", label: "İş Türü", type: "text", required: true },
      { key: "detaylar", label: "Detaylar", type: "textarea", required: true },
    ],
  };

  const normalizedSlug = groupSlug?.trim().toLowerCase() || "diger";
  return defaultSchemas[normalizedSlug] ?? defaultSchemas["diger"] ?? [];
}

export async function createJobService(data: CreateJobServiceInput) {
  const name = data.name.trim();
  if (!name.length) {
    throw new Error("Hizmet adı gerekli");
  }
  const groupId = await resolveGroupId(data.groupId ?? null, data.groupSlug ?? null);
  
  // Grup bilgisini al (slug için)
  const group = await prisma.jobGroup.findUnique({ where: { id: groupId }, select: { slug: true } });
  const groupSlug = group?.slug ?? data.groupSlug ?? null;
  
  const slug = await ensureUniqueSlug(name, data.slug);
  let fieldsSchema = normalizeFieldsSchema(data.fieldsSchema);
  
  // Eğer fieldsSchema boşsa, varsayılan form şeması oluştur
  if (!fieldsSchema || (Array.isArray(fieldsSchema) && fieldsSchema.length === 0)) {
    fieldsSchema = generateDefaultFieldsSchema(groupSlug);
  }

  const service = await prisma.jobService.create({
    data: {
      groupId,
      slug,
      name,
      description: data.description?.trim() || null,
      icon: data.icon?.trim() || null,
      templateKey: data.templateKey?.trim() || null,
      fieldsSchema,
      isPublished: data.isPublished ?? true,
    },
    select: jobServiceSelect,
  });

  // ServiceOffering oluştur (opsiyonel - eğer yoksa)
  try {
    const existingOffering = await prisma.serviceOffering.findUnique({
      where: { slug },
    });
    
    if (!existingOffering) {
      // CategoryGroup'u belirle
      const categoryGroupMap: Record<string, string> = {
        "temizlik": "TEMIZLIK",
        "tadilat": "TADILAT",
        "nakliyat": "NAKLIYAT",
        "transfer": "TRANSFER",
        "tamirat": "TAMIR",
        "ozel-ders": "OZEL_DERS",
        "organizasyon": "ORGANIZASYON",
        "diger": "DIGER",
      };
      
      const categoryGroup = groupSlug ? (categoryGroupMap[groupSlug] as any) : "DIGER";
      
      await prisma.serviceOffering.create({
        data: {
          slug,
          title: name,
          categoryGroup,
          isActive: true,
        },
      });
    }
  } catch (offeringError) {
    // ServiceOffering oluşturma hatası kritik değil, loglayıp devam et
    console.warn("ServiceOffering oluşturulamadı:", offeringError);
  }

  return service;
}

export async function updateJobService(id: number, data: UpdateJobServiceInput) {
  const existing = await prisma.jobService.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Hizmet bulunamadı");
  }

  const updateData: Prisma.JobServiceUpdateInput = {};

  if (data.name !== undefined) {
    const trimmed = data.name?.trim() ?? "";
    if (trimmed.length) {
      updateData.name = trimmed;
    }
  }

  if (data.description !== undefined) {
    updateData.description = data.description?.trim() || null;
  }

  if (data.icon !== undefined) {
    updateData.icon = data.icon?.trim() || null;
  }

  if (data.templateKey !== undefined) {
    updateData.templateKey = data.templateKey?.trim() || null;
  }

  if (data.fieldsSchema !== undefined) {
    updateData.fieldsSchema = normalizeFieldsSchema(data.fieldsSchema) as Prisma.InputJsonValue;
  }

  if (data.isPublished !== undefined) {
    updateData.isPublished = data.isPublished ?? undefined;
  }

  if (data.groupId !== undefined || data.groupSlug !== undefined) {
    const nextGroupId = await resolveGroupId(data.groupId ?? null, data.groupSlug ?? null);
    updateData.group = { connect: { id: nextGroupId } };
  }

  if (data.slug !== undefined || data.name !== undefined) {
    const nextName = data.name?.trim()?.length ? data.name.trim() : existing.name;
    const nextSlug = await ensureUniqueSlug(nextName, data.slug ?? existing.slug, existing.id);
    updateData.slug = nextSlug;
  }

  return prisma.jobService.update({
    where: { id },
    data: updateData,
    select: jobServiceSelect,
  });
}

export async function toggleJobService(id: number) {
  const existing = await prisma.jobService.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Hizmet bulunamadı");
  }
  return prisma.jobService.update({
    where: { id },
    data: { isPublished: !existing.isPublished },
    select: jobServiceSelect,
  });
}

export function deleteJobService(id: number) {
  return prisma.jobService.delete({ where: { id } });
}

/**
 * Belirli bir hizmete üye olan kullanıcıları getir
 */
export async function getServiceMembers(serviceName: string, categoryGroup?: string) {
  // Tüm provider kullanıcılarını al
  const users = await prisma.user.findMany({
    where: {
      role: "PROVIDER",
      serviceExpertise: {
        not: Prisma.JsonNull,
      },
    },
    select: {
      id: true,
      email: true,
      profile: {
        select: {
          firstName: true,
          lastName: true,
          avatarUrl: true,
        },
      },
      serviceExpertise: true,
    },
  });

  // Hizmet adını normalize et (case-insensitive)
  const normalizedServiceName = serviceName.toLowerCase().trim();

  // serviceExpertise'ında bu hizmeti içeren kullanıcıları filtrele
  const members = users
    .filter((user) => {
      if (!user.serviceExpertise || typeof user.serviceExpertise !== "object") {
        return false;
      }

      const expertise = user.serviceExpertise as Record<string, unknown>;
      
      // Eğer categoryGroup belirtilmişse, sadece o grupta ara
      if (categoryGroup) {
        const groupKey = categoryGroup.toUpperCase();
        const groupServices = expertise[groupKey];
        if (!Array.isArray(groupServices)) {
          return false;
        }
        return groupServices.some((service: unknown) => 
          typeof service === "string" && service.toLowerCase().trim() === normalizedServiceName
        );
      }

      // Tüm gruplarda ara
      return Object.values(expertise).some((services) => {
        if (!Array.isArray(services)) {
          return false;
        }
        return services.some((service: unknown) => 
          typeof service === "string" && service.toLowerCase().trim() === normalizedServiceName
        );
      });
    })
    .map((user) => {
      const profile = user.profile;
      return {
        id: user.id,
        email: user.email,
        firstName: profile?.firstName ?? "",
        lastName: profile?.lastName ?? "",
        avatarUrl: profile?.avatarUrl ?? null,
      };
    });

  return { members };
}

export type PopularServiceStats = {
  serviceId: number;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  quoteRequestCount: number;
  groupSlug: string;
  groupName: string;
};

export async function getPopularServicesByGroup(
  groupSlug: string,
  limit: number = 4
): Promise<PopularServiceStats[]> {
  // Önce tüm servisleri çek ve quote request sayılarını hesapla
  const services = await prisma.jobService.findMany({
    where: {
      isPublished: true,
      group: {
        slug: groupSlug,
        isActive: true,
      },
    },
    include: {
      group: {
        select: {
          slug: true,
          name: true,
        },
      },
      _count: {
        select: {
          quoteRequests: true,
        },
      },
    },
  });

  // Quote request sayısına göre sırala ve limit uygula
  const sorted = services
    .sort((a, b) => b._count.quoteRequests - a._count.quoteRequests)
    .slice(0, limit);

  return sorted.map((service) => ({
    serviceId: service.id,
    slug: service.slug,
    name: service.name,
    description: service.description,
    icon: service.icon,
    quoteRequestCount: service._count.quoteRequests,
    groupSlug: service.group.slug,
    groupName: service.group.name,
  }));
}