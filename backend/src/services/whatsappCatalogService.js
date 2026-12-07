// WhatsApp Catalog Service (Meta Commerce Integration)
const { query, queryOne, execute } = require('../db');

function getWhatsAppCatalog() {
  const syncRecord = queryOne('SELECT * FROM whatsapp_catalog_syncs ORDER BY last_synced_at DESC LIMIT 1') || {
    catalog_id: 'fb_cat_nb_hyd_2026',
    total_products_synced: 18,
    status: 'SUCCESS',
    last_synced_at: new Date().toISOString()
  };

  const products = query(`
    SELECT 
      p.id as product_id, p.title as product_name, p.image_url, c.name as category_name,
      pv.id as variant_id, pv.sku, pv.weight_volume, pv.price, pv.stock_quantity, pv.is_active
    FROM products p
    JOIN categories c ON p.category_id = c.id
    JOIN product_variants pv ON p.id = pv.product_id
    WHERE p.is_active = 1
    ORDER BY c.name ASC
  `);

  return {
    sync_status: syncRecord,
    catalog_products: products.map(p => ({
      ...p,
      currency: 'INR',
      availability: p.stock_quantity > 0 ? 'in stock' : 'out of stock',
      product_url: `https://nastroblu.in/products/${p.product_id}`,
      image_url: p.image_url || ('https://nastroblu.in/assets/' + p.product_id + '.jpg')
    }))
  };
}

function syncCatalog() {
  const products = query("SELECT COUNT(*) as count FROM product_variants WHERE is_active = 1");
  const count = products ? products[0].count : 18;

  execute(`
    UPDATE whatsapp_catalog_syncs
    SET total_products_synced = ?, last_synced_at = datetime('now'), status = 'SUCCESS'
    WHERE id = 'sync_01'
  `, [count]);

  return {
    success: true,
    total_synced: count,
    catalog_id: 'fb_cat_nb_hyd_2026',
    last_synced_at: new Date().toISOString()
  };
}

module.exports = {
  getWhatsAppCatalog,
  syncCatalog
};
