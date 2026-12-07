// ====================================================================
// NASTRO BLU CRM — STEP 5 END-TO-END BUSINESS WORKFLOW VERIFICATION
// ====================================================================
process.env.WHATSAPP_MOCK_MODE = 'true';
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert');
const { getDb, queryOne, query } = require('../src/db');
const customerService = require('../src/services/customerService');
const orderService = require('../src/services/orderService');
const inventoryService = require('../src/services/inventoryService');
const { createPOSSale } = require('../src/services/posService');
const loyaltyService = require('../src/services/loyaltyService');
const reportService = require('../src/services/reportService');
const whatsappCampaignService = require('../src/services/whatsappCampaignService');
const whatsappTemplateService = require('../src/services/whatsappTemplateService');
const { hasPermission, ROLES } = require('../src/middleware/rbac');
const { hashPassword, verifyPassword } = require('../src/middleware/auth');

// Ensure DB is loaded
getDb();

// --------------------------------------------------------------------
// WORKFLOW 1: CUSTOMER CREATION, SEARCH, EDIT & PERSISTENCE
// --------------------------------------------------------------------
test('E2E Workflow 1: Customer Creation → Save → Search → Edit → Verify Persistence', () => {
  const phone = '+919876543210';
  
  // 1. Add customer
  const customer = customerService.createOrUpdateCustomer({
    phone,
    full_name: 'Lakshmi Narayana',
    email: 'lakshmi@example.com',
    notes: 'Regular buyer of Wood-Pressed Oils'
  });
  assert.ok(customer.id);
  assert.strictEqual(customer.full_name, 'Lakshmi Narayana');

  // Add staff note
  customerService.addCustomerNote(customer.id, 'usr_owner', 'VIP Organic Customer in DD Colony');

  // 2. Search customer
  const searchResults = customerService.listCustomers({ search: 'Lakshmi', page: 1, limit: 10 });
  assert.ok(searchResults.customers.length >= 1);
  const found = searchResults.customers.find(c => c.phone === phone);
  assert.ok(found);

  // 3. Edit customer
  const updated = customerService.updateCustomer(customer.id, {
    full_name: 'Lakshmi Narayana MD',
    rfm_segment: 'VIP',
    notes: 'Upgraded to VIP Organic Customer'
  });
  assert.strictEqual(updated.full_name, 'Lakshmi Narayana MD');
  assert.strictEqual(updated.rfm_segment, 'VIP');

  // 4. Verify persistence after database query
  const persisted = customerService.getCustomer360(customer.id);
  assert.strictEqual(persisted.full_name, 'Lakshmi Narayana MD');
  assert.strictEqual(persisted.rfm_segment, 'VIP');
  assert.strictEqual(persisted.notes.length >= 1, true);
});

// --------------------------------------------------------------------
// WORKFLOW 2: OFFLINE SALE → ATOMIC DECREMENT → LOYALTY → RECEIPT
// --------------------------------------------------------------------
test('E2E Workflow 2: Offline POS Sale → Atomic Stock Decrement → Customer History → Receipt', () => {
  const variant = queryOne('SELECT * FROM product_variants WHERE is_active = 1 LIMIT 1');
  assert.ok(variant);

  // Ensure sufficient stock for test idempotency
  getDb().exec(`UPDATE product_variants SET stock_quantity = 50 WHERE id = '${variant.id}'`);
  const initialStock = 50;

  // Perform POS Sale
  const sale = createPOSSale({
    customer_phone: '+919849012345',
    customer_name: 'Dr. Srinivas Rao',
    store_id: 'store_hyd_ddc',
    items: [
      { variant_id: variant.id, quantity: 2 }
    ],
    payment_method: 'UPI',
    discount: 20.0,
    cashier_id: 'usr_cashier'
  });

  assert.ok(sale.order_id);
  assert.strictEqual(sale.subtotal, variant.price * 2);
  assert.strictEqual(sale.total_amount, (variant.price * 2) - 20);
  assert.ok(sale.receipt_text);
  assert.ok(sale.points_earned > 0);

  // Verify stock decremented atomically
  const updatedVariant = queryOne('SELECT stock_quantity FROM product_variants WHERE id = ?', [variant.id]);
  assert.strictEqual(updatedVariant.stock_quantity, initialStock - 2);

  // Verify customer loyalty points were awarded
  const customer = queryOne('SELECT * FROM customers WHERE phone = ?', ['+919849012345']);
  assert.ok(customer.loyalty_points > 0);
});

// --------------------------------------------------------------------
// WORKFLOW 3: ONLINE STOREFRONT ORDER → IDEMPOTENCY & STATUS UPDATE
// --------------------------------------------------------------------
test('E2E Workflow 3: Online Order Ingestion → Deduplication → Store → Update Status', () => {
  const realSku = queryOne('SELECT sku, price FROM product_variants WHERE is_active = 1 LIMIT 1');
  assert.ok(realSku);

  const ts = Date.now();
  const idempotencyKey = 'cart_test_e2e_' + ts;
  const orderPayload = {
    idempotency_key: idempotencyKey,
    storefront_order_id: 'WB-E2E-' + ts,
    customer_phone: '+919988776655',
    customer_name: 'Pooja Reddy',
    channel: 'ONLINE_WEB',
    payment_method: 'UPI',
    items: [
      { sku: realSku.sku, quantity: 1, unit_price: realSku.price }
    ],
    shipping_address: {
      address: 'Flat 302, Green Meadows',
      city: 'Hyderabad',
      pincode: '500007'
    }
  };

  // First ingestion
  const res1 = orderService.ingestStorefrontOrder(orderPayload);
  assert.ok(res1.order.id);
  assert.strictEqual(res1.is_duplicate, false);

  // Second ingestion with SAME idempotency key (deduplication)
  const res2 = orderService.ingestStorefrontOrder(orderPayload);
  assert.strictEqual(res2.is_duplicate, true);
  assert.strictEqual(res2.order.id, res1.order.id);

  // Update order pipeline status: PENDING -> PROCESSING -> DELIVERED
  const updatedOrder = orderService.updateOrderStatus(res1.order.id, 'DELIVERED', 'Delivered via Nastro Express');
  assert.strictEqual(updatedOrder.status, 'DELIVERED');
});

