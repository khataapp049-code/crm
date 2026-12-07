// Inventory & Product Catalog Unit Tests
const test = require('node:test');
const assert = require('node:assert');
const { getDb, queryOne } = require('../src/db');
const { listCatalogWithStock, adjustStock, getInventoryLogs, createProduct } = require('../src/services/inventoryService');

getDb();

test('Inventory: Catalog list with variants and stock categorization', () => {
  const result = listCatalogWithStock();
  assert.ok(result.products.length > 0);
  assert.ok(result.raw_variants.length > 0);

  const sampleProd = result.products[0];
  assert.ok(sampleProd);
  assert.ok(sampleProd.variants.length >= 1);
});

test('Inventory: Stock adjustment with audit trail and negative stock guard', () => {
  const variant = queryOne('SELECT * FROM product_variants LIMIT 1');
  assert.ok(variant, 'Active product variant must exist');
  const initialStock = variant.stock_quantity;

  // Add 10 units
  const res = adjustStock({
    variant_id: variant.id,
    change_qty: 10,
    reason: 'RESTOCK',
    user_id: 'usr_inventory',
    notes: 'Received fresh consignment'
  });

  assert.strictEqual(res.new_stock, initialStock + 10);

  // Check audit log
  const logs = getInventoryLogs({ variant_id: variant.id, limit: 1 });
  assert.strictEqual(logs.length, 1);
  assert.strictEqual(logs[0].change_qty, 10);
  assert.strictEqual(logs[0].reason, 'RESTOCK');

  // Guard against negative stock
  assert.throws(() => {
    adjustStock({
      variant_id: variant.id,
      change_qty: -999999,
      reason: 'DAMAGE'
    });
  }, /Cannot adjust stock below zero/);
});

test('Inventory: Create new product and verify catalog persistence', () => {
  const testSku = 'TEST-INV-' + Date.now();
  const prod = createProduct({
    title: 'Test Catalog Sample Item',
    category_name: 'Raw Honey',
    price: 850,
    stock: 25,
    sku: testSku
  });

  assert.ok(prod.product_id);
  assert.strictEqual(prod.title, 'Test Catalog Sample Item');
  assert.strictEqual(prod.stock_quantity, 25);

  const dbItem = queryOne('SELECT * FROM product_variants WHERE sku = ?', [testSku]);
  assert.ok(dbItem);
  assert.strictEqual(dbItem.price, 850);

  // Clean up test fixture immediately so it does not pollute the catalog or duplicate products
  const { execute } = require('../src/db');
  execute('DELETE FROM inventory_logs WHERE product_variant_id = ?', [dbItem.id]);
  execute('DELETE FROM product_variants WHERE id = ?', [dbItem.id]);
  execute('DELETE FROM products WHERE id = ?', [prod.product_id]);
});
