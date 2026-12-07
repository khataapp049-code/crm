// Order Management & Storefront Webhook Ingestion Service
const { query, queryOne, execute, transaction } = require('../db');
const { createOrUpdateCustomer, recalculateRFM } = require('./customerService');
const crypto = require('node:crypto');

function listOrders({
  status = '',
  channel = '',
  payment_status = '',
  search = '',
  page = 1,
  limit = 100
} = {}) {
  const offset = (page - 1) * limit;
  let sql = `
    SELECT o.*, 
           c.full_name as customer_name, 
           c.phone as customer_phone, 
           c.email as customer_email,
           s.name as store_name,
           (SELECT COALESCE(SUM(quantity), 1) FROM order_items oi WHERE oi.order_id = o.id) as item_count
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    LEFT JOIN stores s ON o.store_id = s.id
    WHERE 1=1
  `;
  const params = [];

  if (status && status !== 'ALL') {
    sql += ' AND (LOWER(o.status) = LOWER(?) OR o.status = ?)';
    params.push(status, status);
  }

  if (channel && channel !== 'ALL') {
    sql += ' AND o.channel = ?';
    params.push(channel);
  }

  if (payment_status && payment_status !== 'ALL') {
    sql += ' AND (LOWER(o.payment_status) = LOWER(?) OR o.payment_status = ?)';
    params.push(payment_status, payment_status);
  }

  if (search) {
    sql += ' AND (o.order_number LIKE ? OR c.full_name LIKE ? OR c.phone LIKE ? OR c.email LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term, term);
  }

  sql += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const orders = query(sql, params);
  const totalRow = queryOne('SELECT COUNT(*) as count FROM orders');

  return {
    orders,
    total: totalRow ? totalRow.count : orders.length,
    page,
    limit
  };
}

function getOrderById(orderId) {
  const order = queryOne(
    `SELECT o.*, c.full_name as customer_name, c.phone as customer_phone, c.email as customer_email, s.name as store_name
     FROM orders o
     JOIN customers c ON o.customer_id = c.id
     LEFT JOIN stores s ON o.store_id = s.id
     WHERE o.id = ?`,
    [orderId]
  );

  if (!order) return null;

  const items = query(
    `SELECT oi.*, pv.sku, pv.weight_volume 
     FROM order_items oi
     LEFT JOIN product_variants pv ON oi.product_variant_id = pv.id
     WHERE oi.order_id = ?`,
    [orderId]
  );

  const communications = query(
    `SELECT * FROM whatsapp_messages WHERE customer_id = ? ORDER BY created_at DESC LIMIT 5`,
    [order.customer_id]
  );

  return {
    ...order,
    items,
    communications
  };
}

