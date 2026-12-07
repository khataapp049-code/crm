// Orders and Storefront Webhook Ingestion Unit Tests
const test = require('node:test');
const assert = require('node:assert');
const { getDb, queryOne } = require('../src/db');
const { ingestStorefrontOrder, updateOrderStatus, getOrderById } = require('../src/services/orderService');

getDb();

test('Orders: Idempotent storefront order ingestion', () => {
  const uniqueId = Date.now().toString();
  const idempotencyKey = 'cart_hash_' + uniqueId;
  const sampleVariant = queryOne('SELECT * FROM product_variants WHERE is_active = 1 LIMIT 1');

  const payload = {
    idempotency_key: idempotencyKey,
    storefront_order_id: 'WB-' + uniqueId.slice(-6),
    customer_phone: '+919944332211',
    customer_name: 'Harika Rao',
    customer_email: 'harika@example.com',
    channel: 'ONLINE_WEB',
    payment_method: 'UPI',
    items: [
      { variant_id: sampleVariant.id, quantity: 2, unit_price: sampleVariant.price }
    ],
    shipping_address: {
      address: 'Plot 12, DD Colony',
      city: 'Hyderabad',
      pincode: '500013'
    }
  };

  // First submission
  const res1 = ingestStorefrontOrder(payload);
  assert.strictEqual(res1.success, true);
  assert.strictEqual(res1.is_duplicate, false);
  assert.strictEqual(res1.order.subtotal, sampleVariant.price * 2);

  // Second submission with same idempotency key (must not create duplicate order)
  const res2 = ingestStorefrontOrder(payload);
  assert.strictEqual(res2.success, true);
  assert.strictEqual(res2.is_duplicate, true);
  assert.strictEqual(res2.order.id, res1.order.id);
});

test('Orders: Update order status pipeline and triggers', () => {
  const order = queryOne('SELECT * FROM orders WHERE website_id IS NOT NULL LIMIT 1');
  assert.ok(order);

  // Transition status
  const updated1 = updateOrderStatus(order.id, 'PACKED', 'usr_manager', 'Packed with protective wrap');
  assert.strictEqual(updated1.status, 'PACKED');

  const updated2 = updateOrderStatus(order.id, 'SHIPPED', 'usr_manager', 'Handed to courier');
  assert.strictEqual(updated2.status, 'SHIPPED');

  // Verify status update in database
  const refreshed = getOrderById(order.id);
  assert.strictEqual(refreshed.status, 'SHIPPED');
});
