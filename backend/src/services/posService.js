// Physical Store POS Counter Billing Service
const { query, queryOne, execute, transaction } = require('../db');
const { createOrUpdateCustomer, recalculateRFM } = require('./customerService');
const crypto = require('node:crypto');
const config = require('../config');

function createPOSSale({
  customer_phone,
  customer_name = 'Walk-in Customer',
  store_id = 'store_hyd_ddc',
  items = [],
  payment_method = 'UPI',
  discount = 0.0,
  notes = '',
  cashier_id = null
}) {
  if (!items || items.length === 0) {
    throw new Error('POS Sale must contain at least one line item');
  }

  return transaction(() => {
    // 1. Resolve or create customer
    const customer = createOrUpdateCustomer({
      phone: customer_phone || '+919999999999',
      full_name: customer_name
    });

    // 2. Validate items & calculate totals
    let subtotal = 0.0;
    const itemRecords = [];

    for (const item of items) {
      const variant = queryOne(
        `SELECT pv.*, p.title as product_title 
         FROM product_variants pv 
         JOIN products p ON pv.product_id = p.id 
         WHERE pv.id = ? AND pv.is_active = 1`,
        [item.variant_id]
      );

      if (!variant) {
        throw new Error(`Product variant ${item.variant_id} not found or inactive`);
      }

      if (variant.stock_quantity < item.quantity) {
        throw new Error(
          `Insufficient stock for "${variant.product_title} (${variant.title})". Requested: ${item.quantity}, In Stock: ${variant.stock_quantity}`
        );
      }

      const lineTotal = variant.price * item.quantity;
      subtotal += lineTotal;

      itemRecords.push({
        variant,
        quantity: item.quantity,
        unit_price: variant.price,
        line_total: lineTotal
      });
    }

    const discountAmount = Math.max(0, parseFloat(discount) || 0);
    const totalAmount = Math.max(0, subtotal - discountAmount);

    // 3. Generate Order Number: NB-POS-YYYYMMDD-XXXX
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
    const orderNumber = `NB-POS-${dateStr}-${randomSuffix}`;
    const orderId = 'ord_' + crypto.randomUUID().slice(0, 8);

    // 4. Create Order Record
    execute(
      `INSERT INTO orders (
        id, order_number, customer_id, store_id, channel, status, 
        payment_status, payment_method, subtotal, discount, tax, 
        delivery_fee, total_amount, notes, created_by, created_at
      ) VALUES (?, ?, ?, ?, 'STORE_POS', 'COMPLETED', 'PAID', ?, ?, ?, 0.0, 0.0, ?, ?, ?, datetime('now'))`,
      [
        orderId,
        orderNumber,
        customer.id,
        store_id,
        payment_method,
        subtotal,
        discountAmount,
        totalAmount,
        notes,
        cashier_id
      ]
    );

    // 5. Create Order Items & Atomically Decrement Inventory
    for (const rec of itemRecords) {
      const itemId = 'item_' + crypto.randomUUID().slice(0, 8);
      execute(
        `INSERT INTO order_items (id, order_id, product_variant_id, product_name, variant_name, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          itemId,
          orderId,
          rec.variant.id,
          rec.variant.product_title,
          rec.variant.title,
          rec.unit_price,
          rec.quantity,
          rec.line_total
        ]
      );

      // Decrement stock
      const newBalance = rec.variant.stock_quantity - rec.quantity;
      execute(
        `UPDATE product_variants SET stock_quantity = ? WHERE id = ?`,
        [newBalance, rec.variant.id]
      );

      // Log stock movement
      execute(
        `INSERT INTO inventory_logs (id, product_variant_id, store_id, change_qty, balance_after, reason, reference_id, user_id)
         VALUES (?, ?, ?, ?, ?, 'POS_SALE', ?, ?)`,
        [
          'invlog_' + crypto.randomUUID().slice(0, 8),
          rec.variant.id,
          store_id,
          -rec.quantity,
          newBalance,
          orderId,
          cashier_id
        ]
      );
    }

    // 6. Calculate & Award Loyalty Points (5% reward)
    const pointsEarned = Math.floor((totalAmount / 100) * config.loyalty.pointsPer100Rupees);
    let newLoyaltyBalance = customer.loyalty_points;

    if (pointsEarned > 0) {
      newLoyaltyBalance += pointsEarned;
      execute(
        `UPDATE customers SET loyalty_points = ? WHERE id = ?`,
        [newLoyaltyBalance, customer.id]
      );

      execute(
        `INSERT INTO loyalty_ledger (id, customer_id, points_change, balance_after, type, order_id, notes)
         VALUES (?, ?, ?, ?, 'EARNED_PURCHASE', ?, ?)`,
        [
          'loy_' + crypto.randomUUID().slice(0, 8),
          customer.id,
          pointsEarned,
          newLoyaltyBalance,
          orderId,
          `Reward points for POS counter purchase ${orderNumber}`
        ]
      );
    }

    // 7. Update Customer Metrics & Recalculate RFM
    recalculateRFM(customer.id);

    // 8. Generate Digital WhatsApp Receipt Payload
    const receiptContent = `*NASTRO BLU RETAIL RECEIPT*\n` +
      `--------------------------------\n` +
      `Receipt No: ${orderNumber}\n` +
      `Date: ${new Date().toLocaleDateString('en-IN')}\n` +
      `Store: D.D. Colony, Bagh Amberpet\n` +
      `Customer: ${customer.full_name}\n` +
      `--------------------------------\n` +
      itemRecords.map(i => `• ${i.variant.product_title} (${i.variant.title}) x${i.quantity} = ₹${i.line_total}`).join('\n') +
      `\n--------------------------------\n` +
      `Subtotal: ₹${subtotal}\n` +
      (discountAmount > 0 ? `Discount: -₹${discountAmount}\n` : '') +
      `*Total Paid (${payment_method}): ₹${totalAmount}*\n` +
      `Points Earned: +${pointsEarned} pts (Bal: ${newLoyaltyBalance})\n` +
      `--------------------------------\n` +
      `Thank you for choosing pure, natural foods! 🌱`;

    execute(
      `INSERT INTO whatsapp_messages (id, customer_id, phone, message_type, template_name, content, direction, status)
       VALUES (?, ?, ?, 'TRANSACTIONAL', 'pos_digital_receipt', ?, 'OUTBOUND', 'SENT')`,
      [
        'msg_' + crypto.randomUUID().slice(0, 8),
        customer.id,
        customer.phone,
        receiptContent
      ]
    );

    return {
      order_id: orderId,
      order_number: orderNumber,
      customer_id: customer.id,
      customer_name: customer.full_name,
      customer_phone: customer.phone,
      subtotal,
      discount: discountAmount,
      total_amount: totalAmount,
      payment_method,
      items: itemRecords.map(i => ({
        product_name: i.variant.product_title,
        variant_name: i.variant.title,
        quantity: i.quantity,
        unit_price: i.unit_price,
        line_total: i.line_total
      })),
      points_earned: pointsEarned,
      loyalty_balance: newLoyaltyBalance,
      receipt_text: receiptContent
    };
  });
}

module.exports = {
  createPOSSale
};
