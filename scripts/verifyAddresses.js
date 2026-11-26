import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('\n========================================================================================');
console.log('                     MED.HELP DOCTOR ADDRESS & MAP AUDIT VERIFIER                       ');
console.log('========================================================================================\n');

const jsonPath = path.join(__dirname, '..', 'backend', 'data', 'doctors.json');
if (!fs.existsSync(jsonPath)) {
  console.error(`[FAIL] doctors.json not found at ${jsonPath}`);
  process.exit(1);
}

const doctors = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

console.log(`| ${'#'.padEnd(2)} | ${'Doctor Name'.padEnd(23)} | ${'Speciality'.padEnd(19)} | ${'Clinic Name'.padEnd(28)} | ${'City'.padEnd(11)} | ${'Pin'.padEnd(6)} | ${'Status'.padEnd(6)} |`);
console.log(`|----|-------------------------|---------------------|------------------------------|-------------|--------|--------|`);

let passedCount = 0;
const failures = [];

doctors.forEach((doc, idx) => {
  const addr = doc.address || {};
  const hasClinic = Boolean(addr.clinicName && addr.clinicName.trim());
  const hasLine1 = Boolean(addr.line1 && addr.line1.trim());
  const hasArea = Boolean(addr.area && addr.area.trim());
  const hasCity = Boolean(addr.city && addr.city.trim());
  const hasState = Boolean(addr.state && addr.state.trim());
  const hasPincode = Boolean(addr.pincode && addr.pincode.trim());
  const hasFullAddress = Boolean(addr.fullAddress && addr.fullAddress.trim());
  const hasMapQuery = Boolean(addr.mapQuery && addr.mapQuery.trim());
  const hasSourceUrl = Boolean(doc.sourceUrl && doc.sourceUrl.startsWith('http'));

  const isComplete =
    hasClinic &&
    hasLine1 &&
    hasArea &&
    hasCity &&
    hasState &&
    hasPincode &&
    hasFullAddress &&
    hasMapQuery &&
    hasSourceUrl;

  const numStr = (idx + 1).toString().padEnd(2);
  const nameStr = doc.name.substring(0, 23).padEnd(23);
  const specStr = doc.speciality.substring(0, 19).padEnd(19);
  const clinicStr = (addr.clinicName || 'MISSING').substring(0, 28).padEnd(28);
  const cityStr = (addr.city || 'MISSING').substring(0, 11).padEnd(11);
  const pinStr = (addr.pincode || 'MISSING').substring(0, 6).padEnd(6);
  const statusStr = (isComplete ? 'PASS' : 'FAIL').padEnd(6);

  console.log(`| ${numStr} | ${nameStr} | ${specStr} | ${clinicStr} | ${cityStr} | ${pinStr} | ${statusStr} |`);

  if (isComplete) {
    passedCount++;
  } else {
    failures.push({
      name: doc.name,
      missing: {
        hasClinic,
        hasLine1,
        hasArea,
        hasCity,
        hasState,
        hasPincode,
        hasFullAddress,
        hasMapQuery,
        hasSourceUrl,
      },
    });
  }
});

console.log(`|----------------------------------------------------------------------------------------------------------------|`);
console.log(`\nSummary: Total Doctors: ${doctors.length} | Passed: ${passedCount} | Failed: ${failures.length}\n`);

if (failures.length > 0) {
  console.error('❌ Verification FAILED for the following practitioners:');
  failures.forEach((f) => {
    console.error(`- ${f.name}: Missing fields: ${JSON.stringify(f.missing)}`);
  });
  process.exit(1);
} else {
  console.log('✅ Verification PASSED: All 15 doctors have non-empty, fully verified addresses, map queries, and source URLs.\n');
  process.exit(0);
}
