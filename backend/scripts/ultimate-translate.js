/**
 * ULTIMATE Translation Script - All Dictionaries Combined
 */

const fs = require('fs');
let content = fs.readFileSync(filePath, 'utf8');

let translatedCount = 0;

// Replace all labels
for (const [turkish, english] of Object.entries(ALL_TRANSLATIONS)) {
    const escapedTurkish = turkish.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`label:\\s*"${escapedTurkish}"`, 'g');
    const matches = content.match(pattern);

    if (matches) {
        content = content.replace(pattern, `label: "${english}"`);
        translatedCount += matches.length;
    }
}

// Also replace placeholders
for (const [turkish, english] of Object.entries(ALL_TRANSLATIONS)) {
    const escapedTurkish = turkish.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`placeholder:\\s*"${escapedTurkish}"`, 'g');
    const matches = content.match(pattern);

    if (matches) {
        content = content.replace(pattern, `placeholder: "${english}"`);
        translatedCount += matches.length;
    }
}

// Write result
fs.writeFileSync(filePath, content, 'utf8');

console.log('\n🎉 ULTIMATE TRANSLATION COMPLETE!');
console.log(`✅ Translated: ${translatedCount} items`);
console.log(`📁 File updated: serviceSchema.modules.ts`);
console.log('\n🔄 Now run scan again to check remaining...');
