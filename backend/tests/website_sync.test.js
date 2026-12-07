const test = require('node:test');
const assert = require('node:assert');
const websiteSyncService = require('../src/services/websiteSyncService');
const db = require('../src/db');

test('Website Integration: getIntegrationStatus returns valid health metrics', () => {
  const status = websiteSyncService.getIntegrationStatus();
  assert.ok(status.connection);
  assert.strictEqual(status.connection.status, 'CONNECTED');
  assert.strictEqual(status.connection.website_url, 'https://nastroblu.in');
  assert.strictEqual(status.connection.admin_account, 'admin@nastroblu.in');
  assert.ok(status.counts.products_synced >= 140, 'Should have at least 140 products synced');
  assert.ok(status.counts.customers_synced >= 20, 'Should have at least 20 customers synced');
  assert.ok(status.counts.orders_synced >= 80, 'Should have at least 80 orders synced');
  assert.ok(Array.isArray(status.recent_logs), 'Should return recent sync logs');
});

test('Website Integration: Reconciled customer 360 profile for Venkata Divya', () => {
  const divya = db.queryOne("SELECT * FROM customers WHERE phone LIKE '%9063917836%'");
  assert.ok(divya, 'Venkata Divya customer profile must exist in CRM');
  assert.strictEqual(divya.rfm_segment, 'VIP');
  assert.ok(divya.total_orders >= 50, 'Must have verified 50+ website orders');

  const contact = db.queryOne("SELECT * FROM whatsapp_contacts WHERE phone LIKE '%9063917836%'");
  assert.ok(contact, 'WhatsApp contact record must exist');
  assert.ok(contact.tags.includes('VIP'), 'Must include VIP tag');
  assert.ok(contact.tags.includes('Repeat Customer'), 'Must include Repeat Customer tag');
});

test('Website Integration: Synced products have valid images and website_id', () => {
  const prod = db.queryOne("SELECT * FROM products WHERE website_id IS NOT NULL AND image_url LIKE '%nastroblu.in%' LIMIT 1");
  assert.ok(prod, 'Must have at least one product with website_id and official image URL');
  assert.ok(prod.title, 'Product must have title');
  assert.ok(prod.category_id, 'Product must have category');
});

test('Website Integration: Synced orders have line items and channel ONLINE_WEB', () => {
  const order = db.queryOne("SELECT * FROM orders WHERE channel = 'ONLINE_WEB' AND website_id IS NOT NULL LIMIT 1");
  assert.ok(order, 'Must have website order');
  assert.ok(order.order_number.startsWith('NB-'), 'Order number format should be NB-...');

  const items = db.query("SELECT * FROM order_items WHERE order_id = ?", [order.id]);
  assert.ok(items.length > 0, 'Order must have line items');
});
