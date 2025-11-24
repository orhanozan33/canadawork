/**
 * E-posta template'leri
 */

export interface QuoteRequestEmailData {
  providerName: string;
  serviceTitle: string;
  categoryLabel: string;
  description: string;
  location: string;
  budget?: string;
  requestDate: string;
  trackingCode?: string;
  requestUrl: string;
  baseUrl?: string; // Resimler için base URL (opsiyonel)
}

/**
 * Yeni ilan oluşturulduğunda provider'lara gönderilecek e-posta template'i
 * Modern, profesyonel ve email client uyumlu tasarım
 */
export function getQuoteRequestEmailTemplate(data: QuoteRequestEmailData): string {
  const {
    providerName,
    serviceTitle,
    categoryLabel,
    description,
    location,
    budget,
    requestDate,
    trackingCode,
    requestUrl,
    baseUrl = "https://canadawork.ca", // Varsayılan base URL
  } = data;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Job Opportunity - Canadawork</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background-color: #f5f5f5;
      line-height: 1.6;
    }
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
    }
    .email-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 0;
      text-align: center;
      color: #ffffff;
      position: relative;
      overflow: hidden;
      height: 250px; /* Sabit yükseklik - resmin tam görünmesi için */
    }
    .email-header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-image: url('${baseUrl}/images/hero-canada-workers.jpg.png');
      background-size: cover; /* Resmin alanı tamamen kaplaması için */
      background-position: center bottom; /* Alt kısma hizala, boşluk olmasın */
      transform: translateY(1%); /* Resmi %1 aşağı kaydır (%8 daha aşağı kaydırıldı: -7% -> 1%) */
      background-repeat: no-repeat;
      opacity: 0.85; /* Canlı renkler için opacity artırıldı: 0.3 -> 0.85 */
      z-index: 0;
    }
    .email-header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 700;
      position: relative;
      z-index: 1;
    }
    .email-header p {
      margin: 10px 0 0 0;
      font-size: 16px;
      opacity: 0.9;
      position: relative;
      z-index: 1;
    }
    .email-body {
      padding: 40px 30px;
    }
    .greeting {
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 20px;
    }
    .opportunity-card {
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
      border-left: 4px solid #3b82f6;
      border-radius: 8px;
      padding: 25px;
      margin: 25px 0;
    }
    .opportunity-title {
      font-size: 22px;
      font-weight: 700;
      color: #1e40af;
      margin: 0 0 15px 0;
    }
    .info-row {
      display: flex;
      margin-bottom: 12px;
      align-items: flex-start;
    }
    .info-label {
      font-weight: 600;
      color: #4b5563;
      min-width: 120px;
      font-size: 14px;
    }
    .info-value {
      color: #1f2937;
      font-size: 14px;
      flex: 1;
    }
    .description-box {
      background-color: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      padding: 15px;
      margin-top: 15px;
    }
    .description-text {
      color: #374151;
      font-size: 14px;
      line-height: 1.7;
      margin: 0;
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #ffffff !important;
      text-decoration: none;
      padding: 16px 32px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 16px;
      text-align: center;
      margin: 30px 0;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s;
    }
    .cta-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
    }
    .cta-container {
      text-align: center;
    }
    .footer {
      background-color: #f9fafb;
      padding: 30px;
      text-align: center;
      border-top: 1px solid #e5e7eb;
    }
    .footer-text {
      color: #6b7280;
      font-size: 13px;
      margin: 5px 0;
    }
    .footer-link {
      color: #667eea;
      text-decoration: none;
    }
    .badge {
      display: inline-block;
      background-color: #10b981;
      color: #ffffff;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      margin-left: 8px;
    }
    @media only screen and (max-width: 600px) {
      .email-body {
        padding: 25px 20px;
      }
      .info-row {
        flex-direction: column;
      }
      .info-label {
        margin-bottom: 4px;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- Header -->
    <div class="email-header">
      <!-- Hero resim CSS'te background-image olarak gösteriliyor, HTML'deki img kaldırıldı -->
    </div>

    <!-- Body -->
    <div class="email-body">
      <div class="greeting">
        Hello ${providerName || 'Valued Professional'},
      </div>

      <p style="color: #4b5563; font-size: 15px; margin-bottom: 25px;">
        A new job opportunity that matches your profile has been found! Review the details below and submit your offer.
      </p>

      <!-- Opportunity Card -->
      <div class="opportunity-card">
        <h2 class="opportunity-title">
          ${serviceTitle || 'New Job Request'}
        </h2>

        ${trackingCode ? `
        <div class="info-row" style="margin-bottom: 15px;">
          <span class="info-label">Ad No:</span>
          <span class="info-value" style="font-weight: 700; color: #1e40af; font-size: 16px;">${trackingCode.startsWith('#') ? trackingCode.substring(1) : trackingCode}</span>
        </div>
        ` : ''}

        <div class="info-row">
          <span class="info-label">Category:</span>
          <span class="info-value">${categoryLabel || 'Not Specified'}</span>
        </div>

        ${location ? `
        <div class="info-row">
          <span class="info-label">Location:</span>
          <span class="info-value">${location}</span>
        </div>
        ` : ''}

        ${budget ? `
        <div class="info-row">
          <span class="info-label">Budget:</span>
          <span class="info-value" style="font-weight: 600; color: #10b981; font-size: 16px;">${budget}</span>
        </div>
        ` : ''}

        <div class="info-row">
          <span class="info-label">Date:</span>
          <span class="info-value">${requestDate}</span>
        </div>

        ${description ? `
        <div class="description-box">
          <p class="description-text">${description}</p>
        </div>
        ` : ''}
      </div>

      <!-- CTA Button -->
      <div class="cta-container">
        <a href="${requestUrl}" class="cta-button">
          Submit Offer & View Details
        </a>
      </div>

      <p style="color: #6b7280; font-size: 13px; margin-top: 30px; text-align: center;">
        Please do not reply to this email. You can contact us through the platform for any questions.
      </p>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p class="footer-text" style="margin-bottom: 15px;">
        <img src="${baseUrl}/images/canada-work-logo.svg" alt="Canadawork Logo" style="height: 35px; width: auto; margin: 0 auto; display: block;" />
      </p>
      <p class="footer-text">
        <strong>Canada's Trusted Job Platform</strong>
      </p>
      <p class="footer-text">
        <a href="https://canadawork.ca" class="footer-link">canadawork.ca</a> | 
        <a href="https://canadawork.ca/uye-paneli" class="footer-link">My Account</a>
      </p>
      <p class="footer-text" style="margin-top: 20px; font-size: 12px; color: #9ca3af;">
        This email has been sent to inform you about job opportunities that match your profile.<br>
        You can manage your email notifications in your account settings.
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * E-posta subject (konu) satırı
 */
export function getQuoteRequestEmailSubject(data: QuoteRequestEmailData, language: string = "tr"): string {
  const translations: Record<string, string> = {
    en: `🎯 New Job Opportunity: ${data.serviceTitle || 'New Job Request'} - Canadawork`,
    fr: `🎯 Nouvelle Opportunité d'Emploi: ${data.serviceTitle || 'Nouvelle Demande d\'Emploi'} - Canadawork`,
    tr: `🎯 Yeni İş Fırsatı: ${data.serviceTitle || 'Yeni İş Talebi'} - Canadawork`,
    it: `🎯 Nuova Opportunità di Lavoro: ${data.serviceTitle || 'Nuova Richiesta di Lavoro'} - Canadawork`,
    es: `🎯 Nueva Oportunidad de Trabajo: ${data.serviceTitle || 'Nueva Solicitud de Trabajo'} - Canadawork`,
    ar: `🎯 فرصة عمل جديدة: ${data.serviceTitle || 'طلب عمل جديد'} - Canadawork`,
    fa: `🎯 فرصت شغلی جدید: ${data.serviceTitle || 'درخواست شغل جدید'} - Canadawork`,
    zh: `🎯 新工作机会: ${data.serviceTitle || '新工作请求'} - Canadawork`,
    ja: `🎯 新しい仕事の機会: ${data.serviceTitle || '新しい仕事のリクエスト'} - Canadawork`,
    hi: `🎯 नई नौकरी का अवसर: ${data.serviceTitle || 'नई नौकरी का अनुरोध'} - Canadawork`,
    he: `🎯 הזדמנות עבודה חדשה: ${data.serviceTitle || 'בקשת עבודה חדשה'} - Canadawork`,
  };
  return translations[language] || translations["en"];
}

/**
 * Alternatif e-posta şablonu - Basit HTML tablo tabanlı
 */
export function getQuoteRequestEmailTemplateSimple(data: QuoteRequestEmailData): string {
  const {
    providerName,
    serviceTitle,
    categoryLabel,
    description,
    location,
    budget,
    requestDate,
    trackingCode,
    requestUrl,
    baseUrl = "https://canadawork.ca",
  } = data;

  const siteName = "CanadaWork";
  const currentYear = new Date().getFullYear();
  const ilanBasligi = serviceTitle || 'New Job Opportunity';
  const firmaAdi = "CanadaWork";
  const sehir = location || 'Not Specified';
  const ilanOzeti = description || 'A new job opportunity is available. Click below to view details and submit your offer.';
  const ilanUrl = requestUrl;
  const unsubscribeUrl = `${baseUrl}/uye-paneli/ayarlar`;

  return `
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>New Job Opportunity - ${siteName}</title>
  </head>
  <body style="font-family: Arial, Helvetica, sans-serif; background:#f7f7f7; padding:20px; margin:0;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; margin:0 auto; background:#ffffff; border:1px solid #e6e6e6;">
      <tr>
        <td style="padding:20px; text-align:center; border-bottom:1px solid #eee;">
          <!-- Logo -->
          <img src="${baseUrl}/images/canada-work-logo.svg" alt="CanadaWork Logo" style="max-width:180px; width:100%; height:auto; display:block; margin:0 auto 10px;" />
          <h1 style="margin:0; font-size:20px; color:#222;">New Job Opportunity Published</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:20px;">
          <h2 style="margin:0 0 10px 0; font-size:18px; color:#111;">${ilanBasligi}</h2>
          <p style="margin:0 0 8px 0; color:#555;">
            <strong>Company:</strong> ${firmaAdi} &nbsp; | &nbsp; 
            <strong>Location:</strong> ${sehir}
            ${categoryLabel ? ` &nbsp; | &nbsp; <strong>Category:</strong> ${categoryLabel}` : ''}
            ${trackingCode ? ` &nbsp; | &nbsp; <strong>Ad No:</strong> ${trackingCode.startsWith('#') ? trackingCode.substring(1) : trackingCode}` : ''}
          </p>
          ${budget ? `<p style="margin:0 0 8px 0; color:#555;"><strong>Budget:</strong> ${budget}</p>` : ''}
          <p style="margin:0 0 8px 0; color:#555;"><strong>Date:</strong> ${requestDate}</p>
          <p style="color:#333; line-height:1.5;">${ilanOzeti}</p>
          <p style="text-align:center; margin:20px 0;">
            <a href="${ilanUrl}" style="background:#1a73e8; color:#fff; padding:12px 18px; text-decoration:none; border-radius:4px; display:inline-block; font-weight:600;">View Listing & Submit Offer</a>
          </p>
          <hr style="border:none; border-top:1px solid #eee; margin:20px 0;" />
          <p style="font-size:12px; color:#888; margin:0;">
            This notification was sent by ${siteName}. To disable notifications, <a href="${unsubscribeUrl}" style="color:#1a73e8;">click here</a>.
          </p>
        </td>
      </tr>
      <tr>
        <td style="padding:12px; text-align:center; background:#fafafa; border-top:1px solid #eee; font-size:12px; color:#777;">
          © ${currentYear} ${siteName} — All rights reserved.
        </td>
      </tr>
    </table>
  </body>
</html>
  `.trim();
}

/**
 * İlan paylaşım kartı - Kullanıcılar "ilanı paylaş" dediğinde kullanılacak
 * WANTED poster stili tasarım
 */
export function getListingShareCard(data: QuoteRequestEmailData): string {
  const {
    providerName,
    serviceTitle,
    categoryLabel,
    description,
    location,
    budget,
    requestDate,
    trackingCode,
    requestUrl,
    baseUrl = "https://canadawork.ca",
  } = data;

  // Kategori ikonları
  const categoryIcons: Record<string, string> = {
    'Cleaning': '🧹',
    'Renovation': '🔧',
    'Moving': '🚚',
    'Transfer': '🚗',
    'Repair': '🛠️',
    'Private Lessons': '🎓',
    'Organization': '🎉',
    'Job Postings': '💼',
  };
  
  const categoryIcon = categoryIcons[categoryLabel || ''] || '📋';
  
  return `
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CanadaWork - Facebook Cover</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Rye&family=Special+Elite&family=Crimson+Text:wght@400;700;900&display=swap');
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Crimson Text', serif;
            background: #1a1a1a;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            padding: 20px;
        }
        
        /* Email Container: 820px genişlik, yükseklik içeriğe göre */
        .email-container {
            width: 820px;
            min-height: 312px;
            background: #e8dcc4;
            position: relative;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0,0,0,0.4);
        }
        
        /* Vintage texture */
        .email-container::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-image: 
                repeating-linear-gradient(
                    0deg,
                    transparent,
                    transparent 2px,
                    rgba(92, 64, 32, 0.03) 2px,
                    rgba(92, 64, 32, 0.03) 4px
                );
            pointer-events: none;
            opacity: 0.6;
        }
        
        /* Dark border frame */
        .frame {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            border: 12px solid #3e2723;
            box-shadow: inset 0 0 0 3px #8b6f47;
            pointer-events: none;
            z-index: 10;
        }
        
        /* Coffee stains */
        .stain {
            position: absolute;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(101, 67, 33, 0.12), transparent 70%);
        }
        
        .stain1 {
            width: 100px;
            height: 100px;
            top: 20px;
            right: 50px;
        }
        
        .stain2 {
            width: 80px;
            height: 80px;
            bottom: 30px;
            left: 60px;
        }
        
        /* Content container */
        .content {
            position: relative;
            z-index: 5;
            min-height: 100%;
            display: grid;
            grid-template-columns: 380px 1fr;
            gap: 0;
            padding: 20px 30px;
        }
        
        /* Left side - WANTED poster style */
        .left-section {
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            border-right: 4px double #3e2723;
            padding-right: 25px;
            min-height: 100%;
        }
        
        .wanted-badge {
            text-align: center;
            margin-bottom: 8px;
        }
        
        .wanted-badge .stars {
            font-size: 20px;
            color: #3e2723;
            letter-spacing: 8px;
        }
        
        .wanted-title {
            font-family: 'Rye', cursive;
            font-size: 72px;
            text-align: center;
            color: #000;
            text-transform: uppercase;
            letter-spacing: 8px;
            line-height: 1;
            text-shadow: 3px 3px 0px rgba(0,0,0,0.1);
            margin-bottom: 8px;
        }
        
        .subtitle {
            font-family: 'Special Elite', cursive;
            font-size: 18px;
            text-align: center;
            color: #3e2723;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin-bottom: 12px;
        }
        
        .divider {
            height: 3px;
            background: repeating-linear-gradient(
                90deg,
                #3e2723 0px,
                #3e2723 8px,
                transparent 8px,
                transparent 12px
            );
            margin: 8px 0;
        }
        
        .description {
            font-family: 'Crimson Text', serif;
            font-size: 15px;
            text-align: center;
            color: #2d1810;
            line-height: 1.4;
        }
        
        .description strong {
            font-weight: 900;
            font-size: 17px;
            color: #000;
        }
        
        /* Right side - Services & Info */
        .right-section {
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            padding-left: 25px;
            min-height: 100%;
        }
        
        .services-title {
            font-family: 'Special Elite', cursive;
            font-size: 20px;
            text-align: center;
            text-transform: uppercase;
            letter-spacing: 3px;
            color: #3e2723;
            margin-bottom: 15px;
        }
        
        .services-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
            margin-bottom: 15px;
        }
        
        .service-item {
            background: rgba(255, 255, 255, 0.6);
            border: 2px solid #3e2723;
            padding: 10px 8px;
            text-align: center;
            transition: transform 0.2s;
        }
        
        .service-item:hover {
            transform: translateY(-2px);
            background: rgba(255, 255, 255, 0.8);
        }
        
        .service-item .icon {
            font-size: 26px;
            margin-bottom: 4px;
        }
        
        .service-item .name {
            font-family: 'Crimson Text', serif;
            font-size: 12px;
            font-weight: 700;
            color: #2d1810;
        }
        
        .info-box {
            background: #3e2723;
            color: #e8dcc4;
            padding: 12px;
            text-align: center;
            border: 3px double #8b6f47;
        }
        
        .info-box .title {
            font-family: 'Special Elite', cursive;
            font-size: 16px;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin-bottom: 6px;
        }
        
        .info-box .text {
            font-family: 'Crimson Text', serif;
            font-size: 13px;
            line-height: 1.3;
        }
        
        .languages {
            text-align: center;
            font-size: 20px;
            margin-top: 12px;
            letter-spacing: 8px;
        }
        
        /* Corner decorations */
        .corner {
            position: absolute;
            width: 40px;
            height: 40px;
            border: 3px solid #3e2723;
            z-index: 11;
        }
        
        .corner.tl {
            top: 18px;
            left: 18px;
            border-right: none;
            border-bottom: none;
        }
        
        .corner.tr {
            top: 18px;
            right: 18px;
            border-left: none;
            border-bottom: none;
        }
        
        .corner.bl {
            bottom: 18px;
            left: 18px;
            border-right: none;
            border-top: none;
        }
        
        .corner.br {
            bottom: 18px;
            right: 18px;
            border-left: none;
            border-top: none;
        }
        
        @media (max-width: 850px) {
            .email-container {
                width: 100%;
                height: auto;
                aspect-ratio: 820 / 312;
            }
            
            .content {
                grid-template-columns: 1fr;
                gap: 20px;
            }
            
            .left-section {
                border-right: none;
                border-bottom: 4px double #3e2723;
                padding-right: 0;
                padding-bottom: 20px;
            }
            
            .right-section {
                padding-left: 0;
            }
            
            .wanted-title {
                font-size: 52px;
            }
        }
        
        .wanted-title,
        .subtitle,
        .description,
        .info-box {
            cursor: move;
            user-select: none;
            transition: opacity 0.2s, transform 0.1s;
        }
        
        .wanted-title:hover,
        .subtitle:hover,
        .description:hover,
        .info-box:hover {
            opacity: 0.9;
        }
        
        .dragging {
            opacity: 0.7 !important;
            cursor: grabbing !important;
            z-index: 100 !important;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Frame -->
        <div class="frame"></div>
        
        <!-- Corner decorations -->
        <div class="corner tl"></div>
        <div class="corner tr"></div>
        <div class="corner bl"></div>
        <div class="corner br"></div>
        
        <!-- Coffee stains -->
        <div class="stain stain1"></div>
        <div class="stain stain2"></div>
        
        <!-- Content -->
        <div class="content">
            <!-- Left Section - WANTED Poster -->
            <div class="left-section">
                <div class="wanted-badge">
                    <div class="stars">★ ★ ★</div>
                </div>
                
                <h1 class="wanted-title">WANTED</h1>
                
                <div class="divider"></div>
                
                <h2 class="subtitle">${serviceTitle ? serviceTitle.toUpperCase() : 'SERVICE PROVIDERS'}<br>WANTED</h2>
                
                <div class="divider"></div>
                
                <!-- Special Benefits Box - Sol tarafta altta -->
                <div class="info-box" style="margin-top: 20px;">
                    <div class="title">★ Special Benefits ★</div>
                    <div class="text">
                        AI Translation • Professional Tools • 24/7 Support
                    </div>
                </div>
            </div>
            
            <!-- Right Section - Job Details -->
            <div class="right-section">
                <div style="flex: 1;">
                    <p class="description" style="text-align: left; margin-bottom: 15px; line-height: 1.6;">
                        ${trackingCode ? `<strong>Ad No:</strong> ${trackingCode.startsWith('#') ? trackingCode.substring(1) : trackingCode}<br>` : ''}
                        ${categoryLabel ? `<strong>Category:</strong> ${categoryIcon} ${categoryLabel}<br>` : ''}
                        ${location ? `<strong>Location:</strong> ${location}<br>` : ''}
                        ${budget ? `<strong>Budget:</strong> ${budget}<br>` : ''}
                        <strong>Date:</strong> ${requestDate}
                    </p>
                    
                    ${description ? `
                    <p class="description" style="text-align: left; font-style: italic; margin-bottom: 20px; line-height: 1.5; color: #2d1810;">
                        "${description}"
                    </p>
                    ` : ''}
                </div>
                
                <div style="text-align: center; margin-top: auto; padding-top: 20px;">
                    <a href="${requestUrl}" style="background: #3e2723; color: #e8dcc4; padding: 12px 24px; text-decoration: none; border: 3px double #8b6f47; display: inline-block; font-family: 'Special Elite', cursive; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; font-weight: 700;">
                        Submit Offer & View Details
                    </a>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
  `.trim();
}

/**
 * Email için WANTED poster stili template - Resimdeki tasarıma göre
 */
export function getQuoteRequestEmailTemplateModern(data: QuoteRequestEmailData, language: string = "tr"): string {
  const {
    providerName,
    serviceTitle,
    categoryLabel,
    description,
    location,
    budget,
    requestDate,
    trackingCode,
    requestUrl,
    baseUrl = "https://canadawork.ca",
  } = data;

  // Kategori ikonları ve Türkçe isimleri
  const categoryData: Record<string, { icon: string; name: string }> = {
    'Cleaning': { icon: '🧹', name: 'Temizlik' },
    'Renovation': { icon: '🔧', name: 'Tadilat' },
    'Moving': { icon: '🚚', name: 'Taşımacılık' },
    'Transfer': { icon: '🚗', name: 'Taşımacılık' },
    'Repair': { icon: '🛠️', name: 'Tamirat' },
    'Private Lessons': { icon: '🎓', name: 'Özel Ders' },
    'Organization': { icon: '🎉', name: 'Organizasyon' },
    'Job Postings': { icon: '💼', name: 'İş İlanları' },
  };
  
  const categoryInfo = categoryData[categoryLabel || ''] || { icon: '📋', name: 'Genel' };

  return `
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>Hizmet Sağlayıcılar Aranıyor - CanadaWork</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rye&family=Special+Elite&family=Crimson+Text:wght@400;700;900&display=swap">
    <!--[if mso]>
    <style type="text/css">
        body, table, td {font-family: Arial, sans-serif !important;}
    </style>
    <![endif]-->
    <style>
        @media only screen and (max-width: 600px) {
            .email-container { width: 100% !important; }
            .content-box { padding: 20px !important; }
            .category-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
    </style>
</head>
<body style="margin: 0; padding: 0; background-color: #000000; font-family: 'Crimson Text', serif;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #000000;">
        <tr>
            <td align="center" style="padding: 40px 20px;">
                <!-- Main Container -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="820" style="max-width: 820px; background-color: #e8dcc4; border: 12px solid #3e2723; box-shadow: 0 20px 60px rgba(0,0,0,0.4);">
                    <!-- Top Section: WANTED Header -->
                    <tr>
                        <td style="padding: 30px 30px 20px 30px; text-align: center; background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(92, 64, 32, 0.03) 2px, rgba(92, 64, 32, 0.03) 4px);">
                            <!-- Stars -->
                            <div style="font-size: 20px; color: #3e2723; letter-spacing: 8px; margin-bottom: 10px;">★ ★ ★</div>
                            
                            <!-- WANTED Title -->
                            <h1 style="margin: 0; font-family: 'Rye', cursive; font-size: 72px; text-align: center; color: #000; text-transform: uppercase; letter-spacing: 8px; line-height: 1; text-shadow: 3px 3px 0px rgba(0,0,0,0.1);">
                                WANTED
                            </h1>
                            
                            <!-- Divider -->
                            <div style="height: 3px; background: repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 8px, transparent 8px, transparent 12px); margin: 15px 0;"></div>
                            
                            <!-- Subtitle -->
                            <h2 style="margin: 0; font-family: 'Special Elite', cursive; font-size: 18px; text-align: center; color: #3e2723; text-transform: uppercase; letter-spacing: 2px;">
                                HİZMET SAĞLAYICILAR ARANIYOR
                            </h2>
                            
                            <div style="height: 3px; background: repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 8px, transparent 8px, transparent 12px); margin: 15px 0;"></div>
                        </td>
                    </tr>
                    
                    <!-- Job Details Section -->
                    <tr>
                        <td style="padding: 30px; border: 4px double #3e2723; background-color: #e8dcc4;">
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                <tr>
                                    <td style="padding-bottom: 20px;">
                                        <h3 style="margin: 0 0 15px 0; font-family: 'Special Elite', cursive; font-size: 18px; text-align: center; text-transform: uppercase; letter-spacing: 2px; color: #1a0d08; font-weight: 700;">
                                            İLAN DETAYLARI
                                        </h3>
                                        
                                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                            ${serviceTitle ? `
                                            <tr>
                                                <td style="padding: 8px 0; border-bottom: 1px solid #8b6f47;">
                                                    <p style="margin: 0; font-family: 'Crimson Text', serif; font-size: 16px; font-weight: 700; color: #000000;">
                                                        ${serviceTitle}
                                                    </p>
                                                </td>
                                            </tr>
                                            ` : ''}
                                            
                                            ${trackingCode ? `
                                            <tr>
                                                <td style="padding: 8px 0; border-bottom: 1px solid #8b6f47;">
                                                    <p style="margin: 0; font-family: 'Crimson Text', serif; font-size: 14px; color: #1a0d08;">
                                                        <strong>İlan No:</strong> ${trackingCode.startsWith('#') ? trackingCode.substring(1) : trackingCode}
                                                    </p>
                                                </td>
                                            </tr>
                                            ` : ''}
                                            
                                            ${categoryLabel ? `
                                            <tr>
                                                <td style="padding: 8px 0; border-bottom: 1px solid #8b6f47;">
                                                    <p style="margin: 0; font-family: 'Crimson Text', serif; font-size: 14px; color: #1a0d08;">
                                                        <strong>Kategori:</strong> ${categoryInfo.icon} ${categoryInfo.name}
                                                    </p>
                                                </td>
                                            </tr>
                                            ` : ''}
                                            
                                            ${location ? `
                                            <tr>
                                                <td style="padding: 8px 0; border-bottom: 1px solid #8b6f47;">
                                                    <p style="margin: 0; font-family: 'Crimson Text', serif; font-size: 14px; color: #1a0d08;">
                                                        <strong>Konum:</strong> ${location}
                                                    </p>
                                                </td>
                                            </tr>
                                            ` : ''}
                                            
                                            ${budget ? `
                                            <tr>
                                                <td style="padding: 8px 0; border-bottom: 1px solid #8b6f47;">
                                                    <p style="margin: 0; font-family: 'Crimson Text', serif; font-size: 14px; color: #1a0d08;">
                                                        <strong>Bütçe:</strong> ${budget}
                                                    </p>
                                                </td>
                                            </tr>
                                            ` : ''}
                                            
                                            <tr>
                                                <td style="padding: 8px 0; border-bottom: 1px solid #8b6f47;">
                                                    <p style="margin: 0; font-family: 'Crimson Text', serif; font-size: 14px; color: #1a0d08;">
                                                        <strong>Tarih:</strong> ${requestDate}
                                                    </p>
                                                </td>
                                            </tr>
                                            
                                            ${description ? `
                                            <tr>
                                                <td style="padding: 15px 0 0 0;">
                                                    <p style="margin: 0 0 10px 0; font-family: 'Special Elite', cursive; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #1a0d08; font-weight: 700;">
                                                        AÇIKLAMA
                                                    </p>
                                                    <p style="margin: 0; font-family: 'Crimson Text', serif; font-size: 14px; line-height: 1.6; color: #1a0d08; padding: 10px; background-color: rgba(62, 39, 35, 0.1); border-left: 3px solid #3e2723;">
                                                        ${description}
                                                    </p>
                                                </td>
                                            </tr>
                                            ` : ''}
                                            
                                            <tr>
                                                <td style="padding: 20px 0 0 0; text-align: center;">
                                                    <a href="${requestUrl}" style="background: #3e2723; color: #e8dcc4; padding: 12px 24px; text-decoration: none; border: 3px double #8b6f47; display: inline-block; font-family: 'Special Elite', cursive; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; font-weight: 700;">
                                                        Teklif Ver & Detayları Gör
                                                    </a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Special Advantages Box -->
                    <tr>
                        <td style="padding: 0 30px 30px 30px;">
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #3e2723; border: 3px double #8b6f47;">
                                <tr>
                                    <td style="padding: 20px; text-align: center;">
                                        <h3 style="margin: 0 0 12px 0; font-family: 'Special Elite', cursive; font-size: 16px; text-transform: uppercase; letter-spacing: 2px; color: #e8dcc4;">
                                            ★ ÖZEL AVANTAJLAR ★
                                        </h3>
                                        <p style="margin: 0; font-family: 'Crimson Text', serif; font-size: 13px; line-height: 1.6; color: #e8dcc4;">
                                            Profesyonel Araçlar • Detaylı Analiz • Binlerce Müşteri • Kolay Yönetim
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 20px 30px; border-top: 2px solid #3e2723; text-align: center;">
                            <p style="margin: 0 0 10px 0; font-size: 12px; color: #2d1810; letter-spacing: 2px;">
                                GB FR TR SA IR IN CN JP DE IT ES
                            </p>
                            <div style="height: 2px; background-color: #3e2723; margin: 10px 0;"></div>
                            <p style="margin: 10px 0 0 0; font-family: 'Rye', cursive; font-size: 24px; color: #8b0000; letter-spacing: 3px;">
                                🍁 CANADAWORK
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
  `.trim();
}

