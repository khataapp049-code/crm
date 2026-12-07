const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('backend/data/nastroblu_crm.db');

const msgs = db.prepare(`
  SELECT m.id, m.conversation_id, m.sender_type, m.direction, m.content, m.status, m.error_code, m.error_message, m.external_wamid, m.created_at
  FROM whatsapp_chat_messages m
  ORDER BY m.created_at DESC
  LIMIT 10
`).all();

console.log('Recent messages:');
console.log(JSON.stringify(msgs, null, 2));
