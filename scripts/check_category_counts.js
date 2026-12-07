const db = require('../backend/src/db');

console.log('Categories with product counts:');
const cats = db.query(`
  SELECT c.id, c.name, c.slug, COUNT(p.id) as product_count
  FROM categories c
  LEFT JOIN products p ON c.id = p.category_id
  GROUP BY c.id
`);
console.table(cats);
