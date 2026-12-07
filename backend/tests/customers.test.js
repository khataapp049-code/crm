// Customer Management Unit Tests
const test = require('node:test');
const assert = require('node:assert');
const { getDb } = require('../src/db');
const { 
  normalizePhone, 
  listCustomers, 
  getCustomer360, 
  createOrUpdateCustomer, 
  updateCustomer,
  addCustomerNote 
} = require('../src/services/customerService');

// Ensure DB is initialized
getDb();

test('Customer: Phone number normalization to E.164', () => {
  assert.strictEqual(normalizePhone('9849012345'), '+919849012345');
  assert.strictEqual(normalizePhone('+919849012345'), '+919849012345');
  assert.strictEqual(normalizePhone('91-98490-12345'), '+919849012345');
});

test('Customer: Create or update customer and retrieve 360 profile', () => {
  const testPhone = '+919849999888';
  const customer = createOrUpdateCustomer({
    phone: testPhone,
    full_name: 'Anita Devi',
    email: 'anita.devi@example.com',
    notes: 'Likes cold-pressed oils',
    address: {
      line1: 'Flat 101, Lakeview Apts',
      city: 'Hyderabad',
      pincode: '500007'
    }
  });

  assert.ok(customer.id);
  assert.strictEqual(customer.full_name, 'Anita Devi');
  assert.strictEqual(customer.phone, testPhone);
  assert.strictEqual(customer.loyalty_points, 50, 'New customers receive 50 bonus loyalty points');

  // Add staff note
  const note = addCustomerNote(customer.id, 'usr_manager', 'Prefers glass bottles over tin containers');
  assert.ok(note.id);

  // Retrieve Customer 360
  const profile = getCustomer360(customer.id);
  assert.ok(profile);
  assert.strictEqual(profile.full_name, 'Anita Devi');
  assert.strictEqual(profile.addresses.length >= 1, true);
  assert.strictEqual(profile.notes.length >= 1, true);
  assert.strictEqual(profile.loyaltyHistory.length >= 1, true);
});

test('Customer: List customers with search and pagination', () => {
  const result = listCustomers({ search: 'Vignesh', page: 1, limit: 10 });
  assert.strictEqual(result.customers.length >= 1, true);
  assert.ok(result.customers[0].full_name.includes('Vignesh'));
});

test('Customer: Update customer profile fields and verify persistence', () => {
  const customer = createOrUpdateCustomer({
    phone: '+919988776655',
    full_name: 'Dr. Srinivas Rao',
    rfm_segment: 'VIP',
    notes: 'Loyal doctor customer'
  });

  const updated = updateCustomer(customer.id, {
    full_name: 'Dr. Srinivas Rao MD',
    rfm_segment: 'VIP',
    notes: 'Updated VIP doctor customer'
  });
  assert.strictEqual(updated.full_name, 'Dr. Srinivas Rao MD');
  assert.strictEqual(updated.rfm_segment, 'VIP');

  const profile = getCustomer360(customer.id);
  assert.strictEqual(profile.full_name, 'Dr. Srinivas Rao MD');
  assert.strictEqual(profile.rfm_segment, 'VIP');
});
