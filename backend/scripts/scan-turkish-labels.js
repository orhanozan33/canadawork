/**
 * Comprehensive Turkish Label Scanner and Translator
 * Scans serviceSchema.modules.ts for ALL Turkish labels and translates them
 */

const fs = require('fs');
const path = require('path');

// Read the file
const filePath = path.join(__dirname, '../src/modules/services/serviceSchema.modules.ts');
let content = fs.readFileSync(filePath, 'utf8');

// Turkish character detection regex
const turkishCharRegex = /[çğıöşüÇĞİÖŞÜ]/;

// Find all label: "..." patterns
const labelRegex = /label:\s*"([^"]+)"/g;
const placeholderRegex = /placeholder:\s*"([^"]+)"/g;

let turkishLabels = [];
let turkishPlaceholders = [];

// Find Turkish labels
let match;
while ((match = labelRegex.exec(content)) !== null) {
    const label = match[1];
    if (turkishCharRegex.test(label)) {
        turkishLabels.push({
            text: label,
            line: content.substring(0, match.index).split('\n').length
        });
    }
}

// Find Turkish placeholders
while ((match = placeholderRegex.exec(content)) !== null) {
    const placeholder = match[1];
    if (turkishCharRegex.test(placeholder)) {
        turkishPlaceholders.push({
            text: placeholder,
            line: content.substring(0, match.index).split('\n').length
        });
    }
}

// Report findings
console.log('🔍 TURKISH LABEL SCAN RESULTS');
console.log('='.repeat(60));
console.log(`📊 Total Turkish labels found: ${turkishLabels.length}`);
console.log(`📊 Total Turkish placeholders found: ${turkishPlaceholders.length}`);
console.log('='.repeat(60));

if (turkishLabels.length > 0) {
    console.log('\n📝 TURKISH LABELS (showing first 50):');
    turkishLabels.slice(0, 50).forEach((item, index) => {
        console.log(`${index + 1}. Line ${item.line}: "${item.text}"`);
    });

    if (turkishLabels.length > 50) {
        console.log(`\n... and ${turkishLabels.length - 50} more labels`);
    }
}

if (turkishPlaceholders.length > 0) {
    console.log('\n📝 TURKISH PLACEHOLDERS:');
    turkishPlaceholders.forEach((item, index) => {
        console.log(`${index + 1}. Line ${item.line}: "${item.text}"`);
    });
}

// Save to file for review
const reportPath = path.join(__dirname, 'turkish-labels-report.json');
fs.writeFileSync(reportPath, JSON.stringify({
    labels: turkishLabels,
    placeholders: turkishPlaceholders,
    summary: {
        totalLabels: turkishLabels.length,
        totalPlaceholders: turkishPlaceholders.length,
        totalItems: turkishLabels.length + turkishPlaceholders.length
    }
}, null, 2), 'utf8');

console.log(`\n💾 Full report saved to: ${reportPath}`);
console.log('\n✅ Scan complete!');
