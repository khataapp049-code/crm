const { query } = require('../backend/src/db');
const products = query('SELECT id, title, category_id, image_url, is_active FROM products');
console.log('Total products in DB:', products.length);
console.log('Active products in DB:', products.filter(p => p.is_active === 1).length);
console.log('Sample products:', products.slice(0, 10));
