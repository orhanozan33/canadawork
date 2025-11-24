import { Prisma, QuoteOfferType, Role, CategoryGroup, ServiceRequestStatus, QuoteRequestStatus, OfferStatus } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { queueNotification } from "../notifications/notification.service";
import { createServiceRequest } from "../requests/request.service";
import { sendQuoteRequestEmailToProvider } from "../../services/emailService";
import { env } from "../../core/env";

const GROUP_SLUG_TO_CATEGORY: Partial<Record<string, CategoryGroup>> = {
  temizlik: CategoryGroup.TEMIZLIK,
  tadilat: CategoryGroup.TADILAT,
  nakliyat: CategoryGroup.NAKLIYAT,
  transfer: CategoryGroup.NAKLIYAT,
  tamirat: CategoryGroup.TAMIR,
  "ozel-ders": CategoryGroup.OZEL_DERS,
  organizasyon: CategoryGroup.ORGANIZASYON,
  "is-ilanlari": CategoryGroup.DIGER,
  "brosur-afis": CategoryGroup.DIGER,
  "evcil-hayvan": CategoryGroup.DIGER,
};

export type QuoteScheduleInput = {
  dateStart?: string | null;
  dateEnd?: string | null;
  timeStart?: string | null;
  timeEnd?: string | null;
};

export type QuoteAddressInput = Record<string, unknown> | null | undefined;
export type QuoteContactInput = Record<string, unknown> | null | undefined;
export type QuoteFieldsInput = Record<string, unknown> | null | undefined;

function toInputJson(value: unknown): Prisma.InputJsonValue {
  if (value === null || value === undefined) {
    return Prisma.JsonNull as unknown as Prisma.InputJsonValue;
  }
  try {
    return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
  } catch {
    return Prisma.JsonNull as unknown as Prisma.InputJsonValue;
  }
}

export type CreateQuoteRequestInput = {
  trackingCode: string;
  groupSlug?: string | null;
  categoryLabel?: string | null;
  serviceSlug?: string | null;
  serviceLabel?: string | null;
  customerId?: string | null;
  adTitle?: string | null;
  adDescription?: string | null;
  schedule?: QuoteScheduleInput | null;
  address?: QuoteAddressInput;
  contact?: QuoteContactInput;
  offer?: {
    type?: string | null;
    price?: unknown;
    currency?: string | null;
  } | null;
  fields?: QuoteFieldsInput;
  source?: string | null;
};

function parseDate(value?: string | null) {
  if (!value) return null;
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) {
    return null;
  }
  return new Date(timestamp);
}

function parseDateTime(date?: string | null, time?: string | null) {
  const resolvedDate = date ?? new Date().toISOString().slice(0, 10);
  if (!time) {
    return null;
  }
  const isoString = `${resolvedDate}T${time}`;
  const timestamp = Date.parse(isoString);
  if (Number.isNaN(timestamp)) {
    return null;
  }
  return new Date(timestamp);
}

function normalizeOfferType(value?: string | null): QuoteOfferType {
  if (!value) {
    return QuoteOfferType.GET;
  }
  const upper = value.toUpperCase();
  if (upper in QuoteOfferType) {
    return QuoteOfferType[upper as keyof typeof QuoteOfferType];
  }
  return QuoteOfferType.GET;
}

function normalizeOfferPrice(raw?: unknown) {
  if (raw === null || raw === undefined || raw === "") {
    return null;
  }
  const parsed = typeof raw === "number" ? raw : Number(raw);
  if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
    return null;
  }
  if (parsed <= 0) {
    return null;
  }
  return new Prisma.Decimal(parsed);
}

type JobGroupRecord = Awaited<ReturnType<typeof prisma.jobGroup.findUnique>>;
type JobServiceRecord = Awaited<ReturnType<typeof prisma.jobService.findUnique>>;
type JobServiceWithGroup = Awaited<ReturnType<typeof prisma.jobService.findUnique<{ where: { id: number }, include: { group: true } }>>> | null;
type QuoteRequestWithRelations = Prisma.QuoteRequestGetPayload<{
  include: {
    group: true;
    service: {
      include: {
        group: true;
      };
    };
    serviceRequest: {
      include: {
        service: true;
        offers: {
          include: {
            provider: {
              include: {
                profile: true;
              };
            };
          };
        };
      };
    };
  };
}>;
// QuoteRequestCustomerRecord type - using flexible type to match actual select/include usage
export type QuoteRequestCustomerRecord = Prisma.QuoteRequestGetPayload<{
  include: {
    customer: {
      select: {
        id: true;
        email: true;
        profile: {
          select: {
            id: true;
            firstName: true;
            lastName: true;
            province: true;
            city: true;
            district: true;
            neighborhood: true;
            addressLine: true;
            postalCode: true;
            avatarUrl: true;
            userId: true;
            country: true;
            bio: true;
          };
        };
      };
    };
    service: {
      include: {
        group: true;
      };
    };
    group: true;
    serviceRequest: {
      include: {
        service: true;
        offers: {
          include: {
            provider: {
              select: {
                id: true;
                email: true;
                profile: {
                  select: {
                    id: true;
                    firstName: true;
                    lastName: true;
                    province: true;
                    city: true;
                    district: true;
                    neighborhood: true;
                    addressLine: true;
                    postalCode: true;
                    avatarUrl: true;
                    userId: true;
                    country: true;
                    bio: true;
                  };
                };
              };
            };
          };
        };
      };
    };
  };
}> & {
  // Override customer type to match actual select usage
  customer: {
    id: string;
    email: string;
    profile: {
      id: string;
      firstName: string;
      lastName: string;
      province: string | null;
      city: string | null;
      district: string | null;
      neighborhood: string | null;
      addressLine: string | null;
      postalCode: string | null;
      avatarUrl: string | null;
      userId: string;
      country: string | null;
      bio: string | null;
    } | null;
  } | null;
};

type QuoteRequestWithProviderOffers = Prisma.QuoteRequestGetPayload<{
  include: {
    group: true;
    service: {
      include: {
        group: true;
      };
    };
    serviceRequest: {
      include: {
        service: true;
        offers: {
          include: {
            provider: {
              include: {
                profile: true;
              };
            };
          };
        };
      };
    };
  };
}>;

