const db = require('../backend/src/db');
const { hashPassword } = require('../backend/src/middleware/auth');

const email = 'admin@nastroblu.in';
const password = 'NastroBlu@Admin2026';
const passwordHash = hashPassword(password);

const existing = db.queryOne('SELECT id FROM crm_users WHERE email = ?', [email]);
if (existing) {
  db.execute('UPDATE crm_users SET password_hash = ?, is_active = 1 WHERE email = ?', [passwordHash, email]);
  console.log('Updated existing admin@nastroblu.in password hash');
} else {
  db.execute(`
    INSERT INTO crm_users (id, email, password_hash, full_name, role, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'SUPER_ADMIN', 1, datetime('now'), datetime('now'))
  `, ['usr_admin', email, passwordHash, 'Nastro Blu Master Admin']);
  console.log('Created usr_admin with admin@nastroblu.in');
}

console.log('CRM admin user ready for login with NastroBlu@Admin2026');
