const { query } = require('../backend/src/db');

const convs = query(`
  SELECT c.id, cnt.name, cnt.phone, c.last_message_at 
  FROM whatsapp_conversations c 
  JOIN whatsapp_contacts cnt ON c.contact_id = cnt.id 
  WHERE cnt.name LIKE '%divya%' OR cnt.phone LIKE '%9063917836%' OR cnt.phone LIKE '%9863917836%'
`);
console.log('CONVERSATIONS:', convs);

if (convs.length > 0) {
  for (const conv of convs) {
    const msgs = query(`
      SELECT id, conversation_id, content, direction, status, error_code, error_message, external_wamid, created_at 
      FROM whatsapp_chat_messages 
      WHERE conversation_id = ? 
      ORDER BY created_at ASC
    `, [conv.id]);
    console.log(`MESSAGES FOR ${conv.name} (${conv.phone}):`, JSON.stringify(msgs, null, 2));
  }
}
