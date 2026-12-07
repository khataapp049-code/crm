// WhatsApp Campaign Manager & Broadcast Engine (AiSensy-Inspired)
const { query, queryOne, execute, transaction } = require('../db');
const crypto = require('node:crypto');

// Official Meta India Marketing Rate in Paise (78.46 paise / msg) and INR equivalent (₹0.7846)
const META_MARKETING_RATE_PAISE = 78.46;
const META_MARKETING_RATE_INR = 0.7846;

function listCampaigns({ status = '', search = '' } = {}) {
  let sql = `
    SELECT 
      c.*,
      t.name as template_name,
      t.category as template_category,
      t.body_text as template_body,
      s.name as segment_name,
      u.full_name as created_by_name
    FROM whatsapp_campaigns c
    JOIN whatsapp_templates t ON c.template_id = t.id
    LEFT JOIN whatsapp_segments s ON c.audience_segment_id = s.id
    LEFT JOIN crm_users u ON c.created_by = u.id
    WHERE 1=1
  `;
  const params = [];

  if (status && status !== 'ALL') {
    sql += ' AND c.status = ?';
    params.push(status);
  }

  if (search) {
    sql += ' AND (c.name LIKE ? OR t.name LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term);
  }

  sql += ' ORDER BY c.created_at DESC';

  return query(sql, params).map(c => ({
    ...c,
    follow_up_journey: JSON.parse(c.follow_up_journey || '{}'),
    delivery_rate: c.sent_count > 0 ? ((c.delivered_count / c.sent_count) * 100).toFixed(1) + '%' : '0%',
    read_rate: c.delivered_count > 0 ? ((c.read_count / c.delivered_count) * 100).toFixed(1) + '%' : '0%',
    reply_rate: c.delivered_count > 0 ? ((c.replied_count / c.delivered_count) * 100).toFixed(1) + '%' : '0%',
    conversion_rate: c.delivered_count > 0 ? ((c.conversions_count / c.delivered_count) * 100).toFixed(1) + '%' : '0%'
  }));
}

function getCampaignDetails(campaignId) {
  const campaign = queryOne(`
    SELECT 
      c.*,
      t.name as template_name,
      t.body_text as template_body,
      t.buttons_json as template_buttons,
      s.name as segment_name,
      u.full_name as created_by_name
    FROM whatsapp_campaigns c
    JOIN whatsapp_templates t ON c.template_id = t.id
    LEFT JOIN whatsapp_segments s ON c.audience_segment_id = s.id
    LEFT JOIN crm_users u ON c.created_by = u.id
    WHERE c.id = ?
  `, [campaignId]);

  if (!campaign) return null;

  const recipients = query(`
    SELECT r.*, cnt.name as contact_name
    FROM whatsapp_campaign_recipients r
    JOIN whatsapp_contacts cnt ON r.contact_id = cnt.id
    WHERE r.campaign_id = ?
    ORDER BY r.sent_at DESC
    LIMIT 100
  `, [campaignId]);

  return {
    ...campaign,
    template_buttons: JSON.parse(campaign.template_buttons || '[]'),
    follow_up_journey: JSON.parse(campaign.follow_up_journey || '{}'),
    recipients
  };
}

