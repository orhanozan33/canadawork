import fs from "fs";
import path from "path";

/**
 * Tüm hizmet çevirilerini tarayıp eksik/hatalı İngilizce ve Fransızca çevirileri düzeltir
 */

// Türkçe karakterleri İngilizce'ye çeviren mapping
const turkishToEnglish: Record<string, string> = {
  "ı": "i",
  "İ": "I",
  "ğ": "g",
  "Ğ": "G",
  "ü": "u",
  "Ü": "U",
  "ş": "s",
  "Ş": "S",
  "ö": "o",
  "Ö": "O",
  "ç": "c",
  "Ç": "C",
};

// Basit çeviri mapping'i (yaygın hizmetler için)
const commonTranslations: Record<string, { en: string; fr: string }> = {
  "Ağaç Budama": { en: "Tree Pruning", fr: "Taille d'Arbres" },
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
  "Bahçe Bakımı": { en: "Garden Maintenance", fr: "Entretien de Jardin" },
  "Bahçe Çapalama": { en: "Garden Hoeing", fr: "Binage de Jardin" },
  "Bahçe Çiti": { en: "Garden Fence", fr: "Clôture de Jardin" },
  "Bahçe Çit Teli": { en: "Garden Fence Wire", fr: "Fil de Clôture de Jardin" },
  "Bahçe Düzenleme": { en: "Garden Arrangement", fr: "Aménagement de Jardin" },
  "Bahçe Peyzaj": { en: "Garden Landscaping", fr: "Paysagisme de Jardin" },
  "Bahçıvan": { en: "Gardener", fr: "Jardinier" },
  "Banyo Fayans Döşeme": { en: "Bathroom Tile Installation", fr: "Pose de Carrelage de Salle de Bain" },
  "Beton Bahçe Duvarı": { en: "Concrete Garden Wall", fr: "Mur de Jardin en Béton" },
  "Beton Döküm": { en: "Concrete Pouring", fr: "Coulée de Béton" },
  "Bina Güçlendirme": { en: "Building Reinforcement", fr: "Renforcement de Bâtiment" },
  "Çatı Oluk Temizleme": { en: "Gutter Cleaning", fr: "Nettoyage de Gouttières" },
  "Çatı Su Yalıtımı": { en: "Roof Waterproofing", fr: "Étanchéité de Toit" },
  "Çatı Tamiri": { en: "Roof Repair", fr: "Réparation de Toit" },
  "Çatı Ustası": { en: "Roofer", fr: "Couvreur" },
  "Çelik Çatı": { en: "Steel Roof", fr: "Toit en Acier" },
  "Çelik Kapı": { en: "Steel Door", fr: "Porte en Acier" },
  "Daire Su Tesisatı Döşeme": { en: "Apartment Plumbing Installation", fr: "Installation de Plomberie d'Appartement" },
  "Demir Doğrama": { en: "Iron Framing", fr: "Menuiserie Métallique" },
  "Demir Merdiven Yapımı": { en: "Iron Stair Construction", fr: "Construction d'Escalier en Fer" },
  "Desenli Bahçe Duvarı": { en: "Patterned Garden Wall", fr: "Mur de Jardin à Motif" },
  "Duvar Kağıdı Döşeme": { en: "Wallpaper Installation", fr: "Pose de Papier Peint" },
  "Duvar Örme": { en: "Wall Masonry", fr: "Maçonnerie de Mur" },
  "Duşakabin": { en: "Shower Cabin", fr: "Cabine de Douche" },
  "Duşakabin Camı": { en: "Shower Cabin Glass", fr: "Verre de Cabine de Douche" },
  "Duşakabin Montajı": { en: "Shower Cabin Installation", fr: "Installation de Cabine de Douche" },
  "Ferforje Balkon Korkuluğu": { en: "Wrought Iron Balcony Railing", fr: "Garde-Corps de Balcon en Fer Forgé" },
  "Ferforje Merdiven Korkuluğu": { en: "Wrought Iron Stair Railing", fr: "Garde-Corps d'Escalier en Fer Forgé" },
  "Fayans Ustası": { en: "Tile Installer", fr: "Carreleur" },
  "Ferforje Kapı": { en: "Wrought Iron Door", fr: "Porte en Fer Forgé" },
  "Gölgelik Yapımı": { en: "Awning Construction", fr: "Construction d'Auvent" },
  "Hazır Beton": { en: "Ready-Mix Concrete", fr: "Béton Prêt à l'Emploi" },
  "Katlanır Cam Balkon": { en: "Folding Glass Balcony", fr: "Balcon Vitré Pliant" },
  "Köşe Süpürgelik": { en: "Corner Baseboard", fr: "Plinthe d'Angle" },
  "Kule Vinç Kiralama": { en: "Tower Crane Rental", fr: "Location de Grue à Tour" },
  "Küvet Montaj": { en: "Bathtub Installation", fr: "Installation de Baignoire" },
  "Mezar Yapımı": { en: "Grave Construction", fr: "Construction de Tombe" },
  "Mutfak Dolabı Boyama": { en: "Kitchen Cabinet Painting", fr: "Peinture de Meuble de Cuisine" },
  "Mutfak Dolabı Kapak Değişimi": { en: "Kitchen Cabinet Door Replacement", fr: "Remplacement de Portes de Meuble de Cuisine" },
  "Mutfak Dolabı Yapımı": { en: "Kitchen Cabinet Construction", fr: "Construction de Meuble de Cuisine" },
  "Mutfak Fayans Döşeme": { en: "Kitchen Tile Installation", fr: "Pose de Carrelage de Cuisine" },
  "Mutfak Yapımı": { en: "Kitchen Construction", fr: "Construction de Cuisine" },
  "Parke Döşeme": { en: "Parquet Installation", fr: "Pose de Parquet" },
  "Peyzaj Mimarı": { en: "Landscape Architect", fr: "Architecte Paysagiste" },
  "Proje Çizim": { en: "Project Drawing", fr: "Dessin de Projet" },
  "Seramik Ustası": { en: "Ceramic Installer", fr: "Carreleur Céramique" },
  "Sıva Ustası": { en: "Plasterer", fr: "Plâtrier" },
  "Şömine Yapımı": { en: "Fireplace Construction", fr: "Construction de Cheminée" },
  "Yalıtım": { en: "Insulation", fr: "Isolation" },
  "Yer Fayans Döşeme": { en: "Floor Tile Installation", fr: "Pose de Carrelage de Sol" },
  "Zemin Etüdü": { en: "Soil Survey", fr: "Étude de Sol" },
  "Zemin Onarım": { en: "Floor Repair", fr: "Réparation de Sol" },
  "Danscı Kiralama": { en: "Dancer Rental", fr: "Location de Danseur" },
  "Dini Nikah Kıyma": { en: "Religious Marriage Ceremony", fr: "Cérémonie de Mariage Religieux" },
  "Doğum Günü Animatör": { en: "Birthday Animator", fr: "Animateur d'Anniversaire" },
  "Doğum Günü Catering": { en: "Birthday Catering", fr: "Traiteur d'Anniversaire" },
  "Doğum Günü Mekanları": { en: "Birthday Venues", fr: "Lieux d'Anniversaire" },
  "Doğum Günü Pastası": { en: "Birthday Cake", fr: "Gâteau d'Anniversaire" },
  "Düğün Catering": { en: "Wedding Catering", fr: "Traiteur de Mariage" },
  "Düğün Orkestrası": { en: "Wedding Orchestra", fr: "Orchestre de Mariage" },
  "Düğün Salonu": { en: "Wedding Hall", fr: "Salle de Mariage" },
  "Fasıl Ekibi": { en: "Turkish Music Band", fr: "Groupe de Musique Turque" },
  "Gelin Arabası Kiralama": { en: "Bridal Car Rental", fr: "Location de Voiture de Mariée" },
  "Gelin Arabası Süsleme": { en: "Bridal Car Decoration", fr: "Décoration de Voiture de Mariée" },
  "Hastane Odası Süsleme": { en: "Hospital Room Decoration", fr: "Décoration de Chambre d'Hôpital" },
  "Kemancı Kiralama": { en: "Violinist Rental", fr: "Location de Violoniste" },
  "Nişan Mekanları": { en: "Engagement Venues", fr: "Lieux de Fiançailles" },
  "Nişan Pastası": { en: "Engagement Cake", fr: "Gâteau de Fiançailles" },
  "Oyun Ablası": { en: "Play Sister", fr: "Sœur de Jeu" },
  "Palyaço": { en: "Clown", fr: "Clown" },
  "Plastik Masa Sandalye Kiralama": { en: "Plastic Table Chair Rental", fr: "Location de Tables et Chaises en Plastique" },
  "Ses Sistemi Kiralama": { en: "Sound System Rental", fr: "Location de Système Audio" },
  "Tabldot Yemek": { en: "Set Menu Meal", fr: "Repas Menu Fixe" },
  "Yaş Pasta": { en: "Birthday Cake", fr: "Gâteau d'Anniversaire" },
  "Yat Kiralama": { en: "Yacht Rental", fr: "Location de Yacht" },
};

