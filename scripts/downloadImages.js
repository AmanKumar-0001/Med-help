import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const doctorsImages = [
  { slug: 'sandeep-budhiraja', url: 'https://d35oenyzp35321.cloudfront.net/Dr_Sandeep_Budhiraja_0_1_299a06ed04.jpeg' },
  { slug: 'monica-mahajan', url: 'https://d35oenyzp35321.cloudfront.net/Dr_Monica_Mahajan_0_1c1a016fe0.jpg' },
  { slug: 'sushila-kataria', url: 'https://cloud-assets.example.local/all-doctor-with-slug/dr-sushila-kataria.png' },
  { slug: 'alka-kriplani', url: 'https://cloud-assets.example.local/doctor-lists/May2024/GG-GUR-06017.jpg' },
  { slug: 'anuradha-kapur', url: 'https://d35oenyzp35321.cloudfront.net/Dr_Anuradha_Kapur_8e68864f64.jpg' },
  { slug: 'duru-shah', url: 'https://upload.wikimedia.org/wikipedia/commons/1/14/Dr_Duru_Shah.jpg' },
  { slug: 'rashmi-shetty', url: 'https://drrashmishetty.com/wp-content/uploads/2022/06/Dr-Rashmi.png' },
  { slug: 'jaishree-sharad', url: 'https://images.healthshots.com/healthshots/en/uploads/2023/01/19184406/Dr-Jaishree-Sharad.jpg' },
  { slug: 'anupam-sibal', url: 'https://media.worldhealthsummit.org/filters:quality(35)/445x445/f16684d5-0789-4217-8629-87190048ec48.jpg' },
  { slug: 'krishan-chugh', url: 'https://lunuhealthcare.com/assets/website_upload/doctor/doc4314962921925.png' },
  { slug: 'veena-kalra', url: 'https://drupal-cdn-hfaeddcdbng5hfbg.a01.azurefd.net/sites/default/files/2026-03/dr-veena-kalra.jpg' },
  { slug: 'kameshwar-prasad', url: 'https://i1.rgstatic.net/ii/profile.image/279894157217797-1443743375334_Q512/Kameshwar-Prasad.jpg' },
  { slug: 'manjari-tripathi', url: 'https://profmanjaritripathi.com/og-image.jpg' },
  { slug: 'randhir-sud', url: 'https://www.asge.org/images/default-source/ddw/ddw-2025/crystal-awards-2025/sud.jpg?sfvrsn=e392445f_1' },
  { slug: 'ajay-kumar', url: 'https://d35oenyzp35321.cloudfront.net/Dr_Ajay_Kumar_596bc3cfd4.jpg' },
];

const destDirBackend = path.join(__dirname, '..', 'backend', 'uploads', 'doctors');
const destDirFrontend = path.join(__dirname, '..', 'frontend', 'public', 'doctors');

fs.mkdirSync(destDirBackend, { recursive: true });
fs.mkdirSync(destDirFrontend, { recursive: true });

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    // If file already exists and > 5KB, resolve
    if (fs.existsSync(dest) && fs.statSync(dest).size > 5000) {
      return resolve(dest);
    }

    const client = url.startsWith('https') ? https : http;
    const req = client.get(
      url,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
        },
        rejectUnauthorized: false
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        }
        const fileStream = fs.createWriteStream(dest);
        res.pipe(fileStream);
        fileStream.on('finish', () => {
          fileStream.close(() => resolve(dest));
        });
      }
    );
    req.on('error', (err) => {
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      reject(err);
    });
    req.setTimeout(15000, () => {
      req.destroy();
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      reject(new Error(`Timeout for ${url}`));
    });
  });
}

async function run() {
  console.log('Downloading and synchronizing doctor portrait assets...');
  for (const doc of doctorsImages) {
    const destPath = path.join(destDirBackend, `${doc.slug}.jpg`);
    const frontPath = path.join(destDirFrontend, `${doc.slug}.jpg`);
    try {
      await downloadFile(doc.url, destPath);
      fs.copyFileSync(destPath, frontPath);
      const stats = fs.statSync(destPath);
      console.log(`[OK] ${doc.slug}.jpg (${stats.size} bytes)`);
    } catch (err) {
      console.warn(`[WARN] Download failed for ${doc.slug} from ${doc.url}: ${err.message}`);
    }
  }
}

run();