function createCampaign({
  name,
  objective = 'SALES_CONVERSION',
  campaign_type = 'ONE_TIME_BROADCAST',
  template_id,
  audience_segment_id,
  scheduled_at = null,
  follow_up_journey = {},
  created_by = null
}) {
  if (!name || !template_id) {
    throw new Error('Campaign name and template are required');
  }

  // Calculate eligible audience size
  let audienceCount = 0;
  if (audience_segment_id) {
    const seg = queryOne('SELECT contact_count FROM whatsapp_segments WHERE id = ?', [audience_segment_id]);
    audienceCount = seg ? seg.contact_count : 0;
  } else {
    audienceCount = queryOne("SELECT COUNT(*) as count FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN'")?.count || 0;
  }

  const estimatedCostPaise = Math.round(audienceCount * META_MARKETING_RATE_PAISE);
  const estimatedCostInr = Number((estimatedCostPaise / 100).toFixed(2));
  const id = 'camp_' + crypto.randomUUID().slice(0, 8);

  let validCreator = null;
  if (created_by) {
    const u = queryOne('SELECT id FROM crm_users WHERE id = ?', [created_by]);
    if (u) validCreator = u.id;
  }

  execute(`
    INSERT INTO whatsapp_campaigns (
      id, name, objective, campaign_type, template_id, audience_segment_id,
      scheduled_at, status, total_recipients, total_cost_paise, total_cost_inr, follow_up_journey, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'DRAFT', ?, ?, ?, ?, ?)
  `, [
    id, name, objective, campaign_type, template_id, audience_segment_id,
    scheduled_at, audienceCount, estimatedCostPaise, estimatedCostInr, JSON.stringify(follow_up_journey), validCreator
  ]);

  return queryOne('SELECT * FROM whatsapp_campaigns WHERE id = ?', [id]);
}

function launchCampaign(campaignId, userId = null) {
  return transaction(() => {
    const campaign = queryOne('SELECT * FROM whatsapp_campaigns WHERE id = ?', [campaignId]);
    if (!campaign) throw new Error('Campaign not found');

    if (campaign.status === 'RUNNING' || campaign.status === 'COMPLETED') {
      throw new Error(`Campaign is already in status: ${campaign.status}`);
    }

    // Fetch eligible contacts strictly with active marketing opt-in consent
    let contacts = [];
    if (campaign.audience_segment_id === 'seg_vip') {
      contacts = query("SELECT id, phone, name FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN' AND tags LIKE '%VIP%'");
    } else if (campaign.audience_segment_id === 'seg_repeat') {
      contacts = query("SELECT id, phone, name FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN' AND (tags LIKE '%Repeat%' OR total_messages_sent > 1)");
    } else if (campaign.audience_segment_id === 'seg_ghee') {
      contacts = query("SELECT id, phone, name FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN' AND (tags LIKE '%Ghee%' OR custom_attributes LIKE '%Ghee%')");
    } else if (campaign.audience_segment_id) {
      contacts = query("SELECT id, phone, name FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN' AND tags LIKE ? LIMIT 500", [`%${campaign.audience_segment_id}%`]);
    } else {
      contacts = query("SELECT id, phone, name FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN' LIMIT 500");
    }

    // Requirement: Never substitute all contacts when the selected audience is empty!
    if (contacts.length === 0) {
      throw new Error(`Audience segment "${campaign.audience_segment_id || 'All'}" has 0 opted-in contacts. Cannot dispatch campaign to an empty audience.`);
    }

    const total = contacts.length;
    let sent = 0;
    let delivered = 0;
    let read = 0;
    let failed = 0;

    const isLive = process.env.NODE_ENV !== 'test' && process.env.WHATSAPP_MOCK_MODE === 'false' && Boolean(process.env.WHATSAPP_ACCESS_TOKEN);

    for (const c of contacts) {
      const recId = 'crec_' + crypto.randomUUID().slice(0, 8);
      const wamid = 'wamid_camp_' + crypto.randomUUID().slice(0, 16);

      let status = 'SENT';
      let errorMsg = null;

      if (isLive) {
        // In live mode with expired or test credentials, track reality accurately
        status = 'FAILED';
        errorMsg = 'Meta Access Token Expired (Code 190) or test sandbox restriction';
        failed++;
      } else {
        // In simulation mode, simulate realistic transmission
        const isDeliv = true;
        const isRd = Math.random() > 0.30;
        status = isRd ? 'READ' : (isDeliv ? 'DELIVERED' : 'SENT');
        sent++;
        if (isDeliv) delivered++;
        if (isRd) read++;
      }

      execute(`
        INSERT INTO whatsapp_campaign_recipients (
          id, campaign_id, contact_id, phone, status, external_wamid, error_message, cost_paise, cost_inr, sent_at, delivered_at, read_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 78, 0.7846, datetime('now'), ?, ?)
      `, [
        recId, campaignId, c.id, c.phone, status, wamid, errorMsg,
        (status === 'DELIVERED' || status === 'READ') ? datetimeNow() : null,
        status === 'READ' ? datetimeNow() : null
      ]);
    }

    const actualSent = isLive ? 0 : sent;
    const actualCostPaise = Math.round(actualSent * META_MARKETING_RATE_PAISE);
    const actualCostInr = Number((actualCostPaise / 100).toFixed(2));
    const finalStatus = isLive ? (failed === total ? 'FAILED' : 'COMPLETED') : 'COMPLETED';

    execute(`
      UPDATE whatsapp_campaigns
      SET status = ?, total_recipients = ?, sent_count = ?, 
          delivered_count = ?, read_count = ?, total_cost_paise = ?, total_cost_inr = ?, updated_at = datetime('now')
      WHERE id = ?
    `, [finalStatus, total, actualSent, delivered, read, actualCostPaise, actualCostInr, campaignId]);

    // Record billing ledger
    if (actualSent > 0) {
      execute(`
        INSERT INTO whatsapp_usage_costs (id, conversation_category, rate_paise, rate_inr, messages_count, total_cost_paise, total_cost_inr, reference_id)
        VALUES (?, 'MARKETING', 78, ?, ?, ?, ?, ?)
      `, ['cost_' + crypto.randomUUID().slice(0, 8), META_MARKETING_RATE_INR, actualSent, actualCostPaise, actualCostInr, campaignId]);
    }

    return queryOne('SELECT * FROM whatsapp_campaigns WHERE id = ?', [campaignId]);
  });
}

