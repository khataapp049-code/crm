const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, 'products.js'), 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const catalog = sandbox.window.NASTRO_CATALOG;
const spices = catalog.products.filter(p => p.category === 'spices');
console.log('Spices:', spices.map(p => ({ id: p.id, name: p.name, img: p.image })));

const dryfruits = catalog.products.filter(p => p.category === 'dryfruits');
console.log('Dryfruits:', dryfruits.map(p => ({ id: p.id, name: p.name, img: p.image })));
