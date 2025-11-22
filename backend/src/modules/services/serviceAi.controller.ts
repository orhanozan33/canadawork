import type { Request, Response } from "express";
import { prisma } from "../../core/prisma";
import { env } from "../../core/env";
import { logger } from "../../utils/logger";

const OPENAI_CHAT_COMPLETIONS_URL = "https://api.openai.com/v1/chat/completions";

export async function generateServiceFormFromAi(req: Request, res: Response) {
  if (!env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "AI entegrasyonu devre dışı. OPENAI_API_KEY tanımlı değil." });
  }

  try {
    const { id, name, question } = (req.body ?? {}) as {
      id?: string;
      name?: string;
      question?: string;
    };

    if (!id || !name) {
      return res.status(400).json({ error: "id ve name alanları zorunludur." });
    }

    const service = await prisma.service.findUnique({ where: { id } });
    if (!service) {
      return res.status(404).json({ error: "Hizmet bulunamadı." });
    }

    const promptQuestion =
      question && question.trim().length
        ? question.trim()
        : `\"${name}\" isimli hizmet için müşteri formunda sorulacak 5 temel alanı JSON olarak oluştur (key,label,type,options?).`;

    const prompt = `Müşteriden bilgi toplayacak form yapısını aşağıdaki formatta üret:
[
  { "key": "benzersiz_alan", "label": "Alan Başlığı", "type": "text|number|select|textarea|checkbox", "options": ["opsiyon"] }
]
Form konusu: ${name}.
Yanıtı mutlaka geçerli JSON olarak döndür.`;

    const completionResponse = await fetch(OPENAI_CHAT_COMPLETIONS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.4,
        messages: [
          { role: "system", content: "Sen deneyimli bir form tasarımcısısın." },
          { role: "user", content: prompt },
          { role: "user", content: promptQuestion },
        ],
      }),
    });

    if (!completionResponse.ok) {
      const errorPayload = await completionResponse.text();
      logger.error("OpenAI chat completions hatası", { status: completionResponse.status, errorPayload });
      return res.status(502).json({ error: "AI servisi yanıt veremedi" });
    }

    const completion = (await completionResponse.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = completion.choices?.[0]?.message?.content ?? "[]";
    let parsed: unknown;
    try {
      parsed = JSON.parse(content);
    } catch (parseError) {
      logger.error("AI yanıtı JSON parse edilemedi", { content, error: parseError });
      return res.status(500).json({ error: "AI yanıtı işlenemedi" });
    }

    await prisma.service.update({
      where: { id },
      data: {
        fieldsSchema: parsed,
      },
    });

    res.json({ ok: true, fieldsCount: Array.isArray(parsed) ? parsed.length : 0 });
  } catch (error) {
    logger.error("AI form üretimi başarısız", error);
    res.status(500).json({ error: "AI form üretimi başarısız" });
  }
}

