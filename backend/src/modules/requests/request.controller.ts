import type { Response } from "express";
import { ServiceRequestStatus } from "@prisma/client";
import { authGuard, type AuthenticatedRequest } from "../../middleware/authGuard";
import {
  createServiceRequest,
  listCustomerRequests,
  listPublishedRequests,
  listRequestsForReview,
  updateRequestStatus,
} from "./request.service";
import { createRequestSchema, reviewRequestSchema } from "./request.schema";
import { logger } from "../../utils/logger";

export const RequestController = {
  create: async (req: AuthenticatedRequest, res: Response) => {
    const payload = createRequestSchema.parse(req.body);
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const request = await createServiceRequest(req.user.id, payload);
    logger.info("New service request created", { requestId: request.id, customerId: req.user.id });
    res.status(201).json({ request });
  },

  customerList: async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const requests = await listCustomerRequests(req.user.id);
    res.json({ requests });
  },

  adminReviewList: async (_req: AuthenticatedRequest, res: Response) => {
    const requests = await listRequestsForReview();
    res.json({ requests });
  },

  adminReview: async (req: AuthenticatedRequest, res: Response) => {
    const { status } = reviewRequestSchema.parse(req.body);
    const requestId = req.params.id;

    let newStatus = ServiceRequestStatus.PENDING_REVIEW;
    let publishedAt: Date | undefined;

    switch (status) {
      case "PUBLISHED":
        newStatus = ServiceRequestStatus.PUBLISHED;
        publishedAt = new Date();
        break;
      case "DECLINED":
        newStatus = ServiceRequestStatus.CLOSED;
        break;
      case "CANCELLED":
        newStatus = ServiceRequestStatus.CANCELLED;
        break;
      default:
        break;
    }

    const updated = await updateRequestStatus(requestId, newStatus, publishedAt);
    res.json({ request: updated });
  },

  publishedList: async (_req: AuthenticatedRequest, res: Response) => {
    const requests = await listPublishedRequests();
    res.json({ requests });
  },
};

export const customerGuard = authGuard(["CUSTOMER", "ADMIN", "SUPER_ADMIN"]);
export const adminGuard = authGuard(["ADMIN", "SUPER_ADMIN"]);
export const providerGuard = authGuard(["PROVIDER", "ADMIN", "SUPER_ADMIN"]);

