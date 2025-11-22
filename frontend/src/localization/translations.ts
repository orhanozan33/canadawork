import { DEFAULT_LANGUAGE } from "./languages";

type CategoryItem = {
  label: string;
  imageUrl: string;
  imageAlt: string;
  professionalsLabel: string;
  ratingLabel: string;
};

type StepItem = {
  title: string;
  description: string;
};

type ProfessionalCard = {
  name: string;
  service: string;
  location: string;
  ratingLabel: string;
  imageAlt: string;
  imageUrl: string;
};

type Testimonial = {
  quote: string;
  author: string;
};

type FaqItem = {
  question: string;
  answer: string;
};

type FooterLink = {
  label: string;
  href: string;
};

type FooterSection = {
  title: string;
  links: FooterLink[];
};

type AppBadge = {
  label: string;
  href: string;
};

export type LandingPageTranslation = {
  nav: {
    categories: string;
    howItWorks: string;
    reviews: string;
    becomePro: string;
  };
  actions: {
    login: string;
    cta: string;
  };
  language: {
    selectorLabel: string;
    other: string;
  };
  hero: {
    tagline?: string;
    title: string;
    description: string;
    searchServicePlaceholder: string;
    searchLocationPlaceholder: string;
    provinceLabel: string;
    provincePlaceholder: string;
    cityLabel: string;
    cityPlaceholder: string;
    action: string;
    imageAlt: string;
    imageUrl: string;
  };
  categories: {
    title: string;
    labels: {
      professionals: string;
      rating: string;
    };
    loadError: string;
    items: CategoryItem[];
  };
  highlightTags: string[];
  steps: {
    title: string;
    items: StepItem[];
  };
  featured: {
    title: string;
    linkLabel: string;
    professionals: ProfessionalCard[];
  };
  testimonials: {
    title: string;
    items: Testimonial[];
  };
  appCta: {
    title: string;
    description: string;
    badges: AppBadge[];
    imageAlt: string;
    imageUrl: string;
  };
  faq: {
    title: string;
    items: FaqItem[];
  };
  footer: {
    tagline: string;
    sections: FooterSection[];
    bottom: string;
  };
};

const HERO_IMAGE = "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=80";
const PRO_IMAGE_1 = "https://images.unsplash.com/photo-1523419409543-0c1df022bdd1?auto=format&fit=crop&w=320&q=80";
const PRO_IMAGE_2 = "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=320&q=80";
const PRO_IMAGE_3 = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=320&q=80";
const PRO_IMAGE_4 = "https://images.unsplash.com/photo-1524492449092-0c26df0841d5?auto=format&fit=crop&w=320&q=80";
const APP_IMAGE = "https://images.unsplash.com/photo-1523475472560-d2df97ec485c?auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_MOVING =
  "https://i0.wp.com/www.moveitright.ca/wp-content/uploads/2020/09/shutterstock_1694399300.jpg?resize=1200%2C628&ssl=1";
const CATEGORY_IMAGE_HOME_CLEANING =
  "https://images.unsplash.com/photo-1581579186983-2f0a0f1a2f92?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_PAINTING =
  "https://images.unsplash.com/photo-1503389152951-9f343605f61e?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_RENOVATION =
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_EMPTY_CLEANING =
  "https://images.unsplash.com/photo-1505691723518-36a5ac3be353?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_BATHROOM =
  "https://images.unsplash.com/photo-1560185893-a55cbc8c57c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_KITCHEN =
  "https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_ITEM_MOVING =
  "https://images.unsplash.com/photo-1582719478250-fd5c7b46a54f?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_SOFA_MOVING =
  "https://images.unsplash.com/photo-1582719478250-4b06b1143abf?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_SOFA_CLEANING =
  "https://images.unsplash.com/photo-1600585154340-0ef3c08dcdb6?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_TILING =
  "https://images.unsplash.com/photo-1455778971130-8c2d4ac7d729?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";
const CATEGORY_IMAGE_AC =
  "https://images.unsplash.com/photo-1592853625600-223b7a15d2f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=720&q=80";

