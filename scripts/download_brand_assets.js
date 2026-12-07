const fs = require('fs');
const path = require('path');

const brandAssets = [
  'assets/logo.png',
  'assets/Choose%20Better%20Eat%20Better.jpeg',
  'assets/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg',
  'assets/Cold%20Pressed%20Oils.jpeg',
  'assets/Bulk%20order.jpg',
  'assets/All%20products%20flyer.jpg',
  'assets/favicon-192.png'
];

const destDir = path.resolve(__dirname, '..', 'frontend', 'assets', 'brand');
if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

async function downloadAssets() {
  for (const asset of brandAssets) {
    const url = 'https://nastroblu.in/' + asset;
    const filename = decodeURIComponent(path.basename(asset));
    const destPath = path.join(destDir, filename);
    console.log(`Downloading ${url} -> ${filename}...`);
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      if (!res.ok) {
        console.warn(`  Failed: HTTP ${res.status}`);
        continue;
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(destPath, buffer);
      console.log(`  Saved ${filename} (${buffer.length} bytes)`);
    } catch (e) {
      console.error(`  Error downloading ${asset}:`, e.message);
    }
  }
}

downloadAssets();
