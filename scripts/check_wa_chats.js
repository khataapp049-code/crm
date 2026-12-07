const db = require('../backend/src/db');

console.log('Conversations count:', db.queryOne('SELECT COUNT(*) as c FROM whatsapp_conversations').c);
console.log('Messages count:', db.queryOne('SELECT COUNT(*) as c FROM whatsapp_chat_messages').c);

const convs = db.query(`
  SELECT c.id, c.contact_id, cnt.name, cnt.phone
  FROM whatsapp_conversations c
  JOIN whatsapp_contacts cnt ON c.contact_id = cnt.id
`);
console.log('Conversations:', convs);
