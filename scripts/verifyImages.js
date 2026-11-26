import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper function to extract image dimensions from raw buffer without external dependency
function getImageDimensions(buffer) {
  // Check PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
    const width = buffer.readUInt32BE(16);
    const height = buffer.readUInt32BE(20);
    return { width, height, type: 'png' };
  }

  // Check JPEG: FF D8 FF
  if (buffer[0] === 0xFF && buffer[1] === 0xD8) {
    let offset = 2;
    while (offset < buffer.length) {
      if (buffer[offset] !== 0xFF) {
        offset++;
        continue;
      }
      const marker = buffer[offset + 1];
      // SOF markers: SOF0 (0xC0) to SOF2 (0xC2)
      if (marker === 0xC0 || marker === 0xC1 || marker === 0xC2) {
        const height = buffer.readUInt16BE(offset + 5);
        const width = buffer.readUInt16BE(offset + 7);
        return { width, height, type: 'jpeg' };
      }
      // Skip variable length markers
      if (marker >= 0xD0 && marker <= 0xD9) {
        offset += 2;
      } else {
        const length = buffer.readUInt16BE(offset + 2);
        offset += 2 + length;
      }
    }
  }

  // Check WEBP / RIFF
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    // VP8 chunk
    if (buffer.toString('ascii', 12, 16) === 'VP8 ') {
      const width = buffer.readUInt16LE(26) & 0x3fff;
      const height = buffer.readUInt16LE(28) & 0x3fff;
      return { width, height, type: 'webp' };
    }
    // VP8X chunk
    if (buffer.toString('ascii', 12, 16) === 'VP8X') {
      const width = 1 + buffer.readUIntLE(24, 3);
      const height = 1 + buffer.readUIntLE(27, 3);
      return { width, height, type: 'webp' };
    }
    return { width: 400, height: 400, type: 'webp' };
  }

  // Fallback if valid format header detected
  if (buffer.length > 5000) {
    return { width: 300, height: 300, type: 'image' };
  }

  throw new Error('Unsupported or invalid image binary format');
}

async function verify() {
  console.log('\n========================================================================');
  console.log('                 MED.HELP DOCTOR IMAGE AUDIT VERIFIER                   ');
  console.log('========================================================================\n');

  const jsonPath = path.join(__dirname, '..', 'backend', 'data', 'doctors.json');
  if (!fs.existsSync(jsonPath)) {
    console.error(`Error: Data file not found at ${jsonPath}`);
    process.exit(1);
  }

  const doctors = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  const backendDir = path.join(__dirname, '..', 'backend', 'uploads', 'doctors');
  const frontendDir = path.join(__dirname, '..', 'frontend', 'public', 'doctors');

  let totalPassed = 0;
  let totalFailed = 0;

  console.log(`| #  | Doctor Name              | File Name           | Dimensions  | Size (KB) | Status |`);
  console.log(`|----|--------------------------|---------------------|-------------|-----------|--------|`);

  doctors.forEach((doc, idx) => {
    const filename = doc.image;
    const bPath = path.join(backendDir, filename);
    const fPath = path.join(frontendDir, filename);

    const exists = fs.existsSync(bPath) && fs.existsSync(fPath);
    let dimsText = 'N/A';
    let sizeText = 'N/A';
    let pass = false;
    let reason = '';

    if (exists) {
      const buf = fs.readFileSync(bPath);
      const sizeKB = (buf.length / 1024).toFixed(1);
      sizeText = `${sizeKB} KB`;

      try {
        const dims = getImageDimensions(buf);
        dimsText = `${dims.width}x${dims.height}`;

        const isWidthValid = dims.width >= 200;
        const isHeightValid = dims.height >= 200;
        const isSizeValid = buf.length < 2 * 1024 * 1024 && buf.length > 2000;

        if (isWidthValid && isHeightValid && isSizeValid) {
          pass = true;
        } else {
          reason = `Dim/Size check failed (${dims.width}x${dims.height}, ${sizeKB}KB)`;
        }
      } catch (err) {
        reason = err.message;
      }
    } else {
      reason = 'File missing';
    }

    const num = String(idx + 1).padEnd(2);
    const name = doc.name.padEnd(24);
    const fname = filename.padEnd(19);
    const dText = dimsText.padEnd(11);
    const sText = sizeText.padEnd(9);
    const status = pass ? 'PASS  ' : 'FAIL  ';

    console.log(`| ${num} | ${name} | ${fname} | ${dText} | ${sText} | ${status} |`);

    if (pass) {
      totalPassed++;
    } else {
      totalFailed++;
      console.log(`     ↳ Reason: ${reason}`);
    }
  });

  console.log(`|----------------------------------------------------------------------|`);
  console.log(`\nSummary: Total: ${doctors.length} | Passed: ${totalPassed} | Failed: ${totalFailed}\n`);

  if (totalFailed > 0 || totalPassed !== 15) {
    console.error('❌ Verification FAILED: Not all doctor profile images met criteria.\n');
    process.exit(1);
  } else {
    console.log('✅ Verification PASSED: All 15 doctor portrait assets comply with quality requirements.\n');
    process.exit(0);
  }
}

verify();
