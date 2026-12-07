const db = require('../backend/src/db');

const tables = db.query("SELECT name FROM sqlite_master WHERE type='table'");
for (const t of tables) {
  const fks = db.query(`PRAGMA foreign_key_list(${t.name})`);
  for (const fk of fks) {
    if (fk.table === 'orders' || fk.table === 'products' || fk.table === 'customers') {
      console.log(`Table ${t.name}.${fk.from} -> ${fk.table}.${fk.to}`);
    }
  }
}
