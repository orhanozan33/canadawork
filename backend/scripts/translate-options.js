/**
 * Option Values Translation Script
 * Translates option labels (not just field labels)
 */

const fs = require('fs');
const path = require('path');

// Option value translations
const OPTION_TRANSLATIONS = {
    // Project scope
    "Proje Kapsamı": "Project Scope",
    "İc Mekan": "Interior",
    "Dış Cephe": "Exterior Facade",
    "Peyzaj": "Landscape",
    "Tum Bina": "Entire Building",

    // Delivery format
    "Teslim Formatı": "Delivery Format",
    "3D Render": "3D Render",
    "Kat Planı": "Floor Plan",
    "360° Panorama": "360° Panorama",
    "Animasyon": "Animation",
    "Teknik Cizim": "Technical Drawing",

    // Software
    "Tercih Edilen Yazılım": "Preferred Software",

    // All other Turkish option labels
    "Proje Disiplinleri": "Project Disciplines",
    "Mimari": "Architectural",
    "Statik": "Structural",
    "Elektrik": "Electrical",
    "Mekanik": "Mechanical",
};

const file = path.join(__dirname, '../src/modules/services/serviceSchema.modules.ts');
let text = fs.readFileSync(file, 'utf8');

let count = 0;

// Replace option labels (inside options array)
for (const [tr, en] of Object.entries(OPTION_TRANSLATIONS)) {
    // Match: { value: "...", label: "Turkish" }
    const escaped = tr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(\\{[^}]*value:[^,}]+,\\s*label:\\s*)"${escaped}"`, 'g');

    const matches = text.match(regex);
    if (matches) {
        text = text.replace(regex, `$1"${en}"`);
        count += matches.length;
        console.log(`✓ Option: "${tr}" → "${en}" (${matches.length}x)`);
    }
}

fs.writeFileSync(file, text, 'utf8');

console.log(`\n✅ Translated ${count} option labels`);
console.log('🎉 DONE!');
