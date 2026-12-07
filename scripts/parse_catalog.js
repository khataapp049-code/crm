const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, 'products.js'), 'utf8');

const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const catalog = sandbox.window.NASTRO_CATALOG;
const brand = sandbox.window.NASTRO_BRAND;

console.log('Brand Info:', brand);
console.log('Categories Count:', catalog.categories.length);
console.log('Categories:', catalog.categories);
console.log('Total Products Count:', catalog.products.length);

console.log('\nSample Product 1:', JSON.stringify(catalog.products[0], null, 2));
console.log('\nSample Product 2:', JSON.stringify(catalog.products[1], null, 2));
console.log('\nSample Product 3:', JSON.stringify(catalog.products[2], null, 2));

// Summary of categories with product counts
const catCounts = {};
catalog.products.forEach(p => {
  catCounts[p.category] = (catCounts[p.category] || 0) + 1;
});
console.log('\nProducts per category:', catCounts);

// Check image paths
const sampleImages = catalog.products.slice(0, 10).map(p => ({
  id: p.id,
  name: p.name,
  image: p.image || p.images
}));
console.log('\nSample Images:', sampleImages);
