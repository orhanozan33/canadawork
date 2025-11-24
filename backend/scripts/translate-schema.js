/**
 * Script to translate all Turkish strings in serviceSchema.modules.ts to English
 * This will create a translated version of the file
 */

const fs = require('fs');
const path = require('path');

// Translation mappings for common Turkish words/phrases
const TRANSLATIONS = {
    // Common words
    "Tasarım": "Design",
    "Proje": "Project",
    "Türü": "Type",
    "Alan": "Area",
    "Mevcut": "Current",
    "Plan": "Plan",
    "Teslim": "Delivery",
    "Kapsam": "Scope",
    "Render": "Render",
    "Seviyesi": "Level",
    "Görsel": "Visual",
    "Adedi": "Count",
    "Revizyon": "Revision",
    "Malzeme": "Material",
    "Ürün": "Product",
    "Seçimi": "Selection",
    "Süresi": "Duration",
    "Hedefi": "Target",
    "Yeni": "New",
    "Yapı": "Building",
    "Ana": "Main",
    "Konstrüksiyon": "Construction",
    "Tipi": "Type",
    "Kat": "Floor",
    "Sayısı": "Count",
    "Toplam": "Total",
    "Proje Disiplinleri": "Project Disciplines",
    "Mimari": "Architectural",
    "Statik": "Structural",
    "Elektrik": "Electrical",
    "Mekanik": "Mechanical",
    "Ruhsat": "Permit",
    "Zemin": "Ground",
    "Etüdü": "Survey",
    "Temel": "Foundation",
    "Çatı": "Roof",
    "Dış Cephe": "Exterior Facade",
    "Şantiye": "Construction Site",
    "Erişim": "Access",
    "Bina": "Building",
    "Güçlendirme": "Strengthening",
    "Yaşı": "Age",
    "Rapor": "Report",
    "Yöntem": "Method",
    "Tercihi": "Preference",
    "Kullanım": "Usage",
    "Devam": "Continue",
    "İzin": "Permission",

    // Specific phrases
    "Konut": "Residential",
    "Ticari": "Commercial",
    "Diğer": "Other",
    "Hafta içi": "Weekdays",
    "Hafta sonu": "Weekend",
    "Acil (48 saat)": "Urgent (48 hours)",
    "3-7 gün": "3-7 days",
    "2-4 hafta": "2-4 weeks",
    "Esnek": "Flexible",
    "Nakit": "Cash",
    "Havale/EFT": "Wire Transfer/EFT",
    "Kredi kartı": "Credit Card",
    "Faturalı": "Invoiced",
    "Salon": "Living Room",
    "Mutfak": "Kitchen",
    "Banyo": "Bathroom",
    "WC": "WC",
    "Yatak Odası": "Bedroom",
    "Çocuk Odası": "Children's Room",
    "Hol/Koridor": "Hall/Corridor",
    "Balkon/Teras": "Balcony/Terrace",
    "Boya": "Paint",
    "Alçıpan/Bölme": "Drywall/Partition",
    "Asma Tavan": "Suspended Ceiling",
    "Zemin Kaplama": "Floor Covering",
    "Kapı/Pencere": "Door/Window",
    "Elektrik/Mekanik": "Electrical/Mechanical",
    "Yalıtım": "Insulation",
    "Var": "Available",
    "Yok": "Not Available",
    "Emin değilim": "Not Sure",
    "Yok, ölçüm gerekli": "No, measurement needed",
    "3D model": "3D Model",
    "2D plan": "2D Plan",
    "Sunum dosyası": "Presentation File",
    "Animasyon": "Animation",
    "Konsept": "Concept",
    "Orta": "Medium",
    "Fotogerçekçi": "Photorealistic",
    "Sınırsız": "Unlimited",
    "Müşteri sağlar": "Client Provides",
    "Tasarımcı önerir": "Designer Recommends",
    "1 hafta": "1 Week",
    "2-3 hafta": "2-3 Weeks",
    "1 ay+": "1 Month+",
    "Ahşap": "Wood",
    "Betonarme": "Reinforced Concrete",
    "Çelik": "Steel",
    "Prefabrik": "Prefabricated",
    "Bungalov": "Bungalow",
    "Prefabrik Ofis": "Prefabricated Office",
    "Anahtar teslim": "Turnkey",
    "Kaba inşaat": "Rough Construction",
    "İnce işler dahil": "Finishing Works Included",
    "DWG/PDF var": "DWG/PDF Available",
    "Müstakil": "Detached",
    "Kazıklı": "Piled",
    "Beşik": "Gable",
    "Kırma": "Hip",
    "Teras": "Flat",
    "Mantolama": "Cladding",
    "Kompozit": "Composite",
    "Tuğla": "Brick",
    "Cam": "Glass",
    "Vinç girer": "Crane Access",
    "Dar sokak": "Narrow Street",
    "Elektrik/Su var": "Electricity/Water Available",
    "Mağaza": "Store",
    "Kafe/Restoran": "Cafe/Restaurant",
    "Otel": "Hotel",
    "Villa": "Villa",
    "Ofis": "Office",
};

// Read the file
const filePath = path.join(__dirname, '../src/modules/services/serviceSchema.modules.ts');
let content = fs.readFileSync(filePath, 'utf8');

// Count translations
let translationCount = 0;

// Replace Turkish strings in labels
for (const [turkish, english] of Object.entries(TRANSLATIONS)) {
    const regex = new RegExp(`label:\\s*"${turkish.replace(/[.*+?^${}()|[\]\\\\]/g, '\\\\$&')}"`, 'g');
    const matches = content.match(regex);
    if (matches) {
        translationCount += matches.length;
        content = content.replace(regex, `label: "${english}"`);
    }
}

// Write the translated content
const outputPath = path.join(__dirname, '../src/modules/services/serviceSchema.modules.translated.ts');
fs.writeFileSync(outputPath, content, 'utf8');

console.log(`✅ Translation complete!`);
console.log(`📝 Translated ${translationCount} strings`);
console.log(`💾 Output: ${outputPath}`);
console.log(`\n⚠️  Please review the translated file and replace the original if correct.`);
