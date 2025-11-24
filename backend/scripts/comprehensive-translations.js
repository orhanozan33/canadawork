/**
 * Enhanced Turkish to English Translation Dictionary
 * Auto-generated from scan + manual additions
 */

const COMPREHENSIVE_TRANSLATIONS = {
    // === ALREADY TRANSLATED (from previous work) ===
    "Genişlik (cm)": "Width (cm)",
    "Yükseklik (cm)": "Height (cm)",
    "Cam türü": "Glass Type",
    "Şeffaf": "Clear",
    "Füme": "Smoked",
    "Kumlu": "Frosted",
    "Bombeli": "Curved",

    // === COMMON TURKISH WORDS ===
    "Açılmıyor": "Won't Open",
    "Yavaş çalışma": "Slow Operation",
    "Hata / mavi ekran": "Error / Blue Screen",
    "Sıvı teması": "Liquid Contact",
    "Şarj / batarya": "Charge / Battery",
    "Veri kurtarma": "Data Recovery",
    "Donanım yükseltme": "Hardware Upgrade",
    "Veri önem derecesi": "Data Importance Level",
    "Çok önemli (yedek yok)": "Very Important (No Backup)",
    "Önemli": "Important",
    "Normal": "Normal",
    "Hayır, alınabilir": "No, Can Be Purchased",
    "Ahşap kapı": "Wooden Door",
    "Çelik kapı": "Steel Door",
    "Tamir / ayar": "Repair / Adjustment",
    "Kilit değişimi": "Lock Replacement",
    "Cam değişimi": "Glass Replacement",
    "Acil kapı açma": "Emergency Door Opening",
    "Menfez açma": "Vent Opening",
    "Bugün": "Today",
    "Hafta içi": "Weekdays",
    "Esnek": "Flexible",
    "Dış giriş / güvenlik kapısı mı?": "Exterior / Security Door?",
    "Ölçüler, mevcut kilit tipi, cam kalınlığı...": "Dimensions, current lock type, glass thickness...",
    "Güvenlik / Alarm / Kamera": "Security / Alarm / Camera",
    "Sistem Türü": "System Type",

    // === NEED USER INPUT FOR THESE ===
    // Will be populated after user provides correct Turkish
};

// Function to check if a translation exists
function hasTranslation(turkishText) {
    return COMPREHENSIVE_TRANSLATIONS[turkishText] !== undefined;
}

// Function to get translation or mark as needing manual input
function getTranslation(turkishText) {
    if (hasTranslation(turkishText)) {
        return COMPREHENSIVE_TRANSLATIONS[turkishText];
    }
    return `[NEEDS_TRANSLATION: ${turkishText}]`;
}

module.exports = {
    COMPREHENSIVE_TRANSLATIONS,
    hasTranslation,
    getTranslation
};
