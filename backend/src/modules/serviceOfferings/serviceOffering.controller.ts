import type { Request, Response } from "express";
import {
  createServiceOfferingSchema,
  serviceOfferingAdminQuerySchema,
  serviceOfferingPublicQuerySchema,
  updateServiceOfferingSchema,
} from "./serviceOffering.schema";
import {
  createServiceOffering,
  deleteServiceOffering,
  listAdminServiceOfferings,
  listPublicServiceOfferings,
  updateServiceOffering,
} from "./serviceOffering.service";

export class ServiceOfferingController {
  static async publicList(request: Request, response: Response) {
    const parseResult = serviceOfferingPublicQuerySchema.safeParse(request.query);
    if (!parseResult.success) {
      return response.status(400).json({ error: parseResult.error.format() });
    }

    const { offerings, counts } = await listPublicServiceOfferings(parseResult.data);
    return response.json({ offerings, counts });
  }

  static async adminList(request: Request, response: Response) {
    const parseResult = serviceOfferingAdminQuerySchema.safeParse(request.query);
    if (!parseResult.success) {
      return response.status(400).json({ error: parseResult.error.format() });
    }

    const offerings = await listAdminServiceOfferings(parseResult.data);
    return response.json({ offerings });
  }

  static async create(request: Request, response: Response) {
    const parseResult = createServiceOfferingSchema.safeParse(request.body);
    if (!parseResult.success) {
      return response.status(400).json({ error: parseResult.error.format() });
    }

    const offering = await createServiceOffering(parseResult.data);
    return response.status(201).json({ offering });
  }

  static async update(request: Request, response: Response) {
    const { id } = request.params;
    const parseResult = updateServiceOfferingSchema.safeParse(request.body);
    if (!parseResult.success) {
      return response.status(400).json({ error: parseResult.error.format() });
    }

    const offering = await updateServiceOffering(id, parseResult.data);
    return response.json({ offering });
  }

  static async delete(request: Request, response: Response) {
    const { id } = request.params;
    await deleteServiceOffering(id);
    return response.status(204).send();
  }
}





