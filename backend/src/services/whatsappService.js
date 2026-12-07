// WhatsApp Cloud API & Two-Way Customer Communication Service
const { query, queryOne, execute } = require('../db');
const { normalizePhone } = require('./customerService');
const crypto = require('node:crypto');

const PREAPPROVED_TEMPLATES = [
  {
    name: 'order_confirmation',
    category: 'TRANSACTIONAL',
    body: 'Namaste {{1}}! We have received your order #{{2}}. Items: {{3}}. Total: ₹{{4}}. Preparing your farm-fresh package now.'
  },
  {
    name: 'dispatch_alert',
    category: 'TRANSACTIONAL',
    body: '🚚 Dispatch Update: Your order #{{1}} is packed with care and dispatched! Track updates here: {{2}}'
  },
  {
    name: 'replenishment_reminder',
    category: 'MARKETING',
    body: 'Namaste {{1}}! It has been {{2}} days since you enjoyed our {{3}}. Would you like a fresh batch delivered this week? Reply YES for fast dispatch.'
  },
  {
    name: 'pos_digital_receipt',
    category: 'TRANSACTIONAL',
    body: 'Your Nastro Blu store receipt #{{1}} for ₹{{2}} is ready. Blue Ribbon points earned: +{{3}}.'
  },
  {
    name: 'festival_harvest_offer',
    category: 'MARKETING',
    body: 'Celebrate with authentic purity! Enjoy our newly pressed oils and Bilona A2 Ghee with code {{1}} on your next store visit.'
  }
];

function listMessages({ phone = '', limit = 50 } = {}) {
  let sql = 'SELECT * FROM whatsapp_messages WHERE 1=1';
  const params = [];

  if (phone) {
    const norm = normalizePhone(phone);
    sql += ' AND phone = ?';
    params.push(norm);
  }

  sql += ' ORDER BY created_at DESC LIMIT ?';
  params.push(limit);

  return query(sql, params);
}

function sendDirectMessage({ customer_id = null, phone, content, message_type = 'SUPPORT', template_name = null }) {
  if (!phone || !content) {
    throw new Error('Phone and message content are required');
  }

  const norm = normalizePhone(phone);
  const id = 'msg_' + crypto.randomUUID().slice(0, 8);

  // If customer_id not supplied, try resolving by phone
  let custId = customer_id;
  if (!custId) {
    const cust = queryOne('SELECT id FROM customers WHERE phone = ?', [norm]);
    if (cust) custId = cust.id;
  }

  execute(
    `INSERT INTO whatsapp_messages (id, customer_id, phone, message_type, template_name, content, direction, status, external_message_id)
     VALUES (?, ?, ?, ?, ?, ?, 'OUTBOUND', 'DELIVERED', ?)`,
    [id, custId, norm, message_type, template_name, content, 'wamid_' + crypto.randomUUID().slice(0, 16)]
  );

  return {
    id,
    phone: norm,
    content,
    status: 'DELIVERED',
    timestamp: new Date().toISOString()
  };
}

function simulateInboundMessage({ phone, content }) {
  const norm = normalizePhone(phone);
  const id = 'msg_' + crypto.randomUUID().slice(0, 8);

  let cust = queryOne('SELECT id, full_name FROM customers WHERE phone = ?', [norm]);
  const custId = cust ? cust.id : null;

  execute(
    `INSERT INTO whatsapp_messages (id, customer_id, phone, message_type, content, direction, status, external_message_id)
     VALUES (?, ?, ?, 'INBOUND', ?, 'INBOUND', 'READ', ?)`,
    [id, custId, norm, content, 'inbound_wamid_' + crypto.randomUUID().slice(0, 12)]
  );

  return {
    id,
    customer_name: cust ? cust.full_name : 'Unknown Contact',
    phone: norm,
    content,
    direction: 'INBOUND',
    timestamp: new Date().toISOString()
  };
}

function getTemplates() {
  return PREAPPROVED_TEMPLATES;
}

module.exports = {
  listMessages,
  sendDirectMessage,
  simulateInboundMessage,
  getTemplates
};
