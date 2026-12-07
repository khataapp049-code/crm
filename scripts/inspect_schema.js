const { query } = require('../backend/src/db');
console.log('Products table columns:', query('PRAGMA table_info(products)'));
console.log('Product variants table columns:', query('PRAGMA table_info(product_variants)'));
console.log('Categories table columns:', query('PRAGMA table_info(categories)'));