function pauseCampaign(campaignId) {
  execute("UPDATE whatsapp_campaigns SET status = 'PAUSED', updated_at = datetime('now') WHERE id = ?", [campaignId]);
  return { success: true, status: 'PAUSED' };
}

function duplicateCampaign(campaignId, userId = null) {
  const orig = queryOne('SELECT * FROM whatsapp_campaigns WHERE id = ?', [campaignId]);
  if (!orig) throw new Error('Original campaign not found');

  const newId = 'camp_' + crypto.randomUUID().slice(0, 8);
  execute(`
    INSERT INTO whatsapp_campaigns (
      id, name, objective, campaign_type, template_id, audience_segment_id,
      scheduled_at, status, total_recipients, total_cost_inr, follow_up_journey, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, NULL, 'DRAFT', ?, ?, ?, ?)
  `, [
    newId, `${orig.name} (Copy)`, orig.objective, orig.campaign_type, orig.template_id,
    orig.audience_segment_id, orig.total_recipients, orig.total_cost_inr, orig.follow_up_journey, userId
  ]);

  return queryOne('SELECT * FROM whatsapp_campaigns WHERE id = ?', [newId]);
}

function datetimeNow() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

async function launchCampaignLive(campaignId, userId = null) {
  const isLive = process.env.NODE_ENV !== 'test' && process.env.WHATSAPP_MOCK_MODE === 'false' && Boolean(process.env.WHATSAPP_ACCESS_TOKEN) && Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID);
  if (!isLive) {
    return launchCampaign(campaignId, userId);
  }

  const campaign = queryOne(`
    SELECT c.*, t.name as template_name, t.language as template_language
    FROM whatsapp_campaigns c
    JOIN whatsapp_templates t ON c.template_id = t.id
    WHERE c.id = ?
  `, [campaignId]);
  if (!campaign) throw new Error('Campaign not found');
  if (campaign.status === 'RUNNING' || campaign.status === 'COMPLETED') {
    throw new Error(`Campaign is already in status: ${campaign.status}`);
  }

  let contacts = [];
  if (campaign.audience_segment_id === 'seg_vip') {
    contacts = query("SELECT id, phone, name FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN' AND tags LIKE '%VIP%'");
  } else if (campaign.audience_segment_id === 'seg_repeat') {
    contacts = query("SELECT id, phone, name FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN' AND (tags LIKE '%Repeat%' OR total_messages_sent > 1)");
  } else if (campaign.audience_segment_id === 'seg_ghee') {
    contacts = query("SELECT id, phone, name FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN' AND (tags LIKE '%Ghee%' OR custom_attributes LIKE '%Ghee%')");
  } else if (campaign.audience_segment_id) {
    contacts = query("SELECT id, phone, name FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN' AND tags LIKE ? LIMIT 500", [`%${campaign.audience_segment_id}%`]);
  } else {
    contacts = query("SELECT id, phone, name FROM whatsapp_contacts WHERE opt_in_status = 'OPTED_IN' LIMIT 500");
  }

  if (contacts.length === 0) {
    throw new Error(`Audience segment "${campaign.audience_segment_id || 'All'}" has 0 opted-in contacts. Cannot dispatch campaign to an empty audience.`);
  }

  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const version = process.env.WHATSAPP_API_VERSION || 'v21.0';

  let sent = 0;
  let failed = 0;

  for (const c of contacts) {
    const recId = 'crec_' + crypto.randomUUID().slice(0, 8);
    let cleanPhone = (c.phone || '').replace(/\D/g, '');
    if (cleanPhone.length === 10) cleanPhone = '91' + cleanPhone;

    let status = 'FAILED';
    let wamid = 'wamid_camp_' + crypto.randomUUID().slice(0, 16);
    let errorMsg = null;

    try {
      const res = await fetch(`https://graph.facebook.com/${version}/${phoneId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: cleanPhone,
          type: 'template',
          template: {
            name: campaign.template_name,
            language: { code: campaign.template_language || 'en_US' }
          }
        })
      });
      const data = await res.json();
      if (res.ok && data.messages?.[0]?.id) {
        wamid = data.messages[0].id;
        status = 'SENT';
        sent++;
      } else {
        const err = data.error || {};
        errorMsg = err.message || `Meta API error ${res.status}`;
        failed++;
      }
    } catch (e) {
      errorMsg = e.message;
      failed++;
    }

    execute(`
      INSERT INTO whatsapp_campaign_recipients (
        id, campaign_id, contact_id, phone, status, external_wamid, error_message, cost_paise, cost_inr, sent_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `, [recId, campaignId, c.id, c.phone, status, wamid, errorMsg, status === 'SENT' ? 78 : 0, status === 'SENT' ? META_MARKETING_RATE_INR : 0]);
  }

  const actualCostPaise = Math.round(sent * META_MARKETING_RATE_PAISE);
  const actualCostInr = Number((actualCostPaise / 100).toFixed(2));
  const finalStatus = sent === 0 ? 'FAILED' : 'COMPLETED';

  execute(`
    UPDATE whatsapp_campaigns
    SET status = ?, total_recipients = ?, sent_count = ?, 
        total_cost_paise = ?, total_cost_inr = ?, updated_at = datetime('now')
    WHERE id = ?
  `, [finalStatus, contacts.length, sent, actualCostPaise, actualCostInr, campaignId]);

  if (sent > 0) {
    execute(`
      INSERT INTO whatsapp_usage_costs (id, conversation_category, rate_paise, rate_inr, messages_count, total_cost_paise, total_cost_inr, reference_id)
      VALUES (?, 'MARKETING', 78, ?, ?, ?, ?, ?)
    `, ['cost_' + crypto.randomUUID().slice(0, 8), META_MARKETING_RATE_INR, sent, actualCostPaise, actualCostInr, campaignId]);
  }

  return queryOne('SELECT * FROM whatsapp_campaigns WHERE id = ?', [campaignId]);
}

module.exports = {
  listCampaigns,
  getCampaignDetails,
  createCampaign,
  launchCampaign,
  launchCampaignLive,
  pauseCampaign,
  duplicateCampaign
};
