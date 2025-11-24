/**
 * FINAL COMPLETE Translation - All 4 Dictionaries
 */

const fs = require('fs');
const path = require('path');

// Load all 4 dictionaries
const dict1 = require('./mega-translations.js').MEGA_TRANSLATIONS;
const dict2 = require('./additional-translations.js').ADDITIONAL_TRANSLATIONS;
const dict3 = require('./complete-translations.js').COMPLETE_TRANSLATIONS;
const dict4 = require('./final-128-translations.js').FINAL_128_TRANSLATIONS;

// Combine all
const ALL = { ...dict1, ...dict2, ...dict3, ...dict4 };

console.log(`📚 Loaded ${Object.keys(ALL).length} translations`);

// Read file
const file = path.join(__dirname, '../src/modules/services/serviceSchema.modules.ts');
let text = fs.readFileSync(file, 'utf8');

let count = 0;

// Replace labels
for (const [tr, en] of Object.entries(ALL)) {
    const escaped = tr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`label:\\s*"${escaped}"`, 'g');
    if (text.match(regex)) {
        text = text.replace(regex, `label: "${en}"`);
        count++;
    }
}

// Replace placeholders
for (const [tr, en] of Object.entries(ALL)) {
    const escaped = tr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`placeholder:\\s*"${escaped}"`, 'g');
    if (text.match(regex)) {
        text = text.replace(regex, `placeholder: "${en}"`);
        count++;
    }
}

// Save
fs.writeFileSync(file, text, 'utf8');

console.log(`✅ Translated ${count} items`);
console.log('🎉 DONE!');
