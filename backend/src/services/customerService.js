// Customer Management & 360° Profile Service
const { query, queryOne, execute, transaction } = require('../db');
const crypto = require('node:crypto');

// Standardize Indian phone number to E.164 (+91XXXXXXXXXX)
function normalizePhone(rawPhone) {
  if (!rawPhone) return '';
  let cleaned = rawPhone.toString().replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = cleaned.substring(1);
  }
  if (cleaned.length === 10) {
    return '+91' + cleaned;
  } else if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return '+' + cleaned;
  } else if (rawPhone.startsWith('+')) {
    return rawPhone;
  }
  return '+' + cleaned;
}

function listCustomers({ search = '', segment = '', page = 1, limit = 50 } = {}) {
  const offset = (page - 1) * limit;
  let sql = 'SELECT * FROM customers WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND (full_name LIKE ? OR phone LIKE ? OR email LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  if (segment && segment !== 'ALL') {
    if (segment === 'WITH_ORDERS') {
      sql += ' AND total_orders > 0';
    } else if (segment === 'NO_ORDERS') {
      sql += ' AND total_orders = 0';
    } else {
      sql += ' AND rfm_segment = ?';
      params.push(segment);
    }
  }

  sql += ' ORDER BY COALESCE(joined_at, created_at) DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const customers = query(sql, params);
  const totalRow = queryOne('SELECT COUNT(*) as count FROM customers');
  const activeRow = queryOne("SELECT COUNT(*) as count FROM customers WHERE status = 'Active'");
  const withOrdersRow = queryOne('SELECT COUNT(*) as count FROM customers WHERE total_orders > 0');

  return {
    customers,
    total: totalRow ? totalRow.count : customers.length,
    active_count: activeRow ? activeRow.count : customers.length,
    with_orders_count: withOrdersRow ? withOrdersRow.count : 0,
    page,
    limit
  };
}

function getCustomer360(customerId) {
  const customer = queryOne('SELECT * FROM customers WHERE id = ?', [customerId]);
  if (!customer) return null;

  // Addresses
  const addresses = query('SELECT * FROM customer_addresses WHERE customer_id = ? ORDER BY is_default DESC', [customerId]);

  // Notes
  const notes = query(
    `SELECT cn.*, cu.full_name as author_name 
     FROM customer_notes cn 
     LEFT JOIN crm_users cu ON cn.author_id = cu.id 
     WHERE cn.customer_id = ? 
     ORDER BY cn.created_at DESC`,
    [customerId]
  );

  // Orders history
  const orders = query(
    `SELECT id, order_number, channel, status, payment_status, payment_method, total_amount, created_at 
     FROM orders 
     WHERE customer_id = ? 
     ORDER BY created_at DESC`,
    [customerId]
  );

  // Top purchased products
  const topProducts = query(
    `SELECT oi.product_name, oi.variant_name, SUM(oi.quantity) as total_qty, SUM(oi.line_total) as total_value
     FROM order_items oi
     JOIN orders o ON oi.order_id = o.id
     WHERE o.customer_id = ? AND o.status NOT IN ('CANCELLED', 'RETURNED')
     GROUP BY oi.product_name, oi.variant_name
     ORDER BY total_qty DESC
     LIMIT 5`,
    [customerId]
  );

  // Loyalty ledger history
  const loyaltyHistory = query(
    `SELECT * FROM loyalty_ledger WHERE customer_id = ? ORDER BY created_at DESC LIMIT 10`,
    [customerId]
  );

  // WhatsApp communications history
  const communicationHistory = query(
    `SELECT * FROM whatsapp_messages WHERE customer_id = ? OR phone = ? ORDER BY created_at DESC LIMIT 10`,
    [customerId, customer.phone]
  );

  // Calculate AOV
  const aov = customer.total_orders > 0 ? (customer.total_spent / customer.total_orders).toFixed(2) : 0;

  // Grocery product category segments based on authentic purchase history
  const categoryPurchases = query(
    `SELECT c.slug, c.name, SUM(oi.quantity) as qty
     FROM order_items oi
     JOIN orders o ON oi.order_id = o.id
     JOIN product_variants pv ON oi.product_variant_id = pv.id
     JOIN products p ON pv.product_id = p.id
     JOIN categories c ON p.category_id = c.id
     WHERE o.customer_id = ? AND o.status NOT IN ('CANCELLED', 'RETURNED')
     GROUP BY c.slug, c.name`,
    [customerId]
  );
  const categorySegments = categoryPurchases.map(cp => {
    if (cp.slug.includes('ghee')) return 'Ghee Buyer';
    if (cp.slug.includes('oil')) return 'Oil Buyer';
    if (cp.slug.includes('honey')) return 'Honey Buyer';
    if (cp.slug.includes('sweet')) return 'Sweets Buyer';
    return cp.name + ' Buyer';
  });
  if (customer.rfm_segment === 'CORPORATE' || orders.some(o => o.channel === 'CORPORATE_GIFTING' || (o.notes && o.notes.includes('Corporate')))) {
    categorySegments.push('Corporate Gifting Customer');
  }

  return {
    ...customer,
    aov: parseFloat(aov),
    category_segments: categorySegments,
    addresses,
    notes,
    orders,
    topProducts,
    loyaltyHistory,
    communicationHistory
  };
}

