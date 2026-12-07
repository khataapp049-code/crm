// WhatsApp Automation & Customer Journeys Service
const { query, queryOne, execute } = require('../db');

function listAutomations() {
  const flows = query('SELECT * FROM whatsapp_automation_flows ORDER BY created_at DESC');
  return flows.map(f => ({
    ...f,
    flow_nodes: JSON.parse(f.flow_nodes || '{}')
  }));
}

function toggleAutomation(flowId, status) {
  execute('UPDATE whatsapp_automation_flows SET status = ?, updated_at = datetime("now") WHERE id = ?', [status, flowId]);
  return { success: true, flowId, status };
}

function getExecutionLogs(flowId) {
  return query(`
    SELECT r.*, cnt.name as contact_name, cnt.phone as contact_phone
    FROM whatsapp_automation_runs r
    JOIN whatsapp_contacts cnt ON r.contact_id = cnt.id
    WHERE r.flow_id = ?
    ORDER BY r.started_at DESC
    LIMIT 50
  `, [flowId]);
}

module.exports = {
  listAutomations,
  toggleAutomation,
  getExecutionLogs
};
