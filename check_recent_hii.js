const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('backend/data/nastroblu_crm.db');

const msgs = db.prepare(`
  SELECT id, conversation_id, content, status, error_code, error_message, external_wamid, created_at
  FROM whatsapp_chat_messages
  WHERE content LIKE '%hii%' OR content LIKE '%hi%'
  ORDER BY created_at DESC
  LIMIT 5
`).all();

console.log('Recent hi/hii messages:');
console.log(JSON.stringify(msgs, null, 2));
