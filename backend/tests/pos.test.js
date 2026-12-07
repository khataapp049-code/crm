// POS Counter Sale Unit Tests
const test = require('node:test');
const assert = require('node:assert');
const { getDb, queryOne } = require('../src/db');
const { createPOSSale } = require('../src/services/posService');

getDb();

test('POS: Create physical-store sale with atomic inventory decrement & loyalty reward', () => {
  const variant = queryOne('SELECT * FROM product_variants WHERE is_active = 1 LIMIT 1');
  assert.ok(variant);

  // Ensure sufficient test stock
  const db = getDb();
  db.exec(`UPDATE product_variants SET stock_quantity = 50 WHERE id = '${variant.id}'`);
  const initialStock = 50;

  const sale = createPOSSale({
    customer_phone: '+919955112233',
    customer_name: 'Vikram Joshi',
    store_id: 'store_hyd_ddc',
    items: [
      { variant_id: variant.id, quantity: 2 }
    ],
    payment_method: 'UPI',
    discount: 40.0,
    cashier_id: 'usr_cashier'
  });

  assert.ok(sale.order_id);
  assert.ok(sale.order_number.startsWith('NB-POS-'));
  assert.strictEqual(sale.subtotal, variant.price * 2);
  assert.strictEqual(sale.discount, 40.0);
  assert.strictEqual(sale.total_amount, (variant.price * 2) - 40.0);
  assert.ok(sale.points_earned > 0, 'Must award loyalty points on POS purchase');
  assert.ok(sale.receipt_text.includes('Vikram Joshi'));

  // Verify stock decremented by 2
  const variantAfter = queryOne('SELECT stock_quantity FROM product_variants WHERE id = ?', [variant.id]);
  assert.strictEqual(variantAfter.stock_quantity, initialStock - 2);

  // Verify inventory log entry created
  const log = queryOne(
    'SELECT * FROM inventory_logs WHERE reference_id = ? AND product_variant_id = ?',
    [sale.order_id, variant.id]
  );
  assert.ok(log);
  assert.strictEqual(log.change_qty, -2);
  assert.strictEqual(log.reason, 'POS_SALE');
});

test('POS: Rejects sale if requested quantity exceeds available stock', () => {
  const variant = queryOne('SELECT * FROM product_variants WHERE is_active = 1 LIMIT 1');
  assert.throws(() => {
    createPOSSale({
      customer_phone: '+919955112233',
      items: [
        { variant_id: variant.id, quantity: 99999 } // Ridiculously high quantity
      ]
    });
  }, /Insufficient stock/);
});
