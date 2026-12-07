const { getDb } = require('../backend/src/db');
const path = require('path');
const fs = require('fs');

const db = getDb();
db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
const dest = path.join(__dirname, '..', 'backend', 'data', 'nastroblu_crm_post_audit.db');
if (fs.existsSync(dest)) fs.unlinkSync(dest);
db.exec(`VACUUM INTO '${dest.replace(/\\/g, '/')}'`);
console.log('✅ Clean database snapshot saved via VACUUM INTO:', dest);
