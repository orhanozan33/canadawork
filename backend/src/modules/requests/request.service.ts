import { Prisma, Role, ServiceRequestStatus } from "@prisma/client";
import { prisma } from "../../core/prisma";
import { CreateRequestInput } from "./request.schema";
import { queueNotification } from "../notifications/notification.service";

type ServiceRequestWithCategory = Prisma.ServiceRequestGetPayload<{
  include: {
    service: {
      include: {
        category: true;
      };
    };
  };
}>;

export function createServiceRequest(customerId: string, input: CreateRequestInput) {
  return prisma.serviceRequest
    .create({
    data: {
      customerId,
      serviceId: input.serviceId,
      title: input.title,
      details: input.details,
      city: input.city,
      district: input.district,
      budgetMin: input.budgetMin ? input.budgetMin : undefined,
      budgetMax: input.budgetMax ? input.budgetMax : undefined,
      preferredDate: input.preferredDate ? new Date(input.preferredDate) : undefined,
      status: ServiceRequestStatus.PENDING_REVIEW,
    },
    include: {
        service: {
          include: {
            category: true,
          },
        },
    },
    })
    .then(async (request) => {
      await notifyProvidersForRequest(request);
      return request;
    });
}

export function listCustomerRequests(customerId: string) {
  return prisma.serviceRequest.findMany({
    where: { customerId },
    include: { service: true, offers: true },
    orderBy: { createdAt: "desc" },
  });
}

export function listRequestsForReview() {
  return prisma.serviceRequest.findMany({
    where: { status: ServiceRequestStatus.PENDING_REVIEW },
    include: {
      service: {
        include: {
          category: true,
        },
      },
      customer: true,
    },
    orderBy: { createdAt: "asc" },
  });
}

export function updateRequestStatus(id: string, status: ServiceRequestStatus, publishedAt?: Date) {
  return prisma.serviceRequest.update({
    where: { id },
    data: {
      status,
      publishedAt,
    },
  });
}

export function listPublishedRequests() {
  return prisma.serviceRequest.findMany({
    where: { status: ServiceRequestStatus.PUBLISHED },
    include: {
      service: true,
      customer: {
        select: {
          id: true,
          profile: true,
        },
      },
    },
    orderBy: { publishedAt: "desc" },
  });
}

async function notifyProvidersForRequest(request: ServiceRequestWithCategory) {
  const categoryGroup = request.service?.category?.categoryGroup;
  if (!categoryGroup) {
    return;
  }

  const providers = await prisma.user.findMany({
    where: {
      isActive: true,
      isEmployer: false,
      role: Role.PROVIDER,
      id: { not: request.customerId },
      serviceAreas: {
        has: categoryGroup,
      },
    },
    select: {
      id: true,
    },
  });

  await Promise.all(
    providers.map((provider) =>
      queueNotification(provider.id, "EMAIL", "service-request.new", {
        requestId: request.id,
        serviceTitle: request.service.title,
        categoryGroup,
        createdAt: request.createdAt,
      }),
    ),
  );
}

