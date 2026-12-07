const fs = require('fs');
const vm = require('vm');

const files = [
  'frontend/src/components/whatsapp-overview.js',
  'frontend/src/components/whatsapp-inbox.js',
  'frontend/src/components/whatsapp-contacts.js',
  'frontend/src/components/whatsapp-campaigns.js',
  'frontend/src/components/whatsapp-features.js',
  'frontend/src/app.js'
];

for (const file of files) {
  const code = fs.readFileSync(file, 'utf8');
  new vm.Script(code, { filename: file });
  console.log('PASS:', file);
}
console.log('ALL FRONTEND JS FILES PARSE CLEANLY WITH ZERO SYNTAX ERRORS!');