// Ingestion for orders placed on nastroblu.in or via WhatsApp cart drawer
function ingestStorefrontOrder(orderPayload) {
  const {
    idempotency_key,
    storefront_order_id,
    customer_phone,
    customer_name,
    customer_email,
    shipping_address,
    items = [],
    channel = 'ONLINE_WEB',
    payment_method = 'UPI',
    notes = ''
  } = orderPayload;

  if (!idempotency_key) {
    throw new Error('idempotency_key is required for safe order ingestion');
  }

  // Idempotency check: Return existing order if key already processed
  const existingOrder = queryOne('SELECT * FROM orders WHERE idempotency_key = ?', [idempotency_key]);
  if (existingOrder) {
    return {
      success: true,
      is_duplicate: true,
      order: getOrderById(existingOrder.id)
    };
  }

  return transaction(() => {
    // 1. Resolve or create customer
    const customer = createOrUpdateCustomer({
      phone: customer_phone,
      full_name: customer_name,
      email: customer_email,
      address: shipping_address ? {
        line1: shipping_address.line1 || shipping_address.address,
        city: shipping_address.city,
        state: shipping_address.state,
        pincode: shipping_address.pincode
      } : null
    });

    // 2. Validate items
    let subtotal = 0.0;
    const itemRecords = [];

    for (const item of items) {
      // Find variant by ID or SKU
      let variant = null;
      if (item.variant_id) {
        variant = queryOne('SELECT * FROM product_variants WHERE id = ?', [item.variant_id]);
      } else if (item.sku) {
        variant = queryOne('SELECT * FROM product_variants WHERE sku = ?', [item.sku]);
      }

      if (!variant) {
        throw new Error(`Variant not found for item: ${item.sku || item.variant_id || item.product_name}`);
      }

      const product = queryOne('SELECT title FROM products WHERE id = ?', [variant.product_id]);
      const qty = parseInt(item.quantity || 1, 10);
      const unitPrice = parseFloat(item.unit_price || variant.price);
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      itemRecords.push({
        variant,
        product_name: product ? product.title : item.product_name,
        variant_title: variant.title,
        quantity: qty,
        unit_price: unitPrice,
        line_total: lineTotal
      });
    }

    const deliveryFee = subtotal > 1500 ? 0.0 : 60.0; // Free delivery over ₹1500
    const totalAmount = subtotal + deliveryFee;

    // 3. Create Order
    const orderNumber = storefront_order_id ? `NB-${storefront_order_id}` : `NB-WEB-${Date.now().toString().slice(-6)}`;
    const orderId = 'ord_' + crypto.randomUUID().slice(0, 8);

    execute(
      `INSERT INTO orders (
        id, order_number, customer_id, store_id, channel, status, 
        payment_status, payment_method, subtotal, discount, tax, 
        delivery_fee, total_amount, idempotency_key, notes, created_at
      ) VALUES (?, ?, ?, 'store_online_wh', ?, 'PENDING', 'PENDING', ?, ?, 0.0, 0.0, ?, ?, ?, ?, datetime('now'))`,
      [
        orderId,
        orderNumber,
        customer.id,
        channel,
        payment_method,
        subtotal,
        deliveryFee,
        totalAmount,
        idempotency_key,
        notes
      ]
    );

    // 4. Create Items
    for (const item of itemRecords) {
      execute(
        `INSERT INTO order_items (id, order_id, product_variant_id, product_name, variant_name, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'item_' + crypto.randomUUID().slice(0, 8),
          orderId,
          item.variant.id,
          item.product_name,
          item.variant_title,
          item.unit_price,
          item.quantity,
          item.line_total
        ]
      );
    }

    // 5. Draft WhatsApp Order Confirmation Message
    const confirmationText = `🌿 *Nastro Blu Order Received* (Order #${orderNumber})\n\n` +
      `Namaste ${customer.full_name}!\n` +
      `We have received your order:\n` +
      itemRecords.map(i => `• ${i.product_name} (${i.variant_title}) x${i.quantity}`).join('\n') +
      `\n\nTotal: ₹${totalAmount} (incl. delivery)\n` +
      `We are preparing your package fresh. We will notify you once dispatched!`;

    execute(
      `INSERT INTO whatsapp_messages (id, customer_id, phone, message_type, template_name, content, direction, status)
       VALUES (?, ?, ?, 'TRANSACTIONAL', 'order_confirmation', ?, 'OUTBOUND', 'SENT')`,
      [
        'msg_' + crypto.randomUUID().slice(0, 8),
        customer.id,
        customer.phone,
        confirmationText
      ]
    );

    recalculateRFM(customer.id);

    return {
      success: true,
      is_duplicate: false,
      order: getOrderById(orderId)
    };
  });
}

function updateOrderStatus(orderId, newStatus, userId = null, notes = '') {
  const allowedStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'RETURNED'];
  if (!allowedStatuses.includes(newStatus)) {
    throw new Error(`Invalid order status: ${newStatus}`);
  }

  return transaction(() => {
    const order = getOrderById(orderId);
    if (!order) throw new Error('Order not found');

    const oldStatus = order.status;
    let paymentStatus = order.payment_status;

    if (newStatus === 'COMPLETED' || newStatus === 'DELIVERED') {
      paymentStatus = 'PAID';
    } else if (newStatus === 'CANCELLED' || newStatus === 'RETURNED') {
      // Restock items if cancelling a previously confirmed/packed order
      if (['CONFIRMED', 'PROCESSING', 'PACKED', 'COMPLETED'].includes(oldStatus)) {
        for (const item of order.items) {
          execute(
            `UPDATE product_variants SET stock_quantity = stock_quantity + ? WHERE id = ?`,
            [item.quantity, item.product_variant_id]
          );

          execute(
            `INSERT INTO inventory_logs (id, product_variant_id, store_id, change_qty, balance_after, reason, reference_id, user_id)
             VALUES (?, ?, ?, ?, (SELECT stock_quantity FROM product_variants WHERE id = ?), 'RETURN', ?, ?)`,
            [
              'invlog_' + crypto.randomUUID().slice(0, 8),
              item.product_variant_id,
              order.store_id,
              item.quantity,
              item.product_variant_id,
              orderId,
              userId
            ]
          );
        }
      }
    }

    execute(
      `UPDATE orders 
       SET status = ?, payment_status = ?, notes = COALESCE(?, notes), updated_at = datetime('now')
       WHERE id = ?`,
      [newStatus, paymentStatus, notes || null, orderId]
    );

    // Send WhatsApp dispatch notification if marked SHIPPED or DELIVERED
    if (newStatus === 'SHIPPED' || newStatus === 'DELIVERED') {
      const msg = newStatus === 'SHIPPED'
        ? `🚚 *Nastro Blu Dispatch Update*: Your order #${order.order_number} has been packed with care and is out for delivery! Enjoy pure, wholesome goodness.`
        : `🎉 *Delivered*: Your Nastro Blu order #${order.order_number} has been delivered. Thank you for choosing natural and sustainable living!`;

      execute(
        `INSERT INTO whatsapp_messages (id, customer_id, phone, message_type, template_name, content, direction, status)
         VALUES (?, ?, ?, 'TRANSACTIONAL', 'status_update', ?, 'OUTBOUND', 'SENT')`,
        ['msg_' + crypto.randomUUID().slice(0, 8), order.customer_id, order.customer_phone, msg]
      );
    }

    recalculateRFM(order.customer_id);

    return getOrderById(orderId);
  });
}

module.exports = {
  listOrders,
  getOrderById,
  ingestStorefrontOrder,
  updateOrderStatus
};
