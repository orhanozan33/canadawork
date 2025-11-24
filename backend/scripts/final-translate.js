/**
 * FINAL Auto-Translate Script - Uses Combined Dictionary
 */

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

// Read file
const filePath = path.join(__dirname, '../src/modules/services/serviceSchema.modules.ts');
let content = fs.readFileSync(filePath, 'utf8');

let translatedCount = 0;
let skippedCount = 0;

// Replace all labels
for (const [turkish, english] of Object.entries(ALL_TRANSLATIONS)) {
    const pattern = new RegExp(`label:\\s*"${turkish.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g');
    const matches = content.match(pattern);

    if (matches) {
        content = content.replace(pattern, `label: "${english}"`);
        translatedCount += matches.length;
        console.log(`✓ "${turkish}" → "${english}" (${matches.length}x)`);
    }
}

// Write result
fs.writeFileSync(filePath, content, 'utf8');

console.log('\n🎉 TRANSLATION COMPLETE!');
console.log(`✅ Translated: ${translatedCount} labels`);
console.log(`📁 File updated: serviceSchema.modules.ts`);
