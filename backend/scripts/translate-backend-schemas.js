/**
 * Automated Translation Script for Backend Turkish Content
 * Translates all Turkish labels in serviceSchema files to English
 */

const fs = require('fs');
const path = require('path');
const { TRANSLATIONS } = require('./translation-dictionary.js');

// Normalize Turkish characters to ASCII for matching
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

// Create a normalized lookup map
const normalizedTranslations = {};
for (const [turkish, english] of Object.entries(TRANSLATIONS)) {
    const normalized = normalizeTurkish(turkish);
    normalizedTranslations[normalized.toLowerCase()] = {
        original: turkish,
        english: english,
        normalized: normalized
    };
}

function translateFile(filePath, outputPath) {
    console.log(`\n📖 Reading: ${path.basename(filePath)}`);
    let content = fs.readFileSync(filePath, 'utf8');
    let translationCount = 0;
    const translations = [];

    // Find all label: "..." patterns
    const labelRegex = /label:\s*"([^"]+)"/g;
    let match;

    while ((match = labelRegex.exec(content)) !== null) {
        const originalLabel = match[1];
        const normalizedLabel = normalizeTurkish(originalLabel).toLowerCase();

        // Check if we have a translation
        if (normalizedTranslations[normalizedLabel]) {
            const translation = normalizedTranslations[normalizedLabel];
            const englishLabel = translation.english;

            // Replace in content (exact match)
            const searchPattern = `label: "${originalLabel}"`;
            const replacement = `label: "${englishLabel}"`;

            if (content.includes(searchPattern)) {
                content = content.replace(new RegExp(searchPattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), replacement);
                translationCount++;
                translations.push({
                    turkish: originalLabel,
                    english: englishLabel
                });
            }
        }
    }

    // Write the translated content
    fs.writeFileSync(outputPath, content, 'utf8');

    console.log(`✅ Translated ${translationCount} labels`);

    // Show sample translations
    if (translations.length > 0) {
        console.log(`\n📝 Sample translations:`);
        translations.slice(0, 10).forEach(t => {
            console.log(`   "${t.turkish}" → "${t.english}"`);
        });
        if (translations.length > 10) {
            console.log(`   ... and ${translations.length - 10} more`);
        }
    }

    return { translationCount, translations };
}

// Main execution
console.log('🚀 Starting automated translation...\n');
console.log(`📚 Dictionary size: ${Object.keys(TRANSLATIONS).length} translations`);

const backendDir = path.join(__dirname, '../src/modules/services');

// Translate serviceSchema.modules.ts
const modulesFile = path.join(backendDir, 'serviceSchema.modules.ts');
const modulesOutput = path.join(backendDir, 'serviceSchema.modules.ts.new');
const modulesResult = translateFile(modulesFile, modulesOutput);

// Translate serviceSchema.data.ts
const dataFile = path.join(backendDir, 'serviceSchema.data.ts');
const dataOutput = path.join(backendDir, 'serviceSchema.data.ts.new');
const dataResult = translateFile(dataFile, dataOutput);

// Summary
console.log('\n' + '='.repeat(60));
console.log('📊 TRANSLATION SUMMARY');
console.log('='.repeat(60));
console.log(`serviceSchema.modules.ts: ${modulesResult.translationCount} labels translated`);
console.log(`serviceSchema.data.ts: ${dataResult.translationCount} labels translated`);
console.log(`Total: ${modulesResult.translationCount + dataResult.translationCount} labels translated`);
console.log('='.repeat(60));

console.log('\n✅ Translation complete!');
console.log('\n📁 Output files created:');
console.log(`   - ${modulesOutput}`);
console.log(`   - ${dataOutput}`);
console.log('\n⚠️  NEXT STEPS:');
console.log('   1. Review the .new files to verify translations');
console.log('   2. If correct, rename them to replace the original files:');
console.log(`      mv ${modulesOutput} ${modulesFile}`);
console.log(`      mv ${dataOutput} ${dataFile}`);
console.log('   3. Test the application to ensure forms display correctly');
