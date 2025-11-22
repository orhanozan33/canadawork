import type { CategoryGroup } from "./categoryGroups";
import { hashString, slugify } from "../utils/slugify";
import { SERVICE_CATALOGS } from "./serviceCatalogs";

type FeatureCardFallback = {
  title: string;
  description: string;
  imageUrl: string;
};

type CategoryServiceListEntry = {
  popularTitle: string;
  allTitle: string;
  items: string[];
  popularFallback?: FeatureCardFallback[];
};

export const CATEGORY_SERVICE_LISTS: Partial<Record<CategoryGroup, CategoryServiceListEntry>> = {
  TEMIZLIK: {
    popularTitle: "Popüler Temizlik Hizmetleri",
    allTitle: "Tüm Temizlik Hizmetleri",
    items: [
      "Apartman Temizliği",
      
      "Böcek İlaçlama",

      "Buharlı Ev Temizliği",
      "Cam Silme",

      "Dış Cephe Cam Silme",
      "Dükkan Temizliği",
      "Ev Cam Silme",
      
     "Evde Koltuk Yıkama",


      "Ev İlaçlama",
      "İlaçlama",
      "Ev Temizliği",

      
      "Halı Yıkama",
      "Halı Yıkama Makinesi Kiralama",



      "İnşaat Sonrası Temizlik",
      
      "Koltuk Yıkama",

      "Kuru Temizleme",
      "Mağaza Cam Temizliği",
      "Merdiven Temizliği",
      "Mermer Cilalama",
      "Mermer Silim",
      "Ofis Halı Yıkama",
      "Ofis Temizliği",



      "Su Deposu Temizliği",
      "Tahta Kurusu İlaçlama",

      "Yatak Yıkama",
      "Yerinde Araç Yıkama",
    ],
    popularFallback: [
      {
        title: "Ev Temizliği",
        description: "Profesyonel ekiplerle evini tertemiz yap.",
        imageUrl: "https://source.unsplash.com/600x400/?house-cleaning",
      },
      {
        title: "Boş Ev Temizliği",
        description: "Taşınma öncesi ve sonrası detaylı temizlik.",
        imageUrl: "https://source.unsplash.com/600x400/?empty-apartment,cleaning",
      },
      {
        title: "Koltuk Yıkama",
        description: "Evde hijyenik koltuk temizliği.",
        imageUrl: "https://source.unsplash.com/600x400/?sofa-cleaning",
      },
    ],
  },
  TADILAT: {
    popularTitle: "Popüler Tadilat, Dekorasyon ve İnşaat Hizmetleri",
    allTitle: "Tüm Tadilat, Dekorasyon ve İnşaat Hizmetleri",
    items: [
      "3D Mimari Modelleme",
      "Ağaç Budama",
      "Ahşap Ev Yapımı",
      "Alçıpan Asma Tavan",
      "Alçıpan Bölme Duvar",
      "Alçıpan Duvar Yapımı",
      "Alçıpan Oda Yapımı",
      "Alçıpan TV Ünitesi",
      "Alçı Ustası",
      "Alüminyum Asma Tavan",
      "Alüminyum Balkon Korkuluk",
      "Alüminyum Cam Balkon",
      "Alüminyum Merdiven Korkuluğu",
      "Asma Tavan",
      "Bahçe Bakımı",
      "Bahçe Çapalama",
      "Bahçe Çiti",
      "Bahçe Çit Teli",
      "Bahçe Düzenleme",
      "Bahçe Peyzaj",
      "Bahçe Temizliği",
      "Bahçıvan",
      "Balkon Filesi",
      "Balkon Kapatma",
      "Balkon Kedi Filesi",
      "Banyo Fayans Döşeme",
      "Banyo Tadilat",
      "Banyo Yenileme",
      "Betonarme Ev Yapımı",
      "Beton Bahçe Duvarı",
      "Beton Döküm",
      "Bina Güçlendirme",
      "Boya Badana",
      "Bungalov Ev Yapımı",
      "Cam Balkon",
      "Cam Teras Kapatma",
      "Çatı İzolasyon",
      "Çatı Oluk Temizleme",
      "Çatı Su Yalıtımı",
      "Çatı Tadilatı",
      "Çatı Tamiri",
      "Çatı Ustası",
      "Çelik Çatı",
      "Çelik Ev Yapımı",
      "Çelik Kapı",
      "Daire Boyama",
      "Daire Su Tesisatı Döşeme",
      "Demir Doğrama",
      "Demir Merdiven Yapımı",
      "Demir Pencere Korkuluk",
      "Desenli Bahçe Duvarı",
      "Duvar Dekorasyonu",
      "Duvar Kağıdı Döşeme",
      "Duvar Örme",
      "Duşakabin",
      "Duşakabin Camı",
      "Duşakabin Montajı",
      "Epoksi Zemin Kaplama",
      "Ev Dekorasyon",
      "Ev Tadilat",
      "Ferforje Balkon Korkuluğu",
      "Ferforje Merdiven Korkuluğu",
      "Fayans Ustası",
      "Ferforje Kapı",
      "Gergi Tavan",
      "Gölgelik Yapımı",
      "Hazır Beton",
      "İç Mimar",
      "İç Mekan Tasarımı",
      "Isı Yalıtım",
      "Katlanır Cam Balkon",
      "Kepenk",
      "Korkuluk",
      "Köşe Süpürgelik",
      "Kule Vinç Kiralama",
      "Küvet Montaj",
      "Lambiri Kaplama",
      "Laminat Parke",
      "Mantolama",
      "Metal Asma Tavan",
      "Mezar Yapımı",
      "Mutfak Dolabı Boyama",
      "Mutfak Dolabı Kapak Değişimi",
      "Mutfak Dolabı Yapımı",
      "Mutfak Dekorasyon",
      "Mutfak Fayans Döşeme",
      "Mutfak Yapımı",
      "Parke Döşeme",
      "Peyzaj Mimarı",
      "Pimapen",
      "Prefabrik Ev Yapımı",
      "Prefabrik Ofis",
      "Proje Çizim",
      "Seramik Ustası",
      "Şömine Yapımı",
      "Sineklik",
      "Sıva Ustası",
      "Tadilat",
      "Tadilat Danışmanlığı",
      "Tamir Hizmetleri",
      "Teras Kapama",
      "Teras Kapatma",
      "Tüm Ev Tadilatı",
      "Yalıtım",
      "Yer Fayans Döşeme",
      "Zemin Etüdü",
      "Zemin Kaplama",
      "Zemin Onarım",
    ],
    popularFallback: [
      {
        title: "Boya Badana",
        description: "Duvarlarını yenileyen kaliteli boya badana ustaları.",
        imageUrl: "https://source.unsplash.com/600x400/?house-painting",
      },
      {
        title: "Mutfak Dolabı",
        description: "Modern ve kullanışlı mutfak dolabı tasarımları.",
        imageUrl: "https://source.unsplash.com/600x400/?kitchen-renovation",
      },
      {
        title: "Fayans Döşeme",
        description: "Banyodan mutfağa kusursuz fayans uygulamaları.",
        imageUrl: "https://source.unsplash.com/600x400/?tiling",
      },
    ],
  },
  NAKLIYAT: {
    popularTitle: "Popüler Nakliyat ve Depolama Hizmetleri",
    allTitle: "Tüm Nakliyat ve Depolama Hizmetleri",
    items: [
      "Asansörlü Nakliyat",
      "Bulaşık Makinesi Taşıma",
      "Buzdolabı Taşıma",
      "Çamaşır Makinesi Taşıma",
      "Çöp Taşıma",
      "Depo Kiralama",
      "Eşya Depolama",
      "Ev Eşyası Depolama",
      "Ev İçi Eşya Taşıma",
      "Ev Taşıma",
      "Kamyonet Kiralama",
      "Karavan Çekme",
      "Kedi Taşıma",
      "Kısa Mesafe Nakliye",
      "Koli Taşıma",
      "Koltuk Taşıma",
      "Köpek Taşıma Gezdirme",
      "Kurye Çağır",
      "Minibüs Kiralama",
      "Minivan Nakliye",
      "Motorlu Kurye",
      "Otobüs Kiralama",
      "Oto Çekici",
      "Özel Ambulans",
      "Özel Şoför",
      "Personel Servisi",
      "Pet Taksi",
      "Şehir İçi Nakliye",
      "Şehirler Arası Araç Taşıma",
      "Şehirler Arası Eşya Taşıma",
      "Şehirler Arası Motosiklet Taşıma",
      "Şehirler Arası Nakliye",
      "Şehirler Arası Taksi",
      "Şehirler Arası Yük Taşıma",
      "Şöförlü Araç Kiralama",
      "Şoförsüz Kiralık Kamyonet",
      "Taksi",
      "Tekne Taşıma",
      "Para Transferi",
      "Uluslararası Ev Taşıma",
      "Uluslararası Nakliyat",
      "Vip Transfer",
      "Yatak Taşıma",
      "Yük Taşıma",
      "Yurtdışı Kargo",
      "Eyalet Dışına Ev Taşıma",
    ],
    popularFallback: [
      {
        title: "Evden Eve Nakliyat",
        description: "Güvenli ve sigortalı ev taşıma hizmetleri.",
        imageUrl: "https://source.unsplash.com/600x400/?moving-truck",
      },
      {
        title: "Nakliye",
        description: "Şehir içi ve şehirler arası taşıma çözümleri.",
        imageUrl: "https://source.unsplash.com/600x400/?delivery-truck",
      },
      {
        title: "Eşya Taşıma",
        description: "Hassas eşyalar için uzman taşıyıcılar.",
        imageUrl: "https://source.unsplash.com/600x400/?moving-boxes",
      },
      {
        title: "Havaalanı Transfer",
        description: "Konforlu ve zamanında havaalanı transfer hizmetleri.",
        imageUrl: "https://source.unsplash.com/600x400/?airport-shuttle",
      },
    ],
  },
  TAMIR: {
    popularTitle: "Popüler Montaj ve Tamirat Hizmetleri",
    allTitle: "Tüm Montaj ve Tamirat Hizmetleri",
    items: [
      "Ahşap Kapı Montajı",
      "Ahşap Kapı Tamiri",
      "Güvenlik Kamera",
      "Alarm Sistemleri",
      "Su Sızması Tamiri",
      "Ankastre Ocak Mermer Kesimi",
      "Cep Telefonu Servis",
      "Asansör Bakım",
      "Avize Montaj",
      "Baza Tamiri",
      "Beyaz Eşya Servisi",
      "Bilgisayar Tamiri",
      "Bina Elektrik Tesisatı",
      "Bina Su Tesisatı",
      "Bulaşık Makinesi Tamiri",
      "Buzdolabı Gaz Dolumu",
      "Buzdolabı Motor Değişimi",
      "Buzdolabı Servisi",
      "Cama Menfez Açma",
      "Çamaşır Makinesi Kart Tamiri",
      "Çamaşır Makinesi Su Kaçırıyor",
      "Çamaşır Makinesi Tamiri",
      "Çanak Anten Kurulumu",
      "Çelik Kapı Kilit Değiştirme",
      "Çilingir Kapı Açma",
      "Daire Elektrik Tesisatı",
      "Diafon Sistemleri",
      "Dolap Kurulumu",
      "Dolap Montajı",
      "Dolap Sökme Takma",
      "Duşakabin Cam Değişimi",
      "Duşakabin Montajı",
      "Duşakabin Tamiri",
      "Duvara Raf Montajı",
      "Elektrik Hattı Çekme",
      "Elektrikli Panjur Tamiri",
      "Elektrikli Süpürge Tamiri",
      "Elektrik Montaj",
      "Elektrik Proje Çizimi",
      "Elektrik Tamiri",
      "Elektrik Tesisatı",
      "Fan Temizliği ve Termal Macun Değişimi",
      "Fiber Kablo Çekimi",
      "Fırın Tamiri",
      "Gardrop Montajı",
      "Su Gider Açma",
      "Görüntülü Diafon",
      "Güvenlik Kamera Sistemleri",
      "Harddisk Veri Kurtarma",
      "Havalandırma Sistemleri",
      "IKEA Montaj",
      "İnşaat Elektrik Tesisatı",
      "İnternet Kablosu Çekme",
      "Kanalizasyon Açma",
      "Kapı Camı Değişimi",
      "Kapı Kilidi Değiştirme",
      "Laptop Tamiri",
      "Merkezi İklimlendirme",
      "Modem Kurulumu",
      "Notebook Tamiri",
      "Otomasyon Sistemleri",
      "PVC Kapı Tamiri",
      "Router Kurulumu",
      "Stor Perde Motor Tamiri",
      "Su Tesisatı Tamiri",
      "Tadilat",
      "Televizyon Kurulum",
      "Televizyon Tamiri",
      "Termosifon Montajı",
      "Termosifon Tamiri",
      "Tesisatçı",
      "Video Kamera Montajı",
      "WiFi Çekim Güçlendirici",
      "Zil Tesisatı",
      "Lastik Değişimi",
      "Lastikçi",
      "Motor Yağ Değişimi",
      "Müşteri Temsilcisi İlanı",
      "Operasyon Destek Uzmanı",
      "Oto Bakım / Detaylı Temizlik",
      "Oto Boya",
      "Oto Cam Filmi",
      "Oto Ekspertiz",
      "Oto Elektrik",
      "Oto Kaporta Boya",
      "Oto Klima",
      "Oto Lastik",
      "Oto Seramik Kaplama",
      "Oto Tamir",
      "Pasta Cila",
      "Pet Taksi / Pet Bakımı",
      "PPF Kaplama",
      "Proje Bazlı Çeviri",
      "Seramik Kaplama",
      "Tuning",
      "Araç Folyo Kaplama",
      "Araç Kaplama",
      "Araç Koltuk Temizleme",
      "Araç Seramik Kaplama",
      "Balata Değişimi",
      "Baskı Balata Değişimi",
      "Boyasız Göçük Düzeltme",
      "Cam Filmi",
      "Araç Bakım",
    ],
    popularFallback: [
      {
        title: "Elektrikçi",
        description: "Elektrik arızalarına hızlı ve güvenli çözüm.",
        imageUrl: "https://source.unsplash.com/600x400/?electrician",
      },
      {
        title: "Klima Montaj",
        description: "Yeni klimanız için profesyonel montaj hizmeti.",
        imageUrl: "https://source.unsplash.com/600x400/?air-conditioner-installation",
      },
      {
        title: "Kombi Servisi",
        description: "Kombi bakımı ve onarımı için yetkin ustalar.",
        imageUrl: "https://source.unsplash.com/600x400/?boiler-service",
      },
    ],
  },
  OZEL_DERS: {
    popularTitle: "Popüler Özel Ders Hizmetleri",
    allTitle: "Tüm Özel Ders Hizmetleri",
    items: [
      "Almanca Özel Ders",
      "Arapça Özel Ders",
      "AutoCAD Özel Ders",
      "Bağlama Dersi",
      "Basketbol Özel Ders",
      "Bateri Dersi",
      "Bilgisayar Eğitimi",
      "Boks Dersi",
      "Bölgesel Zayıflama",
      "Çocuk Piyano Dersi",
      "Çocuk Yüzme Dersi",
      "Dans Dersi",
      "Diksiyon Dersi",
      "Direksiyon Dersi",
      "Eğitim Koçu",
      "Ehliyet Kursu",
      "Elektro Gitar Dersi",
      "E Ticaret Eğitimi",
      "Evde Özel Eğitim",
      "Evde Pilates",
      "Excel Dersi",
      "Fitness Özel Ders",
      "Fransızca Özel Ders",
      "Futbol Özel Ders",
      "Gitar Dersi",
      "Grup Pilates Dersi",
      "Hızlı Okuma Dersi",
      "Keman Dersi",
      "Kick Boks Dersi",
      "Kimya Özel Ders",
      "Klarnet Dersi",
      "Kuran Özel Ders",
      "Matematik / İngilizce vb. Özel Ders",
      "Motor Ehliyet Kursu",
      "Motosiklet Eğitimi",
      "Müzik Öğretmeni",
      "Ödev Ablası",
      "Öğrenci Koçu",
      "Öğretmen",
      "Okuma Yazma Özel Ders",
      "Online Almanca Özel Ders",
      "Online Arapça Özel Ders",
      "Online Diksiyon Dersi",
      "Online Eğitim Koçu",
      "Online Excel Dersi",
      "Online Fizik Özel Ders",
      "Online Fransızca Özel Ders",
      "Online Gitar Dersi",
      "Online Hızlı Okuma Dersi",
      "Online İlkokul Matematik Özel Ders",
      "Online İlkokul Özel Ders",
      "Online İngilizce Konuşma",
      "Online İngilizce Özel Ders",
      "Online İspanyolca Özel Ders",
      "Online İtalyanca Özel Ders",
      "Online Keman Dersi",
      "Online Kimya Özel Ders",
      "Online Öğrenci Koçu",
      "Online Pilates Dersi",
      "Online Piyano Dersi",
      "Online Resim Dersi",
      "Online Rusça Özel Ders",
      "Online Şan Dersi",
      "Online Satranç Dersi",
      "Online Yabancılar İçin Türkçe Dersi",
      "Online Yoga Dersi",
      "Otizm Özel Ders",
      "Oyun Ablası",
      "Özel Ders",
      "Piyano Dersi",
      "Satranç Dersi",
      "Spor / Sanat Dersleri (Piyano, Yüzme vb.)",
      "Yüzme Dersi",
      "Yoga Dersi",
    ],
    popularFallback: [
      {
        title: "İngilizce Özel Ders",
        description: "Birebir İngilizce dersleriyle hızlı ilerleyin.",
        imageUrl: "https://source.unsplash.com/600x400/?english-class",
      },
      {
        title: "Direksiyon Dersi",
        description: "Deneyimli eğitmenlerle güvenli araç kullanın.",
        imageUrl: "https://source.unsplash.com/600x400/?driving-school",
      },
      {
        title: "Matematik Özel Ders",
        description: "Her seviyeye uygun matematik desteği.",
        imageUrl: "https://source.unsplash.com/600x400/?math-tutor",
      },
    ],
  },
  ORGANIZASYON: {
    popularTitle: "Popüler Organizasyon ve Etkinlik Hizmetleri",
    allTitle: "Tüm Organizasyon ve Etkinlik Hizmetleri",
    items: [
      "Abiye Dikimi",
      "Açılış Organizasyonu",
      "Butik Pasta",
      "Çiçekçi",
      "Danscı Kiralama",
      "Davet Catering",
      "Dini Nikah Kıyma",
      "DJ",
      "Doğum Günü Animatör",
      "Doğum Günü Catering",
      "Doğum Günü Mekanları",
      "Doğum Günü Pastası",
      "Düğün Catering",
      "Düğün Organizasyon",
      "Düğün Orkestrası",
      "Düğün Salonu",
      "Evde Nişan Organizasyonu",
      "Evlilik Teklifi Organizasyon",
      "Fasıl Ekibi",
      "Gelin Arabası Kiralama",
      "Gelin Arabası Süsleme",
      "Gelinlik Dikimi",
      "Hastane Odası Süsleme",
      "İmam Nikahı Kıyma",
      "Kemancı Kiralama",
      "Kokteyl Catering",
      "Nişan Mekanları",
      "Nişan Organizasyon",
      "Nişan Pastası",
      "Oyun Ablası",
      "Palyaço",
      "Plastik Masa Sandalye Kiralama",
      "Ses Sistemi Kiralama",
      "Tabldot Yemek",
      "Yaş Pasta",
      "Yat Kiralama",
    ],
    popularFallback: [
      {
        title: "Organizasyon",
        description: "Etkinliklerinizi baştan sona planlayan ekipler.",
        imageUrl: "https://source.unsplash.com/600x400/?event-planning",
      },
      {
        title: "Catering",
        description: "Lezzetli menüler için profesyonel catering çözümleri.",
        imageUrl: "https://source.unsplash.com/600x400/?event-catering",
      },
      {
        title: "Doğum Günü Organizasyonu",
        description: "Çocuk ve yetişkin doğum günü kutlamaları için yaratıcı fikirler.",
        imageUrl: "https://source.unsplash.com/600x400/?birthday-party",
      },
    ],
  },
  DIGER: {
    popularTitle: "Popüler İş ve Hizmet İlanları",
    allTitle: "Tüm İş ve Hizmet İlanları",
    items: [
      "Garson",
      "Barmen / Bar Görevlisi",
      "Belboy",
      "Resepsiyonist",
      "Temizlik Görevlisi",
      "Temizlik Sorumlusu",
      "Kasiyer",
      "Gıda Servis Görevlisi / Tezgâhtar",
      "Restoran Müdürü",
      "Otel Müdürü",
      "Aşçı",
      "Fırıncı",
      "Güvenlik Görevlisi",
      "Şoför",
      "Günlük Şoför",
      "Kamyon Şoförü",
      "Depo Görevlisi",
      "İnşaat İşçisi",
      "Hasta / Yaşlı Bakım Görevlisi",
      "Hemşire",
      "Doktor",
      "Ebe",
      "Fizyoterapist",
      "Kreş / Çocuk Eğitim Görevlisi",
      "Öğretmen",
      "Müzik Öğretmeni",
      "Muhasebeci",
      "İnsan Kaynakları Uzmanı",
      "Pazarlama Koordinatörü",
      "Reklam / Pazarlama Uzmanı",
      "Satış Temsilcisi",
      "Müşteri Hizmetleri Temsilcisi",
      "Tornacı / CNC Operatörü",
      "Kaporta Ustası",
      "Elektrikçi",
      "Elektrikçi Yardımcısı",
      "Klima ve Havalandırma Teknikeri",
      "Tesisatçı",
      "Marangoz",
      "Kaynakçı",
      "Mekanik / Tamirci",
      "Boyacı / Dekoratör",
      "Duvarcı / Tuğla Ustası",
      "Bahçıvan / Peyzaj Görevlisi",
      "Kuaför",
      "Güzellik Uzmanı",
      "Masaj Terapisti",
      "Grafiker / Grafik Tasarımcı",
      "Tasarımcı",
      "Moda Tasarımcısı",
      "Fotoğrafçı",
      "Yazılım Geliştirici",
      "Web Tasarımcısı",
      "Veri Analisti",
      "Bilgi Teknolojileri Destek Uzmanı",
      "Freelance Yazılım Projesi",
      "Grafik Tasarım İlanı",
      "Dijital Pazarlama Uzmanı",
      "Müşteri Temsilcisi İlanı",
      "Proje Bazlı Çeviri",
      "İK Danışmanı",
      "Eğitim ve Workshop Eğitmeni",
      "Operasyon Destek Uzmanı",
      "Kedi Bakımı",
      "Köpek Bakımı",
      "Pet Taksi",
      "Pet Bakımı",
      "Yerinde Araç Yıkama",
      "Afiş Dağıtımı",
      "Broşür Dağıtımı",
    ],
    popularFallback: [
      {
        title: "Freelance Yazılım Geliştirici",
        description: "Proje bazlı yazılım geliştirme ilanlarını keşfedin.",
        imageUrl: "https://source.unsplash.com/600x400/?software-developer",
      },
      {
        title: "Grafik Tasarım Uzmanı",
        description: "Markanız için yaratıcı tasarımcılarla çalışın.",
        imageUrl: "https://source.unsplash.com/600x400/?graphic-designer",
      },
      {
        title: "Dijital Pazarlama Danışmanı",
        description: "Kampanyalarınız için deneyimli pazarlama profesyonelleri bulun.",
        imageUrl: "https://source.unsplash.com/600x400/?digital-marketing",
      },
      {
        title: "Müşteri Destek Uzmanı",
        description: "Çağrı merkezi ve müşteri ilişkileri uzmanlarıyla iletişime geçin.",
        imageUrl: "https://source.unsplash.com/600x400/?customer-support",
      },
    ],
  },
  TRANSFER: {
    popularTitle: "Popüler Transfer Hizmetleri",
    allTitle: "Tüm Transfer Hizmetleri",
    items: [
      "Havaalanı Transferi",
      "VIP Transfer",
      "Şehir İçi Transfer",
      "Şehirler Arası Transfer",
      "Özel Şoför",
      "Şöförlü Araç Kiralama",
      "Taksi",
      "Şehirler Arası Taksi",
      "Özel Ambulans",
      "Araç Transferi",
      "Para Transferi",
      "Havalimanı Servisi",
      "Otogar Transferi",
      "Otel Transferi",
      "Günlük Şoför",
      "Aylık Şoför",
      "Kurumsal Transfer",
      "Etkinlik Transferi",
      "Özel Gün Transferi",
    ],
    popularFallback: [
      {
        title: "Havaalanı Transferi",
        description: "Güvenilir ve konforlu havaalanı transfer hizmetleri.",
        imageUrl: "https://source.unsplash.com/600x400/?airport-transfer",
      },
      {
        title: "VIP Transfer",
        description: "Lüks araçlarla özel transfer deneyimi.",
        imageUrl: "https://source.unsplash.com/600x400/?luxury-car",
      },
      {
        title: "Özel Şoför",
        description: "Günlük ve aylık özel şoför hizmetleri.",
        imageUrl: "https://source.unsplash.com/600x400/?chauffeur",
      },
      {
        title: "Şehir İçi Transfer",
        description: "Şehir içi ulaşım için pratik transfer çözümleri.",
        imageUrl: "https://source.unsplash.com/600x400/?city-transfer",
      },
    ],
  },
};