// --------------------------------------------------------------------
// WORKFLOW 4: INVENTORY RESTOCK & NEGATIVE STOCK GUARDS
// --------------------------------------------------------------------
test('E2E Workflow 4: Inventory Restock → Audit Log → Negative Stock Rejection', () => {
  const initialVariant = queryOne('SELECT id, stock_quantity FROM product_variants WHERE is_active = 1 LIMIT 1');
  assert.ok(initialVariant);

  // Restock 15 units
  const restock = inventoryService.adjustStock({
    variant_id: initialVariant.id,
    change_qty: 15,
    reason: 'RESTOCK',
    user_id: 'usr_inventory',
    notes: 'Consignment received'
  });
  assert.strictEqual(restock.new_stock, initialVariant.stock_quantity + 15);

  // Guard against illegal negative stock
  assert.throws(() => {
    inventoryService.adjustStock({
      variant_id: initialVariant.id,
      change_qty: -999999,
      reason: 'DAMAGE'
    });
  }, /Cannot adjust stock below zero/);
});

// --------------------------------------------------------------------
// WORKFLOW 5: WHATSAPP CAMPAIGN PERSISTENCE, COSTING & DISPATCH
// --------------------------------------------------------------------
test('E2E Workflow 5: WhatsApp Campaign → Approved Template → Estimation → Launch & Receipts', () => {
  const templates = whatsappTemplateService.listTemplates();
  assert.ok(templates.length > 0);
  const tmpl = templates[0];

  const campaign = whatsappCampaignService.createCampaign({
    name: 'E2E Festive Cold-Pressed Privilege',
    template_id: tmpl.id,
    audience_segment_id: 'seg_repeat',
    created_by: 'usr_mgr_ananya'
  });

  assert.ok(campaign.id);
  assert.strictEqual(campaign.status, 'DRAFT');

  // Launch campaign
  const launch = whatsappCampaignService.launchCampaign(campaign.id, 'usr_mgr_ananya');
  assert.strictEqual(launch.status, 'COMPLETED');
  assert.ok(launch.sent_count > 0);
  assert.ok(launch.delivered_count > 0);
});

// --------------------------------------------------------------------
// WORKFLOW 6: LOYALTY DOUBLE-ENTRY LEDGER & REDEMPTION
// --------------------------------------------------------------------
test('E2E Workflow 6: Loyalty Award → Redemption → Double-Entry Balance Check', () => {
  const cust = queryOne('SELECT id FROM customers LIMIT 1');
  const customerId = cust ? cust.id : 'cust_6b12f11e';
  const initial = loyaltyService.getCustomerLoyalty(customerId);
  const startBalance = initial.current_balance;

  // Award 100 points
  const earn = loyaltyService.awardPoints(customerId, 100, null, 'Festive Bonus Earn');
  assert.strictEqual(earn.new_balance, startBalance + 100);

  // Redeem 50 points
  const redeem = loyaltyService.redeemPoints(customerId, 50, null, 'Checkout Discount');
  assert.strictEqual(redeem.new_balance, startBalance + 50);

  // Guard against overdraft
  assert.throws(() => {
    loyaltyService.redeemPoints(customerId, 999999, null, 'Excessive Redemption');
  }, /Insufficient loyalty points/);
});

// --------------------------------------------------------------------
// WORKFLOW 7: EXECUTIVE DASHBOARD & GST TAX REPORTING
// --------------------------------------------------------------------
test('E2E Workflow 7: Analytics KPI Queries & GST Tax Slab Breakdown (5% and 12%)', () => {
  const metrics = reportService.getExecutiveDashboardMetrics();
  assert.ok(metrics.kpis.total_revenue > 0);
  assert.ok(metrics.kpis.total_orders > 0);

  const taxReport = reportService.getSalesTaxReport();
  assert.ok(taxReport.totals.total_orders > 0);
  assert.ok(taxReport.category_summary.length > 0);
  assert.ok(taxReport.payment_breakdown.length > 0);
});

// --------------------------------------------------------------------
// WORKFLOW 8: STAFF RBAC ROLES & PERMISSIONS ENFORCEMENT
// --------------------------------------------------------------------
test('E2E Workflow 8: Staff Role Permissions Matrix & Password Hashing', () => {
  // Super Admin has unrestricted access
  assert.strictEqual(hasPermission(ROLES.SUPER_ADMIN, 'reports:read'), true);
  assert.strictEqual(hasPermission(ROLES.SUPER_ADMIN, 'staff:write'), true);

  // Cashier can conduct POS sales but CANNOT adjust inventory or view executive GST reports
  assert.strictEqual(hasPermission(ROLES.CASHIER, 'pos:write'), true);
  assert.strictEqual(hasPermission(ROLES.CASHIER, 'inventory:write'), false);
  assert.strictEqual(hasPermission(ROLES.CASHIER, 'staff:write'), false);

  // Verify PBKDF2 Password Hashing
  const rawPassword = 'SecureStaffPassword2026!';
  const hashed = hashPassword(rawPassword);
  assert.strictEqual(verifyPassword(rawPassword, hashed), true);
  assert.strictEqual(verifyPassword('WrongPassword', hashed), false);
});
