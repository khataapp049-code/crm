const { execute } = require('../backend/src/db');
execute("UPDATE whatsapp_chat_messages SET error_message = 'Meta Access Token Expired (Code 190). Please generate a fresh token in Meta App Dashboard > WhatsApp > API Setup.' WHERE id = 'msg_055daf2f'");
console.log('Updated existing failed message description.');
