import type { Request, Response } from "express";
import { pageContentKeySchema, pageContentUpdateSchema } from "./pageContent.schema";
import { getPageContent, listPageContent, setPageContent } from "./pageContent.service";

export const PageContentController = {
  async list(request: Request, response: Response) {
    const keysParam = request.query.keys;
    let keys: string[] | undefined;
    if (typeof keysParam === "string" && keysParam.trim().length > 0) {
      keys = keysParam.split(",").map((key) => key.trim());
    }
    const records = await listPageContent(keys);
    response.json({ contents: records });
  },

  async get(request: Request, response: Response) {
    const parseResult = pageContentKeySchema.safeParse(request.params.key);
    if (!parseResult.success) {
      return response.status(400).json({ error: parseResult.error.format() });
    }
    const result = await getPageContent(parseResult.data);
    response.json({ content: result });
  },

  async update(request: Request, response: Response) {
    const keyResult = pageContentKeySchema.safeParse(request.params.key);
    if (!keyResult.success) {
      return response.status(400).json({ error: keyResult.error.format() });
    }
    const parseResult = pageContentUpdateSchema.safeParse(request.body);
    if (!parseResult.success) {
      return response.status(400).json({ error: parseResult.error.format() });
    }
    const result = await setPageContent(keyResult.data, parseResult.data.data);
    response.json({ content: result });
  },
};


