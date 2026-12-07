const db = require('../backend/src/db');

console.log('=== DATA AUDIT: WEBSITE VS ADDITIONAL LOCAL/MOCK DATA ===\n');

// 1. Products
const totalProds = db.queryOne('SELECT COUNT(*) as c FROM products').c;
const webProds = db.queryOne('SELECT COUNT(*) as c FROM products WHERE website_id IS NOT NULL').c;
const extraProds = db.queryOne('SELECT COUNT(*) as c FROM products WHERE website_id IS NULL').c;
console.log(`Products: Total = ${totalProds} | From Website = ${webProds} | Additional/Mock = ${extraProds}`);
if (extraProds > 0) {
  const sampleExtra = db.query('SELECT id, title, slug FROM products WHERE website_id IS NULL LIMIT 5');
  console.log('Sample additional products:', sampleExtra);
}

// 2. Product Variants
const totalVars = db.queryOne('SELECT COUNT(*) as c FROM product_variants').c;
const webVars = db.queryOne('SELECT COUNT(*) as c FROM product_variants WHERE website_id IS NOT NULL').c;
const extraVars = db.queryOne('SELECT COUNT(*) as c FROM product_variants WHERE website_id IS NULL').c;
console.log(`Variants: Total = ${totalVars} | From Website = ${webVars} | Additional/Mock = ${extraVars}`);

// 3. Customers
const totalCusts = db.queryOne('SELECT COUNT(*) as c FROM customers').c;
const webCusts = db.queryOne('SELECT COUNT(*) as c FROM customers WHERE website_id IS NOT NULL').c;
const extraCusts = db.queryOne('SELECT COUNT(*) as c FROM customers WHERE website_id IS NULL').c;
console.log(`Customers: Total = ${totalCusts} | From Website = ${webCusts} | Additional/Mock = ${extraCusts}`);
if (extraCusts > 0) {
  const sampleExtraCust = db.query('SELECT id, full_name, phone FROM customers WHERE website_id IS NULL LIMIT 5');
  console.log('Sample additional customers:', sampleExtraCust);
}

// 4. Orders
const totalOrds = db.queryOne('SELECT COUNT(*) as c FROM orders').c;
const webOrds = db.queryOne('SELECT COUNT(*) as c FROM orders WHERE website_id IS NOT NULL').c;
const extraOrds = db.queryOne('SELECT COUNT(*) as c FROM orders WHERE website_id IS NULL').c;
console.log(`Orders: Total = ${totalOrds} | From Website = ${webOrds} | Additional/Mock = ${extraOrds}`);
if (extraOrds > 0) {
  const sampleExtraOrd = db.query('SELECT id, order_number, channel, total_amount FROM orders WHERE website_id IS NULL LIMIT 5');
  console.log('Sample additional orders:', sampleExtraOrd);
}

// 5. WhatsApp Contacts
const totalContacts = db.queryOne('SELECT COUNT(*) as c FROM whatsapp_contacts').c;
const webContacts = db.queryOne("SELECT COUNT(*) as c FROM whatsapp_contacts WHERE opt_in_source = 'WEBSITE_SYNC' OR opt_in_source = 'STOREFRONT_CHECKOUT' OR customer_id IN (SELECT id FROM customers WHERE website_id IS NOT NULL)").c;
const extraContacts = totalContacts - webContacts;
console.log(`WhatsApp Contacts: Total = ${totalContacts} | From Website = ${webContacts} | Additional/Mock = ${extraContacts}`);
if (extraContacts > 0) {
  const sampleExtraWa = db.query("SELECT id, name, phone, opt_in_source FROM whatsapp_contacts WHERE opt_in_source NOT IN ('WEBSITE_SYNC', 'STOREFRONT_CHECKOUT') AND (customer_id IS NULL OR customer_id IN (SELECT id FROM customers WHERE website_id IS NULL)) LIMIT 5");
  console.log('Sample additional contacts:', sampleExtraWa);
}

// 6. Corporate Gifting Enquiries
const totalCorp = db.queryOne('SELECT COUNT(*) as c FROM corporate_gifting_enquiries').c;
console.log(`Corporate Gifting Enquiries: Total = ${totalCorp}`);

// 7. Categories
const categories = db.query('SELECT id, name, slug FROM categories');
console.log(`Categories (${categories.length}):`, categories.map(c => `${c.name} (${c.slug})`).join(', '));
