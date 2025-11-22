import "dotenv/config";
import { CategoryFeatureCardType, CategoryGroup } from "@prisma/client";
import { prisma } from "../core/prisma";

type FeatureCardSeed = {
  title: string;
  description: string;
  imageUrl: string;
};

const FEATURE_CARD_DATA: Record<CategoryGroup, FeatureCardSeed[]> = {
  TEMIZLIK: [
    {
      title: "Ev Temizliği",
      description: "9.454 profesyonel · 4,6 (417.603 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?house-cleaning",
    },
    {
      title: "Boş Ev Temizliği",
      description: "5.666 profesyonel · 4,6 (409.349 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?empty-apartment,cleaning",
    },
    {
      title: "Koltuk Yıkama",
      description: "3.369 profesyonel · 4,9 (67.682 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?sofa-cleaning",
    },
    {
      title: "Halı Yıkama",
      description: "1.617 profesyonel · 4,7 (32.891 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?carpet-cleaning",
    },
    {
      title: "Apartman Temizliği",
      description: "3.271 profesyonel · 4,4 (8.413 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?janitor",
    },
    {
      title: "İnşaat Sonrası Temizlik",
      description: "3.649 profesyonel · 4,6 (13.022 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?construction-cleaning",
    },
    {
      title: "Cam Temizliği",
      description: "5.540 profesyonel · 4,6 (411.340 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?window-cleaning",
    },
    {
      title: "Böcek İlaçlama",
      description: "4.350 profesyonel · 4,9 (9.605 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?pest-control",
    },
    {
      title: "Petek Temizliği",
      description: "3.750 profesyonel · 4,8 (29.597 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?radiator",
    },
    {
      title: "Evde Koltuk Yıkama",
      description: "2.323 profesyonel · 4,9 (66.641 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?upholstery-cleaning",
    },
    {
      title: "Ofis Temizliği",
      description: "3.642 profesyonel · 4,5 (32.640 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?office-cleaning",
    },
    {
      title: "Ev İlaçlama",
      description: "4.253 profesyonel · 4,9 (23.749 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?disinfection",
    },
  ],
  TADILAT: [
    {
      title: "Boya Badana",
      description: "10.154 profesyonel · 4,8 (111.317 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?house-painting",
    },
    {
      title: "Mutfak Dolabı",
      description: "4.115 profesyonel · 4,7 (23.195 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?kitchen-renovation",
    },
    {
      title: "Fayans Döşeme",
      description: "6.410 profesyonel · 4,7 (21.524 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?tiling",
    },
    {
      title: "Mutfak Dolabı Yapımı",
      description: "4.862 profesyonel · 4,7 (22.317 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?cabinet-maker",
    },
    {
      title: "İç Mimar",
      description: "5.982 profesyonel · 4,5 (5.301 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?interior-design",
    },
    {
      title: "Ev Dekorasyon",
      description: "5.869 profesyonel · 4,5 (10.926 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?home-renovation",
    },
    {
      title: "Duvar Dekorasyonu",
      description: "4.435 profesyonel · 5,0 (89 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?wall-decor",
    },
    {
      title: "Mutfak Dekorasyon",
      description: "5.564 profesyonel · 4,8 (44.933 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?kitchen-design",
    },
    {
      title: "Parke Laminat Döşeme",
      description: "3.551 profesyonel · 4,8 (13.685 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?flooring",
    },
    {
      title: "Cam Balkon",
      description: "3.304 profesyonel · 4,7 (26.692 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?glass-balcony",
    },
  ],
  NAKLIYAT: [
    {
      title: "Evden Eve Nakliyat",
      description: "2.836 profesyonel · 4,9 (176.854 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?moving-truck",
    },
    {
      title: "Nakliye",
      description: "2.401 profesyonel · 4,9 (103.193 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?delivery-truck",
    },
    {
      title: "Eşya Taşıma",
      description: "5.703 profesyonel · 4,9 (64.461 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?moving-boxes",
    },
    {
      title: "Şehirler Arası Nakliye",
      description: "3.442 profesyonel · 4,9 (183.906 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?long-distance-moving",
    },
    {
      title: "Koltuk Taşıma",
      description: "3.864 profesyonel · 4,9 (88.670 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?furniture-moving",
    },
    {
      title: "Hamal",
      description: "2.387 profesyonel · 4,8 (14.290 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?movers",
    },
    {
      title: "Minivan Nakliye",
      description: "4.364 profesyonel · 4,9 (21.795 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?minivan",
    },
    {
      title: "Transfer",
      description: "2.138 profesyonel · 5,0 (1.754 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?airport-transfer",
    },
  ],
  TAMIR: [
    {
      title: "Elektrikçi",
      description: "8.295 profesyonel · 4,9 (42.954 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?electrician",
    },
    {
      title: "Klima Montaj",
      description: "2.935 profesyonel · 4,6 (22.893 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?air-conditioner-installation",
    },
    {
      title: "Klima Servisi",
      description: "5.182 profesyonel · 4,7 (37.348 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?hvac",
    },
    {
      title: "Kombi Servisi",
      description: "5.064 profesyonel · 4,8 (49.317 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?boiler-service",
    },
    {
      title: "Demirdöküm Kombi Servisi",
      description: "4.609 profesyonel · 4,8 (45.937 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?boiler-maintenance",
    },
    {
      title: "ECA Kombi Servisi",
      description: "4.421 profesyonel · 4,8 (53.610 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?boiler-repair",
    },
    {
      title: "Vaillant Kombi Servisi",
      description: "4.418 profesyonel · 4,8 (22.894 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?vaillant",
    },
    {
      title: "Oda Kapısı",
      description: "4.598 profesyonel · 4,6 (3.835 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?door-repair",
    },
  ],
  OZEL_DERS: [
    {
      title: "İngilizce Özel Ders",
      description: "3.378 profesyonel · 4,9 (8.560 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?english-class",
    },
    {
      title: "Direksiyon Dersi",
      description: "2.381 profesyonel · 4,9 (27.836 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?driving-school",
    },
    {
      title: "Matematik Özel Ders",
      description: "6.294 profesyonel · 4,9 (974 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?math-tutor",
    },
    {
      title: "Online İngilizce Özel Ders",
      description: "2.917 profesyonel · 4,9 (15.564 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?online-english",
    },
    {
      title: "Yüzme Dersi",
      description: "1.358 profesyonel · 4,9 (6.411 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?swimming-lesson",
    },
    {
      title: "Tenis Dersi",
      description: "1.294 profesyonel · 5,0 (3.720 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?tennis-training",
    },
    {
      title: "Ehliyet Kursu",
      description: "1.345 profesyonel · 4,9 (27.815 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?driving-lesson",
    },
    {
      title: "Piyano Dersi",
      description: "1.546 profesyonel · 4,9 (3.596 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?piano-lesson",
    },
  ],
  ORGANIZASYON: [
    {
      title: "Organizasyon",
      description: "4.929 profesyonel · 4,9 (4.635 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?event-planning",
    },
    {
      title: "Catering",
      description: "4.277 profesyonel · 4,8 (1.292 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?event-catering",
    },
    {
      title: "Doğum Günü Organizasyonu",
      description: "1.569 profesyonel · 4,9 (2.230 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?birthday-party",
    },
    {
      title: "Palyaço",
      description: "1.349 profesyonel · 4,8 (4.930 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?party-clown",
    },
    {
      title: "Butik Pasta",
      description: "1.055 profesyonel · 4,8 (9.096 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?custom-cake",
    },
    {
      title: "Nişan Organizasyon",
      description: "4.452 profesyonel · 4,9 (1.159 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?engagement-party",
    },
    {
      title: "Evde Söz Organizasyonu",
      description: "1.806 profesyonel · 4,9 (3.560 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?home-event",
    },
    {
      title: "Davul Zurnacı Kiralama",
      description: "881 profesyonel · 4,3 (3.418 yorum)",
      imageUrl: "https://source.unsplash.com/600x400/?traditional-band",
    },
  ],
  DIGER: [
    {
      title: "Araç Bakım",
      description: "Oto kuaför ve bakım hizmetleri",
      imageUrl: "https://source.unsplash.com/600x400/?car-detailing",
    },
    {
      title: "Araç PPF Kaplama",
      description: "Boyayı koruyan şeffaf film uygulamaları",
      imageUrl: "https://source.unsplash.com/600x400/?car-wrap",
    },
    {
      title: "Detaylı Araç Temizliği",
      description: "Profesyonel iç ve dış temizlik",
      imageUrl: "https://source.unsplash.com/600x400/?car-cleaning",
    },
    {
      title: "Cam Filmi",
      description: "Isı ve UV korumalı cam filmi",
      imageUrl: "https://source.unsplash.com/600x400/?car-window-tint",
    },
    {
      title: "Pasta Cila",
      description: "Boyaya parlaklık kazandıran uygulama",
      imageUrl: "https://source.unsplash.com/600x400/?car-polish",
    },
    {
      title: "Evde Yemek Pişirme",
      description: "Özel günler için şef hizmetleri",
      imageUrl: "https://source.unsplash.com/600x400/?private-chef",
    },
    {
      title: "Balata Değişimi",
      description: "Fren sistemi bakım ve onarımı",
      imageUrl: "https://source.unsplash.com/600x400/?brake-repair",
    },
    {
      title: "Oto Lastik",
      description: "Yerinde lastik değişimi ve tamiri",
      imageUrl: "https://source.unsplash.com/600x400/?tire-service",
    },
  ],
};

async function seedFeatureCards() {
  for (const [groupKey, cards] of Object.entries(FEATURE_CARD_DATA)) {
    const categoryGroup = groupKey as CategoryGroup;

    for (const [index, card] of cards.entries()) {
      await prisma.categoryFeatureCard.upsert({
        where: {
          categoryGroup_cardType_title: {
            categoryGroup,
            cardType: CategoryFeatureCardType.POPULAR,
            title: card.title,
          },
        },
        update: {
          description: card.description,
          imageUrl: card.imageUrl,
          order: index,
        },
        create: {
          categoryGroup,
          title: card.title,
          description: card.description,
          imageUrl: card.imageUrl,
          order: index,
          cardType: CategoryFeatureCardType.POPULAR,
        },
      });
    }
  }

  console.log("✅ Seeded feature cards successfully");
}

seedFeatureCards()
  .catch((error) => {
    console.error("Failed to seed feature cards", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

