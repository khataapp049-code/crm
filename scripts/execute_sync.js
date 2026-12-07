const websiteSyncService = require('../backend/src/services/websiteSyncService');
const db = require('../backend/src/db');

async function main() {
  console.log('Testing connection to https://nastroblu.in...');
  const testRes = await websiteSyncService.testConnection();
  console.log('Test Connection Result:', testRes);

  if (!testRes.success) {
    console.error('Connection failed! Aborting sync.');
    process.exit(1);
  }

  console.log('\nRunning Full Initial Historical Synchronization...');
  const syncRes = await websiteSyncService.runFullSync('INITIAL_HISTORICAL');
  console.log('Sync Result:', JSON.stringify(syncRes, null, 2));

  console.log('\n--- VERIFYING DATABASE COUNTS AFTER SYNC ---');
  console.log('Total Products in CRM:', db.queryOne('SELECT COUNT(*) as c FROM products').c);
  console.log('Website Products with website_id:', db.queryOne('SELECT COUNT(*) as c FROM products WHERE website_id IS NOT NULL').c);
  console.log('Total Product Variants in CRM:', db.queryOne('SELECT COUNT(*) as c FROM product_variants').c);
  console.log('Total Categories in CRM:', db.queryOne('SELECT COUNT(*) as c FROM categories').c);
  console.log('Total Customers in CRM:', db.queryOne('SELECT COUNT(*) as c FROM customers').c);
  console.log('Website Customers with website_id:', db.queryOne('SELECT COUNT(*) as c FROM customers WHERE website_id IS NOT NULL').c);
  console.log('Total WhatsApp Contacts:', db.queryOne('SELECT COUNT(*) as c FROM whatsapp_contacts').c);
  console.log('Total Orders in CRM:', db.queryOne('SELECT COUNT(*) as c FROM orders').c);
  console.log('Website Orders with website_id:', db.queryOne('SELECT COUNT(*) as c FROM orders WHERE website_id IS NOT NULL').c);
  console.log('Total Order Items in CRM:', db.queryOne('SELECT COUNT(*) as c FROM order_items').c);

  console.log('\n--- SAMPLE SYNCED CUSTOMER 360 ---');
  const topCust = db.queryOne('SELECT * FROM customers WHERE total_orders > 0 ORDER BY total_orders DESC LIMIT 1');
  console.log('Top Customer:', topCust);

  const topCustWa = db.queryOne('SELECT * FROM whatsapp_contacts WHERE customer_id = ?', [topCust.id]);
  console.log('WhatsApp Contact Tags:', topCustWa?.tags);

  console.log('\n--- SAMPLE SYNCED PRODUCT ---');
  console.log(db.queryOne('SELECT id, title, category_id, image_url, is_active, website_id FROM products WHERE website_id IS NOT NULL LIMIT 1'));

  console.log('\n--- SAMPLE SYNCED ORDER ---');
  console.log(db.queryOne('SELECT id, order_number, customer_id, channel, status, payment_status, total_amount, website_id FROM orders WHERE website_id IS NOT NULL LIMIT 1'));
}

main().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
