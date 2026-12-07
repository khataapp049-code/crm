const { query } = require('../backend/src/db');

console.log('Order items columns:');
const sampleOrderItem = query('SELECT * FROM order_items LIMIT 1');
console.log(sampleOrderItem);

console.log('POS sale items columns:');
const samplePosItem = query('SELECT * FROM pos_sale_items LIMIT 1');
console.log(samplePosItem);

const saffronProducts = query("SELECT id, title, slug, created_at FROM products WHERE title = 'Artisanal Saffron Honey'");
console.log(`Found ${saffronProducts.length} Saffron Honey products.`);

for (const p of saffronProducts) {
  const vars = query('SELECT id, product_id, sku, price, stock_quantity FROM product_variants WHERE product_id = ?', [p.id]);
  for (const v of vars) {
    const oItems = query('SELECT * FROM order_items WHERE product_variant_id = ?', [v.id]);
    const pItems = query('SELECT * FROM pos_sale_items WHERE product_variant_id = ?', [v.id]);
    if (oItems.length > 0 || pItems.length > 0) {
      console.log(`-> Linked transactions found for variant ${v.id} (SKU: ${v.sku}, Product: ${p.id}): Orders: ${oItems.length}, POS: ${pItems.length}`);
    }
  }
}
