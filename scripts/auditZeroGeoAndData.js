import fs from 'fs';
import path from 'path';

console.log('========================================================================');
console.log('             MED.HELP DATA & ZERO-GEO COMPLIANCE AUDIT                  ');
console.log('========================================================================\n');

let pass = true;

// 1. Doctors JSON Verification
const doctorsPath = path.resolve('backend/data/doctors.json');
if (!fs.existsSync(doctorsPath)) {
  console.error('[FAIL] doctors.json not found!');
  process.exit(1);
}

const doctors = JSON.parse(fs.readFileSync(doctorsPath, 'utf8'));
console.log(`[CHECK 1] Total Doctors Count: ${doctors.length} (Expected: 15)`);
if (doctors.length === 15) {
  console.log('  -> PASS');
} else {
  console.error('  -> FAIL');
  pass = false;
}

// 2. Specialities distribution
const requiredSpecs = [
  'General physician',
  'Gynecologist',
  'Dermatologist',
  'Pediatricians',
  'Neurologist',
  'Gastroenterologist'
];
const specCounts = {};
doctors.forEach(d => {
  specCounts[d.speciality] = (specCounts[d.speciality] || 0) + 1;
});

console.log('\n[CHECK 2] Speciality Distribution:');
requiredSpecs.forEach(spec => {
  const count = specCounts[spec] || 0;
  const ok = count >= 2;
  console.log(`  - ${spec}: ${count} doctors (Minimum 2 required) [${ok ? 'PASS' : 'FAIL'}]`);
  if (!ok) pass = false;
});

// 3. Source URLs & Local Image Paths
console.log('\n[CHECK 3] Source URLs & Local Image Files:');
let allSourcesValid = true;
let allImagesLocal = true;
let allFilesExist = true;

doctors.forEach((d, idx) => {
  if (!d.sourceUrl || !d.sourceUrl.startsWith('http')) {
    allSourcesValid = false;
    console.error(`  - Doctor #${idx + 1} (${d.name}) missing valid sourceUrl`);
  }
  if (!d.image || d.image.startsWith('http://') || d.image.startsWith('https://')) {
    allImagesLocal = false;
    console.error(`  - Doctor #${idx + 1} (${d.name}) image is external or missing: ${d.image}`);
  }
  const backendImg = path.resolve('backend/uploads/doctors', d.image);
  const frontendImg = path.resolve('frontend/public/doctors', d.image);
  if (!fs.existsSync(backendImg) || !fs.existsSync(frontendImg)) {
    allFilesExist = false;
    console.error(`  - Doctor #${idx + 1} (${d.name}) image file not found in uploads or public: ${d.image}`);
  }
});

console.log(`  - All doctors have verifiable source URLs: [${allSourcesValid ? 'PASS' : 'FAIL'}]`);
console.log(`  - All doctor image paths are strictly local: [${allImagesLocal ? 'PASS' : 'FAIL'}]`);
console.log(`  - All local image files exist on disk: [${allFilesExist ? 'PASS' : 'FAIL'}]`);
if (!allSourcesValid || !allImagesLocal || !allFilesExist) pass = false;

// 4. Zero-Geo & Zero-Hospital Word Audit
console.log('\n[CHECK 4] Zero-Geo & Zero-Hospital Scan:');
const forbiddenWords = [
  /\bdelhi\b/i, /\bmumbai\b/i, /\bbangalore\b/i, /\bbengaluru\b/i, /\bchennai\b/i,
  /\bkolkata\b/i, /\bhyderabad\b/i, /\bpune\b/i, /\bahmedabad\b/i, /\bgurgaon\b/i,
  /\bgurugram\b/i, /\bnoida\b/i, /\bjaipur\b/i, /\bchandigarh\b/i, /\blucknow\b/i,
  /\bmaharashtra\b/i, /\bkarnataka\b/i, /\btamil nadu\b/i, /\bkerala\b/i, /\bharyana\b/i,
  /\bpunjab\b/i, /\bdelhi ncr\b/i, /\bapollo\b/i, /\bfortis\b/i, /\bmax healthcare\b/i,
  /\bmax hospital\b/i, /\bmedanta\b/i, /\bmanipal\b/i, /\bganga ram\b/i, /\bgangaram\b/i,
  /\bartemis\b/i, /\bnarayana health\b/i, /\baiims\b/i
];

const targetDirs = ['backend/data', 'backend/controllers', 'backend/models', 'backend/routes', 'frontend/src', 'admin/src'];
const targetFiles = ['README.md', 'backend/server.js'];

let geoViolations = 0;

function scanContent(filePath, content) {
  forbiddenWords.forEach(regex => {
    const match = content.match(regex);
    if (match) {
      console.error(`  [VIOLATION] Found forbidden marker "${match[0]}" in: ${filePath}`);
      geoViolations++;
    }
  });
}

function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      scanDir(full);
    } else if (f.endsWith('.js') || f.endsWith('.jsx') || f.endsWith('.json') || f.endsWith('.md')) {
      const content = fs.readFileSync(full, 'utf8');
      scanContent(full, content);
    }
  }
}

targetDirs.forEach(d => scanDir(path.resolve(d)));
targetFiles.forEach(f => {
  const full = path.resolve(f);
  if (fs.existsSync(full)) {
    scanContent(full, fs.readFileSync(full, 'utf8'));
  }
});

if (geoViolations === 0) {
  console.log('  - Zero-Geo & Zero-Hospital Scan: 0 violations found. [PASS]');
} else {
  console.error(`  - Zero-Geo & Zero-Hospital Scan: ${geoViolations} violations found. [FAIL]`);
  pass = false;
}

console.log('\n========================================================================');
if (pass) {
  console.log('✅ ALL DATA & ZERO-GEO COMPLIANCE CHECKS PASSED.');
  process.exit(0);
} else {
  console.error('❌ SOME CHECKS FAILED.');
  process.exit(1);
}
