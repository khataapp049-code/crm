// Loyalty & Rewards (Blue Ribbon Club) Double-Entry Ledger Service
const { query, queryOne, execute, transaction } = require('../db');
const crypto = require('node:crypto');

function getCustomerLoyalty(customerId) {
  const customer = queryOne('SELECT id, full_name, phone, loyalty_points, rfm_segment FROM customers WHERE id = ?', [customerId]);
  if (!customer) throw new Error('Customer not found');

  const ledger = query(
    `SELECT * FROM loyalty_ledger WHERE customer_id = ? ORDER BY created_at DESC`,
    [customerId]
  );

  let tier = 'Silver';
  if (customer.loyalty_points >= 1000) {
    tier = 'Platinum';
  } else if (customer.loyalty_points >= 400) {
    tier = 'Gold';
  }

  return {
    customer,
    current_balance: customer.loyalty_points,
    tier,
    point_value_inr: customer.loyalty_points * 1, // 1 point = ₹1
    history: ledger
  };
}

function awardPoints(customerId, points, orderId = null, notes = 'Reward points earned') {
  const pts = parseInt(points, 10);
  if (isNaN(pts) || pts <= 0) throw new Error('Points to award must be a positive integer');

  return transaction(() => {
    const customer = queryOne('SELECT * FROM customers WHERE id = ?', [customerId]);
    if (!customer) throw new Error('Customer not found');

    const newBalance = customer.loyalty_points + pts;
    execute('UPDATE customers SET loyalty_points = ? WHERE id = ?', [newBalance, customerId]);

    const id = 'loy_' + crypto.randomUUID().slice(0, 8);
    execute(
      `INSERT INTO loyalty_ledger (id, customer_id, points_change, balance_after, type, order_id, notes)
       VALUES (?, ?, ?, ?, 'EARNED_PURCHASE', ?, ?)`,
      [id, customerId, pts, newBalance, orderId, notes]
    );

    return { id, customer_id: customerId, points_added: pts, new_balance: newBalance };
  });
}

function redeemPoints(customerId, points, orderId = null, notes = 'Redeemed on purchase') {
  const pts = parseInt(points, 10);
  if (isNaN(pts) || pts <= 0) throw new Error('Points to redeem must be a positive integer');

  return transaction(() => {
    const customer = queryOne('SELECT * FROM customers WHERE id = ?', [customerId]);
    if (!customer) throw new Error('Customer not found');

    if (customer.loyalty_points < pts) {
      throw new Error(`Insufficient loyalty points. Balance: ${customer.loyalty_points}, Requested: ${pts}`);
    }

    const newBalance = customer.loyalty_points - pts;
    execute('UPDATE customers SET loyalty_points = ? WHERE id = ?', [newBalance, customerId]);

    const id = 'loy_' + crypto.randomUUID().slice(0, 8);
    execute(
      `INSERT INTO loyalty_ledger (id, customer_id, points_change, balance_after, type, order_id, notes)
       VALUES (?, ?, ?, ?, 'REDEEMED_PURCHASE', ?, ?)`,
      [id, customerId, -pts, newBalance, orderId, notes]
    );

    return { id, customer_id: customerId, points_deducted: pts, new_balance: newBalance };
  });
}

function getLoyaltySummary() {
  const stats = queryOne(`
    SELECT 
      SUM(CASE WHEN points_change > 0 THEN points_change ELSE 0 END) as total_issued,
      SUM(CASE WHEN points_change < 0 THEN ABS(points_change) ELSE 0 END) as total_redeemed,
      (SELECT SUM(loyalty_points) FROM customers) as active_liability_points,
      (SELECT COUNT(DISTINCT customer_id) FROM loyalty_ledger) as active_members
    FROM loyalty_ledger
  `);

  const recentTransactions = query(`
    SELECT l.id, l.customer_id, c.full_name as customer_name, l.points_change, l.balance_after, l.type, l.order_id, l.notes, l.created_at
    FROM loyalty_ledger l
    LEFT JOIN customers c ON l.customer_id = c.id
    ORDER BY l.created_at DESC
    LIMIT 25
  `);

  const totalIssued = stats ? stats.total_issued || 0 : 0;
  const totalRedeemed = stats ? stats.total_redeemed || 0 : 0;
  const activeLiabilityPoints = stats ? stats.active_liability_points || 0 : 0;
  const activeLiabilityInr = activeLiabilityPoints * 1.0;
  const activeMembers = stats ? stats.active_members || 0 : 0;

  return {
    total_issued: totalIssued,
    total_redeemed: totalRedeemed,
    active_liability_points: activeLiabilityPoints,
    active_liability_inr: activeLiabilityInr,
    active_members: activeMembers,
    total_points_issued: totalIssued,
    total_points_redeemed: totalRedeemed,
    points_liability_rupees: activeLiabilityInr,
    recent_transactions: recentTransactions
  };
}

module.exports = {
  getCustomerLoyalty,
  awardPoints,
  redeemPoints,
  getLoyaltySummary
};
