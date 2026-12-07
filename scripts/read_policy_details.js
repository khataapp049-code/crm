const fs = require('fs');
const path = require('path');

console.log('--- Shipping policy detail ---');
console.log(fs.readFileSync(path.join(__dirname, 'shipping.html'), 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(400, 1600));

console.log('--- Food safety policy detail ---');
console.log(fs.readFileSync(path.join(__dirname, 'food-safety.html'), 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(400, 1600));
