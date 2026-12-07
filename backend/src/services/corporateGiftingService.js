// Nastro Blu Corporate Gifting & Hamper CRM Service
// Manages corporate enquiries from https://nastroblu.in/hampers.html, quotations, and bulk conversions

const { query, queryOne, execute, transaction } = require('../db');
const customerService = require('./customerService');
const orderService = require('./orderService');

function normalizePhone(phone) {
  return customerService.normalizePhone(phone);
}

function createEnquiry(data) {
  const {
    company_name,
    contact_person,
    phone,
    email = '',
    min_order_qty = '50-100',
    delivery_locations = 'Single',
    budget_per_hamper = null,
    required_delivery_date = null,
    selected_products = [],
    custom_packaging_req = '',
    internal_notes = ''
  } = data;

  if (!company_name || !contact_person || !phone) {
    throw new Error('Company name, contact person, and phone number are required.');
  }

  const cleanPhone = normalizePhone(phone);
  const enquiryId = 'corp_' + Math.random().toString(36).substring(2, 10);
  const productsJson = JSON.stringify(Array.isArray(selected_products) ? selected_products : []);

  // Ensure contact is in CRM customers / leads with Corporate Gifting tag
  let customer = queryOne('SELECT id FROM customers WHERE phone = ?', [cleanPhone]);
  if (!customer) {
    customer = customerService.createOrUpdateCustomer({
      full_name: contact_person,
      phone: cleanPhone,
      email: email || `${contact_person.toLowerCase().replace(/\s+/g, '')}@${company_name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      rfm_segment: 'CORPORATE'
    });
  }

  execute(`
    INSERT INTO corporate_gifting_enquiries (
      id, company_name, contact_person, phone, email,
      min_order_qty, delivery_locations, budget_per_hamper,
      required_delivery_date, selected_products_json, custom_packaging_req,
      status, internal_notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW', ?, datetime('now'), datetime('now'))
  `, [
    enquiryId,
    company_name.trim(),
    contact_person.trim(),
    cleanPhone,
    email.trim() || null,
    min_order_qty,
    delivery_locations,
    budget_per_hamper ? parseFloat(budget_per_hamper) : null,
    required_delivery_date || null,
    productsJson,
    custom_packaging_req.trim() || null,
    internal_notes.trim() || null
  ]);

  return getEnquiryById(enquiryId);
}

function listEnquiries(options = {}) {
  const { status, search, page = 1, limit = 25 } = options;
  const offset = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
  const conditions = [];
  const params = [];

  if (status && status !== 'ALL') {
    conditions.push('e.status = ?');
    params.push(status);
  }

  if (search && search.trim()) {
    conditions.push('(e.company_name LIKE ? OR e.contact_person LIKE ? OR e.phone LIKE ?)');
    const searchTerm = `%${search.trim()}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  const whereClause = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

  const totalRow = queryOne(`SELECT COUNT(*) as total FROM corporate_gifting_enquiries e ${whereClause}`, params);
  const total = totalRow ? totalRow.total : 0;

  const rows = query(`
    SELECT e.*, u.full_name as assigned_staff_name
    FROM corporate_gifting_enquiries e
    LEFT JOIN crm_users u ON e.assigned_staff_id = u.id
    ${whereClause}
    ORDER BY e.created_at DESC
    LIMIT ? OFFSET ?
  `, [...params, parseInt(limit, 10), offset]);

  const enquiries = rows.map(r => {
    let parsedProducts = [];
    try {
      parsedProducts = r.selected_products_json ? JSON.parse(r.selected_products_json) : [];
    } catch {
      parsedProducts = [];
    }
    return {
      ...r,
      selected_products: parsedProducts
    };
  });

  return {
    enquiries,
    total,
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
    total_pages: Math.ceil(total / parseInt(limit, 10))
  };
}

function getEnquiryById(id) {
  const enquiry = queryOne(`
    SELECT e.*, u.full_name as assigned_staff_name
    FROM corporate_gifting_enquiries e
    LEFT JOIN crm_users u ON e.assigned_staff_id = u.id
    WHERE e.id = ?
  `, [id]);

  if (!enquiry) return null;

  let selectedProducts = [];
  try {
    selectedProducts = enquiry.selected_products_json ? JSON.parse(enquiry.selected_products_json) : [];
  } catch {
    selectedProducts = [];
  }

  return {
    ...enquiry,
    selected_products: selectedProducts
  };
}

function updateEnquiryStatus(id, updates) {
  const { status, internal_notes, assigned_staff_id, follow_up_date } = updates;
  const current = getEnquiryById(id);
  if (!current) throw new Error('Enquiry not found');

  const fields = ['updated_at = datetime(\'now\')'];
  const params = [];

  if (status) {
    fields.push('status = ?');
    params.push(status);
  }
  if (internal_notes !== undefined) {
    fields.push('internal_notes = ?');
    params.push(internal_notes);
  }
  if (assigned_staff_id !== undefined) {
    fields.push('assigned_staff_id = ?');
    params.push(assigned_staff_id);
  }
  if (follow_up_date !== undefined) {
    fields.push('follow_up_date = ?');
    params.push(follow_up_date);
  }

  params.push(id);
  execute(`UPDATE corporate_gifting_enquiries SET ${fields.join(', ')} WHERE id = ?`, params);

  return getEnquiryById(id);
}

function createQuotation(id, quoteData) {
  const { quotation_amount, internal_notes, follow_up_date } = quoteData;
  const current = getEnquiryById(id);
  if (!current) throw new Error('Enquiry not found');

  execute(`
    UPDATE corporate_gifting_enquiries
    SET quotation_amount = ?,
        status = 'QUOTED',
        internal_notes = COALESCE(?, internal_notes),
        follow_up_date = COALESCE(?, follow_up_date),
        updated_at = datetime('now')
    WHERE id = ?
  `, [parseFloat(quotation_amount), internal_notes || null, follow_up_date || null, id]);

  return getEnquiryById(id);
}

function convertToOrder(id, orderData = {}) {
  const current = getEnquiryById(id);
  if (!current) throw new Error('Enquiry not found');
  if (current.converted_order_id) throw new Error('This enquiry has already been converted to an order');

  const amount = parseFloat(orderData.final_amount || current.quotation_amount || (current.budget_per_hamper * 50) || 50000);
  const deliveryAddress = orderData.delivery_address || current.delivery_locations;
  const orderId = 'ord_corp_' + Math.random().toString(36).substring(2, 10);

  // Find or create customer
  let customer = queryOne('SELECT id FROM customers WHERE phone = ?', [current.phone]);
  const customerId = customer ? customer.id : null;

  const orderNum = 'NB-B2B-' + Math.floor(100000 + Math.random() * 900000);

  transaction(() => {
    execute(`
      INSERT INTO orders (
        id, order_number, customer_id, store_id, channel,
        status, payment_status, payment_method,
        subtotal, discount, tax, delivery_fee, total_amount,
        notes, created_at, updated_at
      ) VALUES (?, ?, ?, 'store_hyd_ddc', 'ONLINE_WEB', 'CONFIRMED', 'PAID', 'NET_BANKING', ?, 0, ?, 0, ?, ?, datetime('now'), datetime('now'))
    `, [
      orderId,
      orderNum,
      customerId,
      amount,
      Math.round(amount * 0.05), // 5% GST
      amount,
      `Corporate Hamper Order for ${current.company_name}. Delivery: ${deliveryAddress}`
    ]);

    execute(`
      UPDATE corporate_gifting_enquiries
      SET status = 'APPROVED',
          converted_order_id = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `, [orderId, id]);
  });

  return {
    success: true,
    enquiry_id: id,
    order_id: orderId,
    order_amount: amount
  };
}

function getGiftingMetrics() {
  const total = queryOne('SELECT count(*) as count FROM corporate_gifting_enquiries');
  const openLeads = queryOne("SELECT count(*) as count FROM corporate_gifting_enquiries WHERE status IN ('NEW', 'CONTACTED', 'QUOTED', 'SAMPLE_SENT')");
  const approved = queryOne("SELECT count(*) as count FROM corporate_gifting_enquiries WHERE status IN ('APPROVED', 'IN_PACKING', 'DISPATCHED', 'COMPLETED')");
  const quoteSum = queryOne("SELECT COALESCE(SUM(quotation_amount), 0) as sum FROM corporate_gifting_enquiries WHERE status = 'QUOTED'");
  const revenueSum = queryOne("SELECT COALESCE(SUM(o.total_amount), 0) as sum FROM orders o JOIN corporate_gifting_enquiries e ON e.converted_order_id = o.id");

  return {
    total_enquiries: total ? total.count : 0,
    open_leads: openLeads ? openLeads.count : 0,
    converted_orders: approved ? approved.count : 0,
    pipeline_quoted_value: quoteSum ? quoteSum.sum : 0,
    realized_corporate_revenue: revenueSum ? revenueSum.sum : 0
  };
}

module.exports = {
  createEnquiry,
  listEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
  createQuotation,
  convertToOrder,
  getGiftingMetrics
};
