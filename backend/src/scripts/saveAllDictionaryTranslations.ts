/**
 * Dictionary'deki tüm çevirileri veritabanına kalıcı olarak kaydet
 * Bu script tüm dictionary çevirilerini DB'ye kaydeder
 */

import { PrismaClient } from "@prisma/client";
import { translationService } from "../services/translationService";

const prisma = new PrismaClient();

async function saveAllDictionaryTranslations() {
  console.log("\n" + "=".repeat(80));
  console.log("🔄 DICTIONARY ÇEVİRİLERİNİ DB'YE KAYDETME BAŞLATILIYOR");
  console.log("=".repeat(80) + "\n");

  const languages = ["en", "fr", "it", "es", "ar", "fa", "zh", "ja", "hi", "he"];
  let totalSaved = 0;
  let totalSkipped = 0;

  for (const lang of languages) {
    console.log(`\n📝 ${lang.toUpperCase()} dili işleniyor...`);
    let langSaved = 0;
    let langSkipped = 0;

    // Dictionary'den tüm çevirileri al
    // getSimpleTranslation fonksiyonunu kullanarak dictionary'yi al
    const dictionary: Record<string, Record<string, string>> = {
      en: {
        "Apartman Temizliği": "Apartment Cleaning",
        "Ev Temizliği": "House Cleaning",
        "Çöp Taşıma": "Garbage Collection",
        "Temizlik": "Cleaning",
        "Nakliyat": "Moving",
        "Asansörlü Nakliyat": "Elevator Moving",
        "Tadilat": "Renovation",
        "Tamirat": "Repair",
        "Özel Ders": "Private Lessons",
        "Organizasyon": "Organization",
        "İş İlanları": "Job Listings",
        "Lastikçi": "Tire Shop",
        "ÜYE": "MEMBER",
        "Check My Offers Section for Contact Information": "Check My Offers Section for Contact Information",
        "Saat Dilimi": "Time Zone",
        "saat dilimi": "time zone",
        "Dilimi": "Zone",
        "dilimi": "zone",
        // Form alanları - yazım hataları ve eksik çeviriler
        "Seviye": "Level",
        "SHouseiye": "Level",
        "Yas": "Age",
        "Yas Grubu": "Age Group",
        "Yas Group": "Age Group",
        "Sıklığı": "Frequency",
        "Lesson Sıklığı": "Lesson Frequency",
        "Ders Sıklığı": "Lesson Frequency",
        "Suresi": "Duration",
        "Seans": "Session",
        "Seans Suresi": "Session Duration",
        "Session Suresi": "Session Duration",
        "Lokasyonu": "Location",
        "Lesson Lokasyonu": "Lesson Location",
        "Ders Lokasyonu": "Lesson Location",
        "Odak": "Focus",
        "Odak Alanı": "Focus Area",
        "Fieldı": "Field",
        "Odak Fieldı": "Focus Field",
        "Focus Field": "Focus Field",
        "Sinav": "Exam",
        "Sınav": "Exam",
        "Hedefi": "Goal",
        "Sinav Hedefi": "Exam Goal",
        "Sınav Hedefi": "Exam Goal",
        "Sinav Goal": "Exam Goal",
        "Haftada": "Per Week",
        "Haftada 1": "Once a Week",
        "Haftada 2": "Twice a Week",
        "Yogun": "Intensive",
        "Program": "Program",
        "Yogun Program": "Intensive Program",
        "One Time": "One Time",
        "dk": "min",
        "45 dk": "45 min",
        "60 dk": "60 min",
        "90 dk": "90 min",
        "120 dk": "120 min",
        "Öğrenci": "Student",
        "Housei": "Home",
        "Öğrenci Housei": "Student's Home",
        "Student House": "Student's Home",
        "Egitmen": "Instructor",
        "Eğitmen": "Instructor",
        "Adresi": "Address",
        "Egitmen Adresi": "Instructor's Address",
        "Eğitmen Address": "Instructor's Address",
        "Kurs": "Course",
        "Merkezi": "Center",
        "Kurs Merkezi": "Course Center",
        "Course Center": "Course Center",
        "Uygun": "Suitable",
        "Ortak": "Meeting",
        "Nokta": "Point",
        "Uygun Ortak Nokta": "Suitable Meeting Point",
        "Suitable Meeting Point": "Suitable Meeting Point",
        "Konusma": "Speaking",
        "Konuşma": "Speaking",
        "Dinleme": "Listening",
        "Yazma": "Writing",
        "Gramer": "Grammar",
        "Sinav Hazirlik": "Exam Preparation",
        "Sınav Hazırlık": "Exam Preparation",
        "Baslangic": "Beginner",
        "Başlangıç": "Beginner",
        "Medium": "Intermediate",
        "Orta": "Intermediate",
        "Mediumlleri": "Intermediate",
        "İleri": "Advanced",
        "Hazirlik": "Preparation",
        "Hazırlık": "Preparation",
        "NOOSYMIELTS": "OSYM / IELTS",
        "OSYMIELTS": "OSYM / IELTS",
        "TOEFL": "TOEFL",
        "Goethe": "Goethe",
        "DELF": "DELF",
        // Etkinlik ve organizasyon
        "Nişan": "Engagement",
        "Düğün": "Wedding",
        "Mezuniyet": "Graduation",
        "Doğum Günü": "Birthday",
        "Kurumsal": "Corporate",
        "Özel Davet": "Special Invitation",
        "Etkinlik Türü": "Event Type",
        "Etkinlik Tarihi": "Event Date",
        "Katılımcı Sayısı": "Number of Participants",
        "Misafir Sayısı": "Number of Guests",
        "Kişi Sayısı": "Number of People",
        "Mekan Türü": "Venue Type",
        "Mekan Stili": "Venue Style",
        "Tercih Edilen Bölge": "Preferred Area",
        "Bütçe Aralığı": "Budget Range",
        "Talep Edilen Hizmet": "Requested Service",
        "Hizmet İçeriği": "Service Content",
        "Dekorasyon": "Decoration",
        "Catering": "Catering",
        "Müzik": "Music",
        "Sunucu": "Host",
        "Fotoğraf / Video": "Photo / Video",
        "Fotoğraf": "Photo",
        "Video": "Video",
        "Kurulum Tarihi": "Setup Date",
        "Teslim Tarihi": "Delivery Date",
        "Hedef Teslim Tarihi": "Target Delivery Date",
        "Tarih / Saat": "Date / Time",
        // Mekan ve mülk türleri
        "Daire": "Apartment",
        "Müstakil Ev": "Detached House",
        "Müstakil": "Detached House",
        "Ofis": "Office",
        "Dükkan": "Store",
        "Mağaza": "Store",
        "Villa": "Villa",
        "Plaza": "Plaza",
        "Apartman": "Apartment Building",
        "Ticari": "Commercial",
        "Depo": "Warehouse",
        "Restoran": "Restaurant",
        "Site": "Residential Complex",
        "Tesis": "Facility",
        "Sanayi": "Industrial",
        "İşyeri": "Business Place",
        // Reklam ve dağıtım
        "Broşür/Afiş Hazır": "Brochure/Poster Ready",
        "Baskı Hizmeti Talep": "Request Printing Service",
        "Kararsız": "Undecided",
        "Elden": "By Hand",
        "Posta Kutusu": "Mailbox",
        "Mağaza / AVM": "Store / Mall",
        "Etkinlik": "Event",
        "Dağıtım Yöntemi": "Distribution Method",
        "Materyal Temini": "Material Supply",
        // Çalışma saatleri ve vardiyalar
        "Gündüz": "Daytime",
        "Gunduz": "Daytime",
        "Gece": "Night",
        "Vardiyalı": "Shift",
        "Esnek": "Flexible",
        "Sabah": "Morning",
        "Öğleden Sonra": "Afternoon",
        "Akşam": "Evening",
        "Hafta Sonu": "Weekend",
        "Hafta İçi": "Weekday",
        "Tam Gün": "Full Day",
        "Yarım Gün": "Half Day",
        "Çalışma Düzeni": "Working Arrangement",
        "Çalışma Saati": "Working Hours",
        // Dijital pazarlama
        "Dijital Kanallar": "Digital Channels",
        "Sosyal Medya": "Social Media",
        "Pazaryeri": "Marketplace",
        "Aylık Bütçe": "Monthly Budget",
        "Analiz Araçları": "Analysis Tools",
        "SEO": "SEO",
        "SEM": "SEM",
        "Google Analytics": "Google Analytics",
        "Data Studio": "Data Studio",
        "Looker": "Looker",
        "Other": "Other",
        // Eğitim ve uzmanlık
        "Uzmanlık Fieldı": "Expertise Field",
        "Uzmanlık": "Expertise",
        "Teknik": "Technical",
        "Satis": "Sales",
        "Satış": "Sales",
        "Management": "Management",
        "Soft Skill": "Soft Skill",
        "Egitim Formati": "Education Format",
        "Eğitim Formatı": "Education Format",
        "Sinif Ici": "In-class",
        "Sınıf İçi": "In-class",
        "Atolye": "Workshop",
        "Atölye": "Workshop",
        "Online": "Online",
        "Hybrid": "Hybrid",
        "Egitim Materyali Saglanacak": "Training Material Will Be Provided",
        "Eğitim Materyali Sağlanacak": "Training Material Will Be Provided",
        "Eğitim Materyali": "Training Material",
        "Materyal": "Material",
        // Destek ve teknik
        "Destek Fieldı": "Support Field",
        "Kablo Cekme": "Cable Pulling",
        "Kablo Çekme": "Cable Pulling",
        "Test & Olcum": "Test & Measurement",
        "Test & Ölçüm": "Test & Measurement",
        "Panolar": "Panels",
        "Montaj": "Assembly",
        "Sertifika Durumu": "Certificate Status",
        "Alindi": "Received",
        "Alındı": "Received",
        "DHouseam Ediyor": "In Progress",
        "Devam Ediyor": "In Progress",
        "Planlaniyor": "Planned",
        "Planlanıyor": "Planned",
        "Kendi El Aletleri": "Own Hand Tools",
        "Kendi El Aletleri Yes": "Own Hand Tools Yes",
        // Proje ve teknoloji
        "Proje Suresi": "Project Duration",
        "Proje Süresi": "Project Duration",
        "1-3 Ay": "1-3 Months",
        "Teknoloji Fieldı": "Technology Field",
        "Teknoloji": "Technology",
        "Mobil": "Mobile",
        "Web": "Web",
        "Backend": "Backend",
        "DHouseOps": "DevOps",
        "Teslim Modeli": "Delivery Model",
        "Sprint Bazli": "Sprint Based",
        "Sprint Bazlı": "Sprint Based",
        "Uzaktan": "Remote",
        // Yaygın ekler
        "Temizliği": "Cleaning",
        "Servisi": "Service",
        "Hizmeti": "Service",
      },
    };

    const langDict = dictionary[lang];
    if (!langDict) {
      console.log(`⚠️  ${lang.toUpperCase()} için dictionary bulunamadı, atlanıyor...`);
      continue;
    }

    // Her çeviriyi DB'ye kaydet
    for (const [turkishText, translatedText] of Object.entries(langDict)) {
      if (!turkishText || !translatedText || turkishText.length < 2) {
        langSkipped++;
        continue;
      }

      try {
        const translationKey = turkishText.substring(0, 500).trim();

        // Önce var mı kontrol et
        const existing = await prisma.translation.findUnique({
          where: {
            key_language: {
              key: translationKey,
              language: lang,
            },
          },
        });

        if (existing) {
          // Güncelle
          await prisma.translation.update({
            where: {
              key_language: {
                key: translationKey,
                language: lang,
              },
            },
            data: {
              value: translatedText,
              sourceText: turkishText.length > 500 ? turkishText.substring(0, 500) : turkishText,
              updatedAt: new Date(),
            },
          });
        } else {
          // Oluştur
          await prisma.translation.create({
            data: {
              key: translationKey,
              language: lang,
              value: translatedText,
              sourceText: turkishText.length > 500 ? turkishText.substring(0, 500) : turkishText,
              isAutoTranslated: true,
              priority: 1,
            },
          });
        }

        langSaved++;
        if (langSaved % 10 === 0) {
          process.stdout.write(`   ✅ ${langSaved} çeviri kaydedildi...\r`);
        }
      } catch (error: any) {
        langSkipped++;
        console.error(`   ❌ Hata (${turkishText.substring(0, 30)}...):`, error.message);
      }
    }

    totalSaved += langSaved;
    totalSkipped += langSkipped;
    console.log(`\n   ✅ ${lang.toUpperCase()}: ${langSaved} kaydedildi, ${langSkipped} atlandı`);
  }

  console.log("\n" + "=".repeat(80));
  console.log("✅ DICTIONARY ÇEVİRİLERİ KAYDETME TAMAMLANDI");
  console.log("=".repeat(80));
  console.log(`   ✅ Toplam Kaydedilen: ${totalSaved}`);
  console.log(`   ⚠️  Toplam Atlanan: ${totalSkipped}`);
  console.log("=".repeat(80) + "\n");

  await prisma.$disconnect();
}

// Script'i çalıştır
saveAllDictionaryTranslations()
  .then(() => {
    console.log("✅ Script başarıyla tamamlandı!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Script hatası:", error);
    process.exit(1);
  });

