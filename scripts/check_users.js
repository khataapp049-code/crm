const db = require('../backend/src/db');
console.log('CRM Users in Database:');
console.log(db.query('SELECT id, email, full_name, role, is_active FROM crm_users'));