// const CANADAWORK_ORIGIN_PARAM = "https%3A%2F%2Fcanadawork.com%2Fteklif%2Fhizmet-bul";

export function computePseudoServiceId(slug: string) {
  const base = Math.abs(hashString(slug));
  return (base % 90000) + 10000;
}

export type ServiceFallbackDetail = {
  title: string;
  slug: string;
  detailUrl: string;
  description: string;
  steps: string[];
};

function getFallbackDescription(group?: CategoryGroup) {
  switch (group) {
    case "TEMIZLIK":
      return "Hizmetin kapsamını seç, temizlik ekibi adresine gelsin.";
    case "TADILAT":
      return "Uzman ekiple tadilat ihtiyaçlarını planlayın.";
    case "NAKLIYAT":
      return "Taşınma detaylarını paylaş, uygun planı oluştur.";
    case "TAMIR":
      return "Tamirat talebini ilet, uzman ustalar kısa sürede geri dönsün.";
    case "OZEL_DERS":
      return "Seviyeni belirt, en uygun eğitmeni bul.";
    case "ORGANIZASYON":
      return "Etkinlik detaylarına göre organizasyon teklifleri al.";
    default:
      return "Talebini ilet, uzmanlar kısa sürede dönüş yapsın.";
  }
}

function getFallbackSteps(group?: CategoryGroup): string[] {
  switch (group) {
    case "TEMIZLIK":
      return ["Mekân bilgisini ve tercihlerini belirt", "Uygun tarihleri seç", "Teklifleri inceleyip profesyonel seç"];
    case "TADILAT":
      return ["Hangi alan için tadilat istediğini yaz", "Kısa açıklama ve fotoğraf ekle", "Bütçe aralığını seç ve uzmanla iletişim kur"];
    case "NAKLIYAT":
      return ["Taşınacak adresleri gir", "Eşya durumunu belirt", "Tarih seçip teklifleri değerlendir"];
    case "TAMIR":
      return ["Sorunu kısaca açıkla", "Cihaz veya sistem bilgilerini ekle", "Uygun tamirat servisini seç ve randevu al"];
    case "OZEL_DERS":
      return ["Ders konusunu ve seviyeni seç", "Hedeflerini belirt", "Uygun eğitmenle buluş"];
    case "ORGANIZASYON":
      return ["Etkinlik türünü seç", "Katılımcı ve adres bilgisini gir", "Teklifleri değerlendir ve planı kesinleştir"];
    default:
      return ["Talebini oluştur", "Uzmanlardan dönüş al", "Uygun hizmetle anlaş"];
  }
}

export function getServiceFallbackDetail(title: string, group?: CategoryGroup): ServiceFallbackDetail {
  const slug = slugify(title);
  const serviceId = computePseudoServiceId(slug);
  return {
    title,
    slug,
    detailUrl: `https://canadawork.com/services/${serviceId}`,
    description: getFallbackDescription(group),
    steps: getFallbackSteps(group),
  };
}

export function getServiceFallbackDetailsForGroup(group: CategoryGroup): ServiceFallbackDetail[] {
  const entry = CATEGORY_SERVICE_LISTS[group];
  if (!entry) {
    const catalog = SERVICE_CATALOGS[group];
    if (!catalog) {
      return [];
    }

    return catalog.catalog.map((item) => {
      const serviceId = computePseudoServiceId(item.id);
      return {
        title: item.label,
        slug: item.id,
        detailUrl: `https://canadawork.com/services/${serviceId}`,
        description: item.description ?? getFallbackDescription(group),
        steps: getFallbackSteps(group),
      } satisfies ServiceFallbackDetail;
    });
  }
  return entry.items.map((title) => getServiceFallbackDetail(title, group));
}