export async function listQuoteRequestsForCustomerOffers(customerId: string): Promise<QuoteRequestWithProviderOffers[]> {
  return prisma.quoteRequest.findMany({
    where: {
      customerId,
    },
    include: {
      group: true,
      service: {
        include: {
          group: true,
        },
      },
      serviceRequest: {
        include: {
          service: true,
          offers: {
            include: {
              provider: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      province: true,
                      city: true,
                      district: true,
                      neighborhood: true,
                      addressLine: true,
                      postalCode: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              submittedAt: "desc",
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

function resolveCategoryGroupFromSlug(slug?: string | null): CategoryGroup | null {
  if (!slug) {
    return null;
  }
  const normalized = slug.trim().toLowerCase();
  return GROUP_SLUG_TO_CATEGORY[normalized] ?? null;
}

function extractJsonObject(value: Prisma.JsonValue | null | undefined): Record<string, unknown> | null {
  if (!value) {
    return null;
  }
  // Check for JsonNull and DbNull - use type assertion to avoid TypeScript error
  const valueAny = value as any;
  if (valueAny === Prisma.JsonNull || valueAny === Prisma.DbNull || 
      (typeof valueAny === "object" && valueAny !== null && valueAny.prisma__type === "JsonNull") ||
      (typeof valueAny === "object" && valueAny !== null && valueAny.prisma__type === "DbNull")) {
    return null;
  }
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

function getStringField(source: Record<string, unknown> | null, key: string): string | null {
  if (!source) {
    return null;
  }
  const value = source[key];
  if (typeof value === "string" && value.trim().length) {
    return value.trim();
  }
  return null;
}

function buildQuoteNotificationPayload(params: {
  record: QuoteRequestWithRelations | any;
  group: JobGroupRecord | null;
  service: JobServiceWithGroup | null;
  input?: CreateQuoteRequestInput;
}): Record<string, unknown> {
  const { record, group, service, input } = params;
  const derivedInput = input ?? deriveQuoteInputFromRecord(record);

  const fieldsData = extractJsonObject(record.fieldsData);
  const fieldsFromInput = derivedInput.fields ?? null;
  const fields = fieldsData ?? (fieldsFromInput ?? null);

  const addressFromRecord = extractJsonObject(record.address);
  const addressFromInput =
    derivedInput.address && typeof derivedInput.address === "object" && !Array.isArray(derivedInput.address)
      ? (derivedInput.address as Record<string, unknown>)
      : null;
  const address = addressFromRecord ?? addressFromInput ?? null;

  const contactFromRecord = extractJsonObject(record.contact);
  const contactFromInput =
    derivedInput.contact && typeof derivedInput.contact === "object" && !Array.isArray(derivedInput.contact)
      ? (derivedInput.contact as Record<string, unknown>)
      : null;
  const contact = contactFromRecord ?? contactFromInput ?? null;

  const groupSlug = group?.slug ?? service?.group?.slug ?? derivedInput.groupSlug ?? null;
  const categoryGroup = resolveCategoryGroupFromSlug(groupSlug);

  const contactName = getStringField(contact, "fullName") ?? getStringField(contact, "name");
  const payloadFields = fields ? JSON.parse(JSON.stringify(fields)) : null;
  const payloadAddress = address ? JSON.parse(JSON.stringify(address)) : null;

  const offerPriceValue = record.offerPrice ? Number(record.offerPrice) : derivedInput.offer?.price ?? null;
  
  // Teklif sayısını hesapla
  const offerCount = record.serviceRequest?.offers?.length ?? 0;

  return {
    trackingCode: record.trackingCode,
    quoteRequestId: record.id.toString(),
    serviceRequestId: record.serviceRequestId ?? record.serviceRequest?.id ?? null,
    serviceRequestStatus: record.serviceRequest?.status ?? null,
    serviceRequestTitle: record.serviceRequest?.title ?? null,
    offerCount,
    serviceTitle:
      service?.name ??
      derivedInput.serviceLabel ??
      (typeof payloadFields?.serviceLabel === "string" ? (payloadFields.serviceLabel as string) : "Yeni Hizmet Talebi"),
    categorySlug: groupSlug,
    categoryGroup,
    categoryLabel:
      derivedInput.categoryLabel ??
      group?.name ??
      service?.group?.name ??
      (typeof payloadFields?.categoryLabel === "string" ? (payloadFields.categoryLabel as string) : null),
    scheduleStart: record.scheduleStart?.toISOString() ?? null,
    scheduleEnd: record.scheduleEnd?.toISOString() ?? null,
    city: getStringField(address, "city"),
    district: getStringField(address, "district"),
    neighborhood: getStringField(address, "neighborhood"),
    street: getStringField(address, "street"),
    postalCode: getStringField(address, "postalCode"),
    note: record.note ?? derivedInput.adDescription ?? null,
    offerType: record.offerType,
    offerPrice: offerPriceValue,
    contactName,
    contactPhone: getStringField(contact, "phone"),
    contactEmail: getStringField(contact, "email"),
    contactPreference:
      getStringField(contact, "preference") ??
      getStringField(contact, "contactPreference") ??
      (typeof derivedInput.contact?.preference === "string" ? derivedInput.contact?.preference : null),
    contactPreferredValue:
      getStringField(contact, "preferredValue") ??
      getStringField(contact, "preferredContact") ??
      (typeof derivedInput.contact?.preferredValue === "string" ? derivedInput.contact?.preferredValue : null),
    fields: payloadFields,
    address: payloadAddress,
    createdAt: record.createdAt.toISOString(),
  } satisfies Record<string, unknown>;
}

async function queueQuoteNotificationForProvider(providerId: string, payload: Record<string, unknown>) {
  await Promise.all([
    queueNotification(providerId, "IN_APP", "quote-request.new", payload),
    queueNotification(providerId, "EMAIL", "quote-request.new", payload),
  ]);
}

export async function notifyProvidersForQuoteRequest(params: {
  record: QuoteRequestWithRelations;
  group: JobGroupRecord;
  service: JobServiceWithGroup;
  input?: CreateQuoteRequestInput;
  providerIds?: string[];
}) {
  try {
    const { record, group, service, input, providerIds } = params;
    const groupSlug = group?.slug ?? service?.group?.slug ?? input?.groupSlug ?? null;
    const categoryGroup = resolveCategoryGroupFromSlug(groupSlug);

    if (!categoryGroup) {
      return;
    }

    let providers: { id: string; email: string | null; username: string | null }[];
    if (providerIds && providerIds.length) {
      const unique = Array.from(new Set(providerIds));
      providers = await prisma.user.findMany({
        where: {
          id: { in: unique },
          isActive: true,
          role: Role.PROVIDER,
        },
        select: { id: true, email: true, username: true },
      });
    } else {
      providers = await prisma.user.findMany({
        where: {
          isActive: true,
          isEmployer: false,
          role: Role.PROVIDER,
          serviceAreas: {
            has: categoryGroup,
          },
          ...(record.customerId
            ? {
                id: {
                  not: record.customerId,
                },
              }
            : {}),
        },
        select: { id: true, email: true, username: true },
      });
    }

    if (!providers.length) {
      return;
    }

    const payload = buildQuoteNotificationPayload({ record, group, service, input });
    
    // Notification ve e-posta gönder
    await Promise.all(
      providers.map(async (provider) => {
        // In-app notification
        await queueQuoteNotificationForProvider(provider.id, payload);
        
        // ⚠️ E-POSTA GÖNDERME GEÇİCİ OLARAK DEVRE DIŞI
        // E-posta gönder (e-posta adresi varsa) - ŞİMDİLİK DEVRE DIŞI
        /*
        if (provider.email) {
          try {
            const serviceTitle = 
              typeof payload.serviceTitle === "string" ? payload.serviceTitle :
              service?.name ?? 
              group?.name ?? 
              "Yeni İş Talebi";
            
            const categoryLabel = 
              typeof payload.categoryLabel === "string" ? payload.categoryLabel :
              group?.name ?? 
              service?.group?.name ?? 
              "Genel";
            
            const description = 
              typeof payload.note === "string" ? payload.note :
              typeof payload.adDescription === "string" ? payload.adDescription :
              "";
            
            const locationParts: string[] = [];
            if (typeof payload.city === "string") locationParts.push(payload.city);
            if (typeof payload.district === "string") locationParts.push(payload.district);
            if (typeof payload.neighborhood === "string") locationParts.push(payload.neighborhood);
            const location = locationParts.length > 0 ? locationParts.join(", ") : "";
            
            const budget = 
              typeof payload.offerPrice === "number" 
                ? `${payload.offerPrice} CAD`
                : typeof payload.offerPrice === "string"
                ? `${payload.offerPrice} CAD`
                : undefined;
            
            const requestDate = 
              typeof payload.createdAt === "string"
                ? new Date(payload.createdAt).toLocaleDateString("tr-TR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : new Date().toLocaleDateString("tr-TR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  });
            
            const trackingCode = 
              typeof payload.trackingCode === "string" ? payload.trackingCode : undefined;
            
            const requestUrl = `${env.APP_URL}/ilan/${record.trackingCode || record.id}`;
            
            // Get provider's preferred language (default to "tr" since preferredLanguage column doesn't exist)
            // const providerUser = await prisma.user.findUnique({
            //   where: { id: provider.id },
            //   select: { preferredLanguage: true },
            // });
            const providerLanguage = "tr"; // Default to Turkish since preferredLanguage column doesn't exist in DB
            
            await sendQuoteRequestEmailToProvider(
              provider.email,
              provider.username,
              {
                providerName: provider.username || "Değerli Usta",
                serviceTitle,
                categoryLabel,
                description,
                location,
                budget,
                requestDate,
                trackingCode,
                requestUrl,
              },
              providerLanguage
            );
          } catch (emailError) {
            console.error(`E-posta gönderme hatası (${provider.email}):`, emailError);
            // E-posta hatası notification'ı engellemez
          }
        }
        */
        console.log(`📧 E-posta gönderme devre dışı - Provider: ${provider.email || provider.id}`);
      })
    );
  } catch (error) {
    console.error("Quote request notification failed", error);
  }
}

async function notifyProvidersOfReactivatedRequest(params: {
  record: QuoteRequestWithRelations;
  group: JobGroupRecord;
  service: JobServiceWithGroup;
  input?: CreateQuoteRequestInput;
  providerIds: string[];
}) {
  try {
    const { record, group, service, input, providerIds } = params;
    if (!providerIds.length) {
      return;
    }
    const uniqueProviderIds = Array.from(
      new Set(
        providerIds.filter((providerId) => providerId && providerId !== record.customerId),
      ),
    );
    if (!uniqueProviderIds.length) {
      return;
    }
    const payload = {
      ...buildQuoteNotificationPayload({ record, group, service, input }),
      message: "This listing has been reactivated. You can send a new offer.",
      reason: "REACTIVATED",
    };
    await Promise.all(
      uniqueProviderIds.map((providerId) =>
        Promise.all([
          queueNotification(providerId, "IN_APP", "quote-request.reactivated", payload),
          queueNotification(providerId, "EMAIL", "quote-request.reactivated", payload),
        ]),
      ),
    );
  } catch (error) {
    console.error("Quote request reactivation notification failed", error);
  }
}

export async function createQuoteRequestRecord(input: CreateQuoteRequestInput) {
  const group = input.groupSlug
    ? await prisma.jobGroup.findUnique({ where: { slug: input.groupSlug } })
    : null;

  const service = input.serviceSlug
    ? await prisma.jobService.findUnique({ where: { slug: input.serviceSlug }, include: { group: true } })
    : null;

  const scheduleStart = parseDate(input.schedule?.dateStart ?? undefined);
  const scheduleEnd = parseDate(input.schedule?.dateEnd ?? undefined);
  const timeStart = parseDateTime(input.schedule?.dateStart ?? undefined, input.schedule?.timeStart ?? undefined);
  const timeEnd = parseDateTime(input.schedule?.dateEnd ?? input.schedule?.dateStart ?? undefined, input.schedule?.timeEnd ?? undefined);

  const offerType = normalizeOfferType(input.offer?.type);
  const offerPrice = normalizeOfferPrice(input.offer?.price ?? null);

  // Otomatik ServiceRequest oluşturma devre dışı bırakıldı
  // Bu mekanizma her QuoteRequest için ayrı bir ServiceRequest oluşturuyordu
  // ve kullanıcıların beklenmedik ilanlar görmesine neden oluyordu
  let serviceRequest: any = null;
  // if (input.customerId) {
  //   try {
  //     serviceRequest = await createServiceRequestFromQuote({
  //       customerId: input.customerId,
  //       trackingCode: input.trackingCode,
  //       input,
  //       group,
  //       service,
  //     });
  //   } catch (error) {
  //     console.error("Quote request service request automation failed", error);
  //   }
  // }

  const fieldsData = {
    adTitle: input.adTitle ?? null,
    adDescription: input.adDescription ?? null,
    serviceLabel: input.serviceLabel ?? null,
    categoryLabel: input.categoryLabel ?? null,
    source: input.source ?? "quote-panel",
    trackingCode: input.trackingCode,
    fields: input.fields ?? {},
  } satisfies Record<string, unknown>;

  const created = await prisma.quoteRequest.create({
    data: {
      trackingCode: input.trackingCode,
      groupId: group?.id ?? null,
      serviceId: service?.id ?? null,
      customerId: input.customerId ?? null,
      serviceRequestId: serviceRequest && serviceRequest.id ? String(serviceRequest.id) : null,
      offerType,
      offerPrice,
      scheduleStart,
      scheduleEnd,
      timeStart,
      timeEnd,
      address: toInputJson(input.address ?? null),
      contact: toInputJson(input.contact ?? null),
      fieldsData: toInputJson(fieldsData),
      note: input.adDescription ?? null,
      status: serviceRequest ? QuoteRequestStatus.IN_PROGRESS : QuoteRequestStatus.PENDING,
    },
    include: {
      group: true,
      service: {
        include: {
          group: true,
        },
      },
      serviceRequest: {
        include: {
          service: true,
          offers: {
            include: {
              provider: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      province: true,
                      city: true,
                      district: true,
                      neighborhood: true,
                      addressLine: true,
                      postalCode: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              submittedAt: "desc",
            },
          },
        },
      },
    },
  });

  await notifyProvidersForQuoteRequest({ record: created, group, service, input });

  return created;
}
export async function listQuoteRequestsByCustomer(customerId: string): Promise<QuoteRequestCustomerRecord[]> {
  try {
    return await prisma.quoteRequest.findMany({
      where: { customerId },
      include: {
        customer: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                province: true,
                city: true,
                district: true,
                neighborhood: true,
                addressLine: true,
                postalCode: true,
                avatarUrl: true,
                userId: true,
                country: true,
                bio: true,
              },
            },
          },
        },
        service: {
          include: {
            group: true,
          },
        },
        group: true,
        serviceRequest: {
          include: {
            service: true,
            offers: {
              include: {
                provider: {
                  select: {
                    id: true,
                    email: true,
                    profile: {
                      select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        province: true,
                        city: true,
                        district: true,
                        neighborhood: true,
                        addressLine: true,
                        postalCode: true,
                        avatarUrl: true,
                        userId: true,
                        country: true,
                        bio: true,
                      },
                    },
                  },
                },
              },
              orderBy: {
                submittedAt: "desc",
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("listQuoteRequestsByCustomer failed:", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      customerId,
    });
    throw error;
  }
}

export async function getQuoteRequestForCustomer(params: {
  id: bigint;
  userId: string;
}): Promise<QuoteRequestCustomerRecord> {
  const { id, userId } = params;

  const record = await prisma.quoteRequest.findUnique({
    where: { id },
    include: {
      customer: {
        select: {
          id: true,
          email: true,
          profile: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              province: true,
              city: true,
              district: true,
              neighborhood: true,
              addressLine: true,
              postalCode: true,
              avatarUrl: true,
              userId: true,
              country: true,
              bio: true,
            },
          },
        },
      },
      service: {
        include: {
          group: true,
        },
      },
      group: true,
      serviceRequest: {
        include: {
          service: true,
          offers: {
            include: {
              provider: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      province: true,
                      city: true,
                      district: true,
                      neighborhood: true,
                      addressLine: true,
                      postalCode: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              submittedAt: "desc",
            },
          },
        },
      },
    },
  });

  if (!record || !record.customerId || record.customerId !== userId) {
    throw new Error("Quote request not found");
  }

  return record;
}

export async function getQuoteRequestPublic(params: {
  id?: string;
  trackingCode?: string;
}): Promise<QuoteRequestCustomerRecord | null> {
  const { id, trackingCode } = params;

  if (!id && !trackingCode) {
    return null;
  }

  // Öncelik: id varsa id ile, yoksa trackingCode ile ara
  let where: { id?: bigint } | { trackingCode?: string } | undefined;
  
  if (id) {
    try {
      where = { id: BigInt(id) };
    } catch {
      return null;
    }
  } else if (trackingCode) {
    where = { trackingCode };
  } else {
    return null;
  }

  const record = await prisma.quoteRequest.findUnique({
    where: where as { id: bigint } | { trackingCode: string },
    include: {
      customer: {
        select: {
          id: true,
          email: true,
          profile: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              province: true,
              city: true,
              district: true,
              neighborhood: true,
              addressLine: true,
              postalCode: true,
              avatarUrl: true,
              userId: true,
              country: true,
              bio: true,
            },
          },
        },
      },
      service: {
        include: {
          group: true,
        },
      },
      group: true,
      serviceRequest: {
        include: {
          service: true,
          offers: {
            include: {
              provider: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      province: true,
                      city: true,
                      district: true,
                      neighborhood: true,
                      addressLine: true,
                      postalCode: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              submittedAt: "desc",
            },
          },
        },
      },
    },
  });

  if (!record) {
    return null;
  }

  return record;
}

export type UpdateQuoteRequestDetailsInput = {
  scheduleStart?: string | null;
  scheduleEnd?: string | null;
  offerPrice?: number | null;
  note?: string | null;
  contactPreference?: "phone" | "email" | null;
};

export async function updateQuoteRequestDetails(params: {
  id: bigint;
  userId: string;
  data: UpdateQuoteRequestDetailsInput;
}): Promise<QuoteRequestCustomerRecord> {
  const { id, userId, data } = params;

  const record = await prisma.quoteRequest.findUnique({
    where: { id },
    include: {
      service: {
        include: {
          group: true,
        },
      },
      group: true,
      serviceRequest: {
        include: {
          service: true,
          offers: {
            include: {
              provider: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      province: true,
                      city: true,
                      district: true,
                      neighborhood: true,
                      addressLine: true,
                      postalCode: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              submittedAt: "desc",
            },
          },
        },
      },
    },
  });

  if (!record || !record.customerId || record.customerId !== userId) {
    throw new Error("Quote request not found");
  }

  const updateData: Prisma.QuoteRequestUpdateInput = {};
  const currentFieldsData = jsonToObject(record.fieldsData) ?? {};
  const currentContactData = jsonToObject(record.contact) ?? {};
  let shouldUpdateFields = false;
  let nextNote: string | null | undefined;

  if ("scheduleStart" in data) {
    updateData.scheduleStart = data.scheduleStart ? parseDate(data.scheduleStart) : null;
    updateData.timeStart = null;
  }
  if ("scheduleEnd" in data) {
    updateData.scheduleEnd = data.scheduleEnd ? parseDate(data.scheduleEnd) : null;
    updateData.timeEnd = null;
  }
  if ("offerPrice" in data) {
    if (data.offerPrice === null) {
      updateData.offerPrice = null;
    } else {
      const normalized = normalizeOfferPrice(data.offerPrice);
      if (!normalized) {
        throw new Error("Invalid offer price");
      }
      updateData.offerPrice = normalized;
    }
  }
  if ("note" in data) {
    nextNote = data.note ? data.note.trim() : "";
    const resolvedNote = nextNote.length ? nextNote : null;
    updateData.note = resolvedNote;
    (currentFieldsData as Record<string, unknown>).adDescription = resolvedNote;
    shouldUpdateFields = true;
  }

  if ("contactPreference" in data) {
    const preference = data.contactPreference;
    const nextContact: Record<string, unknown> = { ...currentContactData };
    if (!preference) {
      delete nextContact.preference;
      delete nextContact.preferredValue;
    } else {
      nextContact.preference = preference;
      if (preference === "phone") {
        nextContact.preferredValue =
          typeof nextContact.phone === "string" && nextContact.phone
            ? nextContact.phone
            : typeof nextContact.preferredValue === "string"
              ? nextContact.preferredValue
              : null;
      } else if (preference === "email") {
        nextContact.preferredValue =
          typeof nextContact.email === "string" && nextContact.email
            ? nextContact.email
            : typeof nextContact.preferredValue === "string"
              ? nextContact.preferredValue
              : null;
      }
    }
    updateData.contact = toInputJson(nextContact);
  }

  if (shouldUpdateFields) {
    updateData.fieldsData = toInputJson({
      ...currentFieldsData,
      fields:
        currentFieldsData && typeof currentFieldsData === "object" && !Array.isArray(currentFieldsData)
          ? ((currentFieldsData as Record<string, unknown>).fields ?? {})
          : {},
    });
  }

  const operations: Prisma.PrismaPromise<unknown>[] = [];

  if ("note" in data && record.serviceRequestId) {
    operations.push(
      prisma.serviceRequest.update({
        where: { id: record.serviceRequestId },
        data: {
          details: nextNote && nextNote.length ? nextNote : "",
        },
      }),
    );
  }

  const quoteUpdate = prisma.quoteRequest.update({
    where: { id },
    data: updateData,
    include: {
      service: {
        include: {
          group: true,
        },
      },
      group: true,
      serviceRequest: {
        include: {
          service: true,
          offers: {
            include: {
              provider: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      province: true,
                      city: true,
                      district: true,
                      neighborhood: true,
                      addressLine: true,
                      postalCode: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              submittedAt: "desc",
            },
          },
        },
      },
    },
  });

  operations.push(quoteUpdate);

  const results = await prisma.$transaction(operations);
  const updated = results[results.length - 1] as QuoteRequestCustomerRecord;
  return updated;
}

export async function cancelQuoteRequest(params: {
  id: bigint;
  userId?: string;
}): Promise<QuoteRequestCustomerRecord> {
  const { id, userId } = params;

  const record = await prisma.quoteRequest.findUnique({
    where: { id },
    include: {
      service: {
        include: {
          group: true,
        },
      },
      group: true,
      serviceRequest: {
        include: {
          service: true,
          offers: {
            include: {
              provider: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      province: true,
                      city: true,
                      district: true,
                      neighborhood: true,
                      addressLine: true,
                      postalCode: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              submittedAt: "desc",
            },
          },
        },
      },
    },
  });

  if (!record) {
    throw new Error("Quote request not found");
  }

  // Admin değilse, sadece kendi ilanını silebilir
  if (userId && record.customerId && record.customerId !== userId) {
    throw new Error("Quote request not found");
  }

  const operations: Prisma.PrismaPromise<unknown>[] = [];

  if (record.serviceRequestId) {
    operations.push(
      prisma.serviceRequest.update({
        where: { id: record.serviceRequestId },
        data: {
          status: ServiceRequestStatus.CANCELLED,
        },
      }),
    );
  }

  const quoteUpdate = prisma.quoteRequest.update({
    where: { id },
    data: {
      status: QuoteRequestStatus.CANCELLED,
    },
    include: {
      service: {
        include: {
          group: true,
        },
      },
      group: true,
      serviceRequest: {
        include: {
          service: true,
          offers: {
            include: {
              provider: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      province: true,
                      city: true,
                      district: true,
                      neighborhood: true,
                      addressLine: true,
                      postalCode: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              submittedAt: "desc",
            },
          },
        },
      },
    },
  });

  operations.push(quoteUpdate);

  const results = await prisma.$transaction(operations);
  const updated = results[results.length - 1] as QuoteRequestCustomerRecord;
  return updated;
}

export async function updateQuoteRequestActiveState(params: {
  id: bigint;
  userId: string;
  active: boolean;
}): Promise<QuoteRequestCustomerRecord> {
  const { id, userId, active } = params;

  const record = await prisma.quoteRequest.findUnique({
    where: { id },
    include: {
      customer: {
        select: {
          id: true,
          email: true,
          profile: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              province: true,
              city: true,
              district: true,
              neighborhood: true,
              addressLine: true,
              postalCode: true,
              avatarUrl: true,
              userId: true,
              country: true,
              bio: true,
            },
          },
        },
      },
      service: {
        include: {
          group: true,
        },
      },
      group: true,
      serviceRequest: {
        include: {
          service: true,
          offers: {
            include: {
              provider: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      province: true,
                      city: true,
                      district: true,
                      neighborhood: true,
                      addressLine: true,
                      postalCode: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              submittedAt: "desc",
            },
          },
        },
      },
    },
  });

  if (!record || !record.customerId || record.customerId !== userId) {
    throw new Error("Quote request not found");
  }

  let serviceRequest = record.serviceRequest;
  const previousOfferProviderIds =
    active && record.serviceRequest
      ? record.serviceRequest.offers
          .filter((offer) => {
            const statuses: OfferStatus[] = [OfferStatus.SUBMITTED, OfferStatus.UNDER_REVIEW, OfferStatus.DECLINED, OfferStatus.APPROVED];
            return statuses.includes(offer.status);
          })
          .map((offer) => offer.providerId)
          .filter((providerId): providerId is string => Boolean(providerId))
      : [];
  if (active && !serviceRequest) {
    const derivedInput = deriveQuoteInputFromRecord(record);
    const createdServiceRequest = await createServiceRequestFromQuote({
      customerId: userId,
      trackingCode: record.trackingCode,
      input: derivedInput,
      group: record.group,
      service: record.service,
    });
    serviceRequest = createdServiceRequest as any;
  }

  const operations: Array<Prisma.PrismaPromise<unknown>> = [];

  if (active) {
    if (serviceRequest) {
      operations.push(
        prisma.serviceRequest.update({
          where: { id: String(serviceRequest.id) },
          data: {
            status: ServiceRequestStatus.PUBLISHED,
            publishedAt: serviceRequest.publishedAt ?? new Date(),
          },
        }),
      );
    }
    operations.push(
      prisma.quoteRequest.update({
        where: { id },
        data: {
          status: QuoteRequestStatus.IN_PROGRESS,
          serviceRequestId: serviceRequest ? String(serviceRequest.id) : record.serviceRequestId,
        },
      }),
    );
  } else {
    if (serviceRequest) {
      operations.push(
        prisma.serviceRequest.update({
          where: { id: String(serviceRequest.id) },
          data: {
            status: ServiceRequestStatus.CLOSED,
          },
        }),
      );
    }
    operations.push(
      prisma.quoteRequest.update({
        where: { id },
        data: {
          status: QuoteRequestStatus.PAUSED,
        },
      }),
    );
  }

  if (operations.length > 0) {
    await prisma.$transaction(operations);
  }

  const updated = await prisma.quoteRequest.findUniqueOrThrow({
    where: { id },
    include: {
      service: {
        include: {
          group: true,
        },
      },
      group: true,
      serviceRequest: {
        include: {
          service: true,
          offers: {
            include: {
              provider: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: {
                      id: true,
                      firstName: true,
                      lastName: true,
                      province: true,
                      city: true,
                      district: true,
                      neighborhood: true,
                      addressLine: true,
                      postalCode: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              submittedAt: "desc",
            },
          },
        },
      },
    },
  });

  if (active) {
    const derivedInput = deriveQuoteInputFromRecord(updated);
    await notifyProvidersForQuoteRequest({
      record: updated,
      group: updated.group,
      service: updated.service,
      input: derivedInput,
    });
    if (previousOfferProviderIds.length > 0) {
      await notifyProvidersOfReactivatedRequest({
        record: updated,
        group: updated.group,
        service: updated.service,
        input: derivedInput,
        providerIds: previousOfferProviderIds,
      });
    }
  }

  return updated as any;
}

export async function listQuoteRequestsForProvider(userId: string): Promise<QuoteRequestCustomerRecord[]> {
  try {
    const provider = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        serviceAreas: true,
      },
    });

    if (!provider || !Array.isArray(provider.serviceAreas) || provider.serviceAreas.length == 0) {
      return [];
    }

    const records = await prisma.quoteRequest.findMany({
      where: {
        status: {
          in: [QuoteRequestStatus.IN_PROGRESS],
        },
        customerId: {
          not: userId,
        },
      },
      include: {
        customer: {
          select: {
            id: true,
            email: true,
            profile: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                province: true,
                city: true,
                district: true,
                neighborhood: true,
                addressLine: true,
                postalCode: true,
                avatarUrl: true,
                userId: true,
                country: true,
                bio: true,
              },
            },
          },
        },
        service: {
          include: {
            group: true,
          },
        },
        group: true,
        serviceRequest: {
          include: {
            service: true,
            offers: {
              where: {
                providerId: {
                  not: userId,
                },
              },
              include: {
                provider: {
                  select: {
                    id: true,
                    email: true,
                    profile: {
                      select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        province: true,
                        city: true,
                        district: true,
                        neighborhood: true,
                        addressLine: true,
                        postalCode: true,
                        avatarUrl: true,
                        userId: true,
                        country: true,
                        bio: true,
                      },
                    },
                  },
                },
              },
              orderBy: {
                submittedAt: "desc",
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return records.filter((record) => {
      try {
        if (!record.serviceRequest || record.serviceRequest.status !== ServiceRequestStatus.PUBLISHED) {
          return false;
        }
        const categoryGroup =
          resolveCategoryGroupFromSlug(record.group?.slug ?? record.service?.group?.slug ?? null) ?? CategoryGroup.DIGER;
        return provider.serviceAreas.includes(categoryGroup);
      } catch (error) {
        console.error("Error filtering quote request record:", error, { recordId: record.id });
        return false;
      }
    });
  } catch (error) {
    console.error("listQuoteRequestsForProvider failed:", error);
    throw error;
  }
}

export async function backfillQuoteNotificationsForProvider(providerId: string) {
  const provider = await prisma.user.findUnique({
    where: { id: providerId },
    select: {
      role: true,
      isActive: true,
      serviceAreas: true,
    },
  });

  if (!provider || !provider.isActive || provider.role !== Role.PROVIDER) {
    return;
  }

  const serviceAreas = Array.isArray(provider.serviceAreas) ? provider.serviceAreas : [];
  if (serviceAreas.length === 0) {
    return;
  }

  const activeStatuses: QuoteRequestStatus[] = [
    QuoteRequestStatus.PENDING,
    QuoteRequestStatus.REVIEW,
    QuoteRequestStatus.IN_PROGRESS,
  ];

  const records = await prisma.quoteRequest.findMany({
    where: {
      status: {
        in: activeStatuses,
      },
      customerId: {
        not: providerId,
      },
    },
    include: {
      service: {
        include: {
          group: true,
        },
      },
      group: true,
      serviceRequest: {
        include: {
          service: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  for (const record of records) {
    const groupSlug = record.group?.slug ?? record.service?.group?.slug ?? null;
    const resolvedCategoryGroup =
      resolveCategoryGroupFromSlug(groupSlug) ?? CategoryGroup.DIGER;

    if (!serviceAreas.includes(resolvedCategoryGroup)) {
      continue;
    }

    const existing = await prisma.notification.findFirst({
      where: {
        userId: providerId,
        template: "quote-request.new",
        payload: {
          path: ["trackingCode"],
          equals: record.trackingCode,
        },
      },
    });

    if (existing) {
      continue;
    }

    const derivedInput = deriveQuoteInputFromRecord(record);
    const payload = buildQuoteNotificationPayload({
      record: record as any,
      group: record.group ?? null,
      service: record.service ?? null,
      input: derivedInput,
    } as any);

    await queueQuoteNotificationForProvider(providerId, payload);
  }
}

export async function acceptQuoteRequestFixedPrice(params: {
  id: bigint;
  providerId: string;
}): Promise<QuoteRequestCustomerRecord> {
  const { id, providerId } = params;

  const record = await prisma.quoteRequest.findUnique({
    where: { id },
    include: {
      service: {
        include: {
          group: true,
        },
      },
      group: true,
      serviceRequest: {
        include: {
          service: true,
        },
      },
    },
  });

  if (!record) {
    throw new Error("Quote request not found");
  }

  if (!record.customerId) {
    throw new Error("Listing owner missing");
  }

  if (record.customerId === providerId) {
    throw new Error("Cannot accept your own listing");
  }

  if (record.offerType !== QuoteOfferType.GIVE || !record.offerPrice) {
    throw new Error("Fixed price is not available for this request");
  }

  if (record.status === QuoteRequestStatus.COMPLETED) {
    throw new Error("Quote request already completed");
  }

  let serviceRequest = record.serviceRequest;
  if (!serviceRequest) {
    const derivedInput = deriveQuoteInputFromRecord(record);
    serviceRequest = await createServiceRequestFromQuote({
      customerId: record.customerId ?? "",
      trackingCode: record.trackingCode,
      input: derivedInput,
      group: record.group,
      service: record.service,
    });
  }

  if (!serviceRequest) {
    throw new Error("Service request could not be prepared");
  }

  if (serviceRequest.status !== ServiceRequestStatus.PUBLISHED) {
    throw new Error("Listing is not active");
  }

  const amount = Number(record.offerPrice);
  const now = new Date();

  const updatedRecord = await prisma.$transaction(async (tx) => {
    await tx.offer.create({
      data: {
        providerId,
        requestId: serviceRequest!.id,
        amount,
        currency: "CAD",
        status: OfferStatus.APPROVED,
        message: "Fixed price accepted",
        reviewedAt: now,
      },
    });

    await tx.serviceRequest.update({
      where: { id: serviceRequest!.id },
      data: {
        status: ServiceRequestStatus.CLOSED,
      },
    });

    await tx.quoteRequest.update({
      where: { id },
      data: {
        status: QuoteRequestStatus.COMPLETED,
        serviceRequestId: serviceRequest!.id,
      },
    });

    return tx.quoteRequest.findUniqueOrThrow({
      where: { id },
      include: {
        service: {
          include: {
            group: true,
          },
        },
        group: true,
        serviceRequest: {
          include: {
            service: true,
            offers: {
              include: {
                provider: {
                  select: {
                    id: true,
                    email: true,
                    profile: {
                      select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        province: true,
                        city: true,
                        district: true,
                        neighborhood: true,
                        addressLine: true,
                        postalCode: true,
                      },
                    },
                  },
                },
              },
              orderBy: {
                submittedAt: "desc",
              },
            },
          },
        },
      },
    });
  });

  if (record.customerId) {
    const payload = {
      requestId: String(serviceRequest.id),
      serviceTitle: serviceRequest.title,
      amount,
      currency: "CAD",
      providerId,
      acceptedAt: now.toISOString(),
      trackingCode: record.trackingCode,
    } satisfies Record<string, unknown>;

    await Promise.all([
      queueNotification(record.customerId, "IN_APP", "offer.fixed.accepted", payload),
      queueNotification(record.customerId, "EMAIL", "offer.fixed.accepted", payload),
    ]);
  }

  return updatedRecord;
}

export function deriveQuoteInputFromRecord(record: QuoteRequestWithRelations): CreateQuoteRequestInput {
  const fieldsData = jsonToObject(record.fieldsData);
  const fields =
    fieldsData && typeof fieldsData.fields === "object" && fieldsData.fields !== null && !Array.isArray(fieldsData.fields)
      ? (fieldsData.fields as Record<string, unknown>)
      : undefined;

  const schedule = record.scheduleStart || record.scheduleEnd || record.timeStart || record.timeEnd
    ? {
        dateStart: record.scheduleStart ? record.scheduleStart.toISOString().slice(0, 10) : null,
        dateEnd: record.scheduleEnd ? record.scheduleEnd.toISOString().slice(0, 10) : null,
        timeStart: record.timeStart ? record.timeStart.toISOString().slice(11, 16) : null,
        timeEnd: record.timeEnd ? record.timeEnd.toISOString().slice(11, 16) : null,
      }
    : null;

  return {
    trackingCode: record.trackingCode,
    groupSlug: record.group?.slug ?? null,
    categoryLabel:
      (fieldsData?.categoryLabel as string | undefined) ?? record.group?.name ?? record.service?.group?.name ?? null,
    serviceSlug: record.service?.slug ?? null,
    serviceLabel: (fieldsData?.serviceLabel as string | undefined) ?? record.service?.name ?? null,
    customerId: record.customerId ?? null,
    adTitle: (fieldsData?.adTitle as string | undefined) ?? record.service?.name ?? "Hizmet Talebi",
    adDescription: record.note ?? (fieldsData?.adDescription as string | undefined) ?? null,
    schedule,
    address: jsonToObject(record.address) ?? undefined,
    contact: jsonToObject(record.contact) ?? undefined,
    offer: {
      type: record.offerType,
      price: record.offerPrice ? Number(record.offerPrice) : null,
    },
    fields,
    source: typeof fieldsData?.source === "string" ? (fieldsData.source as string) : null,
  };
}

function jsonToObject(value: Prisma.JsonValue | null | undefined): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

type CreateServiceRequestFromQuoteParams = {
  input: CreateQuoteRequestInput;
  customerId: string;
  trackingCode: string;
  group: JobGroupRecord | null;
  service: JobServiceRecord | null;
};

export async function createServiceRequestFromQuote(params: CreateServiceRequestFromQuoteParams) {
  const { input, customerId, trackingCode, group, service } = params;
  if (!customerId) {
    return null;
  }

  const baseSlug = service?.slug ?? group?.slug ?? input.groupSlug ?? input.categoryId ?? "genel";
  const normalizedBaseSlug = baseSlug.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  const categoryGroup = resolveCategoryGroupFromSlug(baseSlug) ?? CategoryGroup.DIGER;
  const categorySlug = `quote-${normalizedBaseSlug}`;
  const categoryTitle = group?.name ?? service?.group?.name ?? input.categoryLabel ?? "Talep Dönüşümleri";

  const category = await prisma.serviceCategory.upsert({
    where: { slug: categorySlug },
    update: {
      title: categoryTitle,
      categoryGroup,
    },
    create: {
      slug: categorySlug,
      title: categoryTitle,
      categoryGroup,
    },
  });

  const serviceSlug = `quote-${normalizedBaseSlug}${service ? `-${service.id}` : ""}`;
  const serviceTitle = service?.name ?? input.serviceLabel ?? input.adTitle ?? "Hizmet Talebi";
  const serviceDescription = input.adDescription ?? service?.description ?? null;

  const mappedService = await prisma.service.upsert({
    where: { slug: serviceSlug },
    update: {
      categoryId: category.id,
      title: serviceTitle,
      description: serviceDescription,
      notes: `QuoteRequest otomasyonu (${trackingCode})`,
      isActive: true,
    },
    create: {
      categoryId: category.id,
      slug: serviceSlug,
      title: serviceTitle,
      description: serviceDescription,
      notes: `QuoteRequest otomasyonu (${trackingCode})`,
      isActive: true,
    },
  });

  const addressRecord =
    input.address && typeof input.address === "object" && !Array.isArray(input.address)
      ? (input.address as Record<string, unknown>)
      : null;

  const fieldsSummary = summarizeQuoteFields(input.fields);
  const addressSummary = summarizeAddress(addressRecord);

  const detailsSections = [
    input.adDescription,
    fieldsSummary,
    addressSummary ? `Adres: ${addressSummary}` : null,
    `Takip Kodu: ${trackingCode}`,
  ].filter((section): section is string => Boolean(section && section.trim().length));

  const requestDetails =
    detailsSections.length > 0
      ? detailsSections.join("\n\n")
      : `Takip kodu ${trackingCode} için otomatik oluşturulan talep`;

  const declaredPrice = normalizeOfferPrice(input.offer?.price ?? null);
  const budgetMin =
    input.offer?.type === "give" && declaredPrice
      ? typeof declaredPrice.toNumber === "function"
        ? declaredPrice.toNumber()
        : Number(declaredPrice)
      : undefined;

  const baseRequest = await createServiceRequest(customerId, {
    serviceId: mappedService.id,
    title: input.adTitle ?? serviceTitle,
    details: requestDetails,
    city: getStringField(addressRecord, "city") ?? undefined,
    district: getStringField(addressRecord, "district") ?? undefined,
    budgetMin,
    budgetMax: undefined,
    preferredDate: input.schedule?.dateStart ?? undefined,
  });

  await prisma.serviceRequest.update({
    where: { id: baseRequest.id },
    data: {
      status: ServiceRequestStatus.PUBLISHED,
      publishedAt: new Date(),
    },
  });

  baseRequest.status = ServiceRequestStatus.PUBLISHED;
  baseRequest.publishedAt = new Date();

  return baseRequest;
}

function summarizeQuoteFields(fields: QuoteFieldsInput): string | null {
  if (!fields || typeof fields !== "object") {
    return null;
  }

  const source =
    typeof (fields as Record<string, unknown>)?.fields === "object" &&
    (fields as Record<string, unknown>).fields !== null &&
    !Array.isArray((fields as Record<string, unknown>).fields)
      ? ((fields as Record<string, unknown>).fields as Record<string, unknown>)
      : (fields as Record<string, unknown>);

  const entries = Object.entries(source)
    .map(([key, value]) => {
      if (value === null || value === undefined) {
        return null;
      }
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        return `- ${key}: ${value}`;
      }
      if (Array.isArray(value)) {
        return value.length ? `- ${key}: ${value.join(", ")}` : null;
      }
      return null;
    })
    .filter((entry): entry is string => Boolean(entry && entry.trim().length));

  return entries.length ? `Ek Alanlar:\n${entries.join("\n")}` : null;
}

function summarizeAddress(address: Record<string, unknown> | null): string | null {
  if (!address) {
    return null;
  }
  const parts = [
    getStringField(address, "street"),
    getStringField(address, "neighborhood"),
    getStringField(address, "district"),
    getStringField(address, "city"),
    getStringField(address, "province"),
    getStringField(address, "postalCode"),
  ].filter((part): part is string => Boolean(part && part.trim().length));
  return parts.length ? parts.join(", ") : null;
}
