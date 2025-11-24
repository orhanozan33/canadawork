/**
 * E-posta gönderme servisi
 */

import nodemailer from "nodemailer";
import { getQuoteRequestEmailTemplateModern, getQuoteRequestEmailSubject, type QuoteRequestEmailData } from "./emailTemplates";

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

/**
 * E-posta gönderme fonksiyonu
 * Nodemailer kullanarak SMTP üzerinden gerçek email gönderir
 * 
 * ⚠️ GEÇİCİ OLARAK DEVRE DIŞI: Mail gönderme şimdilik durduruldu
 */
export async function sendEmail(options: EmailOptions): Promise<void> {
  const { to, subject, html, from = process.env.SMTP_FROM || "noreply@canadawork.ca" } = options;

  // ⚠️ GEÇİCİ OLARAK DEVRE DIŞI - Mail gönderme durduruldu
  console.log("=".repeat(60));
  console.log("⚠️  E-POSTA GÖNDERME GEÇİCİ OLARAK DEVRE DIŞI");
  console.log("=".repeat(60));
  console.log(`Gönderen: ${from}`);
  console.log(`Alıcı: ${to}`);
  console.log(`Konu: ${subject}`);
  console.log("📧 Email gönderme şimdilik durduruldu");
  console.log("=".repeat(60));
  return;
  
  /* ORIGINAL CODE BELOW - UNCOMMENT TO ENABLE EMAIL SENDING

  // SMTP ayarlarını kontrol et
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  // Eğer SMTP ayarları yoksa, Ethereal Email (test servisi) kullan
  if (!smtpHost || !smtpUser || !smtpPass) {
    console.log("=".repeat(60));
    console.log("⚠️  SMTP AYARLARI BULUNAMADI");
    console.log("📧 Test için Ethereal Email kullanılıyor...");
    console.log("=".repeat(60));
    
    try {
      // Ethereal Email test hesabı oluştur
      const testAccount = await nodemailer.createTestAccount();
      
      const transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });

      const info = await transporter.sendMail({
        from: `"CanadaWork" <${testAccount.user}>`,
        to,
        subject,
        html,
      });

      // Ethereal Email'den preview URL'i al
      const previewUrl = nodemailer.getTestMessageUrl(info);

      console.log("=".repeat(60));
      console.log("✅ TEST E-POSTA GÖNDERİLDİ (Ethereal Email)");
      console.log("=".repeat(60));
      console.log(`Gönderen: ${testAccount.user}`);
      console.log(`Alıcı: ${to}`);
      console.log(`Konu: ${subject}`);
      console.log(`Message ID: ${info.messageId}`);
      if (previewUrl) {
        console.log(`📧 Email Preview URL: ${previewUrl}`);
        console.log("(Bu URL'den email'i görüntüleyebilirsiniz)");
      }
      console.log("=".repeat(60));
      console.log("💡 Gerçek email göndermek için .env dosyasına SMTP ayarlarını ekleyin");
      console.log("=".repeat(60));
      return;
    } catch (error) {
      console.log("=".repeat(60));
      console.log("⚠️  SMTP AYARLARI BULUNAMADI - E-posta gönderilmedi");
      console.log("=".repeat(60));
      console.log(`Gönderen: ${from}`);
      console.log(`Alıcı: ${to}`);
      console.log(`Konu: ${subject}`);
      console.log("=".repeat(60));
      console.log("📝 SMTP ayarlarını .env dosyasına ekleyin:");
      console.log("   SMTP_HOST=smtp.gmail.com (veya SMTP sunucunuz)");
      console.log("   SMTP_PORT=587");
      console.log("   SMTP_USER=your-email@gmail.com");
      console.log("   SMTP_PASS=your-app-password");
      console.log("   SMTP_FROM=noreply@canadawork.ca");
      console.log("=".repeat(60));
      return;
    }
  }

  try {
    // Nodemailer transporter oluştur
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(smtpPort || "587"),
      secure: smtpPort === "465", // 465 için true, diğerleri için false
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      // TLS ayarları
      tls: {
        rejectUnauthorized: false, // Self-signed sertifikalar için
      },
    });

    // Email gönder
    const info = await transporter.sendMail({
      from: `"CanadaWork" <${from}>`,
      to,
      subject,
      html,
    });

    console.log("=".repeat(60));
    console.log("✅ E-POSTA BAŞARIYLA GÖNDERİLDİ");
    console.log("=".repeat(60));
    console.log(`Gönderen: ${from}`);
    console.log(`Alıcı: ${to}`);
    console.log(`Konu: ${subject}`);
    console.log(`Message ID: ${info.messageId}`);
    console.log("=".repeat(60));
  } catch (error) {
    console.error("=".repeat(60));
    console.error("❌ E-POSTA GÖNDERME HATASI");
    console.error("=".repeat(60));
    console.error(`Hata:`, error);
    console.error("=".repeat(60));
    throw error;
  }
  */
}

/**
 * Yeni ilan oluşturulduğunda provider'lara e-posta gönder
 * Newspaper style şablon kullanılıyor
 */
export async function sendQuoteRequestEmailToProvider(
  providerEmail: string,
  providerName: string | null,
  data: QuoteRequestEmailData,
  preferredLanguage?: string
): Promise<void> {
  // Modern email template kullan (kullanıcının tercih ettiği dilde)
  const html = getQuoteRequestEmailTemplateModern({
    ...data,
    providerName: providerName || "Valued Professional",
  }, preferredLanguage || "tr");
  const subject = getQuoteRequestEmailSubject(data, preferredLanguage || "tr");

  await sendEmail({
    to: providerEmail,
    subject,
    html,
  });
}

