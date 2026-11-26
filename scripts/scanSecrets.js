import fs from 'fs';
import path from 'path';

const secretPatterns = [
  { name: 'MongoDB URI', regex: /mongodb(\+srv)?:\/\/[^\s"']+/gi },
  { name: 'Cloudinary API', regex: /cloudinary:\/\/|CLOUDINARY_API_KEY\s*=\s*['"]?[a-zA-Z0-9]+/gi },
  { name: 'API Key', regex: /api[_-]?key\s*[:=]\s*['"][a-zA-Z0-9_\-]{16,}['"]/gi },
  { name: 'Secret Key', regex: /secret[_-]?key\s*[:=]\s*['"][a-zA-Z0-9_\-]{16,}['"]/gi },
  { name: 'JWT Secret fallback', regex: /jwt[_-]?secret\s*[:=]\s*['"][a-zA-Z0-9_\-]{16,}['"]/gi },
  { name: 'GitHub Token', regex: /(ghp_[a-zA-Z0-9]{30,}|github_pat_[a-zA-Z0-9_]{50,})/gi },
  { name: 'Private Key', regex: /-----BEGIN (RSA|EC|OPENSSH|PGP|PRIVATE) KEY-----/gi },
];

const foundSecrets = [];
const largeFilesOver5MB = [];
const largeFilesOver100MB = [];

function scanDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.env') {
      continue;
    }

    if (entry.isDirectory()) {
      scanDir(fullPath);
    } else if (entry.isFile()) {
      const stats = fs.statSync(fullPath);
      const sizeMB = stats.size / (1024 * 1024);
      if (sizeMB > 100) {
        largeFilesOver100MB.push({ path: fullPath, sizeMB: sizeMB.toFixed(2) });
      } else if (sizeMB > 5) {
        largeFilesOver5MB.push({ path: fullPath, sizeMB: sizeMB.toFixed(2) });
      }

      // Skip media binaries for regex text scan
      if (/\.(jpg|jpeg|png|gif|ico|svg|mp4|webm|zip|exe|node|dll)$/i.test(entry.name)) {
        continue;
      }

      try {
        const content = fs.readFileSync(fullPath, 'utf8');
        for (const { name, regex } of secretPatterns) {
          const matches = content.match(regex);
          if (matches) {
            // Filter out obvious demo local defaults or test files
            for (const match of matches) {
              if (match.includes('localhost:27017') || match.includes('127.0.0.1')) continue;
              foundSecrets.push({ file: fullPath, type: name, match: match.slice(0, 40) + '...' });
            }
          }
        }
      } catch (err) {}
    }
  }
}

console.log('Scanning project workspace for secrets and file sizes...');
scanDir('.');

console.log('\n--- SCAN RESULTS ---');
console.log('Large files over 100 MB:', largeFilesOver100MB.length ? largeFilesOver100MB : 'None');
console.log('Large files over 5 MB (image compression check):', largeFilesOver5MB.length ? largeFilesOver5MB : 'None');
console.log('Potential exposed secrets:', foundSecrets.length ? foundSecrets : 'None found');
