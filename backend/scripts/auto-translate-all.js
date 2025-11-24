/**
 * Automatic Mass Translation Script
 * Translates all Turkish labels in serviceSchema.modules.ts
 */

const fs = require('fs');
const path = require('path');
const { MEGA_TRANSLATIONS } = require('./mega-translations.js');

// Normalize Turkish characters for matching
function normalizeTurkish(text) {
    return text
        .replace(/ı/g, 'i')
        .replace(/İ/g, 'I')
        .replace(/ğ/g, 'g')
        .replace(/Ğ/g, 'G')
        .replace(/ü/g, 'u')
        .replace(/Ü/g, 'U')
        .replace(/ş/g, 's')
        .replace(/Ş/g, 'S')
        .replace(/ö/g, 'o')
        .replace(/Ö/g, 'O')
        .replace(/ç/g, 'c')
        .replace(/Ç/g, 'C');
}

// Create normalized lookup
const normalizedLookup = {};
for (const [turkish, english] of Object.entries(MEGA_TRANSLATIONS)) {
    const normalized = normalizeTurkish(turkish).toLowerCase();
    normalizedLookup[normalized] = english;
}

// Read file
const filePath = path.join(__dirname, '../src/modules/services/serviceSchema.modules.ts');
let content = fs.readFileSync(filePath, 'utf8');

let translatedCount = 0;
let untranslatedLabels = [];
let translationLog = [];

// Find and replace labels
const labelRegex = /label:\s*"([^"]+)"/g;
let match;
const replacements = [];

while ((match = labelRegex.exec(content)) !== null) {
    const originalLabel = match[1];
    const normalizedLabel = normalizeTurkish(originalLabel).toLowerCase();

    // Check if translation exists
    if (normalizedLookup[normalizedLabel]) {
        const englishLabel = normalizedLookup[normalizedLabel];
        replacements.push({
            original: `label: "${originalLabel}"`,
            replacement: `label: "${englishLabel}"`,
            turkish: originalLabel,
            english: englishLabel
        });
    } else {
        // Check if it contains Turkish characters
        if (/[çğıöşüÇĞİÖŞÜ]/.test(originalLabel)) {
            untranslatedLabels.push(originalLabel);
        }
    }
}

// Apply replacements
for (const rep of replacements) {
    content = content.replace(new RegExp(rep.original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), rep.replacement);
    translatedCount++;
    translationLog.push(`"${rep.turkish}" → "${rep.english}"`);
}

// Write translated file
const outputPath = path.join(__dirname, '../src/modules/services/serviceSchema.modules.ts.translated');
fs.writeFileSync(outputPath, content, 'utf8');

// Generate report
console.log('🎉 AUTOMATIC TRANSLATION COMPLETE!');
console.log('='.repeat(60));
console.log(`✅ Successfully translated: ${translatedCount} labels`);
console.log(`❌ Untranslated (need manual): ${untranslatedLabels.length} labels`);
console.log('='.repeat(60));

if (untranslatedLabels.length > 0) {
    console.log('\n📝 UNTRANSLATED LABELS (need your input):');
    const uniqueUntranslated = [...new Set(untranslatedLabels)];
    uniqueUntranslated.slice(0, 50).forEach((label, index) => {
        console.log(`${index + 1}. "${label}"`);
    });

    if (uniqueUntranslated.length > 50) {
        console.log(`\n... and ${uniqueUntranslated.length - 50} more`);
    }

    // Save untranslated to file
    fs.writeFileSync(
        path.join(__dirname, 'untranslated-labels.json'),
        JSON.stringify(uniqueUntranslated, null, 2),
        'utf8'
    );
}

console.log(`\n💾 Translated file saved to: ${outputPath}`);
console.log('\n⚠️  NEXT STEPS:');
console.log('1. Review untranslated-labels.json');
console.log('2. Provide Turkish corrections for untranslated labels');
console.log('3. Run script again with updated dictionary');
console.log('4. Replace original file with translated version');
