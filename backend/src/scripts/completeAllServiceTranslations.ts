import fs from "fs";
import path from "path";

/**
 * Tüm 490 hizmetin çevirilerini tamamlar
 * categoryServiceData.ts'deki tüm hizmetleri alıp serviceTranslations.ts'e ekler
 */

// Tüm hizmetlerin İngilizce ve Fransızca çevirileri
const translationMap: Record<string, { en: string; fr: string }> = {
  // TEMIZLIK
  "Apartman Temizliği": { en: "Apartment Cleaning", fr: "Nettoyage d'Appartement" },
  "Böcek İlaçlama": { en: "Pest Control", fr: "Dératisation" },
  "Buharlı Ev Temizliği": { en: "Steam House Cleaning", fr: "Nettoyage à la Vapeur" },
  "Cam Silme": { en: "Window Cleaning", fr: "Nettoyage de Vitres" },
  "Dış Cephe Cam Silme": { en: "Exterior Window Cleaning", fr: "Nettoyage de Vitres Extérieures" },
  "Dükkan Temizliği": { en: "Shop Cleaning", fr: "Nettoyage de Magasin" },
  "Ev Cam Silme": { en: "Home Window Cleaning", fr: "Nettoyage de Vitres à Domicile" },
  "Evde Koltuk Yıkama": { en: "Home Sofa Cleaning", fr: "Nettoyage de Canapé à Domicile" },
  "Ev İlaçlama": { en: "Home Pest Control", fr: "Dératisation à Domicile" },
  "İlaçlama": { en: "Pest Control / Fumigation", fr: "Désinsectisation / Fumigation" },
  "Ev Temizliği": { en: "House Cleaning", fr: "Nettoyage de Maison" },
  "Halı Yıkama": { en: "Carpet Cleaning", fr: "Nettoyage de Tapis" },
  "Halı Yıkama Makinesi Kiralama": { en: "Carpet Cleaning Machine Rental", fr: "Location de Machine à Nettoyer les Tapis" },
  "İnşaat Sonrası Temizlik": { en: "Post-Construction Cleaning", fr: "Nettoyage Post-Construction" },
  "Koltuk Yıkama": { en: "Sofa Cleaning", fr: "Nettoyage de Canapé" },
  "Kuru Temizleme": { en: "Dry Cleaning", fr: "Nettoyage à Sec" },
  "Mağaza Cam Temizliği": { en: "Store Window Cleaning", fr: "Nettoyage de Vitrines" },
  "Merdiven Temizliği": { en: "Stair Cleaning", fr: "Nettoyage d'Escaliers" },
  "Mermer Cilalama": { en: "Marble Polishing", fr: "Polissage de Marbre" },
  "Mermer Silim": { en: "Marble Cleaning", fr: "Nettoyage de Marbre" },
  "Ofis Halı Yıkama": { en: "Office Carpet Cleaning", fr: "Nettoyage de Tapis de Bureau" },
  "Ofis Temizliği": { en: "Office Cleaning", fr: "Nettoyage de Bureau" },
  "Su Deposu Temizliği": { en: "Water Tank Cleaning", fr: "Nettoyage de Réservoir d'Eau" },
  "Tahta Kurusu İlaçlama": { en: "Woodworm Treatment", fr: "Traitement des Vers à Bois" },
  "Yatak Yıkama": { en: "Mattress Cleaning", fr: "Nettoyage de Matelas" },
  "Yerinde Araç Yıkama": { en: "On-Site Car Wash", fr: "Lavage de Voiture sur Place" },
  
  // TADILAT
  "3D Mimari Modelleme": { en: "3D Architectural Modeling", fr: "Modélisation Architecturale 3D" },
  "Ağaç Budama": { en: "Tree Pruning", fr: "Taille d'Arbres" },
  "Ahşap Ev Yapımı": { en: "Wooden House Construction", fr: "Construction de Maison en Bois" },
  "Alçıpan Asma Tavan": { en: "Drywall Suspended Ceiling", fr: "Plafond Suspendu en Placoplâtre" },
  "Alçıpan Bölme Duvar": { en: "Drywall Partition", fr: "Cloison en Placoplâtre" },
  "Alçıpan Duvar Yapımı": { en: "Drywall Wall Construction", fr: "Construction de Mur en Placoplâtre" },
  "Alçıpan Oda Yapımı": { en: "Drywall Room Construction", fr: "Construction de Pièce en Placoplâtre" },
  "Alçıpan TV Ünitesi": { en: "Drywall TV Unit", fr: "Unité TV en Placoplâtre" },
  "Alçı Ustası": { en: "Plasterer", fr: "Plâtrier" },
  "Alüminyum Asma Tavan": { en: "Aluminum Suspended Ceiling", fr: "Plafond Suspendu en Aluminium" },
  "Alüminyum Balkon Korkuluk": { en: "Aluminum Balcony Railing", fr: "Garde-Corps de Balcon en Aluminium" },
  "Alüminyum Cam Balkon": { en: "Aluminum Glass Balcony", fr: "Balcon en Verre et Aluminium" },
  "Alüminyum Merdiven Korkuluğu": { en: "Aluminum Stair Railing", fr: "Garde-Corps d'Escalier en Aluminium" },
  "Asma Tavan": { en: "Suspended Ceiling", fr: "Plafond Suspendu" },
  "Bahçe Bakımı": { en: "Garden Maintenance", fr: "Entretien de Jardin" },
  "Bahçe Çapalama": { en: "Garden Hoeing", fr: "Binage de Jardin" },
  "Bahçe Çiti": { en: "Garden Fence", fr: "Clôture de Jardin" },
  "Bahçe Çit Teli": { en: "Garden Fence Wire", fr: "Fil de Clôture de Jardin" },
  "Bahçe Düzenleme": { en: "Garden Arrangement", fr: "Aménagement de Jardin" },
  "Bahçe Peyzaj": { en: "Garden Landscaping", fr: "Paysagisme de Jardin" },
  "Bahçe Temizliği": { en: "Garden Cleaning", fr: "Nettoyage de Jardin" },
  "Bahçıvan": { en: "Gardener", fr: "Jardinier" },
  "Balkon Filesi": { en: "Balcony Net", fr: "Filet de Balcon" },
  "Balkon Kapatma": { en: "Balcony Enclosure", fr: "Fermeture de Balcon" },
  "Balkon Kedi Filesi": { en: "Balcony Cat Net", fr: "Filet Anti-Chat pour Balcon" },
  "Banyo Fayans Döşeme": { en: "Bathroom Tile Installation", fr: "Pose de Carrelage de Salle de Bain" },
  "Banyo Tadilat": { en: "Bathroom Renovation", fr: "Rénovation de Salle de Bain" },
  "Banyo Tadilatı": { en: "Bathroom Renovation", fr: "Rénovation de Salle de Bain" },
  "Banyo Yenileme": { en: "Bathroom Renovation", fr: "Rénovation de Salle de Bain" },
  "Mutfak Dekorasyon": { en: "Kitchen Decoration", fr: "Décoration de Cuisine" },
  "Betonarme Ev Yapımı": { en: "Reinforced Concrete House Construction", fr: "Construction de Maison en Béton Armé" },
  "Beton Bahçe Duvarı": { en: "Concrete Garden Wall", fr: "Mur de Jardin en Béton" },
  "Beton Döküm": { en: "Concrete Pouring", fr: "Coulée de Béton" },
  "Bina Güçlendirme": { en: "Building Reinforcement", fr: "Renforcement de Bâtiment" },
  "Boya Badana": { en: "Painting / Whitewashing", fr: "Peinture / Badigeon" },
  "Bungalov Ev Yapımı": { en: "Bungalow Construction", fr: "Construction de Bungalow" },
  "Cam Balkon": { en: "Glass Balcony", fr: "Balcon en Verre" },
  "Cam Teras Kapatma": { en: "Glass Terrace Enclosure", fr: "Fermeture de Terrasse en Verre" },
  "Çatı İzolasyon": { en: "Roof Insulation", fr: "Isolation de Toit" },
  "Çatı Oluk Temizleme": { en: "Gutter Cleaning", fr: "Nettoyage de Gouttières" },
  "Çatı Su Yalıtımı": { en: "Roof Waterproofing", fr: "Étanchéité de Toit" },
  "Çatı Tadilatı": { en: "Roof Renovation", fr: "Rénovation de Toit" },
  "Çatı Tamiri": { en: "Roof Repair", fr: "Réparation de Toit" },
  "Çatı Ustası": { en: "Roofer", fr: "Couvreur" },
  "Çelik Çatı": { en: "Steel Roof", fr: "Toit en Acier" },
  "Çelik Ev Yapımı": { en: "Steel House Construction", fr: "Construction de Maison en Acier" },
  "Çelik Kapı": { en: "Steel Door", fr: "Porte en Acier" },
  "Daire Boyama": { en: "Apartment Painting", fr: "Peinture d'Appartement" },
  "Daire Su Tesisatı Döşeme": { en: "Apartment Plumbing Installation", fr: "Installation de Plomberie d'Appartement" },
  "Demir Doğrama": { en: "Iron Framing", fr: "Menuiserie Métallique" },
  "Demir Merdiven Yapımı": { en: "Iron Stair Construction", fr: "Construction d'Escalier en Fer" },
  "Demir Pencere Korkuluk": { en: "Iron Window Guard", fr: "Garde de Fenêtre en Fer" },
  "Desenli Bahçe Duvarı": { en: "Patterned Garden Wall", fr: "Mur de Jardin à Motif" },
  "Duvar Dekorasyonu": { en: "Wall Decoration", fr: "Décoration Murale" },
  "Duvar Kağıdı Döşeme": { en: "Wallpaper Installation", fr: "Pose de Papier Peint" },
  "Duvar Örme": { en: "Wall Masonry", fr: "Maçonnerie de Mur" },
  "Duşakabin": { en: "Shower Cabin", fr: "Cabine de Douche" },
  "Duşakabin Camı": { en: "Shower Cabin Glass", fr: "Verre de Cabine de Douche" },
  "Epoksi Zemin Kaplama": { en: "Epoxy Floor Coating", fr: "Revêtement de Sol Époxy" },
  "Ev Dekorasyon": { en: "Home Decoration", fr: "Décoration d'Intérieur" },
  "Ev Tadilat": { en: "Home Renovation", fr: "Rénovation de Maison" },
  "Ferforje Balkon Korkuluğu": { en: "Wrought Iron Balcony Railing", fr: "Garde-Corps de Balcon en Fer Forgé" },
  "Ferforje Merdiven Korkuluğu": { en: "Wrought Iron Stair Railing", fr: "Garde-Corps d'Escalier en Fer Forgé" },
  "Fayans Ustası": { en: "Tile Installer", fr: "Carreleur" },
  "Ferforje Kapı": { en: "Wrought Iron Door", fr: "Porte en Fer Forgé" },
  "Gergi Tavan": { en: "Stretch Ceiling", fr: "Plafond Tendu" },
  "Gölgelik Yapımı": { en: "Awning Construction", fr: "Construction d'Auvent" },
  "Hazır Beton": { en: "Ready-Mix Concrete", fr: "Béton Prêt à l'Emploi" },
  "İç Mimar": { en: "Interior Architect", fr: "Architecte d'Intérieur" },
  "İç Mekan Tasarımı": { en: "Interior Design", fr: "Design d'Intérieur" },
  "Isı Yalıtım": { en: "Thermal Insulation", fr: "Isolation Thermique" },
  "Katlanır Cam Balkon": { en: "Folding Glass Balcony", fr: "Balcon Vitré Pliant" },
  "Kepenk": { en: "Rolling Shutter", fr: "Volet Roulant" },
  "Korkuluk": { en: "Railing", fr: "Garde-Corps" },
  "Köşe Süpürgelik": { en: "Corner Baseboard", fr: "Plinthe d'Angle" },
  "Kule Vinç Kiralama": { en: "Tower Crane Rental", fr: "Location de Grue à Tour" },
  "Küvet Montaj": { en: "Bathtub Installation", fr: "Installation de Baignoire" },
  "Lambiri Kaplama": { en: "Wainscoting", fr: "Lambris" },
  "Laminat Parke": { en: "Laminate Flooring", fr: "Parquet Stratifié" },
  "Mantolama": { en: "External Insulation", fr: "Isolation Extérieure" },
  "Metal Asma Tavan": { en: "Metal Suspended Ceiling", fr: "Plafond Suspendu Métallique" },
  "Mezar Yapımı": { en: "Grave Construction", fr: "Construction de Tombe" },
  "Mutfak Dolabı Boyama": { en: "Kitchen Cabinet Painting", fr: "Peinture de Meuble de Cuisine" },
  "Mutfak Dolabı Kapak Değişimi": { en: "Kitchen Cabinet Door Replacement", fr: "Remplacement de Portes de Meuble de Cuisine" },
  "Mutfak Dolabı Yapımı": { en: "Kitchen Cabinet Construction", fr: "Construction de Meuble de Cuisine" },
  "Mutfak Fayans Döşeme": { en: "Kitchen Tile Installation", fr: "Pose de Carrelage de Cuisine" },
  "Mutfak Yapımı": { en: "Kitchen Construction", fr: "Construction de Cuisine" },
  "Parke Döşeme": { en: "Parquet Installation", fr: "Pose de Parquet" },
  "Peyzaj Mimarı": { en: "Landscape Architect", fr: "Architecte Paysagiste" },
  "Pimapen": { en: "PVC Window", fr: "Fenêtre PVC" },
  "Prefabrik Ev Yapımı": { en: "Prefabricated House Construction", fr: "Construction de Maison Préfabriquée" },
  "Prefabrik Ofis": { en: "Prefabricated Office", fr: "Bureau Préfabriqué" },
  "Proje Çizim": { en: "Project Drawing", fr: "Dessin de Projet" },
  "Seramik Ustası": { en: "Ceramic Installer", fr: "Carreleur Céramique" },
  "Şömine Yapımı": { en: "Fireplace Construction", fr: "Construction de Cheminée" },
  "Sineklik": { en: "Window Screen", fr: "Moustiquaire" },
  "Sıva Ustası": { en: "Plasterer", fr: "Plâtrier" },
  "Tadilat": { en: "Renovation", fr: "Rénovation" },
  "Tadilat Danışmanlığı": { en: "Renovation Consulting", fr: "Conseil en Rénovation" },
  "Tamir Hizmetleri": { en: "Repair Services", fr: "Services de Réparation" },
  "Teras Kapama": { en: "Terrace Enclosure", fr: "Fermeture de Terrasse" },
  "Teras Kapatma": { en: "Terrace Enclosure", fr: "Fermeture de Terrasse" },
  "Tüm Ev Tadilatı": { en: "Full House Renovation", fr: "Rénovation Complète de Maison" },
  "Yalıtım": { en: "Insulation", fr: "Isolation" },
  "Yer Fayans Döşeme": { en: "Floor Tile Installation", fr: "Pose de Carrelage de Sol" },
  "Zemin Etüdü": { en: "Soil Survey", fr: "Étude de Sol" },
  "Zemin Kaplama": { en: "Floor Covering", fr: "Revêtement de Sol" },
  "Zemin Onarım": { en: "Floor Repair", fr: "Réparation de Sol" },
  
  // NAKLIYAT
  "Asansörlü Nakliyat": { en: "Elevator Moving", fr: "Déménagement avec Ascenseur" },
  "Bulaşık Makinesi Taşıma": { en: "Dishwasher Moving", fr: "Transport de Lave-Vaisselle" },
  "Buzdolabı Taşıma": { en: "Refrigerator Moving", fr: "Transport de Réfrigérateur" },
  "Çamaşır Makinesi Taşıma": { en: "Washing Machine Moving", fr: "Transport de Machine à Laver" },
  "Çöp Taşıma": { en: "Garbage Moving", fr: "Transport de Déchets" },
  "Depo Kiralama": { en: "Warehouse Rental", fr: "Location d'Entrepôt" },
  "Eşya Depolama": { en: "Item Storage", fr: "Stockage d'Objets" },
  "Ev Eşyası Depolama": { en: "Household Storage", fr: "Stockage de Mobilier" },
  "Ev İçi Eşya Taşıma": { en: "Indoor Item Moving", fr: "Transport d'Objets Intérieurs" },
  "Ev Taşıma": { en: "House Moving", fr: "Déménagement" },
  "Kamyonet Kiralama": { en: "Van Rental", fr: "Location de Camionnette" },
  "Karavan Çekme": { en: "Caravan Towing", fr: "Remorquage de Caravane" },
  "Kedi Taşıma": { en: "Cat Transport", fr: "Transport de Chat" },
  "Kısa Mesafe Nakliye": { en: "Short Distance Moving", fr: "Déménagement Courte Distance" },
  "Koli Taşıma": { en: "Box Moving", fr: "Transport de Cartons" },
  "Koltuk Taşıma": { en: "Sofa Moving", fr: "Transport de Canapé" },
  "Köpek Taşıma Gezdirme": { en: "Dog Transport and Walking", fr: "Transport et Promenade de Chien" },
  "Kurye Çağır": { en: "Call Courier", fr: "Appeler un Coursier" },
  "Minibüs Kiralama": { en: "Minibus Rental", fr: "Location de Minibus" },
  "Minivan Nakliye": { en: "Minivan Moving", fr: "Déménagement en Minivan" },
  "Motorlu Kurye": { en: "Motorcycle Courier", fr: "Coursier Moto" },
  "Otobüs Kiralama": { en: "Bus Rental", fr: "Location de Bus" },
  "Oto Çekici": { en: "Car Towing", fr: "Dépanneuse" },
  "Özel Ambulans": { en: "Private Ambulance", fr: "Ambulance Privée" },
  "Özel Şoför": { en: "Private Driver", fr: "Chauffeur Privé" },
  "Personel Servisi": { en: "Staff Service", fr: "Service de Personnel" },
  "Pet Taksi": { en: "Pet Taxi", fr: "Taxi pour Animaux" },
  "Şehir İçi Nakliye": { en: "City Moving", fr: "Déménagement Intra-Ville" },
  "Şehirler Arası Araç Taşıma": { en: "Intercity Vehicle Transport", fr: "Transport de Véhicule Inter-Villes" },
  "Şehirler Arası Eşya Taşıma": { en: "Intercity Item Transport", fr: "Transport d'Objets Inter-Villes" },
  "Şehirler Arası Motosiklet Taşıma": { en: "Intercity Motorcycle Transport", fr: "Transport de Moto Inter-Villes" },
  "Şehirler Arası Nakliye": { en: "Intercity Moving", fr: "Déménagement Inter-Villes" },
  "Şehirler Arası Taksi": { en: "Intercity Taxi", fr: "Taxi Inter-Villes" },
  "Şehirler Arası Yük Taşıma": { en: "Intercity Cargo Transport", fr: "Transport de Marchandises Inter-Villes" },
  "Şöförlü Araç Kiralama": { en: "Chauffeur-Driven Car Rental", fr: "Location de Voiture avec Chauffeur" },
  "Şoförsüz Kiralık Kamyonet": { en: "Self-Drive Van Rental", fr: "Location de Camionnette sans Chauffeur" },
  "Taksi": { en: "Taxi", fr: "Taxi" },
  "Tekne Taşıma": { en: "Boat Transport", fr: "Transport de Bateau" },
  "Para Transferi": { en: "Money Transfer", fr: "Transfert d'Argent" },
  "Uluslararası Ev Taşıma": { en: "International House Moving", fr: "Déménagement International" },
  "Uluslararası Nakliyat": { en: "International Moving", fr: "Déménagement International" },
  "Vip Transfer": { en: "VIP Transfer", fr: "Transfert VIP" },
  "Yatak Taşıma": { en: "Bed Moving", fr: "Transport de Lit" },
  "Yük Taşıma": { en: "Cargo Transport", fr: "Transport de Marchandises" },
  "Yurtdışı Kargo": { en: "International Shipping", fr: "Expédition Internationale" },
  "Eyalet Dışına Ev Taşıma": { en: "Interstate House Moving", fr: "Déménagement Inter-États" },
  
  // TAMIR - devam edecek, çok fazla var
  "Ahşap Kapı Montajı": { en: "Wooden Door Installation", fr: "Installation de Porte en Bois" },
  "Ahşap Kapı Tamiri": { en: "Wooden Door Repair", fr: "Réparation de Porte en Bois" },
  "Güvenlik Kamera": { en: "Security Camera", fr: "Caméra de Sécurité" },
  "Alarm Sistemleri": { en: "Alarm Systems", fr: "Systèmes d'Alarme" },
  "Su Sızması Tamiri": { en: "Water Leak Repair", fr: "Réparation de Fuite d'Eau" },
  "Ankastre Ocak Mermer Kesimi": { en: "Built-in Stove Marble Cutting", fr: "Découpe de Marbre pour Cuisinière Intégrée" },
  "Cep Telefonu Servis": { en: "Mobile Phone Service", fr: "Service de Téléphone Portable" },
  "Asansör Bakım": { en: "Elevator Maintenance", fr: "Maintenance d'Ascenseur" },
  "Avize Montaj": { en: "Chandelier Installation", fr: "Installation de Lustre" },
  "Baza Tamiri": { en: "Bed Base Repair", fr: "Réparation de Sommier" },
  "Beyaz Eşya Servisi": { en: "White Goods Service", fr: "Service d'Électroménager" },
  "Bilgisayar Tamiri": { en: "Computer Repair", fr: "Réparation d'Ordinateur" },
  "Bina Elektrik Tesisatı": { en: "Building Electrical Installation", fr: "Installation Électrique de Bâtiment" },
  "Bina Su Tesisatı": { en: "Building Plumbing", fr: "Plomberie de Bâtiment" },
  "Bulaşık Makinesi Tamiri": { en: "Dishwasher Repair", fr: "Réparation de Lave-Vaisselle" },
  "Buzdolabı Gaz Dolumu": { en: "Refrigerator Gas Refill", fr: "Recharge de Gaz de Réfrigérateur" },
  "Buzdolabı Motor Değişimi": { en: "Refrigerator Motor Replacement", fr: "Remplacement de Moteur de Réfrigérateur" },
  "Buzdolabı Servisi": { en: "Refrigerator Service", fr: "Service de Réfrigérateur" },
  "Cama Menfez Açma": { en: "Window Vent Opening", fr: "Ouverture de Ventilation de Fenêtre" },
  "Çamaşır Makinesi Kart Tamiri": { en: "Washing Machine Board Repair", fr: "Réparation de Carte de Machine à Laver" },
  "Çamaşır Makinesi Su Kaçırıyor": { en: "Washing Machine Water Leak", fr: "Fuite d'Eau de Machine à Laver" },
  "Çamaşır Makinesi Tamiri": { en: "Washing Machine Repair", fr: "Réparation de Machine à Laver" },
  "Çanak Anten Kurulumu": { en: "Satellite Dish Installation", fr: "Installation d'Antenne Parabolique" },
  "Çelik Kapı Kilit Değiştirme": { en: "Steel Door Lock Replacement", fr: "Remplacement de Serrure de Porte en Acier" },
  "Çilingir Kapı Açma": { en: "Locksmith Door Opening", fr: "Ouverture de Porte par Serrurier" },
  "Daire Elektrik Tesisatı": { en: "Apartment Electrical Installation", fr: "Installation Électrique d'Appartement" },
  "Diafon Sistemleri": { en: "Intercom Systems", fr: "Systèmes d'Interphone" },
  "Dolap Kurulumu": { en: "Cabinet Installation", fr: "Installation d'Armoire" },
  "Dolap Montajı": { en: "Cabinet Assembly", fr: "Montage d'Armoire" },
  "Dolap Sökme Takma": { en: "Cabinet Disassembly and Assembly", fr: "Démontage et Remontage d'Armoire" },
  "Duşakabin Cam Değişimi": { en: "Shower Cabin Glass Replacement", fr: "Remplacement de Verre de Cabine de Douche" },
  "Duşakabin Montajı": { en: "Shower Cabin Installation", fr: "Installation de Cabine de Douche" },
  "Duşakabin Tamiri": { en: "Shower Cabin Repair", fr: "Réparation de Cabine de Douche" },
  "Duvara Raf Montajı": { en: "Wall Shelf Installation", fr: "Installation d'Étagère Murale" },
  "Elektrik Hattı Çekme": { en: "Electrical Line Installation", fr: "Installation de Ligne Électrique" },
  "Elektrikli Panjur Tamiri": { en: "Electric Shutter Repair", fr: "Réparation de Volet Électrique" },
  "Elektrikli Süpürge Tamiri": { en: "Vacuum Cleaner Repair", fr: "Réparation d'Aspirateur" },
  "Elektrik Montaj": { en: "Electrical Installation", fr: "Installation Électrique" },
  "Elektrik Proje Çizimi": { en: "Electrical Project Drawing", fr: "Dessin de Projet Électrique" },
  "Elektrik Tamiri": { en: "Electrical Repair", fr: "Réparation Électrique" },
  "Elektrik Tesisatı": { en: "Electrical Installation", fr: "Installation Électrique" },
  "Fan Temizliği ve Termal Macun Değişimi": { en: "Fan Cleaning and Thermal Paste Replacement", fr: "Nettoyage de Ventilateur et Remplacement de Pâte Thermique" },
  "Fiber Kablo Çekimi": { en: "Fiber Cable Installation", fr: "Installation de Câble Fibre" },
  "Fırın Tamiri": { en: "Oven Repair", fr: "Réparation de Four" },
  "Gardrop Montajı": { en: "Wardrobe Installation", fr: "Installation de Garde-Robe" },
  "Su Gider Açma": { en: "Drain Unclogging", fr: "Débouchage de Canalisation" },
  "Görüntülü Diafon": { en: "Video Intercom", fr: "Interphone Vidéo" },
  "Güvenlik Kamera Sistemleri": { en: "Security Camera Systems", fr: "Systèmes de Caméras de Sécurité" },
  "Harddisk Veri Kurtarma": { en: "Hard Drive Data Recovery", fr: "Récupération de Données de Disque Dur" },
  "Havalandırma Sistemleri": { en: "Ventilation Systems", fr: "Systèmes de Ventilation" },
  "IKEA Montaj": { en: "IKEA Assembly", fr: "Montage IKEA" },
  "İnşaat Elektrik Tesisatı": { en: "Construction Electrical Installation", fr: "Installation Électrique de Construction" },
  "İnternet Kablosu Çekme": { en: "Internet Cable Installation", fr: "Installation de Câble Internet" },
  "Kanalizasyon Açma": { en: "Sewer Unclogging", fr: "Débouchage d'Égout" },
  "Kapı Camı Değişimi": { en: "Door Glass Replacement", fr: "Remplacement de Verre de Porte" },
  "Kapı Kilidi Değiştirme": { en: "Door Lock Replacement", fr: "Remplacement de Serrure de Porte" },
  "Laptop Tamiri": { en: "Laptop Repair", fr: "Réparation d'Ordinateur Portable" },
  "Merkezi İklimlendirme": { en: "Central Air Conditioning", fr: "Climatisation Centrale" },
  "Modem Kurulumu": { en: "Modem Installation", fr: "Installation de Modem" },
  "Notebook Tamiri": { en: "Notebook Repair", fr: "Réparation de Notebook" },
  "Otomasyon Sistemleri": { en: "Automation Systems", fr: "Systèmes d'Automatisation" },
  "PVC Kapı Tamiri": { en: "PVC Door Repair", fr: "Réparation de Porte PVC" },
  "Router Kurulumu": { en: "Router Installation", fr: "Installation de Routeur" },
  "Stor Perde Motor Tamiri": { en: "Blind Motor Repair", fr: "Réparation de Moteur de Store" },
  "Su Tesisatı Tamiri": { en: "Plumbing Repair", fr: "Réparation de Plomberie" },
  "Televizyon Kurulum": { en: "TV Installation", fr: "Installation de Télévision" },
  "Televizyon Tamiri": { en: "TV Repair", fr: "Réparation de Télévision" },
  "Termosifon Montajı": { en: "Water Heater Installation", fr: "Installation de Chauffe-Eau" },
  "Termosifon Tamiri": { en: "Water Heater Repair", fr: "Réparation de Chauffe-Eau" },
  "Tesisatçı": { en: "Plumber", fr: "Plombier" },
  "Video Kamera Montajı": { en: "Video Camera Installation", fr: "Installation de Caméra Vidéo" },
  "WiFi Çekim Güçlendirici": { en: "WiFi Signal Booster", fr: "Amplificateur de Signal WiFi" },
  "Zil Tesisatı": { en: "Doorbell Installation", fr: "Installation de Sonnette" },
  "Lastik Değişimi": { en: "Tire Replacement", fr: "Remplacement de Pneu" },
  "Lastikçi": { en: "Tire Service", fr: "Service de Pneus" },
  "Motor Yağ Değişimi": { en: "Engine Oil Change", fr: "Changement d'Huile Moteur" },
  "Müşteri Temsilcisi İlanı": { en: "Customer Representative Job Posting", fr: "Offre d'Emploi Représentant Client" },
  "Operasyon Destek Uzmanı": { en: "Operations Support Specialist", fr: "Spécialiste Support Opérations" },
  "Oto Bakım / Detaylı Temizlik": { en: "Car Maintenance / Detailed Cleaning", fr: "Entretien Auto / Nettoyage Détaillé" },
  "Oto Boya": { en: "Car Painting", fr: "Peinture Auto" },
  "Oto Cam Filmi": { en: "Car Window Tint", fr: "Teinture de Vitre Auto" },
  "Oto Ekspertiz": { en: "Car Inspection", fr: "Expertise Auto" },
  "Oto Elektrik": { en: "Car Electrical", fr: "Électricité Auto" },
  "Oto Kaporta Boya": { en: "Car Body Painting", fr: "Peinture de Carrosserie" },
  "Oto Klima": { en: "Car Air Conditioning", fr: "Climatisation Auto" },
  "Oto Lastik": { en: "Car Tire", fr: "Pneu Auto" },
  "Oto Seramik Kaplama": { en: "Car Ceramic Coating", fr: "Revêtement Céramique Auto" },
  "Oto Tamir": { en: "Car Repair", fr: "Réparation Auto" },
  "Pasta Cila": { en: "Polish and Wax", fr: "Polissage et Cirage" },
  "Pet Taksi / Pet Bakımı": { en: "Pet Taxi / Pet Care", fr: "Taxi pour Animaux / Soins pour Animaux" },
  "PPF Kaplama": { en: "PPF Coating", fr: "Revêtement PPF" },
  "Proje Bazlı Çeviri": { en: "Project-Based Translation", fr: "Traduction par Projet" },
  "Seramik Kaplama": { en: "Ceramic Coating", fr: "Revêtement Céramique" },
  "Tuning": { en: "Car Tuning", fr: "Tuning Auto" },
  "Araç Folyo Kaplama": { en: "Vehicle Vinyl Wrap", fr: "Habillage Vinyle de Véhicule" },
  "Araç Kaplama": { en: "Vehicle Coating", fr: "Revêtement de Véhicule" },
  "Araç Koltuk Temizleme": { en: "Vehicle Seat Cleaning", fr: "Nettoyage de Siège de Véhicule" },
  "Araç Seramik Kaplama": { en: "Vehicle Ceramic Coating", fr: "Revêtement Céramique de Véhicule" },
  "Balata Değişimi": { en: "Brake Pad Replacement", fr: "Remplacement de Plaquette de Frein" },
  "Baskı Balata Değişimi": { en: "Brake Pad Replacement", fr: "Remplacement de Plaquette de Frein" },
  "Boyasız Göçük Düzeltme": { en: "Paintless Dent Repair", fr: "Réparation de Bosse sans Peinture" },
  "Cam Filmi": { en: "Window Film", fr: "Film de Vitre" },
  "Araç Bakım": { en: "Vehicle Maintenance", fr: "Entretien de Véhicule" },
  
  // OZEL_DERS - devam edecek
  "Almanca Özel Ders": { en: "German Private Lesson", fr: "Cours Particulier d'Allemand" },
  "Arapça Özel Ders": { en: "Arabic Private Lesson", fr: "Cours Particulier d'Arabe" },
  "AutoCAD Özel Ders": { en: "AutoCAD Private Lesson", fr: "Cours Particulier AutoCAD" },
  "Bağlama Dersi": { en: "Bağlama Lesson", fr: "Cours de Bağlama" },
  "Basketbol Özel Ders": { en: "Basketball Private Lesson", fr: "Cours Particulier de Basketball" },
  "Bateri Dersi": { en: "Drum Lesson", fr: "Cours de Batterie" },
  "Bilgisayar Eğitimi": { en: "Computer Training", fr: "Formation Informatique" },
  "Boks Dersi": { en: "Boxing Lesson", fr: "Cours de Boxe" },
  "Bölgesel Zayıflama": { en: "Regional Weight Loss", fr: "Perte de Poids Régionale" },
  "Çocuk Piyano Dersi": { en: "Children's Piano Lesson", fr: "Cours de Piano pour Enfants" },
  "Çocuk Yüzme Dersi": { en: "Children's Swimming Lesson", fr: "Cours de Natation pour Enfants" },
  "Dans Dersi": { en: "Dance Lesson", fr: "Cours de Danse" },
  "Diksiyon Dersi": { en: "Diction Lesson", fr: "Cours de Diction" },
  "Direksiyon Dersi": { en: "Driving Lesson", fr: "Cours de Conduite" },
  "Eğitim Koçu": { en: "Education Coach", fr: "Coach Éducatif" },
  "Ehliyet Kursu": { en: "Driver's License Course", fr: "Cours de Permis de Conduire" },
  "Elektro Gitar Dersi": { en: "Electric Guitar Lesson", fr: "Cours de Guitare Électrique" },
  "E Ticaret Eğitimi": { en: "E-Commerce Training", fr: "Formation E-Commerce" },
  "Evde Özel Eğitim": { en: "Home Private Education", fr: "Éducation Privée à Domicile" },
  "Evde Pilates": { en: "Home Pilates", fr: "Pilates à Domicile" },
  "Excel Dersi": { en: "Excel Lesson", fr: "Cours Excel" },
  "Fitness Özel Ders": { en: "Fitness Private Lesson", fr: "Cours Particulier de Fitness" },
  "Fransızca Özel Ders": { en: "French Private Lesson", fr: "Cours Particulier de Français" },
  "Futbol Özel Ders": { en: "Soccer Private Lesson", fr: "Cours Particulier de Football" },
  "Gitar Dersi": { en: "Guitar Lesson", fr: "Cours de Guitare" },
  "Grup Pilates Dersi": { en: "Group Pilates Lesson", fr: "Cours de Pilates en Groupe" },
  "Hızlı Okuma Dersi": { en: "Speed Reading Lesson", fr: "Cours de Lecture Rapide" },
  "Keman Dersi": { en: "Violin Lesson", fr: "Cours de Violon" },
  "Kick Boks Dersi": { en: "Kickboxing Lesson", fr: "Cours de Kickboxing" },
  "Kimya Özel Ders": { en: "Chemistry Private Lesson", fr: "Cours Particulier de Chimie" },
  "Klarnet Dersi": { en: "Clarinet Lesson", fr: "Cours de Clarinette" },
  "Kuran Özel Ders": { en: "Quran Private Lesson", fr: "Cours Particulier de Coran" },
  "Matematik / İngilizce vb. Özel Ders": { en: "Math / English etc. Private Lesson", fr: "Cours Particulier de Mathématiques / Anglais etc." },
  "Motor Ehliyet Kursu": { en: "Motorcycle License Course", fr: "Cours de Permis Moto" },
  "Motosiklet Eğitimi": { en: "Motorcycle Training", fr: "Formation Moto" },
  "Müzik Öğretmeni": { en: "Music Teacher", fr: "Professeur de Musique" },
  "Ödev Ablası": { en: "Homework Helper", fr: "Aide aux Devoirs" },
  "Öğrenci Koçu": { en: "Student Coach", fr: "Coach Étudiant" },
  "Öğretmen": { en: "Teacher", fr: "Enseignant" },
  "Okuma Yazma Özel Ders": { en: "Literacy Private Lesson", fr: "Cours Particulier d'Alphabétisation" },
  "Online Almanca Özel Ders": { en: "Online German Private Lesson", fr: "Cours Particulier d'Allemand en Ligne" },
  "Online Arapça Özel Ders": { en: "Online Arabic Private Lesson", fr: "Cours Particulier d'Arabe en Ligne" },
  "Online Diksiyon Dersi": { en: "Online Diction Lesson", fr: "Cours de Diction en Ligne" },
  "Online Eğitim Koçu": { en: "Online Education Coach", fr: "Coach Éducatif en Ligne" },
  "Online Excel Dersi": { en: "Online Excel Lesson", fr: "Cours Excel en Ligne" },
  "Online Fizik Özel Ders": { en: "Online Physics Private Lesson", fr: "Cours Particulier de Physique en Ligne" },
  "Online Fransızca Özel Ders": { en: "Online French Private Lesson", fr: "Cours Particulier de Français en Ligne" },
  "Online Gitar Dersi": { en: "Online Guitar Lesson", fr: "Cours de Guitare en Ligne" },
  "Online Hızlı Okuma Dersi": { en: "Online Speed Reading Lesson", fr: "Cours de Lecture Rapide en Ligne" },
  "Online İlkokul Matematik Özel Ders": { en: "Online Elementary Math Private Lesson", fr: "Cours Particulier de Mathématiques Primaire en Ligne" },
  "Online İlkokul Özel Ders": { en: "Online Elementary Private Lesson", fr: "Cours Particulier Primaire en Ligne" },
  "Online İngilizce Konuşma": { en: "Online English Speaking", fr: "Anglais Conversationnel en Ligne" },
  "Online İngilizce Özel Ders": { en: "Online English Private Lesson", fr: "Cours Particulier d'Anglais en Ligne" },
  "Online İspanyolca Özel Ders": { en: "Online Spanish Private Lesson", fr: "Cours Particulier d'Espagnol en Ligne" },
  "Online İtalyanca Özel Ders": { en: "Online Italian Private Lesson", fr: "Cours Particulier d'Italien en Ligne" },
  "Online Keman Dersi": { en: "Online Violin Lesson", fr: "Cours de Violon en Ligne" },
  "Online Kimya Özel Ders": { en: "Online Chemistry Private Lesson", fr: "Cours Particulier de Chimie en Ligne" },
  "Online Öğrenci Koçu": { en: "Online Student Coach", fr: "Coach Étudiant en Ligne" },
  "Online Pilates Dersi": { en: "Online Pilates Lesson", fr: "Cours de Pilates en Ligne" },
  "Online Piyano Dersi": { en: "Online Piano Lesson", fr: "Cours de Piano en Ligne" },
  "Online Resim Dersi": { en: "Online Art Lesson", fr: "Cours d'Art en Ligne" },
  "Online Rusça Özel Ders": { en: "Online Russian Private Lesson", fr: "Cours Particulier de Russe en Ligne" },
  "Online Şan Dersi": { en: "Online Singing Lesson", fr: "Cours de Chant en Ligne" },
  "Online Satranç Dersi": { en: "Online Chess Lesson", fr: "Cours d'Échecs en Ligne" },
  "Online Yabancılar İçin Türkçe Dersi": { en: "Online Turkish Lesson for Foreigners", fr: "Cours de Turc pour Étrangers en Ligne" },
  "Online Yoga Dersi": { en: "Online Yoga Lesson", fr: "Cours de Yoga en Ligne" },
  "Otizm Özel Ders": { en: "Autism Private Lesson", fr: "Cours Particulier pour Autisme" },
  "Oyun Ablası": { en: "Play Sister", fr: "Sœur de Jeu" },
  "Özel Ders": { en: "Private Lesson", fr: "Cours Particulier" },
  "Piyano Dersi": { en: "Piano Lesson", fr: "Cours de Piano" },
  "Satranç Dersi": { en: "Chess Lesson", fr: "Cours d'Échecs" },
  "Spor / Sanat Dersleri (Piyano, Yüzme vb.)": { en: "Sports / Art Lessons (Piano, Swimming etc.)", fr: "Cours de Sport / Art (Piano, Natation etc.)" },
  "Yüzme Dersi": { en: "Swimming Lesson", fr: "Cours de Natation" },
  "Yoga Dersi": { en: "Yoga Lesson", fr: "Cours de Yoga" },
  
  // ORGANIZASYON
  "Abiye Dikimi": { en: "Evening Dress Tailoring", fr: "Confection de Robe de Soirée" },
  "Açılış Organizasyonu": { en: "Opening Event Organization", fr: "Organisation d'Événement d'Ouverture" },
  "Butik Pasta": { en: "Boutique Cake", fr: "Gâteau Boutique" },
  "Çiçekçi": { en: "Florist", fr: "Fleuriste" },
  "Danscı Kiralama": { en: "Dancer Rental", fr: "Location de Danseur" },
  "Davet Catering": { en: "Party Catering", fr: "Traiteur pour Fête" },
  "Dini Nikah Kıyma": { en: "Religious Marriage Ceremony", fr: "Cérémonie de Mariage Religieux" },
  "DJ": { en: "DJ", fr: "DJ" },
  "Doğum Günü Animatör": { en: "Birthday Animator", fr: "Animateur d'Anniversaire" },
  "Doğum Günü Catering": { en: "Birthday Catering", fr: "Traiteur d'Anniversaire" },
  "Doğum Günü Mekanları": { en: "Birthday Venues", fr: "Lieux d'Anniversaire" },
  "Doğum Günü Pastası": { en: "Birthday Cake", fr: "Gâteau d'Anniversaire" },
  "Düğün Catering": { en: "Wedding Catering", fr: "Traiteur de Mariage" },
  "Düğün Organizasyon": { en: "Wedding Organization", fr: "Organisation de Mariage" },
  "Düğün Orkestrası": { en: "Wedding Orchestra", fr: "Orchestre de Mariage" },
  "Düğün Salonu": { en: "Wedding Hall", fr: "Salle de Mariage" },
  "Evde Nişan Organizasyonu": { en: "Home Engagement Organization", fr: "Organisation de Fiançailles à Domicile" },
  "Evlilik Teklifi Organizasyon": { en: "Marriage Proposal Organization", fr: "Organisation de Demande en Mariage" },
  "Fasıl Ekibi": { en: "Turkish Music Band", fr: "Groupe de Musique Turque" },
  "Gelin Arabası Kiralama": { en: "Bridal Car Rental", fr: "Location de Voiture de Mariée" },
  "Gelin Arabası Süsleme": { en: "Bridal Car Decoration", fr: "Décoration de Voiture de Mariée" },
  "Gelinlik Dikimi": { en: "Wedding Dress Tailoring", fr: "Confection de Robe de Mariée" },
  "Hastane Odası Süsleme": { en: "Hospital Room Decoration", fr: "Décoration de Chambre d'Hôpital" },
  "İmam Nikahı Kıyma": { en: "Imam Marriage Ceremony", fr: "Cérémonie de Mariage par Imam" },
  "Kemancı Kiralama": { en: "Violinist Rental", fr: "Location de Violoniste" },
  "Kokteyl Catering": { en: "Cocktail Catering", fr: "Traiteur Cocktail" },
  "Nişan Mekanları": { en: "Engagement Venues", fr: "Lieux de Fiançailles" },
  "Nişan Organizasyon": { en: "Engagement Organization", fr: "Organisation de Fiançailles" },
  "Nişan Pastası": { en: "Engagement Cake", fr: "Gâteau de Fiançailles" },
  "Palyaço": { en: "Clown", fr: "Clown" },
  "Plastik Masa Sandalye Kiralama": { en: "Plastic Table Chair Rental", fr: "Location de Tables et Chaises en Plastique" },
  "Ses Sistemi Kiralama": { en: "Sound System Rental", fr: "Location de Système Audio" },
  "Tabldot Yemek": { en: "Set Menu Meal", fr: "Repas Menu Fixe" },
  "Yaş Pasta": { en: "Birthday Cake", fr: "Gâteau d'Anniversaire" },
  "Yat Kiralama": { en: "Yacht Rental", fr: "Location de Yacht" },
  
  // DIGER - zaten çoğu var, eksikleri ekleyeceğiz
  "Garson": { en: "Waiter", fr: "Serveur" },
  "Barmen / Bar Görevlisi": { en: "Bartender / Bar Staff", fr: "Barman / Personnel de Bar" },
  "Belboy": { en: "Bellboy", fr: "Groom" },
  "Resepsiyonist": { en: "Receptionist", fr: "Réceptionniste" },
  "Temizlik Görevlisi": { en: "Cleaning Worker", fr: "Agent d'Entretien" },
  "Temizlik Sorumlusu": { en: "Cleaning Supervisor", fr: "Superviseur Nettoyage" },
  "Kasiyer": { en: "Cashier", fr: "Caissier" },
  "Gıda Servis Görevlisi / Tezgâhtar": { en: "Food Service Worker / Cashier", fr: "Employé Service Alimentaire / Caissier" },
  "Restoran Müdürü": { en: "Restaurant Manager", fr: "Gérant de Restaurant" },
  "Otel Müdürü": { en: "Hotel Manager", fr: "Gérant d'Hôtel" },
  "Aşçı": { en: "Cook", fr: "Cuisinier" },
  "Fırıncı": { en: "Baker", fr: "Boulanger" },
  "Güvenlik Görevlisi": { en: "Security Guard", fr: "Agent de Sécurité" },
  "Şoför": { en: "Driver", fr: "Chauffeur" },
  "Günlük Şoför": { en: "Daily Driver", fr: "Chauffeur Quotidien" },
  "Kamyon Şoförü": { en: "Truck Driver", fr: "Chauffeur de Camion" },
  "Depo Görevlisi": { en: "Warehouse Worker", fr: "Ouvrier d'Entrepôt" },
  "İnşaat İşçisi": { en: "Construction Worker", fr: "Ouvrier du Bâtiment" },
  "Hasta / Yaşlı Bakım Görevlisi": { en: "Patient / Elderly Care Worker", fr: "Aide-soignant / Soignant Personnes Âgées" },
  "Hemşire": { en: "Nurse", fr: "Infirmière" },
  "Doktor": { en: "Doctor", fr: "Docteur" },
  "Ebe": { en: "Midwife", fr: "Sage-femme" },
  "Fizyoterapist": { en: "Physiotherapist", fr: "Physiothérapeute" },
  "Kreş / Çocuk Eğitim Görevlisi": { en: "Nursery / Childcare Worker", fr: "Employé Crèche / Garde d'Enfants" },
  "Muhasebeci": { en: "Accountant", fr: "Comptable" },
  "İnsan Kaynakları Uzmanı": { en: "Human Resources Specialist", fr: "Spécialiste Ressources Humaines" },
  "Pazarlama Koordinatörü": { en: "Marketing Coordinator", fr: "Coordinateur Marketing" },
  "Reklam / Pazarlama Uzmanı": { en: "Advertising / Marketing Specialist", fr: "Spécialiste Publicité / Marketing" },
  "Satış Temsilcisi": { en: "Sales Representative", fr: "Représentant Commercial" },
  "Müşteri Hizmetleri Temsilcisi": { en: "Customer Service Representative", fr: "Représentant Service Client" },
  "Tornacı / CNC Operatörü": { en: "Turner / CNC Operator", fr: "Tourneur / Opérateur CNC" },
  "Kaporta Ustası": { en: "Bodywork Specialist", fr: "Spécialiste Carrosserie" },
  "Elektrikçi": { en: "Electrician", fr: "Électricien" },
  "Elektrikçi Yardımcısı": { en: "Electrician's Assistant", fr: "Assistant Électricien" },
  "Klima ve Havalandırma Teknikeri": { en: "HVAC Technician", fr: "Technicien CVC" },
  "Marangoz": { en: "Carpenter", fr: "Menuisier" },
  "Kaynakçı": { en: "Welder", fr: "Soudeur" },
  "Mekanik / Tamirci": { en: "Mechanic / Repairer", fr: "Mécanicien / Réparateur" },
  "Boyacı / Dekoratör": { en: "Painter / Decorator", fr: "Peintre / Décorateur" },
  "Duvarcı / Tuğla Ustası": { en: "Bricklayer / Mason", fr: "Maçon" },
  "Bahçıvan / Peyzaj Görevlisi": { en: "Gardener / Landscape Worker", fr: "Jardinier / Ouvrier Paysagiste" },
  "Kuaför": { en: "Hairdresser", fr: "Coiffeur" },
  "Güzellik Uzmanı": { en: "Beauty Specialist", fr: "Spécialiste Beauté" },
  "Masaj Terapisti": { en: "Massage Therapist", fr: "Massothérapeute" },
  "Grafiker / Grafik Tasarımcı": { en: "Graphic Designer", fr: "Graphiste" },
  "Tasarımcı": { en: "Designer", fr: "Designer" },
  "Moda Tasarımcısı": { en: "Fashion Designer", fr: "Créateur de Mode" },
  "Fotoğrafçı": { en: "Photographer", fr: "Photographe" },
  "Yazılım Geliştirici": { en: "Software Developer", fr: "Développeur Logiciel" },
  "Web Tasarımcısı": { en: "Web Designer", fr: "Designer Web" },
  "Veri Analisti": { en: "Data Analyst", fr: "Analyste de Données" },
  "Bilgi Teknolojileri Destek Uzmanı": { en: "IT Support Specialist", fr: "Spécialiste Support IT" },
  "Freelance Yazılım Projesi": { en: "Freelance Software Project", fr: "Projet Logiciel en Freelance" },
  "Grafik Tasarım İlanı": { en: "Graphic Design Job Posting", fr: "Offre d'Emploi Design Graphique" },
  "Dijital Pazarlama Uzmanı": { en: "Digital Marketing Specialist", fr: "Spécialiste en Marketing Numérique" },
  "İK Danışmanı": { en: "HR Consultant", fr: "Conseiller RH" },
  "Eğitim ve Workshop Eğitmeni": { en: "Training and Workshop Instructor", fr: "Formateur et Animateur d'Atelier" },
  "Kedi Bakımı": { en: "Cat Care", fr: "Soins pour Chats" },
  "Köpek Bakımı": { en: "Dog Care", fr: "Soins pour Chiens" },
  "Pet Bakımı": { en: "Pet Care", fr: "Soins pour Animaux" },
  "Afiş Dağıtımı": { en: "Poster Distribution", fr: "Distribution d'Affiches" },
  "Broşür Dağıtımı": { en: "Brochure Distribution", fr: "Distribution de Brochures" },
  
  // TRANSFER
  "Havaalanı Transferi": { en: "Airport Transfer", fr: "Transfert Aéroport" },
  "VIP Transfer": { en: "VIP Transfer", fr: "Transfert VIP" },
  "Şehir İçi Transfer": { en: "City Transfer", fr: "Transfert Intra-Ville" },
  "Şehirler Arası Transfer": { en: "Intercity Transfer", fr: "Transfert Inter-Villes" },
  "Araç Transferi": { en: "Vehicle Transfer", fr: "Transfert de Véhicule" },
  "Havalimanı Servisi": { en: "Airport Service", fr: "Service Aéroport" },
  "Otogar Transferi": { en: "Bus Station Transfer", fr: "Transfert de Gare Routière" },
  "Otel Transferi": { en: "Hotel Transfer", fr: "Transfert d'Hôtel" },
  "Aylık Şoför": { en: "Monthly Driver", fr: "Chauffeur Mensuel" },
  "Kurumsal Transfer": { en: "Corporate Transfer", fr: "Transfert d'Entreprise" },
  "Etkinlik Transferi": { en: "Event Transfer", fr: "Transfert d'Événement" },
  "Özel Gün Transferi": { en: "Special Day Transfer", fr: "Transfert Jour Spécial" },
};

