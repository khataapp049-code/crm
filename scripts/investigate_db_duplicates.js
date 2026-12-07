const { query } = require('../backend/src/db');

console.log('--- Checking for Artisanal Saffron Honey ---');
const saffron = query("SELECT * FROM products WHERE title LIKE '%Saffron%' OR slug LIKE '%saffron%'");
console.log('Products matching Saffron:', saffron);

console.log('\n--- Checking for all duplicate titles or SKUs in products and variants ---');
const titleDups = query(`
  SELECT title, COUNT(*) as cnt 
  FROM products 
  GROUP BY title 
  HAVING cnt > 1
`);
console.log('Duplicate Product Titles:', titleDups);

const skuDups = query(`
  SELECT sku, COUNT(*) as cnt, GROUP_CONCAT(id) as variant_ids, GROUP_CONCAT(product_id) as product_ids
  FROM product_variants 
  GROUP BY sku 
  HAVING cnt > 1
`);
console.log('Duplicate SKUs in Variants:', skuDups);

for (const s of saffron) {
  const vars = query('SELECT * FROM product_variants WHERE product_id = ?', [s.id]);
  console.log(`Variants for ${s.id} (${s.title}):`, vars);
  for (const v of vars) {
    const orders = query('SELECT * FROM order_items WHERE variant_id = ?', [v.id]);
    console.log(`  Order items linked to variant ${v.id}:`, orders.length);
    const pos = query('SELECT * FROM pos_sale_items WHERE variant_id = ?', [v.id]);
    console.log(`  POS items linked to variant ${v.id}:`, pos.length);
  }
}
