const whatsappContactService = require('../backend/src/services/whatsappContactService');

const result = whatsappContactService.listContacts({ search: 'divya' });
console.log('Search Divya Result:', JSON.stringify(result.contacts, null, 2));
