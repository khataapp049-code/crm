const fs = require('fs');
const path = require('path');

const urls = [
  'https://nastroblu.in/products.js',
  'https://nastroblu.in/hampers.js',
  'https://nastroblu.in/food-safety.html',
  'https://nastroblu.in/shipping.html',
  'https://nastroblu.in/returns.html',
  'https://nastroblu.in/about.html'
];

async function fetchAssets() {
  for (const url of urls) {
    const filename = path.basename(url.split('?')[0]);
    console.log(`Fetching ${url} -> ${filename}...`);
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });
      console.log(`  Status: ${res.status}`);
      const text = await res.text();
      fs.writeFileSync(path.join(__dirname, filename), text, 'utf8');
      console.log(`  Saved ${filename} (${text.length} bytes)`);
    } catch (e) {
      console.error(`  Error fetching ${url}:`, e.message);
    }
  }
}

fetchAssets();
