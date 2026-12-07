const db = require('../backend/src/db');
const config = require('../backend/src/config');
const fs = require('fs');
const path = require('path');

console.log('=== STARTING PURGE OF NON-WEBSITE ADDITIONAL/MOCK DATA ===\n');

// 1. Identify mock orders
const mockOrders = db.query('SELECT id FROM orders WHERE website_id IS NULL');
console.log(`Found ${mockOrders.length} non-website mock orders to purge.`);
const mockOrderIds = mockOrders.map(o => o.id);

if (mockOrderIds.length > 0) {
  db.transaction(() => {
    for (const ordId of mockOrderIds) {
      db.execute('UPDATE whatsapp_ad_leads SET attributed_order_id = NULL WHERE attributed_order_id = ?', [ordId]);
      db.execute('DELETE FROM loyalty_ledger WHERE order_id = ?', [ordId]);
      db.execute('DELETE FROM order_items WHERE order_id = ?', [ordId]);
      db.execute('DELETE FROM orders WHERE id = ?', [ordId]);
    }
  });
  console.log(`Successfully purged ${mockOrderIds.length} mock orders.`);
}

// 2. Identify mock products
const mockProducts = db.query('SELECT id FROM products WHERE website_id IS NULL');
console.log(`Found ${mockProducts.length} non-website mock products to purge.`);
const mockProductIds = mockProducts.map(p => p.id);

if (mockProductIds.length > 0) {
  db.transaction(() => {
    for (const prodId of mockProductIds) {
      const vars = db.query('SELECT id FROM product_variants WHERE product_id = ?', [prodId]);
      for (const v of vars) {
        db.execute('DELETE FROM inventory_logs WHERE product_variant_id = ?', [v.id]);
        db.execute('DELETE FROM order_items WHERE product_variant_id = ?', [v.id]);
        db.execute('DELETE FROM product_variants WHERE id = ?', [v.id]);
      }
      db.execute('DELETE FROM products WHERE id = ?', [prodId]);
    }
  });
  console.log(`Successfully purged ${mockProductIds.length} mock products.`);
}

// Check orphaned variants where website_id IS NULL
const orphanedVars = db.query('SELECT id FROM product_variants WHERE website_id IS NULL');
if (orphanedVars.length > 0) {
  db.transaction(() => {
    for (const v of orphanedVars) {
      db.execute('DELETE FROM inventory_logs WHERE product_variant_id = ?', [v.id]);
      db.execute('DELETE FROM order_items WHERE product_variant_id = ?', [v.id]);
      db.execute('DELETE FROM product_variants WHERE id = ?', [v.id]);
    }
  });
  console.log(`Purged ${orphanedVars.length} orphaned mock product variants.`);
}

// 3. Identify mock customers (no website_id and not in any remaining website orders)
const websiteOrderCustomerIds = new Set(db.query('SELECT DISTINCT customer_id FROM orders WHERE website_id IS NOT NULL').map(r => r.customer_id));
const mockCustomers = db.query('SELECT id, full_name, phone FROM customers WHERE website_id IS NULL');
const custsToPurge = mockCustomers.filter(c => !websiteOrderCustomerIds.has(c.id));
console.log(`Found ${custsToPurge.length} non-website mock customers to purge.`);

if (custsToPurge.length > 0) {
  db.transaction(() => {
    for (const cust of custsToPurge) {
      db.execute('DELETE FROM campaign_recipients WHERE customer_id = ?', [cust.id]);
      db.execute('DELETE FROM whatsapp_messages WHERE customer_id = ?', [cust.id]);
      db.execute('DELETE FROM loyalty_ledger WHERE customer_id = ?', [cust.id]);
      db.execute('DELETE FROM customer_addresses WHERE customer_id = ?', [cust.id]);
      db.execute('DELETE FROM customer_notes WHERE customer_id = ?', [cust.id]);
      db.execute('DELETE FROM whatsapp_contacts WHERE customer_id = ? OR phone = ?', [cust.id, cust.phone]);
      db.execute('DELETE FROM customers WHERE id = ?', [cust.id]);
    }
  });
  console.log(`Successfully purged ${custsToPurge.length} mock customers.`);
}

// 4. Clean mock WhatsApp contacts
const remainingCustPhones = new Set(db.query('SELECT phone FROM customers').map(c => c.phone));
const remainingCustIds = new Set(db.query('SELECT id FROM customers').map(c => c.id));
const allWa = db.query('SELECT id, phone, customer_id FROM whatsapp_contacts');
const waToPurge = allWa.filter(w => !remainingCustPhones.has(w.phone) && (!w.customer_id || !remainingCustIds.has(w.customer_id)));
console.log(`Found ${waToPurge.length} non-website mock WhatsApp contacts to purge.`);

if (waToPurge.length > 0) {
  db.transaction(() => {
    for (const w of waToPurge) {
      db.execute('DELETE FROM whatsapp_chat_messages WHERE contact_id = ?', [w.id]);
      db.execute('DELETE FROM whatsapp_conversations WHERE contact_id = ?', [w.id]);
      db.execute('DELETE FROM whatsapp_contact_consents WHERE contact_id = ?', [w.id]);
      db.execute('DELETE FROM whatsapp_campaign_recipients WHERE contact_id = ?', [w.id]);
      db.execute('DELETE FROM whatsapp_contacts WHERE id = ?', [w.id]);
    }
  });
  console.log(`Successfully purged ${waToPurge.length} mock WhatsApp contacts.`);
}

console.log('\n=== PURGE COMPLETE. CURRENT DATABASE COUNTS: ===');
console.log('Products:', db.queryOne('SELECT COUNT(*) as c FROM products').c);
console.log('Product Variants:', db.queryOne('SELECT COUNT(*) as c FROM product_variants').c);
console.log('Customers:', db.queryOne('SELECT COUNT(*) as c FROM customers').c);
console.log('Orders:', db.queryOne('SELECT COUNT(*) as c FROM orders').c);
console.log('Order Items:', db.queryOne('SELECT COUNT(*) as c FROM order_items').c);
console.log('WhatsApp Contacts:', db.queryOne('SELECT COUNT(*) as c FROM whatsapp_contacts').c);
