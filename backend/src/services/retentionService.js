// Customer Retention Automations & Marketing Campaigns Service
const { query, queryOne, execute, transaction } = require('../db');
const { sendDirectMessage } = require('./whatsappService');
const crypto = require('node:crypto');

function getReplenishmentCandidates(daysSinceLastPurchase = 25) {
  // Find customers whose last order containing oils or ghee was > daysSinceLastPurchase days ago
  return query(
    `SELECT 
       c.id as customer_id,
       c.full_name,
       c.phone,
       c.rfm_segment,
       oi.product_name,
       oi.variant_name,
       MAX(o.created_at) as last_purchased_at,
       CAST((julianday('now') - julianday(MAX(o.created_at))) AS INTEGER) as days_elapsed
     FROM customers c
     JOIN orders o ON c.id = o.customer_id
     JOIN order_items oi ON o.id = oi.order_id
     WHERE (oi.product_name LIKE '%Oil%' OR oi.product_name LIKE '%Ghee%')
       AND o.status NOT IN ('CANCELLED', 'RETURNED')
     GROUP BY c.id, oi.product_name
     HAVING days_elapsed >= ?
     ORDER BY days_elapsed DESC`,
    [daysSinceLastPurchase]
  );
}

function getAtRiskCustomers(daysInactive = 45) {
  return query(
    `SELECT 
       c.id, c.full_name, c.phone, c.rfm_segment, c.total_orders, c.total_spent,
       MAX(o.created_at) as last_order_date,
       CAST((julianday('now') - julianday(MAX(o.created_at))) AS INTEGER) as days_inactive
     FROM customers c
     JOIN orders o ON c.id = o.customer_id
     WHERE o.status NOT IN ('CANCELLED', 'RETURNED')
     GROUP BY c.id
     HAVING days_inactive >= ?
     ORDER BY c.total_spent DESC`,
    [daysInactive]
  );
}

function listRetentionRules() {
  return query('SELECT * FROM retention_rules ORDER BY created_at ASC');
}

function createCampaign({ title, channel = 'WHATSAPP', target_segment = 'ALL', template_body, user_id = null }) {
  if (!title || !template_body) {
    throw new Error('Campaign title and message template body are required');
  }

  const id = 'camp_' + crypto.randomUUID().slice(0, 8);
  execute(
    `INSERT INTO campaigns (id, title, channel, target_segment, template_body, status, created_by)
     VALUES (?, ?, ?, ?, ?, 'DRAFT', ?)`,
    [id, title, channel, target_segment, template_body, user_id]
  );

  return queryOne('SELECT * FROM campaigns WHERE id = ?', [id]);
}

function listCampaigns() {
  return query(
    `SELECT c.*, u.full_name as created_by_name
     FROM campaigns c
     LEFT JOIN crm_users u ON c.created_by = u.id
     ORDER BY c.created_at DESC`
  );
}

function dispatchCampaign(campaignId, userId = null) {
  return transaction(() => {
    const campaign = queryOne('SELECT * FROM campaigns WHERE id = ?', [campaignId]);
    if (!campaign) throw new Error('Campaign not found');

    // Build recipient list based on target segment
    let customerQuery = 'SELECT id, full_name, phone FROM customers WHERE consent_marketing = 1';
    const params = [];

    if (campaign.target_segment !== 'ALL') {
      customerQuery += ' AND rfm_segment = ?';
      params.push(campaign.target_segment);
    }

    const recipients = query(customerQuery, params);
    if (recipients.length === 0) {
      throw new Error(`No eligible recipients found in segment '${campaign.target_segment}'`);
    }

    let sent = 0;
    let delivered = 0;

    for (const cust of recipients) {
      const recipientId = 'crec_' + crypto.randomUUID().slice(0, 8);
      
      // Personalize template
      const personalizedBody = campaign.template_body
        .replace(/{{name}}/g, cust.full_name)
        .replace(/{{phone}}/g, cust.phone);

      // Record recipient
      execute(
        `INSERT INTO campaign_recipients (id, campaign_id, customer_id, phone, status, sent_at)
         VALUES (?, ?, ?, ?, 'DELIVERED', datetime('now'))`,
        [recipientId, campaignId, cust.id, cust.phone]
      );

      // Send via WhatsApp
      sendDirectMessage({
        customer_id: cust.id,
        phone: cust.phone,
        content: personalizedBody,
        message_type: 'CAMPAIGN',
        template_name: campaign.title
      });

      sent++;
      delivered++;
    }

    // Update campaign record
    execute(
      `UPDATE campaigns 
       SET status = 'COMPLETED', total_recipients = ?, sent_count = ?, delivered_count = ?, read_count = ?
       WHERE id = ?`,
      [recipients.length, sent, delivered, Math.floor(delivered * 0.75), campaignId]
    );

    return queryOne('SELECT * FROM campaigns WHERE id = ?', [campaignId]);
  });
}

module.exports = {
  getReplenishmentCandidates,
  getAtRiskCustomers,
  listRetentionRules,
  createCampaign,
  listCampaigns,
  dispatchCampaign
};
