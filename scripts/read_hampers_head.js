const fs = require('fs');
const path = require('path');

const code = fs.readFileSync(path.join(__dirname, 'hampers.js'), 'utf8');
const lines = code.split('\n');
console.log(lines.slice(0, 60).join('\n'));
