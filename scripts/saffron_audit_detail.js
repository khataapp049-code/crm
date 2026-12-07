const { query } = require('../backend/src/db');

const saffrons = query("SELECT id, title, slug, created_at, is_active FROM products WHERE title = 'Artisanal Saffron Honey' ORDER BY created_at ASC");
console.log('Total Saffron Products:', saffrons.length);

const report = [];

for (const p of saffrons) {
  const vars = query('SELECT * FROM product_variants WHERE product_id = ?', [p.id]);
  const varInfo = vars.map(v => {
    const invLogs = query('SELECT * FROM inventory_logs WHERE product_variant_id = ?', [v.id]);
    const orderItems = query('SELECT * FROM order_items WHERE product_variant_id = ?', [v.id]);
    return {
      variant_id: v.id,
      sku: v.sku,
      price: v.price,
      stock: v.stock_quantity,
      inventory_logs_count: invLogs.length,
      orders_count: orderItems.length
    };
  });
  report.push({
    product_id: p.id,
    created_at: p.created_at,
    is_active: p.is_active,
    variants: varInfo
  });
}

console.log(JSON.stringify(report, null, 2));
