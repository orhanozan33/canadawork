import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { allowedOrigins } from "./core/env";
import { registerRoutes } from "./routes";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, origin ?? allowedOrigins[0]);
        } else {
          callback(new Error("Not allowed by CORS"));
        }
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Favicon 404'lerini sustur
  app.get("/favicon.ico", (_req, res) => res.status(204).end());

  const uploadsDirectories = [
    path.resolve(process.cwd(), "uploads"),
    path.resolve(process.cwd(), "public", "uploads"),
  ];

  uploadsDirectories.forEach((directory) => {
    if (fs.existsSync(directory)) {
      app.use("/uploads", express.static(directory));
    }
  });

  // Facebook crawler için özel route - /ilan/:id
  // Bu route, Facebook crawler'ı için HTML döndürür
  // registerRoutes'tan ÖNCE olmalı ki frontend static dosyalarından önce kontrol edilsin
  app.get("/ilan/:id", async (req, res, next) => {
    const userAgent = (req.get("user-agent") || "").toLowerCase();
    // Facebook bot user agent'ları - daha kapsamlı kontrol
    const isFacebookBot = 
      userAgent.includes("facebookexternalhit") || 
      userAgent.includes("facebot") ||
      userAgent.includes("facebook") ||
      userAgent.includes("whatsapp") || // WhatsApp da Facebook tarafından kullanılıyor
      userAgent.includes("linkedinbot") || // LinkedIn de benzer yapıda
      userAgent.includes("twitterbot") || // Twitter da benzer yapıda
      userAgent.includes("slackbot"); // Slack de benzer yapıda
    
    // Debug için log
    console.log("Request to /ilan/:id", {
      id: req.params.id,
      userAgent: req.get("user-agent"),
      isFacebookBot,
      headers: req.headers,
    });
    
    if (isFacebookBot) {
      try {
        const { id } = req.params;
        const { getQuoteRequestPublic } = await import("./modules/quoteRequests/quoteRequest.service");
        const { mapQuoteRequestRecord, extractObject } = await import("./modules/quoteRequests/quoteRequest.controller");
        
        const record = await getQuoteRequestPublic({ id });
        
        if (!record) {
          return res.status(404).send("İlan bulunamadı");
        }

        const mapped = mapQuoteRequestRecord(record);
        const fields = extractObject(record.fieldsData);
        const address = extractObject(record.address);
        
        const city = address && typeof address.city === "string" ? address.city : "";
        const province = address && typeof address.province === "string" ? address.province : "";
        const location = [city, province].filter(Boolean).join(", ") || "Lokasyon belirtilmemiş";
        
        const serviceName = mapped.serviceLabel || "Hizmet";
        const categoryName = mapped.categoryLabel || "";
        
        let description = fields && typeof fields.adDescription === "string" 
          ? fields.adDescription 
          : `${serviceName} hizmeti için teklif talebi. ${location}`;
        
        // Eğer description çok uzunsa kısalt (Facebook 300 karakter öneriyor)
        if (description.length > 300) {
          description = description.substring(0, 297) + "...";
        }
        
        const title = `${serviceName}${categoryName ? ` - ${categoryName}` : ""} | CanadaWork`;
        const baseUrl = req.protocol + "://" + req.get("host");
        const pageUrl = `${baseUrl}/ilan/${mapped.id}`;
        // Logo URL'si - SVG kullanıyoruz (Facebook SVG'yi destekler)
        const imageUrl = `${baseUrl}/images/canada-work-logo.svg`;
        
        // HTML escape helper
        const escapeHtml = (str: string) => {
          return str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
        };
        
        const html = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  
  <!-- Open Graph -->
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:site_name" content="CanadaWork" />
  <meta property="og:locale" content="tr_TR" />
  <meta property="og:image" content="${imageUrl}" />
  <meta property="og:image:secure_url" content="${imageUrl}" />
  <meta property="og:image:type" content="image/svg+xml" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${escapeHtml(title)}" />
  
  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${imageUrl}" />
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <p>${escapeHtml(description)}</p>
  <p><a href="${pageUrl}">İlanı görüntüle</a></p>
</body>
</html>`;
        
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "public, max-age=3600"); // 1 saat cache
        return res.send(html);
      } catch (error) {
        console.error("Facebook crawler HTML generation failed", error);
        // Hata durumunda da next() çağır, frontend'e yönlendir
        return next();
      }
    }
    
    // Normal kullanıcılar için frontend'e yönlendir
    // Frontend React uygulaması bu route'u handle edecek
    return next();
  });

  registerRoutes(app);

  // Global error handler middleware - tüm yakalanmamış hataları yakalar
  app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Unhandled error:", {
      message: err.message,
      stack: err.stack,
      url: req.url,
      method: req.method,
      body: req.body,
      query: req.query,
    });
    
    return res.status(500).json({
      message: "Bir hata oluştu. Lütfen tekrar deneyin.",
      error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  });

  // Global error handler - tüm hataları yakalar
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("❌ Global Error Handler:", {
      error: err.message,
      stack: err.stack,
      method: req.method,
      url: req.url,
      path: req.path,
    });
    
    const statusCode = err.statusCode || err.status || 500;
    const message = err.message || "Internal Server Error";
    
    res.status(statusCode).json({
      success: false,
      message: message,
      ...(process.env.NODE_ENV === "development" && { 
        stack: err.stack,
        error: err.message 
      }),
    });
  });

  // 404 handler
  app.use((req: express.Request, res: express.Response) => {
    console.error("404 - Endpoint not found:", {
      method: req.method,
      url: req.url,
      path: req.path,
      query: req.query,
      originalUrl: req.originalUrl,
    });
    res.status(404).json({ 
      message: "Endpoint bulunamadı",
      method: req.method,
      path: req.path,
    });
  });

  return app;
}

