// WhatsApp Contacts & Audience Segmentation Service
const { query, queryOne, execute, transaction } = require('../db');
const { normalizePhone } = require('./customerService');
const crypto = require('node:crypto');

function listContacts({ search = '', segment = '', opt_in = '', page = 1, limit = 20 } = {}) {
  let sql = `
    SELECT c.*, cust.total_orders, cust.total_spent, cust.rfm_segment
    FROM whatsapp_contacts c
    LEFT JOIN customers cust ON c.customer_id = cust.id OR c.phone = cust.phone
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    sql += ' AND (c.name LIKE ? OR c.phone LIKE ? OR c.email LIKE ? OR c.tags LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term, term);
  }

  if (opt_in) {
    sql += ' AND c.opt_in_status = ?';
    params.push(opt_in);
  }

  if (segment === 'VIP') {
    sql += " AND (c.tags LIKE '%VIP%' OR cust.rfm_segment = 'VIP')";
  } else if (segment === 'NEW') {
    sql += " AND (c.lead_status = 'NEW_LEAD' OR cust.rfm_segment = 'NEW')";
  } else if (segment === 'QUALIFIED') {
    sql += " AND c.lead_status = 'QUALIFIED'";
  }

  const countRow = queryOne(`SELECT COUNT(*) as total FROM (${sql})`, params);
  const total = countRow ? countRow.total : 0;

  sql += ' ORDER BY c.last_active_at DESC LIMIT ? OFFSET ?';
  const offset = (page - 1) * limit;
  params.push(limit, offset);

  const contacts = query(sql, params).map(c => ({
    ...c,
    total_orders: c.total_orders || 0,
    total_spent: c.total_spent || 0,
    tags: JSON.parse(c.tags || '[]'),
    custom_attributes: JSON.parse(c.custom_attributes || '{}')
  }));

  return {
    contacts,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
}

function getContactById(contactId) {
  const contact = queryOne('SELECT * FROM whatsapp_contacts WHERE id = ?', [contactId]);
  if (!contact) return null;

  const consents = query('SELECT * FROM whatsapp_contact_consents WHERE contact_id = ? ORDER BY created_at DESC', [contactId]);
  const conversation = queryOne('SELECT * FROM whatsapp_conversations WHERE contact_id = ?', [contactId]);
  
  let crmCustomer = null;
  let orders = [];
  if (contact.customer_id) {
    crmCustomer = queryOne('SELECT * FROM customers WHERE id = ?', [contact.customer_id]);
  } else if (contact.phone) {
    const rawDigits = contact.phone.replace(/\D/g, '').slice(-10);
    crmCustomer = queryOne('SELECT * FROM customers WHERE phone LIKE ? OR phone LIKE ?', [`%${rawDigits}%`, `%${contact.phone}%`]);
  }

  if (crmCustomer) {
    orders = query('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC LIMIT 5', [crmCustomer.id]);
  }

  const totalOrders = crmCustomer ? (queryOne('SELECT COUNT(*) as count FROM orders WHERE customer_id = ?', [crmCustomer.id])?.count || 0) : 0;
  const totalSpent = crmCustomer ? (queryOne('SELECT SUM(total_amount) as sum FROM orders WHERE customer_id = ?', [crmCustomer.id])?.sum || 0) : 0;

  return {
    ...contact,
    tags: JSON.parse(contact.tags || '[]'),
    custom_attributes: JSON.parse(contact.custom_attributes || '{}'),
    consents,
    conversation_id: conversation ? conversation.id : null,
    crm_customer: crmCustomer,
    recent_orders: orders,
    total_orders: totalOrders,
    total_spent: totalSpent
  };
}

function createOrUpdateContact({ name, phone, email, tags = [], opt_in_status = 'OPTED_IN', opt_in_source = 'MANUAL_ENTRY' }) {
  if (!phone || !name) {
    throw new Error('Name and phone number are required');
  }

  const normPhone = normalizePhone(phone);
  const tagsJson = typeof tags === 'string' ? tags : JSON.stringify(tags);

  return transaction(() => {
    // Check if customer exists in CRM
    const existingCrm = queryOne('SELECT id FROM customers WHERE phone = ?', [normPhone]);
    const customerId = existingCrm ? existingCrm.id : null;

    let contact = queryOne('SELECT * FROM whatsapp_contacts WHERE phone = ?', [normPhone]);
    const id = contact ? contact.id : 'wac_' + crypto.randomUUID().slice(0, 8);

    if (contact) {
      execute(
        `UPDATE whatsapp_contacts 
         SET name = ?, email = COALESCE(?, email), tags = ?, opt_in_status = ?, updated_at = datetime('now')
         WHERE id = ?`,
        [name, email || null, tagsJson, opt_in_status, id]
      );
    } else {
      execute(
        `INSERT INTO whatsapp_contacts (id, customer_id, phone, name, email, opt_in_status, opt_in_source, tags)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, customerId, normPhone, name, email || null, opt_in_status, opt_in_source, tagsJson]
      );

      execute(
        `INSERT INTO whatsapp_contact_consents (id, contact_id, consent_type, source, proof_text)
         VALUES (?, ?, ?, ?, 'Explicit opt-in recorded via ' || ?)`,
        ['wacc_' + crypto.randomUUID().slice(0, 8), id, opt_in_status === 'OPTED_IN' ? 'OPT_IN' : 'OPT_OUT', opt_in_source, opt_in_source]
      );
    }

    return queryOne('SELECT * FROM whatsapp_contacts WHERE id = ?', [id]);
  });
}

