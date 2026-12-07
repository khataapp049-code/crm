const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('backend/data/nastroblu_crm.db');

const convs = db.prepare(`
  SELECT c.id, c.contact_id, cnt.name, cnt.phone, c.last_message_preview, c.created_at
  FROM whatsapp_conversations c
  JOIN whatsapp_contacts cnt ON c.contact_id = cnt.id
  WHERE cnt.phone LIKE '%9063917836%' OR cnt.name LIKE '%divya%'
`).all();

console.log('Conversations for divya:', convs);

if (convs.length > 0) {
  for (const conv of convs) {
    const msgs = db.prepare(`SELECT * FROM whatsapp_chat_messages WHERE conversation_id = ? ORDER BY created_at ASC`).all(conv.id);
    console.log(`Messages for ${conv.id} (${conv.name}):`, msgs);
  }
}
