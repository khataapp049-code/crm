const fs = require('fs');
const path = require('path');

const content = fs.readFileSync(path.join(__dirname, 'products.js'), 'utf8');

console.log('File size:', content.length);
console.log('First 500 chars:');
console.log(content.slice(0, 500));

// Let's see if products are exposed on window or as const products = ... or export ...
const matches = content.match(/(?:const|let|var|window\.)\s*([a-zA-Z0-9_]+)\s*=\s*(\[|\{)/g);
console.log('Top level declarations:', matches);
