const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, 'hampers.js'), 'utf8');

const sandbox = { window: {}, document: { addEventListener: () => {} } };
vm.createContext(sandbox);
try {
  vm.runInContext(code, sandbox);
} catch (e) {
  console.log('Hamper run note (DOM):', e.message);
}

for (const k of Object.keys(sandbox.window)) {
  console.log('window property:', k);
  if (Array.isArray(sandbox.window[k])) {
    console.log(`  array length ${sandbox.window[k].length}`);
    console.log('  sample:', sandbox.window[k].slice(0, 2));
  } else if (typeof sandbox.window[k] === 'object') {
    console.log('  object keys:', Object.keys(sandbox.window[k]));
  }
}
