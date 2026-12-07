const fs = require('fs');
const code = fs.readFileSync('frontend/src/components/whatsapp-inbox.js', 'utf8');
const lines = code.split('\n');
lines.forEach((l, i) => {
  if (l.includes('check') || l.includes('status') || l.includes('DELIVERED') || l.includes('SENT') || l.includes('FAILED')) {
    console.log(i + 1, l.trim().slice(0, 120));
  }
});
