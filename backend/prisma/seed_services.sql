-- Temizlik kategorisi
INSERT INTO "JobGroup" ("slug", "name", "orderNo", "isActive", "updatedAt")
VALUES ('temizlik', 'Temizlik', 1, true, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE
SET "name" = EXCLUDED."name",
    "orderNo" = EXCLUDED."orderNo",
    "isActive" = EXCLUDED."isActive",
    "updatedAt" = CURRENT_TIMESTAMP;

DO $$
DECLARE
  gid INTEGER := (SELECT "id" FROM "JobGroup" WHERE "slug" = 'temizlik');
BEGIN
  INSERT INTO "JobService" ("groupId", "slug", "name", "templateKey", "fieldsSchema", "isPublished", "updatedAt")
  VALUES
    (gid, 'ev-temizligi', 'Ev Temizliği', 'home',
     '[
        {"key":"rooms","label":"Oda sayısı","type":"number"},
        {"key":"bathrooms","label":"Banyo sayısı","type":"number"},
        {"key":"area","label":"Metrekare","type":"number"},
        {"key":"windows","label":"Cam sayısı","type":"number"},
        {"key":"stairs","label":"Merdiven var mı","type":"checkbox"},
        {"key":"extras","label":"Ek hizmetler","type":"chips","options":["Balkon","Duvar silme","Fırın içi","Buzdolabı içi"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'apartman-temizligi', 'Apartman Temizliği / Merdiven Temizliği', 'building',
     '[
        {"key":"unitCount","label":"Daire sayısı","type":"number"},
        {"key":"floorCount","label":"Kat sayısı","type":"number"},
        {"key":"scope","label":"Temizlenecek alanlar","type":"chips","options":["Merdiven","Sahanlık","Asansör","Camlar","Çöp alanı","Otopark"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'cam-silme', 'Cam Silme / Dış Cephe Cam Silme', 'glass',
     '[
        {"key":"windowCount","label":"Cam adedi","type":"number"},
        {"key":"height","label":"Bina yüksekliği (kat)","type":"number"},
        {"key":"access","label":"Erişim tipi","type":"select","options":["İç","Dış","Sepet","İp (dağcı)"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'koltuk-hali-yatak-yikama', 'Koltuk / Halı / Yatak Yıkama', 'upholstery',
     '[
        {"key":"itemCount","label":"Parça adedi","type":"number"},
        {"key":"fabricType","label":"Kumaş türü","type":"select","options":["Kadife","Deri","Keten","Mikrofiber"]},
        {"key":"stainLevel","label":"Leke durumu","type":"select","options":["Hafif","Orta","Yoğun"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'ilaclama', 'İlaçlama (Böcek, Fare, Tahta Kurusu vb.)', 'pest',
     '[
        {"key":"pestType","label":"Haşere türü","type":"select","options":["Hamamböceği","Fare","Pire","Tahta kurusu","Karınca"]},
        {"key":"area","label":"Alan (m²)","type":"number"},
        {"key":"kidsPets","label":"Evde çocuk veya hayvan var mı","type":"checkbox"}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'insaat-sonrasi-temizlik', 'İnşaat Sonrası Temizlik', 'post-construction',
     '[
        {"key":"area","label":"Alan (m²)","type":"number"},
        {"key":"debris","label":"Moloz temizlenecek mi","type":"checkbox"},
        {"key":"windows","label":"Cam sayısı","type":"number"}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'ofis-temizligi', 'Ofis Temizliği', 'office',
     '[
        {"key":"deskCount","label":"Masa sayısı","type":"number"},
        {"key":"wcCount","label":"WC adedi","type":"number"},
        {"key":"area","label":"Ofis alanı (m²)","type":"number"}
      ]'::jsonb, true, CURRENT_TIMESTAMP)
  ON CONFLICT ("slug") DO UPDATE
  SET "groupId" = EXCLUDED."groupId",
      "name" = EXCLUDED."name",
      "templateKey" = EXCLUDED."templateKey",
      "fieldsSchema" = EXCLUDED."fieldsSchema",
      "isPublished" = EXCLUDED."isPublished",
      "updatedAt" = CURRENT_TIMESTAMP;
END $$;

-- Tadilat kategorisi
INSERT INTO "JobGroup" ("slug", "name", "orderNo", "isActive", "updatedAt")
VALUES ('tadilat', 'Tadilat', 2, true, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE
SET "name" = EXCLUDED."name",
    "orderNo" = EXCLUDED."orderNo",
    "isActive" = EXCLUDED."isActive",
    "updatedAt" = CURRENT_TIMESTAMP;

DO $$
DECLARE
  gid INTEGER := (SELECT "id" FROM "JobGroup" WHERE "slug" = 'tadilat');
BEGIN
  INSERT INTO "JobService" ("groupId", "slug", "name", "templateKey", "fieldsSchema", "isPublished", "updatedAt")
  VALUES
    (gid, 'boya-badana', 'Boya Badana', 'renovation',
     '[
        {"key":"area","label":"Boyanacak alan (m²)","type":"number"},
        {"key":"ceilings","label":"Tavan dahil mi","type":"checkbox"},
        {"key":"material","label":"Malzeme kimden","type":"select","options":["Usta","Müşteri"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'banyo-tadilat', 'Banyo Tadilat / Yenileme', 'bathroom',
     '[
        {"key":"bathArea","label":"Banyo alanı (m²)","type":"number"},
        {"key":"jobs","label":"İş kalemleri","type":"chips","options":["Fayans","Tesisat","Dolap","Elektrik"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'duvar-kagidi-doseme', 'Duvar Kağıdı Döşeme', 'wallpaper',
     '[
        {"key":"wallArea","label":"Duvar alanı (m²)","type":"number"},
        {"key":"pattern","label":"Desen seçimi","type":"select","options":["Klasik","Modern","3D","Taş desen"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'ic-mimar-tasarim', 'İç Mimar / Tasarım', 'interior',
     '[
        {"key":"space","label":"Alan tipi","type":"select","options":["Ev","Ofis","Mağaza","Kafe"]},
        {"key":"services","label":"Talep edilen hizmetler","type":"chips","options":["3D Tasarım","Renk Seçimi","Mobilya Yerleşimi"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'cati-tamiri', 'Çatı Tamiri / Yalıtım', 'roofing',
     '[
        {"key":"roofType","label":"Çatı tipi","type":"select","options":["Kiremit","Metal","Shingle","Teras"]},
        {"key":"problem","label":"Sorun türü","type":"chips","options":["Sızıntı","Oluk","Malzeme değişimi"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP)
  ON CONFLICT ("slug") DO UPDATE
  SET "groupId" = EXCLUDED."groupId",
      "name" = EXCLUDED."name",
      "templateKey" = EXCLUDED."templateKey",
      "fieldsSchema" = EXCLUDED."fieldsSchema",
      "isPublished" = EXCLUDED."isPublished",
      "updatedAt" = CURRENT_TIMESTAMP;
END $$;

-- Nakliyat kategorisi
INSERT INTO "JobGroup" ("slug", "name", "orderNo", "isActive", "updatedAt")
VALUES ('nakliyat', 'Nakliyat', 3, true, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE
SET "name" = EXCLUDED."name",
    "orderNo" = EXCLUDED."orderNo",
    "isActive" = EXCLUDED."isActive",
    "updatedAt" = CURRENT_TIMESTAMP;

DO $$
DECLARE
  gid INTEGER := (SELECT "id" FROM "JobGroup" WHERE "slug" = 'nakliyat');
BEGIN
  INSERT INTO "JobService" ("groupId", "slug", "name", "templateKey", "fieldsSchema", "isPublished", "updatedAt")
  VALUES
    (gid, 'evden-eve-nakliyat', 'Evden Eve Nakliyat', 'relocation',
     '[
        {"key":"originFloor","label":"Çıkış katı","type":"number"},
        {"key":"originElevator","label":"Çıkışta asansör","type":"select","options":["Var","Yok"]},
        {"key":"destFloor","label":"Varış katı","type":"number"},
        {"key":"destElevator","label":"Varışta asansör","type":"select","options":["Var","Yok"]},
        {"key":"rooms","label":"Oda sayısı","type":"select","options":["1+1","2+1","3+1","4+1"]},
        {"key":"extras","label":"Ek hizmetler","type":"chips","options":["Paketleme","Montaj","Depolama"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'arac-tasima', 'Araç Taşıma / Transfer Hizmetleri', 'vehicle-transfer',
     '[
        {"key":"vehicleType","label":"Taşınacak araç tipi","type":"select","options":["Otomobil","Motosiklet","Karavan","Tekne"]},
        {"key":"fromCity","label":"Çıkış şehri","type":"text"},
        {"key":"toCity","label":"Varış şehri","type":"text"}
      ]'::jsonb, true, CURRENT_TIMESTAMP)
  ON CONFLICT ("slug") DO UPDATE
  SET "groupId" = EXCLUDED."groupId",
      "name" = EXCLUDED."name",
      "templateKey" = EXCLUDED."templateKey",
      "fieldsSchema" = EXCLUDED."fieldsSchema",
      "isPublished" = EXCLUDED."isPublished",
      "updatedAt" = CURRENT_TIMESTAMP;
END $$;

-- Tamir kategorisi
INSERT INTO "JobGroup" ("slug", "name", "orderNo", "isActive", "updatedAt")
VALUES ('tamir', 'Tamir', 4, true, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE
SET "name" = EXCLUDED."name",
    "orderNo" = EXCLUDED."orderNo",
    "isActive" = EXCLUDED."isActive",
    "updatedAt" = CURRENT_TIMESTAMP;

DO $$
DECLARE
  gid INTEGER := (SELECT "id" FROM "JobGroup" WHERE "slug" = 'tamir');
BEGIN
  INSERT INTO "JobService" ("groupId", "slug", "name", "templateKey", "fieldsSchema", "isPublished", "updatedAt")
  VALUES
    (gid, 'elektrikci', 'Elektrikçi / Elektrik Tesisatı', 'electric',
     '[
        {"key":"problem","label":"Sorun","type":"text"},
        {"key":"urgency","label":"Aciliyet","type":"select","options":["Normal","Acil"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'tesisatci', 'Tesisatçı / Su Kaçağı', 'plumbing',
     '[
        {"key":"issue","label":"Arıza tipi","type":"chips","options":["Musluk sızıntısı","Boru değişimi","Tıkanıklık"]},
        {"key":"floor","label":"Kat","type":"number"}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'beyaz-esya-servisi', 'Beyaz Eşya Servisi', 'appliance',
     '[
        {"key":"device","label":"Cihaz","type":"select","options":["Buzdolabı","Çamaşır Makinesi","Bulaşık Makinesi","Fırın"]},
        {"key":"brand","label":"Marka","type":"text"},
        {"key":"problem","label":"Arıza tanımı","type":"text"}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'bilgisayar-tamiri', 'Bilgisayar Tamiri', 'computer-repair',
     '[
        {"key":"device","label":"Cihaz tipi","type":"select","options":["Laptop","Masaüstü","Monitör"]},
        {"key":"issue","label":"Sorun","type":"chips","options":["Açılmıyor","Yavaş","Ekran bozuk","Fan sesli"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP)
  ON CONFLICT ("slug") DO UPDATE
  SET "groupId" = EXCLUDED."groupId",
      "name" = EXCLUDED."name",
      "templateKey" = EXCLUDED."templateKey",
      "fieldsSchema" = EXCLUDED."fieldsSchema",
      "isPublished" = EXCLUDED."isPublished",
      "updatedAt" = CURRENT_TIMESTAMP;
END $$;

-- Özel Ders kategorisi
INSERT INTO "JobGroup" ("slug", "name", "orderNo", "isActive", "updatedAt")
VALUES ('ozel-ders', 'Özel Ders', 5, true, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE
SET "name" = EXCLUDED."name",
    "orderNo" = EXCLUDED."orderNo",
    "isActive" = EXCLUDED."isActive",
    "updatedAt" = CURRENT_TIMESTAMP;

DO $$
DECLARE
  gid INTEGER := (SELECT "id" FROM "JobGroup" WHERE "slug" = 'ozel-ders');
BEGIN
  INSERT INTO "JobService" ("groupId", "slug", "name", "templateKey", "fieldsSchema", "isPublished", "updatedAt")
  VALUES
    (gid, 'ozel-ders', 'Matematik / İngilizce vb. Özel Ders', 'lessons',
     '[
        {"key":"level","label":"Seviye","type":"select","options":["İlkokul","Ortaokul","Lise","Üniversite"]},
        {"key":"mode","label":"Ders tipi","type":"select","options":["Yüz yüze","Online"]},
        {"key":"hours","label":"Haftalık saat","type":"number"}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'direksiyon-dersi', 'Direksiyon Dersi', 'driving',
     '[
        {"key":"gear","label":"Vites türü","type":"select","options":["Otomatik","Manuel"]},
        {"key":"hour","label":"Ders süresi (saat)","type":"number"}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'spor-sanat-dersleri', 'Spor / Sanat Dersleri (Piyano, Yüzme vb.)', 'hobby',
     '[
        {"key":"duration","label":"Haftalık ders süresi (dk)","type":"number"},
        {"key":"equipment","label":"Ekipman sizde var mı","type":"checkbox"}
      ]'::jsonb, true, CURRENT_TIMESTAMP)
  ON CONFLICT ("slug") DO UPDATE
  SET "groupId" = EXCLUDED."groupId",
      "name" = EXCLUDED."name",
      "templateKey" = EXCLUDED."templateKey",
      "fieldsSchema" = EXCLUDED."fieldsSchema",
      "isPublished" = EXCLUDED."isPublished",
      "updatedAt" = CURRENT_TIMESTAMP;
END $$;

-- Organizasyon kategorisi
INSERT INTO "JobGroup" ("slug", "name", "orderNo", "isActive", "updatedAt")
VALUES ('organizasyon', 'Organizasyon', 6, true, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE
SET "name" = EXCLUDED."name",
    "orderNo" = EXCLUDED."orderNo",
    "isActive" = EXCLUDED."isActive",
    "updatedAt" = CURRENT_TIMESTAMP;

DO $$
DECLARE
  gid INTEGER := (SELECT "id" FROM "JobGroup" WHERE "slug" = 'organizasyon');
BEGIN
  INSERT INTO "JobService" ("groupId", "slug", "name", "templateKey", "fieldsSchema", "isPublished", "updatedAt")
  VALUES
    (gid, 'dugun-nisan-dogumgunu', 'Düğün / Nişan / Doğum Günü', 'event',
     '[
        {"key":"guestCount","label":"Katılımcı sayısı","type":"number"},
        {"key":"venue","label":"Mekan var mı","type":"select","options":["Var","Yok"]},
        {"key":"services","label":"Hizmetler","type":"chips","options":["Catering","DJ","Fotoğraf","Süsleme"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'catering-pasta-cicek', 'Catering / Pasta / Çiçekçi', 'catering',
     '[
        {"key":"product","label":"Ürün türü","type":"select","options":["Tatlı","Karma Menü","Pasta"]},
        {"key":"servings","label":"Kişi sayısı","type":"number"}
      ]'::jsonb, true, CURRENT_TIMESTAMP)
  ON CONFLICT ("slug") DO UPDATE
  SET "groupId" = EXCLUDED."groupId",
      "name" = EXCLUDED."name",
      "templateKey" = EXCLUDED."templateKey",
      "fieldsSchema" = EXCLUDED."fieldsSchema",
      "isPublished" = EXCLUDED."isPublished",
      "updatedAt" = CURRENT_TIMESTAMP;
END $$;

-- Diğer kategorisi
INSERT INTO "JobGroup" ("slug", "name", "orderNo", "isActive", "updatedAt")
VALUES ('diger', 'Diğer', 7, true, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO UPDATE
SET "name" = EXCLUDED."name",
    "orderNo" = EXCLUDED."orderNo",
    "isActive" = EXCLUDED."isActive",
    "updatedAt" = CURRENT_TIMESTAMP;

DO $$
DECLARE
  gid INTEGER := (SELECT "id" FROM "JobGroup" WHERE "slug" = 'diger');
BEGIN
  INSERT INTO "JobService" ("groupId", "slug", "name", "templateKey", "fieldsSchema", "isPublished", "updatedAt")
  VALUES
    (gid, 'oto-bakim-detay', 'Oto Bakım / Detaylı Temizlik', 'auto-detail',
     '[
        {"key":"vehicleType","label":"Araç tipi","type":"select","options":["Otomobil","SUV","Ticari","Motosiklet"]},
        {"key":"service","label":"İşlemler","type":"chips","options":["İç Temizlik","Dış Yıkama","Seramik Kaplama"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP),
    (gid, 'pet-taksi-bakim', 'Pet Taksi / Pet Bakımı', 'pet-care',
     '[
        {"key":"animal","label":"Hayvan türü","type":"select","options":["Kedi","Köpek","Kuş","Diğer"]},
        {"key":"services","label":"Hizmet","type":"chips","options":["Taşıma","Bakım","Gezdirme"]}
      ]'::jsonb, true, CURRENT_TIMESTAMP)
  ON CONFLICT ("slug") DO UPDATE
  SET "groupId" = EXCLUDED."groupId",
      "name" = EXCLUDED."name",
      "templateKey" = EXCLUDED."templateKey",
      "fieldsSchema" = EXCLUDED."fieldsSchema",
      "isPublished" = EXCLUDED."isPublished",
      "updatedAt" = CURRENT_TIMESTAMP;
END $$;