async function main() {
  // Backend klasöründen başlayarak path'leri oluştur
  const backendDir = __dirname.replace(/src[\/\\]scripts$/, "");
  const categoryDataPath = path.join(
    backendDir,
    "..",
    "frontend",
    "src",
    "pages",
    "categoryServiceData.ts"
  );
  
  const translationsPath = path.join(
    backendDir,
    "..",
    "frontend",
    "src",
    "pages",
    "serviceTranslations.ts"
  );

  if (!fs.existsSync(categoryDataPath)) {
    console.log(`❌ categoryServiceData.ts bulunamadı: ${categoryDataPath}`);
    return;
  }

  if (!fs.existsSync(translationsPath)) {
    console.log(`❌ serviceTranslations.ts bulunamadı: ${translationsPath}`);
    return;
  }

  console.log("🔄 Tüm hizmetlerin çevirileri kontrol ediliyor ve tamamlanıyor...\n");

  // categoryServiceData.ts'den tüm hizmetleri oku
  const categoryDataContent = fs.readFileSync(categoryDataPath, "utf-8");
  const allServices: string[] = [];
  
  // Her kategoriden hizmetleri çıkar
  const categoryMatches = categoryDataContent.matchAll(/items:\s*\[([\s\S]*?)\]/g);
  for (const match of categoryMatches) {
    const itemsContent = match[1];
    const serviceMatches = itemsContent.matchAll(/"([^"]+)"/g);
    for (const serviceMatch of serviceMatches) {
      allServices.push(serviceMatch[1]);
    }
  }

  console.log(`📊 Toplam ${allServices.length} hizmet bulundu\n`);

  // serviceTranslations.ts dosyasını oku
  let translationsContent = fs.readFileSync(translationsPath, "utf-8");
  
  let addedCount = 0;
  let updatedCount = 0;
  let missingServices: string[] = [];

  // Her hizmet için çeviri kontrolü
  for (const serviceName of allServices) {
    const translation = translationMap[serviceName];
    
    if (!translation) {
      missingServices.push(serviceName);
      continue;
    }

    // Hizmetin çevirisi var mı kontrol et
    const servicePattern = new RegExp(`"${serviceName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}":\\s*\\{`, "g");
    const hasTranslation = servicePattern.test(translationsContent);

    if (!hasTranslation) {
      // Çeviri yok, ekle
      const newTranslation = `  "${serviceName}": {
    "en": "${translation.en}", "fr": "${translation.fr}", "it": "${serviceName}", "es": "${serviceName}",
    "ar": "${serviceName}", "fa": "${serviceName}", "zh": "${serviceName}", "ja": "${serviceName}", "hi": "${serviceName}", "he": "${serviceName}",
  },
`;
      
      // Dosyanın sonuna ekle (export const SERVICE_TRANSLATIONS'dan önce)
      const exportIndex = translationsContent.lastIndexOf("};");
      if (exportIndex !== -1) {
        translationsContent = translationsContent.slice(0, exportIndex) + newTranslation + translationsContent.slice(exportIndex);
        addedCount++;
        console.log(`  ✅ Eklendi: ${serviceName}`);
      }
    } else {
      // Çeviri var, güncelle
      const enPattern = new RegExp(`"${serviceName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}":\\s*\\{[^}]*"en":\\s*"([^"]+)"`, "g");
      const match = enPattern.exec(translationsContent);
      
      if (match && match[1] !== translation.en) {
        // İngilizce çeviriyi güncelle
        translationsContent = translationsContent.replace(
          new RegExp(`("${serviceName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}":\\s*\\{[^}]*)"en":\\s*"[^"]+"`, "g"),
          `$1"en": "${translation.en}"`
        );
        
        // Fransızca çeviriyi güncelle
        translationsContent = translationsContent.replace(
          new RegExp(`("${serviceName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}":\\s*\\{[^}]*)"fr":\\s*"[^"]+"`, "g"),
          `$1"fr": "${translation.fr}"`
        );
        
        updatedCount++;
        console.log(`  🔄 Güncellendi: ${serviceName}`);
      }
    }
  }

  // Yedek oluştur
  const backupPath = `${translationsPath}.backup.${Date.now()}`;
  fs.writeFileSync(backupPath, fs.readFileSync(translationsPath, "utf-8"), "utf-8");
  console.log(`\n📦 Yedek oluşturuldu: ${backupPath}`);

  // Dosyayı güncelle
  fs.writeFileSync(translationsPath, translationsContent, "utf-8");

  console.log("\n" + "=".repeat(60));
  console.log("✅ ÇEVİRİLER TAMAMLANDI!");
  console.log("=".repeat(60));
  console.log(`   📊 Toplam hizmet: ${allServices.length}`);
  console.log(`   ✅ Yeni eklenen: ${addedCount}`);
  console.log(`   🔄 Güncellenen: ${updatedCount}`);
  if (missingServices.length > 0) {
    console.log(`   ⚠️  Çevirisi olmayan: ${missingServices.length}`);
    console.log(`   📝 Eksik hizmetler: ${missingServices.slice(0, 10).join(", ")}${missingServices.length > 10 ? "..." : ""}`);
  }
  console.log("=".repeat(60));
}

main().catch(console.error);

