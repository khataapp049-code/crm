const { query } = require('../backend/src/db');
const unsplash = query("SELECT id, title, image_url FROM products WHERE image_url LIKE '%unsplash%'");
console.log('Remaining Unsplash products:', unsplash);
