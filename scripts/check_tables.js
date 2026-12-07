const { query } = require('../backend/src/db');

const tables = query("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");
console.log('Tables in database:', tables.map(t => t.name));

const saffronProducts = query("SELECT id, title, slug, created_at FROM products WHERE title = 'Artisanal Saffron Honey'");
console.log(`Found ${saffronProducts.length} Saffron Honey products.`);

for (const p of saffronProducts) {
  const vars = query('SELECT id, product_id, sku, price, stock_quantity FROM product_variants WHERE product_id = ?', [p.id]);
  for (const v of vars) {
    const oItems = query('SELECT * FROM order_items WHERE product_variant_id = ?', [v.id]);
    if (oItems.length > 0) {
      console.log(`-> Order items linked to variant ${v.id} (SKU: ${v.sku}, Product: ${p.id}): Orders: ${oItems.length}`);
    }
  }
}
