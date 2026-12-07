const db = require('../backend/src/db');

const segments = [
  {
    name: 'Ghee Buyers',
    sql: "SELECT COUNT(DISTINCT o.customer_id) as c FROM orders o JOIN order_items oi ON o.id = oi.order_id WHERE LOWER(oi.product_name) LIKE '%ghee%'"
  },
  {
    name: 'Oil Buyers',
    sql: "SELECT COUNT(DISTINCT o.customer_id) as c FROM orders o JOIN order_items oi ON o.id = oi.order_id WHERE LOWER(oi.product_name) LIKE '%oil%'"
  },
  {
    name: 'Honey Buyers',
    sql: "SELECT COUNT(DISTINCT o.customer_id) as c FROM orders o JOIN order_items oi ON o.id = oi.order_id WHERE LOWER(oi.product_name) LIKE '%honey%'"
  },
  {
    name: 'Traditional Sweets Buyers',
    sql: "SELECT COUNT(DISTINCT o.customer_id) as c FROM orders o JOIN order_items oi ON o.id = oi.order_id WHERE LOWER(oi.product_name) LIKE '%sweet%' OR LOWER(oi.product_name) LIKE '%kalakand%' OR LOWER(oi.product_name) LIKE '%laddu%' OR LOWER(oi.product_name) LIKE '%barfi%' OR LOWER(oi.product_name) LIKE '%halwa%' OR LOWER(oi.product_name) LIKE '%jamun%'"
  },
  {
    name: 'Grains Buyers',
    sql: "SELECT COUNT(DISTINCT o.customer_id) as c FROM orders o JOIN order_items oi ON o.id = oi.order_id WHERE LOWER(oi.product_name) LIKE '%flour%' OR LOWER(oi.product_name) LIKE '%wheat%' OR LOWER(oi.product_name) LIKE '%rice%' OR LOWER(oi.product_name) LIKE '%millet%' OR LOWER(oi.product_name) LIKE '%dal%'"
  },
  {
    name: 'Corporate & Hampers',
    sql: "SELECT COUNT(*) as c FROM corporate_gifting_enquiries"
  },
  {
    name: 'VIP / High-Value Customers',
    sql: "SELECT COUNT(*) as c FROM customers WHERE rfm_segment = 'VIP' OR total_spent >= 5000"
  },
  {
    name: 'Repeat Customers',
    sql: "SELECT COUNT(*) as c FROM customers WHERE total_orders >= 2"
  },
  {
    name: 'First-time Customers',
    sql: "SELECT COUNT(*) as c FROM customers WHERE total_orders = 1"
  },
  {
    name: 'Inactive Customers (>90 days)',
    sql: "SELECT COUNT(*) as c FROM customers WHERE rfm_segment = 'AT_RISK'"
  }
];

console.log('--- REAL DYNAMIC SEGMENT COUNTS ---');
for (const s of segments) {
  const count = db.queryOne(s.sql).c;
  console.log(`${s.name}: ${count}`);
}
