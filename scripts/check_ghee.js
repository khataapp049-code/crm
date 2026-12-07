const db = require('../backend/src/db');
console.log(db.query("SELECT p.title, pv.price, pv.weight_volume FROM products p JOIN product_variants pv ON p.id = pv.product_id WHERE p.title LIKE '%Ghee%'"));