function createOrUpdateCustomer({ phone, full_name, email = null, notes = '', address = null }) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone || normalizedPhone.length < 10) {
    throw new Error('Valid phone number is required');
  }

  return transaction(() => {
    let customer = queryOne('SELECT * FROM customers WHERE phone = ?', [normalizedPhone]);
    const id = customer ? customer.id : 'cust_' + crypto.randomUUID().slice(0, 8);

    if (customer) {
      // Update existing
      execute(
        `UPDATE customers 
         SET full_name = COALESCE(?, full_name), 
             email = COALESCE(?, email), 
             notes = COALESCE(?, notes),
             updated_at = datetime('now')
         WHERE id = ?`,
        [full_name || null, email || null, notes || null, id]
      );
    } else {
      // Insert new
      execute(
        `INSERT INTO customers (id, phone, full_name, email, rfm_segment, total_orders, total_spent, loyalty_points, notes)
         VALUES (?, ?, ?, ?, 'NEW', 0, 0.0, 50, ?)`,
        [id, normalizedPhone, full_name || 'Walk-in Customer', email, notes]
      );

      // Signup bonus points in loyalty ledger
      execute(
        `INSERT INTO loyalty_ledger (id, customer_id, points_change, balance_after, type, notes)
         VALUES (?, ?, 50, 50, 'SIGNUP_BONUS', 'Welcome to Nastro Blu Blue Ribbon Club')`,
        ['loy_' + crypto.randomUUID().slice(0, 8), id]
      );
    }

    if (address && address.line1) {
      execute(
        `INSERT INTO customer_addresses (id, customer_id, address_line1, city, state, pincode, is_default)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [
          'addr_' + crypto.randomUUID().slice(0, 8),
          id,
          address.line1,
          address.city || 'Hyderabad',
          address.state || 'Telangana',
          address.pincode || '500013'
        ]
      );
    }

    // Mirror newly created / updated CRM customer to WhatsApp Contacts
    const existingWa = queryOne('SELECT id FROM whatsapp_contacts WHERE phone = ?', [normalizedPhone]);
    const tagsJson = JSON.stringify(['CRM', customer ? (customer.rfm_segment || 'NEW') : 'NEW']);
    if (!existingWa) {
      execute(
        `INSERT INTO whatsapp_contacts (id, customer_id, phone, name, email, opt_in_status, opt_in_source, tags)
         VALUES (?, ?, ?, ?, ?, 'OPTED_IN', 'CRM_SYNC', ?)`,
        ['wac_' + crypto.randomUUID().slice(0, 8), id, normalizedPhone, full_name || 'Walk-in Customer', email, tagsJson]
      );
    } else {
      execute(
        `UPDATE whatsapp_contacts SET customer_id = ?, name = COALESCE(?, name), email = COALESCE(?, email) WHERE id = ?`,
        [id, full_name, email, existingWa.id]
      );
    }

    return queryOne('SELECT * FROM customers WHERE id = ?', [id]);
  });
}

function addCustomerNote(customerId, authorId, content) {
  if (!content) throw new Error('Note content cannot be empty');
  const id = 'note_' + crypto.randomUUID().slice(0, 8);
  execute(
    `INSERT INTO customer_notes (id, customer_id, author_id, content) VALUES (?, ?, ?, ?)`,
    [id, customerId, authorId || null, content]
  );
  return { id, customer_id: customerId, content };
}

function recalculateRFM(customerId) {
  const stats = queryOne(
    `SELECT COUNT(*) as orders_count, COALESCE(SUM(total_amount), 0) as total_spent,
            MAX(created_at) as last_order
     FROM orders 
     WHERE customer_id = ? AND status NOT IN ('CANCELLED', 'RETURNED')`,
    [customerId]
  );

  if (!stats) return;

  let segment = 'NEW';
  if (stats.orders_count >= 5 || stats.total_spent >= 10000) {
    segment = 'VIP';
  } else if (stats.orders_count >= 2) {
    segment = 'REGULAR';
  } else if (stats.orders_count === 1) {
    segment = 'NEW';
  }

  // Check recency
  if (stats.last_order) {
    const daysSinceLast = (Date.now() - new Date(stats.last_order).getTime()) / (1000 * 3600 * 24);
    if (daysSinceLast > 60 && stats.orders_count > 0) {
      segment = 'INACTIVE';
    } else if (daysSinceLast > 35 && stats.orders_count > 0) {
      segment = 'AT_RISK';
    }
  }

  execute(
    `UPDATE customers 
     SET total_orders = ?, total_spent = ?, rfm_segment = ?, updated_at = datetime('now')
     WHERE id = ?`,
    [stats.orders_count, stats.total_spent, segment, customerId]
  );
}

function updateCustomer(id, { full_name, email, phone, rfm_segment, notes, address }) {
  const customer = queryOne('SELECT * FROM customers WHERE id = ?', [id]);
  if (!customer) throw new Error('Customer not found');

  const normalizedPhone = phone ? normalizePhone(phone) : customer.phone;

  return transaction(() => {
    execute(
      `UPDATE customers
       SET full_name = COALESCE(?, full_name),
           email = COALESCE(?, email),
           phone = COALESCE(?, phone),
           rfm_segment = COALESCE(?, rfm_segment),
           notes = COALESCE(?, notes),
           updated_at = datetime('now')
       WHERE id = ?`,
      [full_name || null, email || null, normalizedPhone || null, rfm_segment || null, notes || null, id]
    );

    if (address && address.line1) {
      const existingAddr = queryOne('SELECT id FROM customer_addresses WHERE customer_id = ? AND is_default = 1', [id]);
      if (existingAddr) {
        execute(
          `UPDATE customer_addresses SET address_line1 = ?, city = ?, state = ?, pincode = ? WHERE id = ?`,
          [address.line1, address.city || 'Hyderabad', address.state || 'Telangana', address.pincode || '500013', existingAddr.id]
        );
      } else {
        execute(
          `INSERT INTO customer_addresses (id, customer_id, address_line1, city, state, pincode, is_default)
           VALUES (?, ?, ?, ?, ?, ?, 1)`,
          ['addr_' + crypto.randomUUID().slice(0, 8), id, address.line1, address.city || 'Hyderabad', address.state || 'Telangana', address.pincode || '500013']
        );
      }
    }

    return queryOne('SELECT * FROM customers WHERE id = ?', [id]);
  });
}

module.exports = {
  normalizePhone,
  listCustomers,
  getCustomer360,
  createOrUpdateCustomer,
  updateCustomer,
  addCustomerNote,
  recalculateRFM
};
