// Loyalty Points Ledger Unit Tests
const test = require('node:test');
const assert = require('node:assert');
const { getDb, queryOne } = require('../src/db');
const { getCustomerLoyalty, awardPoints, redeemPoints, getLoyaltySummary } = require('../src/services/loyaltyService');

getDb();

test('Loyalty: Award, redeem and double-entry ledger balance', () => {
  const cust = queryOne('SELECT id FROM customers LIMIT 1');
  const customerId = cust ? cust.id : 'cust_6b12f11e';
  const initial = getCustomerLoyalty(customerId);
  const startBalance = initial.current_balance;

  // Award 100 points
  const awarded = awardPoints(customerId, 100, null, 'Special festival bonus');
  assert.strictEqual(awarded.new_balance, startBalance + 100);

  // Redeem 50 points
  const redeemed = redeemPoints(customerId, 50, null, 'Redeemed on counter checkout');
  assert.strictEqual(redeemed.new_balance, startBalance + 50);

  // Check ledger summary
  const summary = getLoyaltySummary();
  assert.ok(summary.total_issued > 0);
  assert.ok(summary.active_liability_points > 0);

  // Guard against over-redemption
  assert.throws(() => {
    redeemPoints(customerId, 999999, null, 'Overdraw');
  }, /Insufficient loyalty points/);
});