function importContactsFromCSV(csvContent) {
  const lines = csvContent.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) throw new Error('CSV must contain at least a header row and 1 data row');

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''));
  const phoneIdx = headers.findIndex(h => h.includes('phone') || h.includes('mobile'));
  const nameIdx = headers.findIndex(h => h.includes('name'));
  const emailIdx = headers.findIndex(h => h.includes('email'));
  const tagsIdx = headers.findIndex(h => h.includes('tag'));

  if (phoneIdx === -1 || nameIdx === -1) {
    throw new Error('CSV must contain "Name" and "Phone" columns');
  }

  let imported = 0;
  let updated = 0;

  transaction(() => {
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
      const rawPhone = cols[phoneIdx];
      const rawName = cols[nameIdx];
      const rawEmail = emailIdx !== -1 ? cols[emailIdx] : null;
      const rawTags = tagsIdx !== -1 && cols[tagsIdx] ? cols[tagsIdx].split(';').map(t => t.trim()) : ['Imported'];

      if (!rawPhone || !rawName) continue;

      try {
        const norm = normalizePhone(rawPhone);
        const existing = queryOne('SELECT id FROM whatsapp_contacts WHERE phone = ?', [norm]);
        if (existing) {
          execute("UPDATE whatsapp_contacts SET name = ?, tags = ? WHERE id = ?", [rawName, JSON.stringify(rawTags), existing.id]);
          updated++;
        } else {
          createOrUpdateContact({
            name: rawName,
            phone: norm,
            email: rawEmail,
            tags: rawTags,
            opt_in_source: 'CSV_IMPORT'
          });
          imported++;
        }
      } catch (e) {
        // skip invalid line
      }
    }
  });

  return { imported, updated, total: imported + updated };
}

function syncFromCrmCustomers() {
  const crmCustomers = query("SELECT * FROM customers WHERE consent_whatsapp = 1");
  let synced = 0;

  transaction(() => {
    for (const cust of crmCustomers) {
      const existing = queryOne('SELECT id FROM whatsapp_contacts WHERE phone = ?', [cust.phone]);
      const tags = [cust.rfm_segment];
      if (cust.total_spent > 5000) tags.push('High Value');

      if (!existing) {
        const id = 'wac_' + crypto.randomUUID().slice(0, 8);
        execute(
          `INSERT INTO whatsapp_contacts (id, customer_id, phone, name, email, opt_in_status, opt_in_source, tags)
           VALUES (?, ?, ?, ?, ?, 'OPTED_IN', 'CRM_SYNC', ?)`,
          [id, cust.id, cust.phone, cust.full_name, cust.email, JSON.stringify(tags)]
        );
        synced++;
      } else {
        execute(
          `UPDATE whatsapp_contacts SET customer_id = ?, name = ?, email = COALESCE(?, email) WHERE id = ?`,
          [cust.id, cust.full_name, cust.email, existing.id]
        );
      }
    }
  });

  return { synced, total_crm_eligible: crmCustomers.length };
}

function listSegments() {
  const segments = query("SELECT * FROM whatsapp_segments ORDER BY contact_count DESC");
  return segments.map(s => ({
    ...s,
    filter_criteria: JSON.parse(s.filter_criteria || '{}')
  }));
}

module.exports = {
  listContacts,
  getContactById,
  createOrUpdateContact,
  importContactsFromCSV,
  syncFromCrmCustomers,
  listSegments
};