export const translations: Record<string, LandingPageTranslation> = {
  en: {
    nav: {
      categories: "Categories",
      howItWorks: "How It Works",
      reviews: "Reviews",
      becomePro: "Join as Pro",
    },
    actions: {
      login: "Log In",
      cta: "Get Quotes",
    },
    language: {
      selectorLabel: "Language selection",
      other: "Other {count}",
    },
    hero: {
      tagline: "Service made simple",
      title: "Find the right professional without leaving home",
      description:
        "Receive tailored offers from trusted CanadaWork experts for any project. Compare profiles, chat instantly, and confirm when you’re ready.",
      searchServicePlaceholder: "What service are you looking for? (e.g., Painting)",
      searchLocationPlaceholder: "City / neighbourhood",
      provinceLabel: "Province or territory",
      provincePlaceholder: "Select province / territory",
      cityLabel: "City",
      cityPlaceholder: "Select city",
      action: "Request quotes",
      imageAlt: "Happy customers and professionals collaborating",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "Popular Categories",
      labels: {
        professionals: "{count} professionals",
        rating: "{rating} ({count} verified reviews)",
      },
      loadError: "We couldn’t sync categories. Showing a default list for now.",
      items: [
        {
          label: "Residential Moving",
          imageUrl: CATEGORY_IMAGE_MOVING,
          imageAlt: "Professional movers loading boxes into a van",
          professionalsLabel: "2,836 professionals",
          ratingLabel: "4.9 (176,854 verified reviews)",
        },
        {
          label: "Home Cleaning",
          imageUrl: CATEGORY_IMAGE_HOME_CLEANING,
          imageAlt: "Cleaning specialist folding fresh towels",
          professionalsLabel: "9,454 professionals",
          ratingLabel: "4.6 (417,603 verified reviews)",
        },
        {
          label: "Interior Painting",
          imageUrl: CATEGORY_IMAGE_PAINTING,
          imageAlt: "Painter applying a fresh coat on a wall",
          professionalsLabel: "10,154 professionals",
          ratingLabel: "4.8 (111,317 verified reviews)",
        },
        {
          label: "Home Renovation",
          imageUrl: CATEGORY_IMAGE_RENOVATION,
          imageAlt: "Stylish living room after renovation",
          professionalsLabel: "6,432 professionals",
          ratingLabel: "4.5 (5,640 verified reviews)",
        },
        {
          label: "Move-out Cleaning",
          imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING,
          imageAlt: "Empty apartment being cleaned",
          professionalsLabel: "5,666 professionals",
          ratingLabel: "4.6 (409,349 verified reviews)",
        },
        {
          label: "Bathroom Remodeling",
          imageUrl: CATEGORY_IMAGE_BATHROOM,
          imageAlt: "Modern bathroom remodel with double sink",
          professionalsLabel: "7,394 professionals",
          ratingLabel: "4.5 (8,095 verified reviews)",
        },
        {
          label: "Custom Kitchen Cabinets",
          imageUrl: CATEGORY_IMAGE_KITCHEN,
          imageAlt: "New white kitchen cabinets installation",
          professionalsLabel: "4,862 professionals",
          ratingLabel: "4.7 (22,317 verified reviews)",
        },
        {
          label: "Item Delivery & Moving",
          imageUrl: CATEGORY_IMAGE_ITEM_MOVING,
          imageAlt: "Movers carrying a large fridge",
          professionalsLabel: "5,703 professionals",
          ratingLabel: "4.9 (64,461 verified reviews)",
        },
        {
          label: "Furniture Moving",
          imageUrl: CATEGORY_IMAGE_SOFA_MOVING,
          imageAlt: "Mover lifting a sofa",
          professionalsLabel: "3,864 professionals",
          ratingLabel: "4.9 (88,670 verified reviews)",
        },
        {
          label: "Upholstery Cleaning",
          imageUrl: CATEGORY_IMAGE_SOFA_CLEANING,
          imageAlt: "Technician cleaning a couch",
          professionalsLabel: "3,369 professionals",
          ratingLabel: "4.9 (67,682 verified reviews)",
        },
        {
          label: "Tile Installation",
          imageUrl: CATEGORY_IMAGE_TILING,
          imageAlt: "Worker installing subway tiles",
          professionalsLabel: "6,410 professionals",
          ratingLabel: "4.7 (21,524 verified reviews)",
        },
        {
          label: "AC Removal",
          imageUrl: CATEGORY_IMAGE_AC,
          imageAlt: "Technician uninstalling an air conditioner",
          professionalsLabel: "2,229 professionals",
          ratingLabel: "4.7 (29,090 verified reviews)",
        },
      ],
    },
    highlightTags: ["Trusted Pros", "Same-day quotes", "Secure payments"],
    steps: {
      title: "How CanadaWork Operates",
      items: [
        { title: "Tell us what you need", description: "Fill out the guided form and add helpful details." },
        { title: "Compare offers", description: "Review prices, profiles, and verified reviews side by side." },
        { title: "Book with confidence", description: "Schedule easily and pay securely once the job is done." },
      ],
    },
    featured: {
      title: "Featured Professionals",
      linkLabel: "View all pros",
      professionals: [
        {
          name: "Ali Thompson",
          service: "Painting",
          location: "Downtown Toronto",
          ratingLabel: "★★★★☆ 4.8 (120 reviews)",
          imageAlt: "Professional painter holding tools",
          imageUrl: PRO_IMAGE_1,
        },
        {
          name: "Clean & Bright Co.",
          service: "Deep Cleaning",
          location: "Ottawa",
          ratingLabel: "★★★★★ 5.0 (85 reviews)",
          imageAlt: "Cleaning team smiling in a bright living room",
          imageUrl: PRO_IMAGE_2,
        },
        {
          name: "LogiMove",
          service: "Residential Moving",
          location: "Calgary",
          ratingLabel: "★★★★☆ 4.7 (64 reviews)",
          imageAlt: "Moving crew loading boxes into a van",
          imageUrl: PRO_IMAGE_3,
        },
        {
          name: "FlowFix Plumbing",
          service: "Plumbing",
          location: "Montréal",
          ratingLabel: "★★★★★ 5.0 (52 reviews)",
          imageAlt: "Plumber working under a kitchen sink",
          imageUrl: PRO_IMAGE_4,
        },
      ],
    },
    testimonials: {
      title: "What customers say",
      items: [
        {
          quote: "I received three solid quotes within hours and got the job done ahead of schedule.",
          author: "— Elif K., North York",
        },
        {
          quote: "Switching between English and French support made coordinating with contractors effortless.",
          author: "— Marc L., Montréal",
        },
      ],
    },
    appCta: {
      title: "Download the CanadaWork app",
      description: "Stay on top of messages, approvals, and reminders wherever you are.",
      badges: [
        { label: "App Store", href: "#" },
        { label: "Google Play", href: "#" },
      ],
      imageAlt: "CanadaWork mobile application mockup",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "Frequently asked questions",
      items: [
        {
          question: "How do I compare quotes?",
          answer: "Each quote includes pricing, availability, and verified reviews so you can decide quickly.",
        },
        {
          question: "Are payments secure?",
          answer: "Yes. CanadaWork uses escrow-style protection and 3D Secure to keep every transaction safe.",
        },
      ],
    },
    footer: {
      tagline: "Canada’s service marketplace for every home and life task.",
      sections: [
        {
          title: "Categories",
          links: [
            { label: "Painting", href: "#" },
            { label: "Moving", href: "#" },
            { label: "Cleaning", href: "#" },
          ],
        },
        {
          title: "Company",
          links: [
            { label: "About", href: "#" },
            { label: "Privacy", href: "#" },
            { label: "Terms", href: "#" },
          ],
        },
        {
          title: "Support",
          links: [
            { label: "help@canadawork.ca", href: "mailto:help@canadawork.ca" },
            { label: "Help Centre", href: "#" },
          ],
        },
      ],
      bottom: "© 2025 CanadaWork. All rights reserved.",
    },
  },
  fr: {
    nav: {
      categories: "Catégories",
      howItWorks: "Fonctionnement",
      reviews: "Avis",
      becomePro: "Devenir pro",
    },
    actions: {
      login: "Connexion",
      cta: "Obtenir des devis",
    },
    language: {
      selectorLabel: "Sélection de la langue",
      other: "Autres {count}",
    },
    hero: {
      tagline: "Le service en toute simplicité",
      title: "Trouvez le bon professionnel sans effort",
      description:
        "Recevez des offres personnalisées de pros CanadaWork dignes de confiance pour chaque projet. Comparez les profils, discutez instantanément et confirmez quand vous êtes prêt.",
      searchServicePlaceholder: "Quel service recherchez-vous ? (ex. Peinture)",
      searchLocationPlaceholder: "Ville / arrondissement",
      provinceLabel: "Province ou territoire",
      provincePlaceholder: "Choisir une province / un territoire",
      cityLabel: "Ville",
      cityPlaceholder: "Choisir une ville",
      action: "Demander des devis",
      imageAlt: "Clients et professionnels satisfaits travaillant ensemble",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "Catégories populaires",
      labels: {
        professionals: "{count} professionnels",
        rating: "{rating} ({count} avis vérifiés)",
      },
      loadError: "Impossible de charger les catégories. Affichage de la liste par défaut.",
      items: [
        {
          label: "Déménagement résidentiel",
          imageUrl: CATEGORY_IMAGE_MOVING,
          imageAlt: "Déménageurs professionnels chargeant des cartons",
          professionalsLabel: "2 836 professionnels",
          ratingLabel: "4,9 (176 854 avis vérifiés)",
        },
        {
          label: "Nettoyage de la maison",
          imageUrl: CATEGORY_IMAGE_HOME_CLEANING,
          imageAlt: "Spécialiste du nettoyage pliant des serviettes",
          professionalsLabel: "9 454 professionnels",
          ratingLabel: "4,6 (417 603 avis vérifiés)",
        },
        {
          label: "Peinture intérieure",
          imageUrl: CATEGORY_IMAGE_PAINTING,
          imageAlt: "Peintre appliquant une nouvelle couche sur un mur",
          professionalsLabel: "10 154 professionnels",
          ratingLabel: "4,8 (111 317 avis vérifiés)",
        },
        {
          label: "Rénovation maison",
          imageUrl: CATEGORY_IMAGE_RENOVATION,
          imageAlt: "Salon design après rénovation",
          professionalsLabel: "6 432 professionnels",
          ratingLabel: "4,5 (5 640 avis vérifiés)",
        },
        {
          label: "Nettoyage fin de bail",
          imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING,
          imageAlt: "Appartement vide en cours de nettoyage",
          professionalsLabel: "5 666 professionnels",
          ratingLabel: "4,6 (409 349 avis vérifiés)",
        },
        {
          label: "Rénovation de salle de bain",
          imageUrl: CATEGORY_IMAGE_BATHROOM,
          imageAlt: "Salle de bain moderne rénovée",
          professionalsLabel: "7 394 professionnels",
          ratingLabel: "4,5 (8 095 avis vérifiés)",
        },
        {
          label: "Armoires de cuisine sur mesure",
          imageUrl: CATEGORY_IMAGE_KITCHEN,
          imageAlt: "Installation d'armoires de cuisine blanches",
          professionalsLabel: "4 862 professionnels",
          ratingLabel: "4,7 (22 317 avis vérifiés)",
        },
        {
          label: "Transport d'objets",
          imageUrl: CATEGORY_IMAGE_ITEM_MOVING,
          imageAlt: "Déménageurs transportant un réfrigérateur",
          professionalsLabel: "5 703 professionnels",
          ratingLabel: "4,9 (64 461 avis vérifiés)",
        },
        {
          label: "Déménagement de mobilier",
          imageUrl: CATEGORY_IMAGE_SOFA_MOVING,
          imageAlt: "Technicien soulevant un canapé",
          professionalsLabel: "3 864 professionnels",
          ratingLabel: "4,9 (88 670 avis vérifiés)",
        },
        {
          label: "Nettoyage de canapé",
          imageUrl: CATEGORY_IMAGE_SOFA_CLEANING,
          imageAlt: "Technicien nettoyant un sofa",
          professionalsLabel: "3 369 professionnels",
          ratingLabel: "4,9 (67 682 avis vérifiés)",
        },
        {
          label: "Pose de carrelage",
          imageUrl: CATEGORY_IMAGE_TILING,
          imageAlt: "Ouvrier posant des carreaux",
          professionalsLabel: "6 410 professionnels",
          ratingLabel: "4,7 (21 524 avis vérifiés)",
        },
        {
          label: "Retrait de climatiseur",
          imageUrl: CATEGORY_IMAGE_AC,
          imageAlt: "Technicien démontant un climatiseur",
          professionalsLabel: "2 229 professionnels",
          ratingLabel: "4,7 (29 090 avis vérifiés)",
        },
      ],
    },
    highlightTags: ["Pros vérifiés", "Devis rapides", "Paiements sécurisés"],
    steps: {
      title: "Comment CanadaWork fonctionne",
      items: [
        { title: "Expliquez votre besoin", description: "Remplissez le formulaire guidé et ajoutez les détails importants." },
        { title: "Comparez les offres", description: "Analysez prix, profils et avis authentifiés en un coup d’œil." },
        { title: "Réservez sereinement", description: "Planifiez facilement et payez en toute sécurité une fois le travail terminé." },
      ],
    },
    featured: {
      title: "Professionnels à la une",
      linkLabel: "Voir tous les pros",
      professionals: [
        {
          name: "Ali Thompson",
          service: "Peinture",
          location: "Centre-ville de Toronto",
          ratingLabel: "★★★★☆ 4,8 (120 avis)",
          imageAlt: "Peintre professionnel tenant ses outils",
          imageUrl: PRO_IMAGE_1,
        },
        {
          name: "Clean & Bright Co.",
          service: "Nettoyage en profondeur",
          location: "Ottawa",
          ratingLabel: "★★★★★ 5,0 (85 avis)",
          imageAlt: "Équipe de nettoyage souriant dans un salon lumineux",
          imageUrl: PRO_IMAGE_2,
        },
        {
          name: "LogiMove",
          service: "Déménagement résidentiel",
          location: "Calgary",
          ratingLabel: "★★★★☆ 4,7 (64 avis)",
          imageAlt: "Équipe de déménagement chargeant des cartons dans un camion",
          imageUrl: PRO_IMAGE_3,
        },
        {
          name: "FlowFix Plumbing",
          service: "Plomberie",
          location: "Montréal",
          ratingLabel: "★★★★★ 5,0 (52 avis)",
          imageAlt: "Plombier réparant un évier de cuisine",
          imageUrl: PRO_IMAGE_4,
        },
      ],
    },
    testimonials: {
      title: "Ce que disent nos clients",
      items: [
        {
          quote: "J’ai reçu trois devis pertinents en quelques heures et le travail a été terminé plus tôt que prévu.",
          author: "— Elif K., North York",
        },
        {
          quote: "Pouvoir passer du français à l’anglais a rendu la coordination avec les entrepreneurs très facile.",
          author: "— Marc L., Montréal",
        },
      ],
    },
    appCta: {
      title: "Téléchargez l’app CanadaWork",
      description: "Suivez vos messages, validations et rappels où que vous soyez.",
      badges: [
        { label: "App Store", href: "#" },
        { label: "Google Play", href: "#" },
      ],
      imageAlt: "Aperçu de l’application mobile CanadaWork",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "Questions fréquentes",
      items: [
        {
          question: "Comment comparer les devis ?",
          answer: "Chaque devis inclut prix, disponibilités et avis vérifiés afin de décider rapidement.",
        },
        {
          question: "Les paiements sont-ils sécurisés ?",
          answer: "Oui. CanadaWork utilise une protection de type escrow et 3D Secure pour chaque transaction.",
        },
      ],
    },
    footer: {
      tagline: "Le marché canadien des services pour tous vos projets du quotidien.",
      sections: [
        {
          title: "Catégories",
          links: [
            { label: "Peinture", href: "#" },
            { label: "Déménagement", href: "#" },
            { label: "Nettoyage", href: "#" },
          ],
        },
        {
          title: "Entreprise",
          links: [
            { label: "À propos", href: "#" },
            { label: "Confidentialité", href: "#" },
            { label: "Conditions", href: "#" },
          ],
        },
        {
          title: "Support",
          links: [
            { label: "support@canadawork.ca", href: "mailto:support@canadawork.ca" },
            { label: "Centre d’aide", href: "#" },
          ],
        },
      ],
      bottom: "© 2025 CanadaWork. Tous droits réservés.",
    },
  },
  tr: {
    nav: {
      categories: "Kategoriler",
      howItWorks: "Nasıl Çalışır",
      reviews: "Yorumlar",
      becomePro: "Uzman Ol",
    },
    actions: {
      login: "Giriş Yap",
      cta: "Teklif Al",
    },
    language: {
      selectorLabel: "Dil seçimi",
      other: "Diğer {count}",
    },
    hero: {
      title: "İhtiyacın olan profesyoneli dakikalar içinde bul",
      description:
        "CanadaWork uzmanlarından projenize özel teklifleri hemen alın. Profilleri karşılaştırın, anında yazışın, uygun zamanı seçip güvenle onaylayın.",
      searchServicePlaceholder: "Ne hizmet arıyorsun? (Örn: Boya Badana)",
      searchLocationPlaceholder: "Şehir / ilçe",
      provinceLabel: "Eyalet ya da bölge",
      provincePlaceholder: "Eyalet / bölge seç",
      cityLabel: "Şehir",
      cityPlaceholder: "Şehir seç",
      action: "Teklifleri Gör",
      imageAlt: "Mutlu müşteriler ve profesyoneller bir arada",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "Popüler Kategoriler",
      labels: {
        professionals: "{count} profesyonel",
        rating: "{rating} ({count} onaylı yorum)",
      },
      loadError: "Kategoriler yüklenemedi. Varsayılan liste gösteriliyor.",
      items: [
        {
          label: "Evden Eve Nakliyat",
          imageUrl: CATEGORY_IMAGE_MOVING,
          imageAlt: "Ev taşıma ekibi kamyona kutu yüklüyor",
          professionalsLabel: "2.836 profesyonel",
          ratingLabel: "4.9 (176.854 onaylı yorum)",
        },
        {
          label: "Ev Temizliği",
          imageUrl: CATEGORY_IMAGE_HOME_CLEANING,
          imageAlt: "Temizlik uzmanı taze havluları katlıyor",
          professionalsLabel: "9.454 profesyonel",
          ratingLabel: "4.6 (417.603 onaylı yorum)",
        },
        {
          label: "Boya Badana",
          imageUrl: CATEGORY_IMAGE_PAINTING,
          imageAlt: "Duvara boya yapan usta",
          professionalsLabel: "10.154 profesyonel",
          ratingLabel: "4.8 (111.317 onaylı yorum)",
        },
        {
          label: "Ev Tadilat",
          imageUrl: CATEGORY_IMAGE_RENOVATION,
          imageAlt: "Yenilenmiş modern salon",
          professionalsLabel: "6.432 profesyonel",
          ratingLabel: "4.5 (5.640 onaylı yorum)",
        },
        {
          label: "Boş Ev Temizliği",
          imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING,
          imageAlt: "Temizlenen boş daire",
          professionalsLabel: "5.666 profesyonel",
          ratingLabel: "4.6 (409.349 onaylı yorum)",
        },
        {
          label: "Banyo Tadilat",
          imageUrl: CATEGORY_IMAGE_BATHROOM,
          imageAlt: "Modern banyo tadilat sonrası",
          professionalsLabel: "7.394 profesyonel",
          ratingLabel: "4.5 (8.095 onaylı yorum)",
        },
        {
          label: "Mutfak Dolabı Yapımı",
          imageUrl: CATEGORY_IMAGE_KITCHEN,
          imageAlt: "Yeni mutfak dolabı montajı",
          professionalsLabel: "4.862 profesyonel",
          ratingLabel: "4.7 (22.317 onaylı yorum)",
        },
        {
          label: "Eşya Taşıma",
          imageUrl: CATEGORY_IMAGE_ITEM_MOVING,
          imageAlt: "Beyaz eşya taşıyan nakliye ekibi",
          professionalsLabel: "5.703 profesyonel",
          ratingLabel: "4.9 (64.461 onaylı yorum)",
        },
        {
          label: "Koltuk Taşıma",
          imageUrl: CATEGORY_IMAGE_SOFA_MOVING,
          imageAlt: "Koltuk taşıyan usta",
          professionalsLabel: "3.864 profesyonel",
          ratingLabel: "4.9 (88.670 onaylı yorum)",
        },
        {
          label: "Koltuk Yıkama",
          imageUrl: CATEGORY_IMAGE_SOFA_CLEANING,
          imageAlt: "Koltuk temizliği yapan ekip",
          professionalsLabel: "3.369 profesyonel",
          ratingLabel: "4.9 (67.682 onaylı yorum)",
        },
        {
          label: "Fayans Döşeme",
          imageUrl: CATEGORY_IMAGE_TILING,
          imageAlt: "Fayans döşeyen usta",
          professionalsLabel: "6.410 profesyonel",
          ratingLabel: "4.7 (21.524 onaylı yorum)",
        },
        {
          label: "Klima Sökme",
          imageUrl: CATEGORY_IMAGE_AC,
          imageAlt: "Klima söken teknisyen",
          professionalsLabel: "2.229 profesyonel",
          ratingLabel: "4.7 (29.090 onaylı yorum)",
        },
      ],
    },
    highlightTags: ["Güvenilir uzmanlar", "Aynı gün teklif", "Güvenli ödeme"],
    steps: {
      title: "CanadaWork böyle çalışır",
      items: [
        { title: "İhtiyacını anlat", description: "Kısa formu doldur, gerekli bilgileri ekle." },
        { title: "Teklifleri karşılaştır", description: "Fiyatları, profilleri ve gerçek yorumları bir arada incele." },
        { title: "Güvenle anlaş", description: "Takvimini ayarla, iş tamamlandığında güvenli ödeme yap." },
      ],
    },
    featured: {
      title: "Öne çıkan profesyoneller",
      linkLabel: "Tümünü gör",
      professionals: [
        {
          name: "Usta Ali",
          service: "Boya Badana",
          location: "Toronto",
          ratingLabel: "★★★★☆ 4,8 (120 yorum)",
          imageAlt: "Boyacı ekipmanlarıyla poz veren profesyonel",
          imageUrl: PRO_IMAGE_1,
        },
        {
          name: "Temiz İş",
          service: "Detaylı Temizlik",
          location: "Ottawa",
          ratingLabel: "★★★★★ 5,0 (85 yorum)",
          imageAlt: "Temizlik ekibi aydınlık bir salonda gülümsüyor",
          imageUrl: PRO_IMAGE_2,
        },
        {
          name: "Hızlı Taşıma",
          service: "Evden Eve Nakliyat",
          location: "Calgary",
          ratingLabel: "★★★★☆ 4,7 (64 yorum)",
          imageAlt: "Nakliye ekibi kamyona kutu yüklüyor",
          imageUrl: PRO_IMAGE_3,
        },
        {
          name: "Akış Tesisat",
          service: "Tesisat",
          location: "Montréal",
          ratingLabel: "★★★★★ 5,0 (52 yorum)",
          imageAlt: "Lavabo altında çalışan tesisat ustası",
          imageUrl: PRO_IMAGE_4,
        },
      ],
    },
    testimonials: {
      title: "Müşteri yorumları",
      items: [
        {
          quote: "Saatler içinde üç teklif aldım, aynı gün taşınma tamamlandı.",
          author: "— Elif K., Kadıköy",
        },
        {
          quote: "İngilizce ve Fransızca destek arasında hızlıca geçip süreci sorunsuz yönettim.",
          author: "— Marc L., Montréal",
        },
      ],
    },
    appCta: {
      title: "Uygulamayı indir",
      description: "Bildirimleri kaçırma, işleri daha hızlı hallet.",
      badges: [
        { label: "App Store", href: "#" },
        { label: "Google Play", href: "#" },
      ],
      imageAlt: "CanadaWork mobil uygulama ekranı",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "Sıkça sorulan sorular",
      items: [
        {
          question: "Teklifleri nasıl karşılaştırırım?",
          answer: "Her teklifte fiyat, uygunluk ve onaylı müşteri yorumları yer alır. Böylece hızlıca karar verebilirsiniz.",
        },
        {
          question: "Ödemeler güvenli mi?",
          answer: "Evet. CanadaWork ödemeleri escrow benzeri koruma ve 3D Secure ile güvence altına alır.",
        },
      ],
    },
    footer: {
      tagline: "Kanada’nın her işine çözüm sunan hizmet pazaryeri.",
      sections: [
        {
          title: "Kategoriler",
          links: [
            { label: "Boya Badana", href: "#" },
            { label: "Nakliyat", href: "#" },
            { label: "Temizlik", href: "#" },
          ],
        },
        {
          title: "Kurumsal",
          links: [
            { label: "Hakkımızda", href: "#" },
            { label: "KVKK", href: "#" },
            { label: "Gizlilik", href: "#" },
          ],
        },
        {
          title: "İletişim",
          links: [
            { label: "destek@canadawork.ca", href: "mailto:destek@canadawork.ca" },
            { label: "Destek Merkezi", href: "#" },
          ],
        },
      ],
      bottom: "© 2025 CanadaWork. Tüm hakları saklıdır.",
    },
  },
  it: {
    nav: {
      categories: "Categorie",
      howItWorks: "Come Funziona",
      reviews: "Recensioni",
      becomePro: "Diventa Pro",
    },
    actions: {
      login: "Accedi",
      cta: "Ottieni Preventivi",
    },
    language: {
      selectorLabel: "Selezione lingua",
      other: "Altri {count}",
    },
    hero: {
      tagline: "Servizio reso semplice",
      title: "Trova il professionista giusto senza uscire di casa",
      description:
        "Ricevi offerte personalizzate da esperti CanadaWork fidati per qualsiasi progetto. Confronta profili, chatta istantaneamente e conferma quando sei pronto.",
      searchServicePlaceholder: "Che servizio stai cercando? (es. Pittura)",
      searchLocationPlaceholder: "Città / quartiere",
      provinceLabel: "Provincia o territorio",
      provincePlaceholder: "Seleziona provincia / territorio",
      cityLabel: "Città",
      cityPlaceholder: "Seleziona città",
      action: "Richiedi preventivi",
      imageAlt: "Clienti felici e professionisti che collaborano",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "Categorie Popolari",
      labels: {
        professionals: "{count} professionisti",
        rating: "{rating} ({count} recensioni verificate)",
      },
      loadError: "Impossibile caricare le categorie. Mostrando un elenco predefinito.",
      items: [
        {
          label: "Traslochi Residenziali",
          imageUrl: CATEGORY_IMAGE_MOVING,
          imageAlt: "Traslocatori professionisti che caricano scatole in un furgone",
          professionalsLabel: "2.836 professionisti",
          ratingLabel: "4,9 (176.854 recensioni verificate)",
        },
        {
          label: "Pulizia Casa",
          imageUrl: CATEGORY_IMAGE_HOME_CLEANING,
          imageAlt: "Specialista della pulizia che piega asciugamani freschi",
          professionalsLabel: "9.454 professionisti",
          ratingLabel: "4,6 (417.603 recensioni verificate)",
        },
        {
          label: "Pittura Interna",
          imageUrl: CATEGORY_IMAGE_PAINTING,
          imageAlt: "Pittore che applica una mano fresca su un muro",
          professionalsLabel: "10.154 professionisti",
          ratingLabel: "4,8 (111.317 recensioni verificate)",
        },
        {
          label: "Ristrutturazione Casa",
          imageUrl: CATEGORY_IMAGE_RENOVATION,
          imageAlt: "Soggiorno elegante dopo la ristrutturazione",
          professionalsLabel: "6.432 professionisti",
          ratingLabel: "4,5 (5.640 recensioni verificate)",
        },
        {
          label: "Pulizia Fine Locazione",
          imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING,
          imageAlt: "Appartamento vuoto in fase di pulizia",
          professionalsLabel: "5.666 professionisti",
          ratingLabel: "4,6 (409.349 recensioni verificate)",
        },
        {
          label: "Ristrutturazione Bagno",
          imageUrl: CATEGORY_IMAGE_BATHROOM,
          imageAlt: "Bagno moderno ristrutturato con doppio lavabo",
          professionalsLabel: "7.394 professionisti",
          ratingLabel: "4,5 (8.095 recensioni verificate)",
        },
        {
          label: "Mobili Cucina Su Misura",
          imageUrl: CATEGORY_IMAGE_KITCHEN,
          imageAlt: "Installazione di nuovi mobili da cucina bianchi",
          professionalsLabel: "4.862 professionisti",
          ratingLabel: "4,7 (22.317 recensioni verificate)",
        },
        {
          label: "Consegna e Trasporto Oggetti",
          imageUrl: CATEGORY_IMAGE_ITEM_MOVING,
          imageAlt: "Traslocatori che trasportano un grande frigorifero",
          professionalsLabel: "5.703 professionisti",
          ratingLabel: "4,9 (64.461 recensioni verificate)",
        },
        {
          label: "Trasporto Mobili",
          imageUrl: CATEGORY_IMAGE_SOFA_MOVING,
          imageAlt: "Traslocatore che solleva un divano",
          professionalsLabel: "3.864 professionisti",
          ratingLabel: "4,9 (88.670 recensioni verificate)",
        },
        {
          label: "Pulizia Tappezzeria",
          imageUrl: CATEGORY_IMAGE_SOFA_CLEANING,
          imageAlt: "Tecnico che pulisce un divano",
          professionalsLabel: "3.369 professionisti",
          ratingLabel: "4,9 (67.682 recensioni verificate)",
        },
        {
          label: "Installazione Piastrelle",
          imageUrl: CATEGORY_IMAGE_TILING,
          imageAlt: "Operaio che installa piastrelle",
          professionalsLabel: "6.410 professionisti",
          ratingLabel: "4,7 (21.524 recensioni verificate)",
        },
        {
          label: "Rimozione Condizionatore",
          imageUrl: CATEGORY_IMAGE_AC,
          imageAlt: "Tecnico che smonta un condizionatore",
          professionalsLabel: "2.229 professionisti",
          ratingLabel: "4,7 (29.090 recensioni verificate)",
        },
      ],
    },
    highlightTags: ["Professionisti Verificati", "Preventivi in giornata", "Pagamenti Sicuri"],
    steps: {
      title: "Come Funziona CanadaWork",
      items: [
        { title: "Raccontaci di cosa hai bisogno", description: "Compila il modulo guidato e aggiungi dettagli utili." },
        { title: "Confronta le offerte", description: "Rivedi prezzi, profili e recensioni verificate fianco a fianco." },
        { title: "Prenota con fiducia", description: "Programma facilmente e paga in sicurezza una volta completato il lavoro." },
      ],
    },
    featured: {
      title: "Professionisti in Evidenza",
      linkLabel: "Vedi tutti i professionisti",
      professionals: [
        {
          name: "Ali Thompson",
          service: "Pittura",
          location: "Centro Toronto",
          ratingLabel: "★★★★☆ 4,8 (120 recensioni)",
          imageAlt: "Pittore professionista con strumenti",
          imageUrl: PRO_IMAGE_1,
        },
        {
          name: "Clean & Bright Co.",
          service: "Pulizia Profonda",
          location: "Ottawa",
          ratingLabel: "★★★★★ 5,0 (85 recensioni)",
          imageAlt: "Squadra di pulizia che sorride in un soggiorno luminoso",
          imageUrl: PRO_IMAGE_2,
        },
        {
          name: "LogiMove",
          service: "Traslochi Residenziali",
          location: "Calgary",
          ratingLabel: "★★★★☆ 4,7 (64 recensioni)",
          imageAlt: "Squadra di traslochi che carica scatole in un furgone",
          imageUrl: PRO_IMAGE_3,
        },
        {
          name: "FlowFix Plumbing",
          service: "Idraulica",
          location: "Montréal",
          ratingLabel: "★★★★★ 5,0 (52 recensioni)",
          imageAlt: "Idraulico che lavora sotto un lavello da cucina",
          imageUrl: PRO_IMAGE_4,
        },
      ],
    },
    testimonials: {
      title: "Cosa dicono i clienti",
      items: [
        {
          quote: "Ho ricevuto tre preventivi solidi in poche ore e il lavoro è stato completato in anticipo rispetto al previsto.",
          author: "— Elif K., North York",
        },
        {
          quote: "Passare tra supporto inglese e francese ha reso la coordinazione con i contractor senza sforzo.",
          author: "— Marc L., Montréal",
        },
      ],
    },
    appCta: {
      title: "Scarica l'app CanadaWork",
      description: "Resta aggiornato su messaggi, approvazioni e promemoria ovunque tu sia.",
      badges: [
        { label: "App Store", href: "#" },
        { label: "Google Play", href: "#" },
      ],
      imageAlt: "Mockup dell'applicazione mobile CanadaWork",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "Domande frequenti",
      items: [
        {
          question: "Come confronto i preventivi?",
          answer: "Ogni preventivo include prezzi, disponibilità e recensioni verificate così puoi decidere rapidamente.",
        },
        {
          question: "I pagamenti sono sicuri?",
          answer: "Sì. CanadaWork utilizza protezione stile escrow e 3D Secure per mantenere ogni transazione sicura.",
        },
      ],
    },
    footer: {
      tagline: "Il marketplace dei servizi canadese per ogni compito domestico e di vita.",
      sections: [
        {
          title: "Categorie",
          links: [
            { label: "Pittura", href: "#" },
            { label: "Traslochi", href: "#" },
            { label: "Pulizia", href: "#" },
          ],
        },
        {
          title: "Azienda",
          links: [
            { label: "Chi Siamo", href: "#" },
            { label: "Privacy", href: "#" },
            { label: "Termini", href: "#" },
          ],
        },
        {
          title: "Supporto",
          links: [
            { label: "supporto@canadawork.ca", href: "mailto:supporto@canadawork.ca" },
            { label: "Centro Assistenza", href: "#" },
          ],
        },
      ],
      bottom: "© 2025 CanadaWork. Tutti i diritti riservati.",
    },
  },
  es: {
    nav: {
      categories: "Categorías",
      howItWorks: "Cómo Funciona",
      reviews: "Reseñas",
      becomePro: "Únete como Pro",
    },
    actions: {
      login: "Iniciar Sesión",
      cta: "Obtener Cotizaciones",
    },
    language: {
      selectorLabel: "Selección de idioma",
      other: "Otros {count}",
    },
    hero: {
      tagline: "Servicio simplificado",
      title: "Encuentra al profesional adecuado sin salir de casa",
      description:
        "Recibe ofertas personalizadas de expertos confiables de CanadaWork para cualquier proyecto. Compara perfiles, chatea al instante y confirma cuando estés listo.",
      searchServicePlaceholder: "¿Qué servicio buscas? (ej. Pintura)",
      searchLocationPlaceholder: "Ciudad / barrio",
      provinceLabel: "Provincia o territorio",
      provincePlaceholder: "Seleccionar provincia / territorio",
      cityLabel: "Ciudad",
      cityPlaceholder: "Seleccionar ciudad",
      action: "Solicitar cotizaciones",
      imageAlt: "Clientes felices y profesionales colaborando",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "Categorías Populares",
      labels: {
        professionals: "{count} profesionales",
        rating: "{rating} ({count} reseñas verificadas)",
      },
      loadError: "No se pudieron cargar las categorías. Mostrando una lista predeterminada.",
      items: [
        {
          label: "Mudanzas Residenciales",
          imageUrl: CATEGORY_IMAGE_MOVING,
          imageAlt: "Mudadores profesionales cargando cajas en una furgoneta",
          professionalsLabel: "2.836 profesionales",
          ratingLabel: "4,9 (176.854 reseñas verificadas)",
        },
        {
          label: "Limpieza del Hogar",
          imageUrl: CATEGORY_IMAGE_HOME_CLEANING,
          imageAlt: "Especialista en limpieza doblando toallas frescas",
          professionalsLabel: "9.454 profesionales",
          ratingLabel: "4,6 (417.603 reseñas verificadas)",
        },
        {
          label: "Pintura Interior",
          imageUrl: CATEGORY_IMAGE_PAINTING,
          imageAlt: "Pintor aplicando una capa fresca en una pared",
          professionalsLabel: "10.154 profesionales",
          ratingLabel: "4,8 (111.317 reseñas verificadas)",
        },
        {
          label: "Renovación del Hogar",
          imageUrl: CATEGORY_IMAGE_RENOVATION,
          imageAlt: "Sala de estar elegante después de la renovación",
          professionalsLabel: "6.432 profesionales",
          ratingLabel: "4,5 (5.640 reseñas verificadas)",
        },
        {
          label: "Limpieza de Salida",
          imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING,
          imageAlt: "Apartamento vacío siendo limpiado",
          professionalsLabel: "5.666 profesionales",
          ratingLabel: "4,6 (409.349 reseñas verificadas)",
        },
        {
          label: "Remodelación de Baño",
          imageUrl: CATEGORY_IMAGE_BATHROOM,
          imageAlt: "Baño moderno remodelado con doble lavabo",
          professionalsLabel: "7.394 profesionales",
          ratingLabel: "4,5 (8.095 reseñas verificadas)",
        },
        {
          label: "Armarios de Cocina Personalizados",
          imageUrl: CATEGORY_IMAGE_KITCHEN,
          imageAlt: "Instalación de nuevos armarios de cocina blancos",
          professionalsLabel: "4.862 profesionales",
          ratingLabel: "4,7 (22.317 reseñas verificadas)",
        },
        {
          label: "Entrega y Transporte de Artículos",
          imageUrl: CATEGORY_IMAGE_ITEM_MOVING,
          imageAlt: "Mudadores transportando un refrigerador grande",
          professionalsLabel: "5.703 profesionales",
          ratingLabel: "4,9 (64.461 reseñas verificadas)",
        },
        {
          label: "Transporte de Muebles",
          imageUrl: CATEGORY_IMAGE_SOFA_MOVING,
          imageAlt: "Mudador levantando un sofá",
          professionalsLabel: "3.864 profesionales",
          ratingLabel: "4,9 (88.670 reseñas verificadas)",
        },
        {
          label: "Limpieza de Tapicería",
          imageUrl: CATEGORY_IMAGE_SOFA_CLEANING,
          imageAlt: "Técnico limpiando un sofá",
          professionalsLabel: "3.369 profesionales",
          ratingLabel: "4,9 (67.682 reseñas verificadas)",
        },
        {
          label: "Instalación de Azulejos",
          imageUrl: CATEGORY_IMAGE_TILING,
          imageAlt: "Trabajador instalando azulejos",
          professionalsLabel: "6.410 profesionales",
          ratingLabel: "4,7 (21.524 reseñas verificadas)",
        },
        {
          label: "Remoción de Aire Acondicionado",
          imageUrl: CATEGORY_IMAGE_AC,
          imageAlt: "Técnico desinstalando un aire acondicionado",
          professionalsLabel: "2.229 profesionales",
          ratingLabel: "4,7 (29.090 reseñas verificadas)",
        },
      ],
    },
    highlightTags: ["Profesionales Verificados", "Cotizaciones el mismo día", "Pagos Seguros"],
    steps: {
      title: "Cómo Opera CanadaWork",
      items: [
        { title: "Cuéntanos qué necesitas", description: "Completa el formulario guiado y agrega detalles útiles." },
        { title: "Compara ofertas", description: "Revisa precios, perfiles y reseñas verificadas lado a lado." },
        { title: "Reserva con confianza", description: "Programa fácilmente y paga de forma segura una vez completado el trabajo." },
      ],
    },
    featured: {
      title: "Profesionales Destacados",
      linkLabel: "Ver todos los profesionales",
      professionals: [
        {
          name: "Ali Thompson",
          service: "Pintura",
          location: "Centro de Toronto",
          ratingLabel: "★★★★☆ 4,8 (120 reseñas)",
          imageAlt: "Pintor profesional sosteniendo herramientas",
          imageUrl: PRO_IMAGE_1,
        },
        {
          name: "Clean & Bright Co.",
          service: "Limpieza Profunda",
          location: "Ottawa",
          ratingLabel: "★★★★★ 5,0 (85 reseñas)",
          imageAlt: "Equipo de limpieza sonriendo en una sala luminosa",
          imageUrl: PRO_IMAGE_2,
        },
        {
          name: "LogiMove",
          service: "Mudanzas Residenciales",
          location: "Calgary",
          ratingLabel: "★★★★☆ 4,7 (64 reseñas)",
          imageAlt: "Equipo de mudanzas cargando cajas en una furgoneta",
          imageUrl: PRO_IMAGE_3,
        },
        {
          name: "FlowFix Plumbing",
          service: "Fontanería",
          location: "Montréal",
          ratingLabel: "★★★★★ 5,0 (52 reseñas)",
          imageAlt: "Fontanero trabajando bajo un fregadero de cocina",
          imageUrl: PRO_IMAGE_4,
        },
      ],
    },
    testimonials: {
      title: "Lo que dicen los clientes",
      items: [
        {
          quote: "Recibí tres cotizaciones sólidas en horas y el trabajo se completó antes de lo previsto.",
          author: "— Elif K., North York",
        },
        {
          quote: "Cambiar entre soporte en inglés y francés hizo que coordinar con los contratistas fuera sin esfuerzo.",
          author: "— Marc L., Montréal",
        },
      ],
    },
    appCta: {
      title: "Descarga la app CanadaWork",
      description: "Mantente al día con mensajes, aprobaciones y recordatorios dondequiera que estés.",
      badges: [
        { label: "App Store", href: "#" },
        { label: "Google Play", href: "#" },
      ],
      imageAlt: "Maqueta de la aplicación móvil CanadaWork",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "Preguntas frecuentes",
      items: [
        {
          question: "¿Cómo comparo las cotizaciones?",
          answer: "Cada cotización incluye precios, disponibilidad y reseñas verificadas para que puedas decidir rápidamente.",
        },
        {
          question: "¿Los pagos son seguros?",
          answer: "Sí. CanadaWork utiliza protección estilo depósito en garantía y 3D Secure para mantener cada transacción segura.",
        },
      ],
    },
    footer: {
      tagline: "El mercado de servicios canadiense para cada tarea del hogar y de la vida.",
      sections: [
        {
          title: "Categorías",
          links: [
            { label: "Pintura", href: "#" },
            { label: "Mudanzas", href: "#" },
            { label: "Limpieza", href: "#" },
          ],
        },
        {
          title: "Empresa",
          links: [
            { label: "Acerca de", href: "#" },
            { label: "Privacidad", href: "#" },
            { label: "Términos", href: "#" },
          ],
        },
        {
          title: "Soporte",
          links: [
            { label: "soporte@canadawork.ca", href: "mailto:soporte@canadawork.ca" },
            { label: "Centro de Ayuda", href: "#" },
          ],
        },
      ],
      bottom: "© 2025 CanadaWork. Todos los derechos reservados.",
    },
  },
  ar: {
    nav: {
      categories: "الفئات",
      howItWorks: "كيف يعمل",
      reviews: "المراجعات",
      becomePro: "انضم كخبير",
    },
    actions: {
      login: "تسجيل الدخول",
      cta: "احصل على عروض أسعار",
    },
    language: {
      selectorLabel: "اختيار اللغة",
      other: "أخرى {count}",
    },
    hero: {
      tagline: "خدمة مبسطة",
      title: "ابحث عن المحترف المناسب دون مغادرة المنزل",
      description:
        "احصل على عروض مخصصة من خبراء CanadaWork الموثوقين لأي مشروع. قارن الملفات الشخصية، وتواصل فوراً، وأكد عندما تكون جاهزاً.",
      searchServicePlaceholder: "ما الخدمة التي تبحث عنها؟ (مثال: الدهان)",
      searchLocationPlaceholder: "المدينة / الحي",
      provinceLabel: "المقاطعة أو الإقليم",
      provincePlaceholder: "اختر المقاطعة / الإقليم",
      cityLabel: "المدينة",
      cityPlaceholder: "اختر المدينة",
      action: "طلب عروض أسعار",
      imageAlt: "عملاء سعداء ومحترفون يتعاونون",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "الفئات الشائعة",
      labels: {
        professionals: "{count} محترف",
        rating: "{rating} ({count} مراجعة موثقة)",
      },
      loadError: "تعذر تحميل الفئات. عرض قائمة افتراضية.",
      items: [
        {
          label: "نقل سكني",
          imageUrl: CATEGORY_IMAGE_MOVING,
          imageAlt: "ناقلو محترفون يحملون صناديق في شاحنة",
          professionalsLabel: "2,836 محترف",
          ratingLabel: "4.9 (176,854 مراجعة موثقة)",
        },
        {
          label: "تنظيف المنزل",
          imageUrl: CATEGORY_IMAGE_HOME_CLEANING,
          imageAlt: "أخصائي تنظيف يطوي مناشف جديدة",
          professionalsLabel: "9,454 محترف",
          ratingLabel: "4.6 (417,603 مراجعة موثقة)",
        },
        {
          label: "دهان داخلي",
          imageUrl: CATEGORY_IMAGE_PAINTING,
          imageAlt: "رسام يطبق طبقة جديدة على الحائط",
          professionalsLabel: "10,154 محترف",
          ratingLabel: "4.8 (111,317 مراجعة موثقة)",
        },
        {
          label: "تجديد المنزل",
          imageUrl: CATEGORY_IMAGE_RENOVATION,
          imageAlt: "غرفة معيشة أنيقة بعد التجديد",
          professionalsLabel: "6,432 محترف",
          ratingLabel: "4.5 (5,640 مراجعة موثقة)",
        },
        {
          label: "تنظيف ما بعد الإخلاء",
          imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING,
          imageAlt: "شقة فارغة يتم تنظيفها",
          professionalsLabel: "5,666 محترف",
          ratingLabel: "4.6 (409,349 مراجعة موثقة)",
        },
        {
          label: "تجديد الحمام",
          imageUrl: CATEGORY_IMAGE_BATHROOM,
          imageAlt: "حمام حديث مجدد مع حوض مزدوج",
          professionalsLabel: "7,394 محترف",
          ratingLabel: "4.5 (8,095 مراجعة موثقة)",
        },
        {
          label: "خزائن مطبخ مخصصة",
          imageUrl: CATEGORY_IMAGE_KITCHEN,
          imageAlt: "تركيب خزائن مطبخ بيضاء جديدة",
          professionalsLabel: "4,862 محترف",
          ratingLabel: "4.7 (22,317 مراجعة موثقة)",
        },
        {
          label: "تسليم ونقل العناصر",
          imageUrl: CATEGORY_IMAGE_ITEM_MOVING,
          imageAlt: "ناقلو يحملون ثلاجة كبيرة",
          professionalsLabel: "5,703 محترف",
          ratingLabel: "4.9 (64,461 مراجعة موثقة)",
        },
        {
          label: "نقل الأثاث",
          imageUrl: CATEGORY_IMAGE_SOFA_MOVING,
          imageAlt: "ناقل يرفع أريكة",
          professionalsLabel: "3,864 محترف",
          ratingLabel: "4.9 (88,670 مراجعة موثقة)",
        },
        {
          label: "تنظيف الأثاث المنجد",
          imageUrl: CATEGORY_IMAGE_SOFA_CLEANING,
          imageAlt: "فني ينظف أريكة",
          professionalsLabel: "3,369 محترف",
          ratingLabel: "4.9 (67,682 مراجعة موثقة)",
        },
        {
          label: "تركيب البلاط",
          imageUrl: CATEGORY_IMAGE_TILING,
          imageAlt: "عامل يركب بلاط",
          professionalsLabel: "6,410 محترف",
          ratingLabel: "4.7 (21,524 مراجعة موثقة)",
        },
        {
          label: "إزالة مكيف الهواء",
          imageUrl: CATEGORY_IMAGE_AC,
          imageAlt: "فني يفكك مكيف هواء",
          professionalsLabel: "2,229 محترف",
          ratingLabel: "4.7 (29,090 مراجعة موثقة)",
        },
      ],
    },
    highlightTags: ["محترفون موثوقون", "عروض أسعار في نفس اليوم", "مدفوعات آمنة"],
    steps: {
      title: "كيف يعمل CanadaWork",
      items: [
        { title: "أخبرنا بما تحتاجه", description: "املأ النموذج الموجه وأضف تفاصيل مفيدة." },
        { title: "قارن العروض", description: "راجع الأسعار والملفات الشخصية والمراجعات الموثقة جنباً إلى جنب." },
        { title: "احجز بثقة", description: "قم بالجدولة بسهولة وادفع بأمان بمجرد اكتمال العمل." },
      ],
    },
    featured: {
      title: "المحترفون المميزون",
      linkLabel: "عرض جميع المحترفين",
      professionals: [
        {
          name: "علي تومسون",
          service: "الدهان",
          location: "وسط تورنتو",
          ratingLabel: "★★★★☆ 4.8 (120 مراجعة)",
          imageAlt: "رسام محترف يحمل أدوات",
          imageUrl: PRO_IMAGE_1,
        },
        {
          name: "Clean & Bright Co.",
          service: "تنظيف عميق",
          location: "أوتاوا",
          ratingLabel: "★★★★★ 5.0 (85 مراجعة)",
          imageAlt: "فريق تنظيف يبتسم في غرفة معيشة مضيئة",
          imageUrl: PRO_IMAGE_2,
        },
        {
          name: "LogiMove",
          service: "نقل سكني",
          location: "كالجاري",
          ratingLabel: "★★★★☆ 4.7 (64 مراجعة)",
          imageAlt: "فريق نقل يحمل صناديق في شاحنة",
          imageUrl: PRO_IMAGE_3,
        },
        {
          name: "FlowFix Plumbing",
          service: "السباكة",
          location: "مونتريال",
          ratingLabel: "★★★★★ 5.0 (52 مراجعة)",
          imageAlt: "سباك يعمل تحت حوض المطبخ",
          imageUrl: PRO_IMAGE_4,
        },
      ],
    },
    testimonials: {
      title: "ماذا يقول العملاء",
      items: [
        {
          quote: "تلقيت ثلاث عروض أسعار قوية في غضون ساعات واكتمل العمل قبل الموعد المحدد.",
          author: "— إيليف ك.، نورث يورك",
        },
        {
          quote: "التبديل بين الدعم باللغة الإنجليزية والفرنسية جعل التنسيق مع المقاولين سهلاً.",
          author: "— مارك ل.، مونتريال",
        },
      ],
    },
    appCta: {
      title: "قم بتنزيل تطبيق CanadaWork",
      description: "ابق على اطلاع بالرسائل والموافقات والتذكيرات أينما كنت.",
      badges: [
        { label: "App Store", href: "#" },
        { label: "Google Play", href: "#" },
      ],
      imageAlt: "نموذج تطبيق CanadaWork المحمول",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "الأسئلة الشائعة",
      items: [
        {
          question: "كيف أقارن عروض الأسعار؟",
          answer: "يتضمن كل عرض أسعار الأسعار والتوفر والمراجعات الموثقة حتى تتمكن من اتخاذ القرار بسرعة.",
        },
        {
          question: "هل المدفوعات آمنة؟",
          answer: "نعم. يستخدم CanadaWork حماية من نوع الضمان و3D Secure للحفاظ على كل معاملة آمنة.",
        },
      ],
    },
    footer: {
      tagline: "سوق الخدمات الكندي لكل مهمة منزلية وحياتية.",
      sections: [
        {
          title: "الفئات",
          links: [
            { label: "الدهان", href: "#" },
            { label: "النقل", href: "#" },
            { label: "التنظيف", href: "#" },
          ],
        },
        {
          title: "الشركة",
          links: [
            { label: "حول", href: "#" },
            { label: "الخصوصية", href: "#" },
            { label: "الشروط", href: "#" },
          ],
        },
        {
          title: "الدعم",
          links: [
            { label: "support@canadawork.ca", href: "mailto:support@canadawork.ca" },
            { label: "مركز المساعدة", href: "#" },
          ],
        },
      ],
      bottom: "© 2025 CanadaWork. جميع الحقوق محفوظة.",
    },
  },
  fa: {
    nav: {
      categories: "دسته‌بندی‌ها",
      howItWorks: "نحوه کار",
      reviews: "نظرات",
      becomePro: "به عنوان متخصص بپیوندید",
    },
    actions: {
      login: "ورود",
      cta: "دریافت قیمت",
    },
    language: {
      selectorLabel: "انتخاب زبان",
      other: "سایر {count}",
    },
    hero: {
      tagline: "خدمات ساده شده",
      title: "متخصص مناسب را بدون ترک خانه پیدا کنید",
      description:
        "پیشنهادات سفارشی از متخصصان قابل اعتماد CanadaWork برای هر پروژه دریافت کنید. پروفایل‌ها را مقایسه کنید، فوری چت کنید و در زمان مناسب تأیید کنید.",
      searchServicePlaceholder: "به دنبال چه خدماتی هستید؟ (مثال: نقاشی)",
      searchLocationPlaceholder: "شهر / محله",
      provinceLabel: "استان یا قلمرو",
      provincePlaceholder: "انتخاب استان / قلمرو",
      cityLabel: "شهر",
      cityPlaceholder: "انتخاب شهر",
      action: "درخواست قیمت",
      imageAlt: "مشتریان و متخصصان خوشحال در حال همکاری",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "دسته‌بندی‌های محبوب",
      labels: {
        professionals: "{count} متخصص",
        rating: "{rating} ({count} نظرات تأیید شده)",
      },
      loadError: "امکان بارگذاری دسته‌بندی‌ها وجود ندارد. نمایش لیست پیش‌فرض.",
      items: [
        {
          label: "انتقال مسکونی",
          imageUrl: CATEGORY_IMAGE_MOVING,
          imageAlt: "حمل‌کنندگان حرفه‌ای در حال بارگذاری جعبه‌ها در ون",
          professionalsLabel: "2,836 متخصص",
          ratingLabel: "4.9 (176,854 نظرات تأیید شده)",
        },
        {
          label: "نظافت خانه",
          imageUrl: CATEGORY_IMAGE_HOME_CLEANING,
          imageAlt: "متخصص نظافت در حال تا کردن حوله‌های تازه",
          professionalsLabel: "9,454 متخصص",
          ratingLabel: "4.6 (417,603 نظرات تأیید شده)",
        },
        {
          label: "نقاشی داخلی",
          imageUrl: CATEGORY_IMAGE_PAINTING,
          imageAlt: "نقاش در حال اعمال لایه جدید روی دیوار",
          professionalsLabel: "10,154 متخصص",
          ratingLabel: "4.8 (111,317 نظرات تأیید شده)",
        },
        {
          label: "نوسازی خانه",
          imageUrl: CATEGORY_IMAGE_RENOVATION,
          imageAlt: "اتاق نشیمن شیک پس از نوسازی",
          professionalsLabel: "6,432 متخصص",
          ratingLabel: "4.5 (5,640 نظرات تأیید شده)",
        },
        {
          label: "نظافت پس از تخلیه",
          imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING,
          imageAlt: "آپارتمان خالی در حال نظافت",
          professionalsLabel: "5,666 متخصص",
          ratingLabel: "4.6 (409,349 نظرات تأیید شده)",
        },
        {
          label: "نوسازی حمام",
          imageUrl: CATEGORY_IMAGE_BATHROOM,
          imageAlt: "حمام مدرن نوسازی شده با دو سینک",
          professionalsLabel: "7,394 متخصص",
          ratingLabel: "4.5 (8,095 نظرات تأیید شده)",
        },
        {
          label: "کابینت آشپزخانه سفارشی",
          imageUrl: CATEGORY_IMAGE_KITCHEN,
          imageAlt: "نصب کابینت‌های آشپزخانه سفید جدید",
          professionalsLabel: "4,862 متخصص",
          ratingLabel: "4.7 (22,317 نظرات تأیید شده)",
        },
        {
          label: "تحویل و انتقال اقلام",
          imageUrl: CATEGORY_IMAGE_ITEM_MOVING,
          imageAlt: "حمل‌کنندگان در حال حمل یخچال بزرگ",
          professionalsLabel: "5,703 متخصص",
          ratingLabel: "4.9 (64,461 نظرات تأیید شده)",
        },
        {
          label: "انتقال مبلمان",
          imageUrl: CATEGORY_IMAGE_SOFA_MOVING,
          imageAlt: "حمل‌کننده در حال بلند کردن مبل",
          professionalsLabel: "3,864 متخصص",
          ratingLabel: "4.9 (88,670 نظرات تأیید شده)",
        },
        {
          label: "نظافت مبلمان",
          imageUrl: CATEGORY_IMAGE_SOFA_CLEANING,
          imageAlt: "تکنسین در حال نظافت مبل",
          professionalsLabel: "3,369 متخصص",
          ratingLabel: "4.9 (67,682 نظرات تأیید شده)",
        },
        {
          label: "نصب کاشی",
          imageUrl: CATEGORY_IMAGE_TILING,
          imageAlt: "کارگر در حال نصب کاشی",
          professionalsLabel: "6,410 متخصص",
          ratingLabel: "4.7 (21,524 نظرات تأیید شده)",
        },
        {
          label: "حذف کولر",
          imageUrl: CATEGORY_IMAGE_AC,
          imageAlt: "تکنسین در حال باز کردن کولر",
          professionalsLabel: "2,229 متخصص",
          ratingLabel: "4.7 (29,090 نظرات تأیید شده)",
        },
      ],
    },
    highlightTags: ["متخصصان تأیید شده", "قیمت‌ها در همان روز", "پرداخت‌های امن"],
    steps: {
      title: "نحوه عملکرد CanadaWork",
      items: [
        { title: "نیاز خود را به ما بگویید", description: "فرم راهنما را پر کنید و جزئیات مفید اضافه کنید." },
        { title: "پیشنهادات را مقایسه کنید", description: "قیمت‌ها، پروفایل‌ها و نظرات تأیید شده را کنار هم بررسی کنید." },
        { title: "با اطمینان رزرو کنید", description: "به راحتی برنامه‌ریزی کنید و پس از اتمام کار با امنیت پرداخت کنید." },
      ],
    },
    featured: {
      title: "متخصصان برجسته",
      linkLabel: "مشاهده همه متخصصان",
      professionals: [
        {
          name: "علی تامپسون",
          service: "نقاشی",
          location: "مرکز تورنتو",
          ratingLabel: "★★★★☆ 4.8 (120 نظرات)",
          imageAlt: "نقاش حرفه‌ای در حال نگه داشتن ابزار",
          imageUrl: PRO_IMAGE_1,
        },
        {
          name: "Clean & Bright Co.",
          service: "نظافت عمیق",
          location: "اتاوا",
          ratingLabel: "★★★★★ 5.0 (85 نظرات)",
          imageAlt: "تیم نظافت در حال لبخند در اتاق نشیمن روشن",
          imageUrl: PRO_IMAGE_2,
        },
        {
          name: "LogiMove",
          service: "انتقال مسکونی",
          location: "کلگری",
          ratingLabel: "★★★★☆ 4.7 (64 نظرات)",
          imageAlt: "تیم حمل در حال بارگذاری جعبه‌ها در ون",
          imageUrl: PRO_IMAGE_3,
        },
        {
          name: "FlowFix Plumbing",
          service: "لوله‌کشی",
          location: "مونترال",
          ratingLabel: "★★★★★ 5.0 (52 نظرات)",
          imageAlt: "لوله‌کش در حال کار زیر سینک آشپزخانه",
          imageUrl: PRO_IMAGE_4,
        },
      ],
    },
    testimonials: {
      title: "آنچه مشتریان می‌گویند",
      items: [
        {
          quote: "در عرض چند ساعت سه پیشنهاد قیمت قوی دریافت کردم و کار قبل از موعد انجام شد.",
          author: "— الیف ک.، نورث یورک",
        },
        {
          quote: "جابجایی بین پشتیبانی انگلیسی و فرانسوی هماهنگی با پیمانکاران را آسان کرد.",
          author: "— مارک ل.، مونترال",
        },
      ],
    },
    appCta: {
      title: "دانلود اپلیکیشن CanadaWork",
      description: "در هر کجا که هستید از پیام‌ها، تأییدها و یادآوری‌ها مطلع بمانید.",
      badges: [
        { label: "App Store", href: "#" },
        { label: "Google Play", href: "#" },
      ],
      imageAlt: "ماکاپ اپلیکیشن موبایل CanadaWork",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "سوالات متداول",
      items: [
        {
          question: "چگونه پیشنهادات قیمت را مقایسه کنم؟",
          answer: "هر پیشنهاد قیمت شامل قیمت‌ها، در دسترس بودن و نظرات تأیید شده است تا بتوانید سریع تصمیم بگیرید.",
        },
        {
          question: "پرداخت‌ها امن هستند؟",
          answer: "بله. CanadaWork از محافظت نوع escrow و 3D Secure برای حفظ امنیت هر تراکنش استفاده می‌کند.",
        },
      ],
    },
    footer: {
      tagline: "بازار خدمات کانادا برای هر کار خانه و زندگی.",
      sections: [
        {
          title: "دسته‌بندی‌ها",
          links: [
            { label: "نقاشی", href: "#" },
            { label: "انتقال", href: "#" },
            { label: "نظافت", href: "#" },
          ],
        },
        {
          title: "شرکت",
          links: [
            { label: "درباره", href: "#" },
            { label: "حریم خصوصی", href: "#" },
            { label: "شرایط", href: "#" },
          ],
        },
        {
          title: "پشتیبانی",
          links: [
            { label: "support@canadawork.ca", href: "mailto:support@canadawork.ca" },
            { label: "مرکز کمک", href: "#" },
          ],
        },
      ],
      bottom: "© 2025 CanadaWork. تمامی حقوق محفوظ است.",
    },
  },
  zh: {
    nav: {
      categories: "分类",
      howItWorks: "工作原理",
      reviews: "评论",
      becomePro: "成为专家",
    },
    actions: {
      login: "登录",
      cta: "获取报价",
    },
    language: {
      selectorLabel: "语言选择",
      other: "其他 {count}",
    },
    hero: {
      tagline: "服务简化",
      title: "足不出户找到合适的专业人士",
      description:
        "从值得信赖的CanadaWork专家那里获得任何项目的定制报价。比较档案，即时聊天，准备好时确认。",
      searchServicePlaceholder: "您需要什么服务？(例如：油漆)",
      searchLocationPlaceholder: "城市 / 社区",
      provinceLabel: "省或地区",
      provincePlaceholder: "选择省 / 地区",
      cityLabel: "城市",
      cityPlaceholder: "选择城市",
      action: "请求报价",
      imageAlt: "快乐的客户和专业人士合作",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "热门分类",
      labels: {
        professionals: "{count} 位专业人士",
        rating: "{rating} ({count} 条已验证评论)",
      },
      loadError: "无法加载分类。显示默认列表。",
      items: [
        {
          label: "住宅搬迁",
          imageUrl: CATEGORY_IMAGE_MOVING,
          imageAlt: "专业搬家工人将箱子装入货车",
          professionalsLabel: "2,836 位专业人士",
          ratingLabel: "4.9 (176,854 条已验证评论)",
        },
        {
          label: "家庭清洁",
          imageUrl: CATEGORY_IMAGE_HOME_CLEANING,
          imageAlt: "清洁专家折叠新毛巾",
          professionalsLabel: "9,454 位专业人士",
          ratingLabel: "4.6 (417,603 条已验证评论)",
        },
        {
          label: "室内油漆",
          imageUrl: CATEGORY_IMAGE_PAINTING,
          imageAlt: "油漆工在墙上涂新漆",
          professionalsLabel: "10,154 位专业人士",
          ratingLabel: "4.8 (111,317 条已验证评论)",
        },
        {
          label: "房屋翻新",
          imageUrl: CATEGORY_IMAGE_RENOVATION,
          imageAlt: "翻新后的时尚客厅",
          professionalsLabel: "6,432 位专业人士",
          ratingLabel: "4.5 (5,640 条已验证评论)",
        },
        {
          label: "搬出清洁",
          imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING,
          imageAlt: "正在清洁的空公寓",
          professionalsLabel: "5,666 位专业人士",
          ratingLabel: "4.6 (409,349 条已验证评论)",
        },
        {
          label: "浴室改造",
          imageUrl: CATEGORY_IMAGE_BATHROOM,
          imageAlt: "带双洗手槽的现代浴室改造",
          professionalsLabel: "7,394 位专业人士",
          ratingLabel: "4.5 (8,095 条已验证评论)",
        },
        {
          label: "定制厨房橱柜",
          imageUrl: CATEGORY_IMAGE_KITCHEN,
          imageAlt: "安装新的白色厨房橱柜",
          professionalsLabel: "4,862 位专业人士",
          ratingLabel: "4.7 (22,317 条已验证评论)",
        },
        {
          label: "物品配送和搬运",
          imageUrl: CATEGORY_IMAGE_ITEM_MOVING,
          imageAlt: "搬运工搬运大冰箱",
          professionalsLabel: "5,703 位专业人士",
          ratingLabel: "4.9 (64,461 条已验证评论)",
        },
        {
          label: "家具搬运",
          imageUrl: CATEGORY_IMAGE_SOFA_MOVING,
          imageAlt: "搬运工抬起沙发",
          professionalsLabel: "3,864 位专业人士",
          ratingLabel: "4.9 (88,670 条已验证评论)",
        },
        {
          label: "家具清洁",
          imageUrl: CATEGORY_IMAGE_SOFA_CLEANING,
          imageAlt: "技术人员清洁沙发",
          professionalsLabel: "3,369 位专业人士",
          ratingLabel: "4.9 (67,682 条已验证评论)",
        },
        {
          label: "瓷砖安装",
          imageUrl: CATEGORY_IMAGE_TILING,
          imageAlt: "工人安装瓷砖",
          professionalsLabel: "6,410 位专业人士",
          ratingLabel: "4.7 (21,524 条已验证评论)",
        },
        {
          label: "空调拆除",
          imageUrl: CATEGORY_IMAGE_AC,
          imageAlt: "技术人员拆卸空调",
          professionalsLabel: "2,229 位专业人士",
          ratingLabel: "4.7 (29,090 条已验证评论)",
        },
      ],
    },
    highlightTags: ["已验证专家", "当日报价", "安全支付"],
    steps: {
      title: "CanadaWork如何运作",
      items: [
        { title: "告诉我们您的需求", description: "填写指导表单并添加有用的详细信息。" },
        { title: "比较报价", description: "并排查看价格、档案和已验证评论。" },
        { title: "放心预订", description: "轻松安排，工作完成后安全支付。" },
      ],
    },
    featured: {
      title: "精选专业人士",
      linkLabel: "查看所有专家",
      professionals: [
        {
          name: "Ali Thompson",
          service: "油漆",
          location: "多伦多市中心",
          ratingLabel: "★★★★☆ 4.8 (120 条评论)",
          imageAlt: "专业油漆工手持工具",
          imageUrl: PRO_IMAGE_1,
        },
        {
          name: "Clean & Bright Co.",
          service: "深度清洁",
          location: "渥太华",
          ratingLabel: "★★★★★ 5.0 (85 条评论)",
          imageAlt: "清洁团队在明亮的客厅中微笑",
          imageUrl: PRO_IMAGE_2,
        },
        {
          name: "LogiMove",
          service: "住宅搬迁",
          location: "卡尔加里",
          ratingLabel: "★★★★☆ 4.7 (64 条评论)",
          imageAlt: "搬家团队将箱子装入货车",
          imageUrl: PRO_IMAGE_3,
        },
        {
          name: "FlowFix Plumbing",
          service: "管道",
          location: "蒙特利尔",
          ratingLabel: "★★★★★ 5.0 (52 条评论)",
          imageAlt: "管道工在厨房水槽下工作",
          imageUrl: PRO_IMAGE_4,
        },
      ],
    },
    testimonials: {
      title: "客户评价",
      items: [
        {
          quote: "我在几小时内收到了三份可靠的报价，工作提前完成。",
          author: "— Elif K., North York",
        },
        {
          quote: "在英语和法语支持之间切换使与承包商的协调变得轻松。",
          author: "— Marc L., 蒙特利尔",
        },
      ],
    },
    appCta: {
      title: "下载CanadaWork应用",
      description: "无论您身在何处，都能及时了解消息、批准和提醒。",
      badges: [
        { label: "App Store", href: "#" },
        { label: "Google Play", href: "#" },
      ],
      imageAlt: "CanadaWork移动应用程序模型",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "常见问题",
      items: [
        {
          question: "如何比较报价？",
          answer: "每个报价都包含价格、可用性和已验证评论，以便您快速做出决定。",
        },
        {
          question: "支付安全吗？",
          answer: "是的。CanadaWork使用托管式保护和3D Secure来确保每笔交易的安全。",
        },
      ],
    },
    footer: {
      tagline: "加拿大服务市场，满足每个家庭和生活任务。",
      sections: [
        {
          title: "分类",
          links: [
            { label: "油漆", href: "#" },
            { label: "搬家", href: "#" },
            { label: "清洁", href: "#" },
          ],
        },
        {
          title: "公司",
          links: [
            { label: "关于", href: "#" },
            { label: "隐私", href: "#" },
            { label: "条款", href: "#" },
          ],
        },
        {
          title: "支持",
          links: [
            { label: "support@canadawork.ca", href: "mailto:support@canadawork.ca" },
            { label: "帮助中心", href: "#" },
          ],
        },
      ],
      bottom: "© 2025 CanadaWork. 版权所有。",
    },
  },
  ja: {
    nav: { categories: "カテゴリー", howItWorks: "使い方", reviews: "レビュー", becomePro: "プロになる" },
    actions: { login: "ログイン", cta: "見積もりを取得" },
    language: { selectorLabel: "言語選択", other: "その他 {count}" },
    hero: {
      tagline: "シンプルなサービス",
      title: "自宅にいながら適切な専門家を見つける",
      description: "信頼できるCanadaWorkの専門家から、あらゆるプロジェクトのカスタマイズされた見積もりを受け取ります。プロフィールを比較し、即座にチャットし、準備ができたら確認します。",
      searchServicePlaceholder: "どのようなサービスをお探しですか？（例：塗装）",
      searchLocationPlaceholder: "市 / 地区",
      provinceLabel: "州または準州",
      provincePlaceholder: "州 / 準州を選択",
      cityLabel: "市",
      cityPlaceholder: "市を選択",
      action: "見積もりをリクエスト",
      imageAlt: "幸せな顧客と専門家が協力",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "人気のカテゴリー",
      labels: { professionals: "{count} 人の専門家", rating: "{rating} ({count} 件の検証済みレビュー)" },
      loadError: "カテゴリーを読み込めませんでした。デフォルトのリストを表示しています。",
      items: [
        { label: "住宅移転", imageUrl: CATEGORY_IMAGE_MOVING, imageAlt: "プロの引越し業者が箱をバンに積み込む", professionalsLabel: "2,836 人の専門家", ratingLabel: "4.9 (176,854 件の検証済みレビュー)" },
        { label: "ハウスクリーニング", imageUrl: CATEGORY_IMAGE_HOME_CLEANING, imageAlt: "清掃スペシャリストが新しいタオルを折りたたむ", professionalsLabel: "9,454 人の専門家", ratingLabel: "4.6 (417,603 件の検証済みレビュー)" },
        { label: "室内塗装", imageUrl: CATEGORY_IMAGE_PAINTING, imageAlt: "画家が壁に新しいコートを塗る", professionalsLabel: "10,154 人の専門家", ratingLabel: "4.8 (111,317 件の検証済みレビュー)" },
        { label: "住宅リフォーム", imageUrl: CATEGORY_IMAGE_RENOVATION, imageAlt: "リフォーム後のスタイリッシュなリビングルーム", professionalsLabel: "6,432 人の専門家", ratingLabel: "4.5 (5,640 件の検証済みレビュー)" },
        { label: "退去時クリーニング", imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING, imageAlt: "清掃中の空のアパート", professionalsLabel: "5,666 人の専門家", ratingLabel: "4.6 (409,349 件の検証済みレビュー)" },
        { label: "バスルームリフォーム", imageUrl: CATEGORY_IMAGE_BATHROOM, imageAlt: "ダブルシンク付きのモダンなバスルームリフォーム", professionalsLabel: "7,394 人の専門家", ratingLabel: "4.5 (8,095 件の検証済みレビュー)" },
        { label: "カスタムキッチンキャビネット", imageUrl: CATEGORY_IMAGE_KITCHEN, imageAlt: "新しい白いキッチンキャビネットの設置", professionalsLabel: "4,862 人の専門家", ratingLabel: "4.7 (22,317 件の検証済みレビュー)" },
        { label: "物品配送と移動", imageUrl: CATEGORY_IMAGE_ITEM_MOVING, imageAlt: "引越し業者が大型冷蔵庫を運ぶ", professionalsLabel: "5,703 人の専門家", ratingLabel: "4.9 (64,461 件の検証済みレビュー)" },
        { label: "家具移動", imageUrl: CATEGORY_IMAGE_SOFA_MOVING, imageAlt: "引越し業者がソファを持ち上げる", professionalsLabel: "3,864 人の専門家", ratingLabel: "4.9 (88,670 件の検証済みレビュー)" },
        { label: "家具クリーニング", imageUrl: CATEGORY_IMAGE_SOFA_CLEANING, imageAlt: "技術者がソファを清掃", professionalsLabel: "3,369 人の専門家", ratingLabel: "4.9 (67,682 件の検証済みレビュー)" },
        { label: "タイル設置", imageUrl: CATEGORY_IMAGE_TILING, imageAlt: "作業員がタイルを設置", professionalsLabel: "6,410 人の専門家", ratingLabel: "4.7 (21,524 件の検証済みレビュー)" },
        { label: "エアコン取り外し", imageUrl: CATEGORY_IMAGE_AC, imageAlt: "技術者がエアコンを取り外す", professionalsLabel: "2,229 人の専門家", ratingLabel: "4.7 (29,090 件の検証済みレビュー)" },
      ],
    },
    highlightTags: ["検証済み専門家", "当日見積もり", "安全な支払い"],
    steps: {
      title: "CanadaWorkの仕組み",
      items: [
        { title: "ニーズを教えてください", description: "ガイド付きフォームに記入し、役立つ詳細を追加します。" },
        { title: "見積もりを比較", description: "価格、プロフィール、検証済みレビューを並べて確認します。" },
        { title: "安心して予約", description: "簡単にスケジュールし、作業完了後に安全に支払います。" },
      ],
    },
    featured: {
      title: "注目の専門家",
      linkLabel: "すべての専門家を表示",
      professionals: [
        { name: "Ali Thompson", service: "塗装", location: "トロント ダウンタウン", ratingLabel: "★★★★☆ 4.8 (120 件のレビュー)", imageAlt: "道具を持ったプロの塗装工", imageUrl: PRO_IMAGE_1 },
        { name: "Clean & Bright Co.", service: "ディープクリーニング", location: "オタワ", ratingLabel: "★★★★★ 5.0 (85 件のレビュー)", imageAlt: "明るいリビングルームで笑顔の清掃チーム", imageUrl: PRO_IMAGE_2 },
        { name: "LogiMove", service: "住宅移転", location: "カルガリー", ratingLabel: "★★★★☆ 4.7 (64 件のレビュー)", imageAlt: "引越しチームが箱をバンに積み込む", imageUrl: PRO_IMAGE_3 },
        { name: "FlowFix Plumbing", service: "配管", location: "モントリオール", ratingLabel: "★★★★★ 5.0 (52 件のレビュー)", imageAlt: "キッチンシンクの下で作業する配管工", imageUrl: PRO_IMAGE_4 },
      ],
    },
    testimonials: {
      title: "お客様の声",
      items: [
        { quote: "数時間以内に3つの確実な見積もりを受け取り、予定より早く作業が完了しました。", author: "— Elif K., North York" },
        { quote: "英語とフランス語のサポートを切り替えることで、請負業者との調整が簡単になりました。", author: "— Marc L., モントリオール" },
      ],
    },
    appCta: {
      title: "CanadaWorkアプリをダウンロード",
      description: "どこにいても、メッセージ、承認、リマインダーを常に把握できます。",
      badges: [{ label: "App Store", href: "#" }, { label: "Google Play", href: "#" }],
      imageAlt: "CanadaWorkモバイルアプリケーションのモックアップ",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "よくある質問",
      items: [
        { question: "見積もりを比較するにはどうすればよいですか？", answer: "各見積もりには、価格、空き状況、検証済みレビューが含まれているため、迅速に決定できます。" },
        { question: "支払いは安全ですか？", answer: "はい。CanadaWorkはエスクロー型の保護と3D Secureを使用して、すべての取引を安全に保ちます。" },
      ],
    },
    footer: {
      tagline: "カナダのサービスマーケットプレイス、あらゆる家庭と生活のタスクに対応。",
      sections: [
        { title: "カテゴリー", links: [{ label: "塗装", href: "#" }, { label: "引越し", href: "#" }, { label: "クリーニング", href: "#" }] },
        { title: "会社", links: [{ label: "会社概要", href: "#" }, { label: "プライバシー", href: "#" }, { label: "利用規約", href: "#" }] },
        { title: "サポート", links: [{ label: "support@canadawork.ca", href: "mailto:support@canadawork.ca" }, { label: "ヘルプセンター", href: "#" }] },
      ],
      bottom: "© 2025 CanadaWork. 無断複写・転載を禁じます。",
    },
  },
  hi: {
    nav: { categories: "श्रेणियाँ", howItWorks: "यह कैसे काम करता है", reviews: "समीक्षाएं", becomePro: "प्रो बनें" },
    actions: { login: "लॉग इन करें", cta: "कोटेशन प्राप्त करें" },
    language: { selectorLabel: "भाषा चयन", other: "अन्य {count}" },
    hero: {
      tagline: "सेवा को सरल बनाया गया",
      title: "घर छोड़े बिना सही पेशेवर खोजें",
      description: "किसी भी परियोजना के लिए विश्वसनीय CanadaWork विशेषज्ञों से अनुकूलित प्रस्ताव प्राप्त करें। प्रोफाइल की तुलना करें, तुरंत चैट करें, और तैयार होने पर पुष्टि करें।",
      searchServicePlaceholder: "आप कौन सी सेवा की तलाश कर रहे हैं? (उदा. पेंटिंग)",
      searchLocationPlaceholder: "शहर / पड़ोस",
      provinceLabel: "प्रांत या क्षेत्र",
      provincePlaceholder: "प्रांत / क्षेत्र चुनें",
      cityLabel: "शहर",
      cityPlaceholder: "शहर चुनें",
      action: "कोटेशन का अनुरोध करें",
      imageAlt: "खुश ग्राहक और पेशेवर सहयोग कर रहे हैं",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "लोकप्रिय श्रेणियाँ",
      labels: { professionals: "{count} पेशेवर", rating: "{rating} ({count} सत्यापित समीक्षाएं)" },
      loadError: "श्रेणियां लोड नहीं हो सकीं। डिफ़ॉल्ट सूची दिखाई जा रही है।",
      items: [
        { label: "आवासीय स्थानांतरण", imageUrl: CATEGORY_IMAGE_MOVING, imageAlt: "पेशेवर मूवर्स वैन में बॉक्स लोड कर रहे हैं", professionalsLabel: "2,836 पेशेवर", ratingLabel: "4.9 (176,854 सत्यापित समीक्षाएं)" },
        { label: "घर की सफाई", imageUrl: CATEGORY_IMAGE_HOME_CLEANING, imageAlt: "सफाई विशेषज्ञ ताजा तौलिए मोड़ रहे हैं", professionalsLabel: "9,454 पेशेवर", ratingLabel: "4.6 (417,603 सत्यापित समीक्षाएं)" },
        { label: "इंटीरियर पेंटिंग", imageUrl: CATEGORY_IMAGE_PAINTING, imageAlt: "पेंटर दीवार पर नया कोट लगा रहा है", professionalsLabel: "10,154 पेशेवर", ratingLabel: "4.8 (111,317 सत्यापित समीक्षाएं)" },
        { label: "घर का नवीनीकरण", imageUrl: CATEGORY_IMAGE_RENOVATION, imageAlt: "नवीनीकरण के बाद स्टाइलिश लिविंग रूम", professionalsLabel: "6,432 पेशेवर", ratingLabel: "4.5 (5,640 सत्यापित समीक्षाएं)" },
        { label: "मूव-आउट सफाई", imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING, imageAlt: "खाली अपार्टमेंट की सफाई हो रही है", professionalsLabel: "5,666 पेशेवर", ratingLabel: "4.6 (409,349 सत्यापित समीक्षाएं)" },
        { label: "बाथरूम रीमॉडलिंग", imageUrl: CATEGORY_IMAGE_BATHROOM, imageAlt: "डबल सिंक के साथ आधुनिक बाथरूम रीमॉडल", professionalsLabel: "7,394 पेशेवर", ratingLabel: "4.5 (8,095 सत्यापित समीक्षाएं)" },
        { label: "कस्टम किचन कैबिनेट", imageUrl: CATEGORY_IMAGE_KITCHEN, imageAlt: "नए सफेद किचन कैबिनेट की स्थापना", professionalsLabel: "4,862 पेशेवर", ratingLabel: "4.7 (22,317 सत्यापित समीक्षाएं)" },
        { label: "वस्तु वितरण और स्थानांतरण", imageUrl: CATEGORY_IMAGE_ITEM_MOVING, imageAlt: "मूवर्स बड़े रेफ्रिजरेटर को ले जा रहे हैं", professionalsLabel: "5,703 पेशेवर", ratingLabel: "4.9 (64,461 सत्यापित समीक्षाएं)" },
        { label: "फर्नीचर स्थानांतरण", imageUrl: CATEGORY_IMAGE_SOFA_MOVING, imageAlt: "मूवर सोफा उठा रहा है", professionalsLabel: "3,864 पेशेवर", ratingLabel: "4.9 (88,670 सत्यापित समीक्षाएं)" },
        { label: "असबाब की सफाई", imageUrl: CATEGORY_IMAGE_SOFA_CLEANING, imageAlt: "तकनीशियन सोफा साफ कर रहा है", professionalsLabel: "3,369 पेशेवर", ratingLabel: "4.9 (67,682 सत्यापित समीक्षाएं)" },
        { label: "टाइल स्थापना", imageUrl: CATEGORY_IMAGE_TILING, imageAlt: "कार्यकर्ता टाइलें स्थापित कर रहा है", professionalsLabel: "6,410 पेशेवर", ratingLabel: "4.7 (21,524 सत्यापित समीक्षाएं)" },
        { label: "एसी हटाना", imageUrl: CATEGORY_IMAGE_AC, imageAlt: "तकनीशियन एयर कंडीशनर हटा रहा है", professionalsLabel: "2,229 पेशेवर", ratingLabel: "4.7 (29,090 सत्यापित समीक्षाएं)" },
      ],
    },
    highlightTags: ["सत्यापित पेशेवर", "उसी दिन कोटेशन", "सुरक्षित भुगतान"],
    steps: {
      title: "CanadaWork कैसे काम करता है",
      items: [
        { title: "हमें बताएं कि आपको क्या चाहिए", description: "निर्देशित फॉर्म भरें और उपयोगी विवरण जोड़ें।" },
        { title: "प्रस्तावों की तुलना करें", description: "कीमतों, प्रोफाइल और सत्यापित समीक्षाओं की साथ-साथ समीक्षा करें।" },
        { title: "आत्मविश्वास के साथ बुक करें", description: "आसानी से शेड्यूल करें और काम पूरा होने के बाद सुरक्षित रूप से भुगतान करें।" },
      ],
    },
    featured: {
      title: "विशेष पेशेवर",
      linkLabel: "सभी पेशेवर देखें",
      professionals: [
        { name: "Ali Thompson", service: "पेंटिंग", location: "डाउनटाउन टोरंटो", ratingLabel: "★★★★☆ 4.8 (120 समीक्षाएं)", imageAlt: "औजार पकड़े पेशेवर पेंटर", imageUrl: PRO_IMAGE_1 },
        { name: "Clean & Bright Co.", service: "डीप क्लीनिंग", location: "ओटावा", ratingLabel: "★★★★★ 5.0 (85 समीक्षाएं)", imageAlt: "उज्ज्वल लिविंग रूम में मुस्कुराती सफाई टीम", imageUrl: PRO_IMAGE_2 },
        { name: "LogiMove", service: "आवासीय स्थानांतरण", location: "कैलगरी", ratingLabel: "★★★★☆ 4.7 (64 समीक्षाएं)", imageAlt: "मूविंग क्रू वैन में बॉक्स लोड कर रहा है", imageUrl: PRO_IMAGE_3 },
        { name: "FlowFix Plumbing", service: "प्लंबिंग", location: "मॉन्ट्रियल", ratingLabel: "★★★★★ 5.0 (52 समीक्षाएं)", imageAlt: "किचन सिंक के नीचे काम करता प्लंबर", imageUrl: PRO_IMAGE_4 },
      ],
    },
    testimonials: {
      title: "ग्राहक क्या कहते हैं",
      items: [
        { quote: "मुझे घंटों के भीतर तीन ठोस कोटेशन मिले और काम निर्धारित समय से पहले पूरा हो गया।", author: "— एलिफ के., नॉर्थ यॉर्क" },
        { quote: "अंग्रेजी और फ्रेंच समर्थन के बीच स्विच करने से ठेकेदारों के साथ समन्वय आसान हो गया।", author: "— मार्क एल., मॉन्ट्रियल" },
      ],
    },
    appCta: {
      title: "CanadaWork ऐप डाउनलोड करें",
      description: "जहां भी आप हैं, संदेशों, अनुमोदनों और अनुस्मारक के बारे में अपडेट रहें।",
      badges: [{ label: "App Store", href: "#" }, { label: "Google Play", href: "#" }],
      imageAlt: "CanadaWork मोबाइल एप्लिकेशन मॉकअप",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "अक्सर पूछे जाने वाले प्रश्न",
      items: [
        { question: "मैं कोटेशन की तुलना कैसे करूं?", answer: "प्रत्येक कोटेशन में मूल्य निर्धारण, उपलब्धता और सत्यापित समीक्षाएं शामिल हैं ताकि आप जल्दी से निर्णय ले सकें।" },
        { question: "क्या भुगतान सुरक्षित हैं?", answer: "हां। CanadaWork प्रत्येक लेनदेन को सुरक्षित रखने के लिए एस्क्रो-स्टाइल सुरक्षा और 3D Secure का उपयोग करता है।" },
      ],
    },
    footer: {
      tagline: "कनाडा का सेवा बाज़ार हर घर और जीवन के कार्य के लिए।",
      sections: [
        { title: "श्रेणियाँ", links: [{ label: "पेंटिंग", href: "#" }, { label: "स्थानांतरण", href: "#" }, { label: "सफाई", href: "#" }] },
        { title: "कंपनी", links: [{ label: "के बारे में", href: "#" }, { label: "गोपनीयता", href: "#" }, { label: "शर्तें", href: "#" }] },
        { title: "समर्थन", links: [{ label: "support@canadawork.ca", href: "mailto:support@canadawork.ca" }, { label: "सहायता केंद्र", href: "#" }] },
      ],
      bottom: "© 2025 CanadaWork. सर्वाधिकार सुरक्षित।",
    },
  },
  he: {
    nav: { categories: "קטגוריות", howItWorks: "איך זה עובד", reviews: "ביקורות", becomePro: "הצטרף כמומחה" },
    actions: { login: "התחבר", cta: "קבל הצעות מחיר" },
    language: { selectorLabel: "בחירת שפה", other: "אחר {count}" },
    hero: {
      tagline: "שירות פשוט",
      title: "מצא את המקצוען המתאים מבלי לעזוב את הבית",
      description: "קבל הצעות מותאמות אישית ממומחי CanadaWork מהימנים לכל פרויקט. השווה פרופילים, שוחח באופן מיידי ואשר כשאתה מוכן.",
      searchServicePlaceholder: "איזה שירות אתה מחפש? (למשל: צביעה)",
      searchLocationPlaceholder: "עיר / שכונה",
      provinceLabel: "מחוז או טריטוריה",
      provincePlaceholder: "בחר מחוז / טריטוריה",
      cityLabel: "עיר",
      cityPlaceholder: "בחר עיר",
      action: "בקש הצעות מחיר",
      imageAlt: "לקוחות ומקצוענים מאושרים משתפים פעולה",
      imageUrl: HERO_IMAGE,
    },
    categories: {
      title: "קטגוריות פופולריות",
      labels: { professionals: "{count} מקצוענים", rating: "{rating} ({count} ביקורות מאומתות)" },
      loadError: "לא ניתן לטעון קטגוריות. מציג רשימה ברירת מחדל.",
      items: [
        { label: "העברת דירה", imageUrl: CATEGORY_IMAGE_MOVING, imageAlt: "מובילים מקצועיים טוענים קרטונים לטנדר", professionalsLabel: "2,836 מקצוענים", ratingLabel: "4.9 (176,854 ביקורות מאומתות)" },
        { label: "ניקיון בית", imageUrl: CATEGORY_IMAGE_HOME_CLEANING, imageAlt: "מומחה ניקיון מקפל מגבות טריות", professionalsLabel: "9,454 מקצוענים", ratingLabel: "4.6 (417,603 ביקורות מאומתות)" },
        { label: "צביעה פנימית", imageUrl: CATEGORY_IMAGE_PAINTING, imageAlt: "צבע מורח שכבה טריה על קיר", professionalsLabel: "10,154 מקצוענים", ratingLabel: "4.8 (111,317 ביקורות מאומתות)" },
        { label: "שיפוץ בית", imageUrl: CATEGORY_IMAGE_RENOVATION, imageAlt: "סלון אלגנטי לאחר שיפוץ", professionalsLabel: "6,432 מקצוענים", ratingLabel: "4.5 (5,640 ביקורות מאומתות)" },
        { label: "ניקיון פינוי", imageUrl: CATEGORY_IMAGE_EMPTY_CLEANING, imageAlt: "דירה ריקה בניקיון", professionalsLabel: "5,666 מקצוענים", ratingLabel: "4.6 (409,349 ביקורות מאומתות)" },
        { label: "שיפוץ חדר אמבטיה", imageUrl: CATEGORY_IMAGE_BATHROOM, imageAlt: "חדר אמבטיה מודרני משופץ עם כיור כפול", professionalsLabel: "7,394 מקצוענים", ratingLabel: "4.5 (8,095 ביקורות מאומתות)" },
        { label: "ארונות מטבח מותאמים אישית", imageUrl: CATEGORY_IMAGE_KITCHEN, imageAlt: "התקנת ארונות מטבח לבנים חדשים", professionalsLabel: "4,862 מקצוענים", ratingLabel: "4.7 (22,317 ביקורות מאומתות)" },
        { label: "משלוח והעברת פריטים", imageUrl: CATEGORY_IMAGE_ITEM_MOVING, imageAlt: "מובילים נושאים מקרר גדול", professionalsLabel: "5,703 מקצוענים", ratingLabel: "4.9 (64,461 ביקורות מאומתות)" },
        { label: "העברת רהיטים", imageUrl: CATEGORY_IMAGE_SOFA_MOVING, imageAlt: "מוביל מרים ספה", professionalsLabel: "3,864 מקצוענים", ratingLabel: "4.9 (88,670 ביקורות מאומתות)" },
        { label: "ניקוי ריפוד", imageUrl: CATEGORY_IMAGE_SOFA_CLEANING, imageAlt: "טכנאי מנקה ספה", professionalsLabel: "3,369 מקצוענים", ratingLabel: "4.9 (67,682 ביקורות מאומתות)" },
        { label: "התקנת אריחים", imageUrl: CATEGORY_IMAGE_TILING, imageAlt: "עובד מתקין אריחים", professionalsLabel: "6,410 מקצוענים", ratingLabel: "4.7 (21,524 ביקורות מאומתות)" },
        { label: "הסרת מזגן", imageUrl: CATEGORY_IMAGE_AC, imageAlt: "טכנאי מפרק מזגן", professionalsLabel: "2,229 מקצוענים", ratingLabel: "4.7 (29,090 ביקורות מאומתות)" },
      ],
    },
    highlightTags: ["מומחים מאומתים", "הצעות מחיר באותו היום", "תשלומים מאובטחים"],
    steps: {
      title: "איך CanadaWork עובד",
      items: [
        { title: "ספר לנו מה אתה צריך", description: "מלא את הטופס המודרך והוסף פרטים מועילים." },
        { title: "השווה הצעות", description: "בדוק מחירים, פרופילים וביקורות מאומתות זה לצד זה." },
        { title: "הזמן בביטחון", description: "תזמן בקלות ושלם בצורה מאובטחת לאחר סיום העבודה." },
      ],
    },
    featured: {
      title: "מומחים מומלצים",
      linkLabel: "צפה בכל המקצוענים",
      professionals: [
        { name: "Ali Thompson", service: "צביעה", location: "מרכז טורונטו", ratingLabel: "★★★★☆ 4.8 (120 ביקורות)", imageAlt: "צבע מקצועי מחזיק כלים", imageUrl: PRO_IMAGE_1 },
        { name: "Clean & Bright Co.", service: "ניקיון עמוק", location: "אוטווה", ratingLabel: "★★★★★ 5.0 (85 ביקורות)", imageAlt: "צוות ניקיון מחייך בסלון בהיר", imageUrl: PRO_IMAGE_2 },
        { name: "LogiMove", service: "העברת דירה", location: "קלגרי", ratingLabel: "★★★★☆ 4.7 (64 ביקורות)", imageAlt: "צוות הובלה טוען קרטונים לטנדר", imageUrl: PRO_IMAGE_3 },
        { name: "FlowFix Plumbing", service: "שרברבות", location: "מונטריאול", ratingLabel: "★★★★★ 5.0 (52 ביקורות)", imageAlt: "שרברב עובד מתחת לכיור מטבח", imageUrl: PRO_IMAGE_4 },
      ],
    },
    testimonials: {
      title: "מה הלקוחות אומרים",
      items: [
        { quote: "קיבלתי שלוש הצעות מחיר טובות תוך שעות והעבודה הושלמה לפני המועד.", author: "— אליף ק., נורת' יורק" },
        { quote: "מעבר בין תמיכה באנגלית ובצרפתית הפך את התיאום עם קבלנים לקל.", author: "— מרק ל., מונטריאול" },
      ],
    },
    appCta: {
      title: "הורד את אפליקציית CanadaWork",
      description: "הישאר מעודכן בהודעות, אישורים ותזכורות בכל מקום.",
      badges: [{ label: "App Store", href: "#" }, { label: "Google Play", href: "#" }],
      imageAlt: "מוקאפ של אפליקציית CanadaWork למובייל",
      imageUrl: APP_IMAGE,
    },
    faq: {
      title: "שאלות נפוצות",
      items: [
        { question: "איך אני משווה הצעות מחיר?", answer: "כל הצעת מחיר כוללת תמחור, זמינות וביקורות מאומתות כדי שתוכל להחליט במהירות." },
        { question: "האם התשלומים מאובטחים?", answer: "כן. CanadaWork משתמש בהגנת סגנון אסקרו ו-3D Secure כדי לשמור על כל עסקה בטוחה." },
      ],
    },
    footer: {
      tagline: "שוק השירותים הקנדי לכל משימה ביתית וחיים.",
      sections: [
        { title: "קטגוריות", links: [{ label: "צביעה", href: "#" }, { label: "הובלה", href: "#" }, { label: "ניקיון", href: "#" }] },
        { title: "חברה", links: [{ label: "אודות", href: "#" }, { label: "פרטיות", href: "#" }, { label: "תנאים", href: "#" }] },
        { title: "תמיכה", links: [{ label: "support@canadawork.ca", href: "mailto:support@canadawork.ca" }, { label: "מרכז עזרה", href: "#" }] },
      ],
      bottom: "© 2025 CanadaWork. כל הזכויות שמורות.",
    },
  },
};

export const resolveTranslation = (languageCode: string, fallbackCode?: string): LandingPageTranslation => {
  if (translations[languageCode]) {
    return translations[languageCode];
  }

  if (fallbackCode && translations[fallbackCode]) {
    return translations[fallbackCode];
  }

  return translations[DEFAULT_LANGUAGE];
};


