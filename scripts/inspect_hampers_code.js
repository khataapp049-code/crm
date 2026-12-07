const fs = require('fs');
const path = require('path');

const code = fs.readFileSync(path.join(__dirname, 'hampers.js'), 'utf8');

console.log('Hampers size:', code.length);
console.log('First 800 chars:\n', code.slice(0, 800));

const vars = code.match(/(?:const|let|var|window\.)\s*([a-zA-Z0-9_]+)\s*=/g) || [];
console.log('Variables in hampers.js:', vars);
