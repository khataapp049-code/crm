// WhatsApp Template Manager Service (Meta Graph API & AiSensy Compatible)
const { query, queryOne, execute } = require('../db');
const crypto = require('node:crypto');

function listTemplates({ category = '', status = '', search = '' } = {}) {
  let sql = 'SELECT * FROM whatsapp_templates WHERE 1=1';
  const params = [];

  if (category && category !== 'ALL') {
    sql += ' AND category = ?';
    params.push(category);
  }

  if (status && status !== 'ALL') {
    sql += ' AND status = ?';
    params.push(status);
  }

  if (search) {
    sql += ' AND (name LIKE ? OR body_text LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term);
  }

  sql += ' ORDER BY created_at DESC';

  return query(sql, params).map(t => ({
    ...t,
    buttons: JSON.parse(t.buttons_json || '[]'),
    variables: JSON.parse(t.variables_example || '[]')
  }));
}

function getTemplateById(id) {
  const t = queryOne('SELECT * FROM whatsapp_templates WHERE id = ?', [id]);
  if (!t) return null;
  return {
    ...t,
    buttons: JSON.parse(t.buttons_json || '[]'),
    variables: JSON.parse(t.variables_example || '[]')
  };
}

async function createTemplate({
  name,
  language = 'en_US',
  category = 'MARKETING',
  header_type = 'NONE',
  header_content = null,
  body_text,
  footer_text = 'Nastro Blu — Choose Better. Eat Better.',
  buttons = []
}) {
  if (!name || !body_text) {
    throw new Error('Template name and body text are required');
  }

  // Normalize name: lowercase and underscores only (Meta specification)
  const cleanName = name.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
  const id = 'tmpl_' + cleanName;

  // Extract variables e.g. {{1}} or {{customer_name}}
  const varMatches = body_text.match(/\{\{([^}]+)\}\}/g) || [];
  const variables = varMatches.map(v => v.replace(/[{}]/g, '').trim());

  // Check if live Meta credentials exist
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const wabaId = process.env.WHATSAPP_WABA_ID;
  const isLive = process.env.WHATSAPP_MOCK_MODE === 'false' && Boolean(token && wabaId);

  let initialStatus = 'SUBMITTED';
  let rejectionReason = null;

  if (isLive && process.env.NODE_ENV !== 'test') {
    // Attempt actual Meta Graph API template creation
    const components = [];
    if (header_type && header_type !== 'NONE') {
      components.push({
        type: 'HEADER',
        format: header_type,
        ...(header_type === 'TEXT' ? { text: header_content } : {})
      });
    }
    components.push({
      type: 'BODY',
      text: body_text
    });
    if (footer_text) {
      components.push({
        type: 'FOOTER',
        text: footer_text
      });
    }
    if (buttons && buttons.length > 0) {
      components.push({
        type: 'BUTTONS',
        buttons: buttons.map((b, i) => {
          if (b.type === 'URL') return { type: 'URL', text: b.text, url: b.url };
          if (b.type === 'PHONE_NUMBER') return { type: 'PHONE_NUMBER', text: b.text, phone_number: b.phone_number };
          return { type: 'QUICK_REPLY', text: b.text || b.title };
        })
      });
    }

    try {
      const res = await fetch(`https://graph.facebook.com/v21.0/${wabaId}/message_templates`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: cleanName,
          category,
          language,
          components
        })
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        const err = data.error || {};
        initialStatus = 'REJECTED';
        rejectionReason = err.code === 190
          ? 'Meta Access Token Expired (Code 190). Please refresh token in Meta Developer Portal.'
          : (err.message || 'Meta template submission rejected');
        console.warn('Meta Template Submission Notice:', rejectionReason);
      } else {
        initialStatus = data.status || 'PENDING';
      }
    } catch (netErr) {
      initialStatus = 'REJECTED';
      rejectionReason = 'Network error connecting to Meta Graph API: ' + netErr.message;
    }
  } else {
    // Local development / mock mode: start as SUBMITTED (never claim fake live approval)
    initialStatus = 'SUBMITTED';
  }

  execute(`
    INSERT INTO whatsapp_templates (
      id, name, language, category, status, header_type, header_content,
      body_text, footer_text, buttons_json, variables_example, rejection_reason
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(name) DO UPDATE SET
      category = excluded.category,
      status = excluded.status,
      header_type = excluded.header_type,
      header_content = excluded.header_content,
      body_text = excluded.body_text,
      footer_text = excluded.footer_text,
      buttons_json = excluded.buttons_json,
      variables_example = excluded.variables_example,
      rejection_reason = excluded.rejection_reason,
      updated_at = datetime('now')
  `, [
    id, cleanName, language, category, initialStatus, header_type, header_content,
    body_text, footer_text, JSON.stringify(buttons), JSON.stringify(variables), rejectionReason
  ]);

  return getTemplateById(id);
}

