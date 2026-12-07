const db = require('../backend/src/db');

console.log('Cleaning mock WhatsApp conversations and contacts...');

// 1. Delete messages for mock conversations
db.execute(`
  DELETE FROM whatsapp_chat_messages 
  WHERE conversation_id IN (
    SELECT c.id FROM whatsapp_conversations c 
    JOIN whatsapp_contacts cnt ON c.contact_id = cnt.id 
    LEFT JOIN customers cust ON cnt.customer_id = cust.id 
    WHERE cust.website_id IS NULL
  )
`);

// 2. Delete mock conversations
db.execute(`
  DELETE FROM whatsapp_conversations 
  WHERE contact_id IN (
    SELECT cnt.id FROM whatsapp_contacts cnt 
    LEFT JOIN customers cust ON cnt.customer_id = cust.id 
    WHERE cust.website_id IS NULL
  )
`);

// 3. Delete mock contacts
db.execute(`
  DELETE FROM whatsapp_contacts 
  WHERE customer_id IN (
    SELECT id FROM customers WHERE website_id IS NULL
  )
`);

console.log('Remaining conversations count:', db.queryOne('SELECT COUNT(*) as c FROM whatsapp_conversations').c);
console.log('Remaining messages count:', db.queryOne('SELECT COUNT(*) as c FROM whatsapp_chat_messages').c);
console.log('Remaining contacts count:', db.queryOne('SELECT COUNT(*) as c FROM whatsapp_contacts').c);
