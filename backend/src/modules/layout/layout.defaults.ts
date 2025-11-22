export type LayoutSectionType = "hero" | "categories" | "howItWorks" | "featured" | "testimonials" | "faq" | "app" | "custom";

export type LayoutSection = {
  id: string;
  type: LayoutSectionType;
  title: string;
  enabled: boolean;
  settings?: Record<string, unknown>;
};

export const defaultHomeLayout: LayoutSection[] = [
  {
    id: "hero",
    type: "hero",
    title: "Kahraman Banner",
    enabled: true,
    settings: {
      variant: "default",
    },
  },
  {
    id: "categories",
    type: "categories",
    title: "Popüler Kategoriler",
    enabled: true,
  },
  {
    id: "how-it-works",
    type: "howItWorks",
    title: "Nasıl Çalışır",
    enabled: true,
  },
  {
    id: "featured-pros",
    type: "featured",
    title: "Öne Çıkan Profesyoneller",
    enabled: true,
  },
  {
    id: "testimonials",
    type: "testimonials",
    title: "Müşteri Yorumları",
    enabled: true,
  },
  {
    id: "faq",
    type: "faq",
    title: "Sıkça Sorulan Sorular",
    enabled: true,
  },
  {
    id: "app-cta",
    type: "app",
    title: "Mobil Uygulama CTA",
    enabled: true,
  },
];





