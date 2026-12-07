const { query } = require('../backend/src/db');
console.log('Categories:', query('SELECT * FROM categories'));
