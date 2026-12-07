const db = require('../backend/src/db');

console.log('=== EXACT CURRENT CRM DATABASE AUDIT ===');
const tables = db.query("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name");

for (const t of tables) {
  const count = db.queryOne(`SELECT COUNT(*) as c FROM ${t.name}`).c;
  console.log(`${t.name.padEnd(35)} : ${count} records`);
}
