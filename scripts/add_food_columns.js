const { execute, query } = require('../backend/src/db');

const cols = query('PRAGMA table_info(products)').map(c => c.name);
console.log('Current columns:', cols);

const additions = [
  { name: 'ingredients', type: 'TEXT' },
  { name: 'allergens', type: 'TEXT' },
  { name: 'storage', type: 'TEXT' },
  { name: 'shelf_life', type: 'TEXT' },
  { name: 'origin', type: 'TEXT' },
  { name: 'website_id', type: 'TEXT' }
];

for (const add of additions) {
  if (!cols.includes(add.name)) {
    console.log(`Adding column ${add.name} to products...`);
    execute(`ALTER TABLE products ADD COLUMN ${add.name} ${add.type}`);
  }
}

console.log('Updated columns:', query('PRAGMA table_info(products)').map(c => c.name));
