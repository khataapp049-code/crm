const db = require('../backend/src/db');

console.log('--- CURRENT COUNTS ---');
console.log('Customers count:', db.queryOne('SELECT count(*) as count FROM customers').count);
console.log('Orders count:', db.queryOne('SELECT count(*) as count FROM orders').count);
console.log('Order items count:', db.queryOne('SELECT count(*) as count FROM order_items').count);
console.log('Products count:', db.queryOne('SELECT count(*) as count FROM products').count);
console.log('Product variants count:', db.queryOne('SELECT count(*) as count FROM product_variants').count);
console.log('Categories count:', db.queryOne('SELECT count(*) as count FROM categories').count);
console.log('Corporate enquiries count:', db.queryOne('SELECT count(*) as count FROM corporate_gifting_enquiries').count);
console.log('WhatsApp contacts count:', db.queryOne('SELECT count(*) as count FROM whatsapp_contacts').count);
console.log('Integration logs count:', db.queryOne('SELECT count(*) as count FROM integration_sync_logs').count);

console.log('\n--- SAMPLE CUSTOMER RECORD ---');
console.log(db.queryOne('SELECT * FROM customers LIMIT 1'));

console.log('\n--- SAMPLE ORDER RECORD ---');
console.log(db.queryOne('SELECT * FROM orders LIMIT 1'));

console.log('\n--- SAMPLE PRODUCT RECORD ---');
console.log(db.queryOne('SELECT * FROM products LIMIT 1'));
