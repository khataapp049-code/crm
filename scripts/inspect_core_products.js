const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, 'products.js'), 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const catalog = sandbox.window.NASTRO_CATALOG;

// Look for ghee, honey, oils, sweets, etc.
const ghees = catalog.products.filter(p => p.category === 'ghee');
console.log('Ghees:', ghees.map(p => ({ id: p.id, name: p.name, price: p.price, sku: p.sku, img: p.image })));

const honeys = catalog.products.filter(p => p.category === 'honey');
console.log('Honeys:', honeys.map(p => ({ id: p.id, name: p.name, price: p.price, sku: p.sku, img: p.image })));

const oils = catalog.products.filter(p => p.category === 'oils');
console.log('Oils:', oils.map(p => ({ id: p.id, name: p.name, price: p.price, sku: p.sku, img: p.image })));

const squashes = catalog.products.filter(p => p.category === 'squashes');
console.log('Squashes:', squashes.map(p => ({ id: p.id, name: p.name, price: p.price, sku: p.sku, img: p.image })));
