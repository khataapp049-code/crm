// Audit Logging Middleware and Service
const crypto = require('node:crypto');
const { execute } = require('../db');

function logAudit(userId, action, entity, entityId, oldValues = null, newValues = null, ipAddress = '127.0.0.1') {
  try {
    const id = 'aud_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    execute(
      `INSERT INTO audit_logs (id, user_id, action, entity, entity_id, old_values, new_values, ip_address, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
      [
        id,
        userId || null,
        action,
        entity,
        entityId || null,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        ipAddress
      ]
    );
  } catch (err) {
    console.error('Failed to log audit event:', err.message);
  }
}

module.exports = {
  logAudit
};