async function syncMetaTemplates() {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const wabaId = process.env.WHATSAPP_WABA_ID;
  const isLive = process.env.WHATSAPP_MOCK_MODE === 'false' && Boolean(token && wabaId);

  if (isLive && process.env.NODE_ENV !== 'test') {
    try {
      const res = await fetch(`https://graph.facebook.com/v21.0/${wabaId}/message_templates?limit=100`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        const err = data.error || {};
        const errMsg = err.code === 190
          ? 'Meta Access Token Expired (Code 190). Update access token in Settings > Integrations.'
          : (err.message || 'Meta API Error ' + res.status);
        return {
          success: false,
          error: errMsg,
          error_code: err.code || res.status,
          status: 'AUTH_REQUIRED',
          synced_count: 0
        };
      }

      const templates = data.data || [];
      let updatedCount = 0;
      for (const t of templates) {
        const status = (t.status || 'APPROVED').toUpperCase();
        const rejectionReason = t.rejected_reason || null;
        execute(`
          UPDATE whatsapp_templates 
          SET status = ?, rejection_reason = ?, updated_at = datetime('now')
          WHERE name = ?
        `, [status, rejectionReason, t.name]);
        updatedCount++;
      }

      return {
        success: true,
        synced_count: updatedCount,
        meta_templates_found: templates.length,
        status: 'SYNCED_WITH_META',
        last_synced_at: new Date().toISOString()
      };
    } catch (e) {
      return {
        success: false,
        error: 'Failed to contact Meta Graph API: ' + e.message,
        synced_count: 0
      };
    }
  }

  // Simulation mode
  const localCount = queryOne('SELECT COUNT(*) as count FROM whatsapp_templates')?.count || 0;
  return {
    success: true,
    synced_count: localCount,
    status: 'LOCAL_SYNC_COMPLETE',
    message: 'Local template repository verified. Connect live Meta credentials to sync official approval status.',
    last_synced_at: new Date().toISOString()
  };
}

async function sendTestTemplate({ templateId, recipientPhone, variableValues = {} }) {
  if (!templateId || !recipientPhone) {
    throw new Error('Template ID and recipient phone number are required');
  }

  const tmpl = getTemplateById(templateId);
  if (!tmpl) throw new Error('Template not found: ' + templateId);

  // Substitute variables in body
  let renderedBody = tmpl.body_text;
  for (const [k, v] of Object.entries(variableValues)) {
    renderedBody = renderedBody.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), v);
  }

  const inboxService = require('./whatsappInboxService');
  const conv = inboxService.getOrCreateConversation({ phone: recipientPhone, name: 'Test Recipient' });

  const msg = await inboxService.sendMessage({
    conversationId: conv.id,
    messageType: 'TEMPLATE',
    templateName: tmpl.name,
    content: renderedBody,
    buttons: tmpl.buttons
  });

  return {
    success: msg.status !== 'FAILED',
    message: msg,
    status: msg.status,
    recipient: recipientPhone,
    template_name: tmpl.name,
    delivery_note: msg.status === 'FAILED' ? msg.error_message : 'Dispatched to Meta Cloud API'
  };
}

function updateTemplate(id, { body_text, footer_text, buttons }) {
  const existing = getTemplateById(id);
  if (!existing) throw new Error('Template not found: ' + id);

  execute(`
    UPDATE whatsapp_templates
    SET body_text = COALESCE(?, body_text),
        footer_text = COALESCE(?, footer_text),
        buttons_json = COALESCE(?, buttons_json),
        updated_at = datetime('now')
    WHERE id = ?
  `, [body_text, footer_text, buttons ? JSON.stringify(buttons) : null, id]);

  return getTemplateById(id);
}

function deleteTemplate(id) {
  const existing = getTemplateById(id);
  if (!existing) throw new Error('Template not found: ' + id);
  execute('DELETE FROM whatsapp_templates WHERE id = ?', [id]);
  return { success: true, id };
}

module.exports = {
  listTemplates,
  getTemplateById,
  createTemplate,
  syncMetaTemplates,
  sendTestTemplate,
  updateTemplate,
  deleteTemplate
};
