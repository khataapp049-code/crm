const db = require('../backend/src/db');
db.execute('DELETE FROM categories WHERE id NOT IN (SELECT DISTINCT category_id FROM products)');
const remaining = db.query('SELECT id, name, slug FROM categories');
console.log('Remaining categories count:', remaining.length);
console.log(remaining);
