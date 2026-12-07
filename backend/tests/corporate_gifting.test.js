// Corporate Gifting & Hamper CRM Unit Tests
const test = require('node:test');
const assert = require('node:assert');
const { getDb, execute, queryOne } = require('../src/db');
const corporateGiftingService = require('../src/services/corporateGiftingService');

getDb();

test('Corporate Gifting: Create enquiry, normalize phone, and list with search', () => {
  const enquiry = corporateGiftingService.createEnquiry({
    company_name: 'Tech Mahindra Ltd',
    contact_person: 'Raghavan Iyer',
    phone: '09849012345',
    email: 'raghavan.i@techm.com',
    min_order_qty: '100-200',
    delivery_locations: 'Multiple',
    budget_per_hamper: 1800,
    selected_products: ['desi-cow-ghee-250g', 'walnuts-250g', 'kaju-katli-250g'],
    custom_packaging_req: 'Branded festive outer box with gold embossing'
  });

  assert.ok(enquiry.id);
  assert.strictEqual(enquiry.company_name, 'Tech Mahindra Ltd');
  assert.strictEqual(enquiry.phone, '+919849012345');
  assert.strictEqual(enquiry.status, 'NEW');
  assert.strictEqual(enquiry.selected_products.length, 3);

  // Search
  const list = corporateGiftingService.listEnquiries({ search: 'Raghavan' });
  assert.ok(list.enquiries.length > 0);
  assert.strictEqual(list.enquiries[0].id, enquiry.id);

  // Status update
  const updated = corporateGiftingService.updateEnquiryStatus(enquiry.id, {
    status: 'CONTACTED',
    internal_notes: 'Spoke with Raghavan, shared sample hamper brochure.'
  });
  assert.strictEqual(updated.status, 'CONTACTED');
  assert.ok(updated.internal_notes.includes('brochure'));

  // Quotation
  const quoted = corporateGiftingService.createQuotation(enquiry.id, {
    quotation_amount: 180000,
    internal_notes: 'Quotation sent for 100 executive hampers at ₹1,800 each'
  });
  assert.strictEqual(quoted.status, 'QUOTED');
  assert.strictEqual(quoted.quotation_amount, 180000);

  // Convert to order
  const conversion = corporateGiftingService.convertToOrder(enquiry.id, {
    final_amount: 180000,
    delivery_address: 'Tech Mahindra SEZ, Madhapur, Hyderabad'
  });
  assert.strictEqual(conversion.success, true);
  assert.ok(conversion.order_id);

  // Verify order in database
  const order = queryOne('SELECT * FROM orders WHERE id = ?', [conversion.order_id]);
  assert.ok(order);
  assert.ok(order.notes.includes('Corporate Hamper'));
  assert.strictEqual(order.total_amount, 180000);

  // Verify metrics
  const metrics = corporateGiftingService.getGiftingMetrics();
  assert.ok(metrics.total_enquiries >= 1);
  assert.ok(metrics.realized_corporate_revenue >= 180000);

  // Clean up test data
  execute('DELETE FROM orders WHERE id = ?', [conversion.order_id]);
  execute('DELETE FROM corporate_gifting_enquiries WHERE id = ?', [enquiry.id]);
});
