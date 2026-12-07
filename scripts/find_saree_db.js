const { query } = require('../backend/src/db');

const tables = query("SELECT name FROM sqlite_master WHERE type='table'");
for (const t of tables) {
  try {
    const cols = query(`PRAGMA table_info(${t.name})`);
    const textCols = cols.filter(c => c.type === 'TEXT').map(c => c.name);
    for (const c of textCols) {
      const match = query(`SELECT id, ${c} as val FROM ${t.name} WHERE ${c} LIKE '%saree%' OR ${c} LIKE '%Festive Collection%'`);
      if (match.length > 0) {
        console.log(`Found in table ${t.name}, column ${c}:`, match);
      }
    }
  } catch (e) {}
}