function fixTranslation(text: string, targetLang: "en" | "fr"): string {
  // Önce common translations'da var mı kontrol et
  if (commonTranslations[text]?.[targetLang]) {
    return commonTranslations[text][targetLang];
  }

  // Eğer İngilizce çeviriyorsa ve Türkçe karakter içeriyorsa, basit bir çeviri yap
  if (targetLang === "en") {
    let result = text;
    for (const [turkish, english] of Object.entries(turkishToEnglish)) {
      result = result.replace(new RegExp(turkish, "g"), english);
    }
    // Eğer hala Türkçe karakter varsa, kelime kelime çevir
    if (/[ığüşöçİĞÜŞÖÇ]/.test(result)) {
      // Basit kelime çevirileri
      const wordMap: Record<string, string> = {
        "Yapımı": "Construction",
        "Yapimi": "Construction",
        "Döşeme": "Installation",
        "Doseme": "Installation",
        "Temizliği": "Cleaning",
        "Temizleme": "Cleaning",
        "Kiralama": "Rental",
        "Ustası": "Specialist",
        "Ustasi": "Specialist",
        "Bakımı": "Care",
        "Bakimi": "Care",
        "Yardımcısı": "Assistant",
        "Yardimcisi": "Assistant",
        "Görevlisi": "Worker",
        "Gorevlisi": "Worker",
        "Uzmanı": "Specialist",
        "Uzmani": "Specialist",
        "Temsilcisi": "Representative",
        "Operatörü": "Operator",
        "Operatoru": "Operator",
        "Koordinatörü": "Coordinator",
        "Koordinatoru": "Coordinator",
        "Müdürü": "Manager",
        "Muduru": "Manager",
        "Öğretmeni": "Teacher",
        "Ogretmeni": "Teacher",
        "Şoförü": "Driver",
        "Soforu": "Driver",
        "Şoför": "Driver",
        "Sofor": "Driver",
      };

      for (const [turkish, english] of Object.entries(wordMap)) {
        result = result.replace(new RegExp(turkish, "gi"), english);
      }
    }
    return result;
  }

  // Fransızca için basit çeviri
  if (targetLang === "fr") {
    // Önce common translations'da var mı kontrol et
    if (commonTranslations[text]?.fr) {
      return commonTranslations[text].fr;
    }
    // Basit çeviri yapılabilir ama şimdilik Türkçe bırak
    return text;
  }

  return text;
}

