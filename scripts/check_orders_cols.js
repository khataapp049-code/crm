const { query } = require('../backend/src/db');
console.log('orders columns:', query('PRAGMA table_info(orders)').map(c => c.name));
