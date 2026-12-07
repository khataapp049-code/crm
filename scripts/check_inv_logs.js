const { query } = require('../backend/src/db');
console.log('inventory_logs columns:', query('PRAGMA table_info(inventory_logs)'));