async function main() {
  const translationsPath = path.join(
    process.cwd(),
    "..",
    "frontend",
    "src",
    "pages",
    "serviceTranslations.ts"
  );

  if (!fs.existsSync(translationsPath)) {
    console.log(`❌ serviceTranslations.ts bulunamadı: ${translationsPath}`);
    return;
  }

  console.log("🔄 Tüm çeviriler taranıyor ve düzeltiliyor...\n");

  let fileContent = fs.readFileSync(translationsPath, "utf-8");
  let fixedCount = 0;

  // Her bir çeviri entry'sini bul ve düzelt
  const entryPattern = /"([^"]+)":\s*\{([^}]+)\}/g;
  let match;

  while ((match = entryPattern.exec(fileContent)) !== null) {
    const serviceName = match[1];
    const translationsBlock = match[2];
    let updatedBlock = translationsBlock;

    // İngilizce çeviriyi kontrol et
    const enPattern = /"en":\s*"([^"]+)"/;
    const enMatch = translationsBlock.match(enPattern);
    if (enMatch) {
      const currentEn = enMatch[1];
      // Türkçe karakter içeriyorsa düzelt
      if (/[ığüşöçİĞÜŞÖÇ]/.test(currentEn)) {
        const fixedEn = fixTranslation(serviceName, "en");
        updatedBlock = updatedBlock.replace(enPattern, `"en": "${fixedEn}"`);
        fixedCount++;
        console.log(`  ✅ ${serviceName}: "${currentEn}" → "${fixedEn}"`);
      }
    }

    // Fransızca çeviriyi kontrol et
    const frPattern = /"fr":\s*"([^"]+)"/;
    const frMatch = translationsBlock.match(frPattern);
    if (frMatch) {
      const currentFr = frMatch[1];
      // Türkçe karakter içeriyorsa ve common translations'da varsa düzelt
      if (/[ığüşöçİĞÜŞÖÇ]/.test(currentFr) && commonTranslations[serviceName]?.fr) {
        const fixedFr = commonTranslations[serviceName].fr;
        updatedBlock = updatedBlock.replace(frPattern, `"fr": "${fixedFr}"`);
        fixedCount++;
        console.log(`  ✅ ${serviceName} (FR): "${currentFr}" → "${fixedFr}"`);
      }
    }

    // Güncellenmiş bloğu dosyaya yaz
    if (updatedBlock !== translationsBlock) {
      const fullEntry = `"${serviceName}": {${updatedBlock}}`;
      const oldFullEntry = `"${serviceName}": {${translationsBlock}}`;
      fileContent = fileContent.replace(oldFullEntry, fullEntry);
    }
  }

  // Yedek oluştur
  const backupPath = `${translationsPath}.backup.${Date.now()}`;
  fs.writeFileSync(backupPath, fs.readFileSync(translationsPath, "utf-8"), "utf-8");
  console.log(`\n📦 Yedek oluşturuldu: ${backupPath}`);

  // Dosyayı güncelle
  fs.writeFileSync(translationsPath, fileContent, "utf-8");

  console.log("\n" + "=".repeat(60));
  console.log("✅ ÇEVİRİLER DÜZELTİLDİ!");
  console.log("=".repeat(60));
  console.log(`   📊 Toplam düzeltilen: ${fixedCount}`);
  console.log("=".repeat(60));
}

main().catch(console.error);

