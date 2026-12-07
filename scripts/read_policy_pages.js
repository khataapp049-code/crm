const fs = require('fs');
const path = require('path');

for (const f of ['food-safety.html', 'shipping.html', 'returns.html', 'about.html']) {
  const p = path.join(__dirname, f);
  if (fs.existsSync(p)) {
    const text = fs.readFileSync(p, 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    console.log(`\n=== ${f} ===\n`, text.slice(0, 500));
  }
}
