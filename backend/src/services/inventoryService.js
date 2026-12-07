// Inventory & Product Catalog Management Service
const { query, queryOne, execute, transaction } = require('../db');
const crypto = require('node:crypto');

function listCatalogWithStock({ search = '', category_id = '', low_stock_only = false } = {}) {
  let sql = `
    SELECT 
      pv.id as variant_id,
      pv.sku,
      pv.title as variant_title,
      pv.weight_volume,
      pv.price,
      pv.cost_price,
      pv.stock_quantity,
      pv.low_stock_threshold,
      pv.batch_number,
      pv.expiry_date,
      pv.is_active,
      p.id as product_id,
      p.title as product_title,
      p.slug as product_slug,
      p.image_url,
      c.id as category_id,
      c.name as category_name
    FROM product_variants pv
    JOIN products p ON pv.product_id = p.id
    JOIN categories c ON p.category_id = c.id
    WHERE pv.is_active = 1
  `;
  const params = [];

  if (category_id && category_id !== 'ALL') {
    sql += ' AND c.id = ?';
    params.push(category_id);
  }

  if (search) {
    sql += ' AND (p.title LIKE ? OR pv.sku LIKE ? OR pv.batch_number LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  if (low_stock_only) {
    sql += ' AND pv.stock_quantity <= pv.low_stock_threshold';
  }

  sql += ' ORDER BY c.name ASC, p.title ASC, pv.price ASC';

  const items = query(sql, params);

  // Group by product for catalog views
  const groupedProducts = {};
  for (const item of items) {
    if (!groupedProducts[item.product_id]) {
      groupedProducts[item.product_id] = {
        id: item.product_id,
        title: item.product_title,
        slug: item.product_slug,
        image_url: item.image_url,
        category_name: item.category_name,
        variants: []
      };
    }
    groupedProducts[item.product_id].variants.push({
      variant_id: item.variant_id,
      sku: item.sku,
      title: item.variant_title,
      weight_volume: item.weight_volume,
      price: item.price,
      cost_price: item.cost_price,
      stock_quantity: item.stock_quantity,
      low_stock_threshold: item.low_stock_threshold,
      is_low_stock: item.stock_quantity <= item.low_stock_threshold,
      batch_number: item.batch_number,
      expiry_date: item.expiry_date
    });
  }

  return {
    raw_variants: items,
    products: Object.values(groupedProducts)
  };
}

function adjustStock({
  variant_id,
  store_id = 'store_hyd_ddc',
  change_qty,
  reason = 'ADJUSTMENT',
  reference_id = null,
  user_id = null,
  notes = ''
}) {
  const qty = parseInt(change_qty, 10);
  if (isNaN(qty) || qty === 0) {
    throw new Error('Valid non-zero change quantity is required');
  }

  return transaction(() => {
    const variant = queryOne('SELECT * FROM product_variants WHERE id = ?', [variant_id]);
    if (!variant) throw new Error('Product variant not found');

    const newStock = variant.stock_quantity + qty;
    if (newStock < 0) {
      throw new Error(`Cannot adjust stock below zero. Current: ${variant.stock_quantity}, Change: ${qty}`);
    }

    execute(
      `UPDATE product_variants SET stock_quantity = ? WHERE id = ?`,
      [newStock, variant_id]
    );

    const logId = 'invlog_' + crypto.randomUUID().slice(0, 8);
    execute(
      `INSERT INTO inventory_logs (id, product_variant_id, store_id, change_qty, balance_after, reason, reference_id, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [logId, variant_id, store_id, qty, newStock, reason, reference_id || notes, user_id]
    );

    return {
      variant_id,
      previous_stock: variant.stock_quantity,
      change_qty: qty,
      new_stock: newStock,
      reason,
      log_id: logId
    };
  });
}

function getInventoryLogs({ variant_id = null, limit = 50 } = {}) {
  let sql = `
    SELECT il.*, pv.sku, pv.title as variant_title, p.title as product_title, u.full_name as user_name, s.name as store_name
    FROM inventory_logs il
    JOIN product_variants pv ON il.product_variant_id = pv.id
    JOIN products p ON pv.product_id = p.id
    LEFT JOIN crm_users u ON il.user_id = u.id
    LEFT JOIN stores s ON il.store_id = s.id
    WHERE 1=1
  `;
  const params = [];

  if (variant_id) {
    sql += ' AND il.product_variant_id = ?';
    params.push(variant_id);
  }

  sql += ' ORDER BY il.created_at DESC, il.rowid DESC LIMIT ?';
  params.push(limit);

  return query(sql, params);
}

function createProduct({
  title,
  category_name = 'General',
  price = 0,
  stock = 0,
  sku = '',
  weight_volume = '1 unit',
  cost_price = 0,
  user_id = null
}) {
  if (!title || price <= 0) {
    throw new Error('Product title and valid price are required');
  }

  return transaction(() => {
    // 1. Resolve or create category
    let category = queryOne('SELECT id, name FROM categories WHERE name = ? OR name LIKE ?', [category_name, `%${category_name}%`]);
    if (!category) {
      const catId = 'cat_' + crypto.randomUUID().slice(0, 8);
      const catSlug = category_name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      execute('INSERT INTO categories (id, name, slug) VALUES (?, ?, ?)', [catId, category_name, catSlug]);
      category = { id: catId, name: category_name };
    }

    // 2. Insert Product
    const productId = 'prod_' + crypto.randomUUID().slice(0, 8);
    const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    let slug = baseSlug;
    let existingProd = queryOne('SELECT id FROM products WHERE slug = ?', [slug]);
    let suffix = 1;
    while (existingProd) {
      slug = `${baseSlug}-${suffix}`;
      suffix++;
      existingProd = queryOne('SELECT id FROM products WHERE slug = ?', [slug]);
    }
    execute(
      `INSERT INTO products (id, category_id, title, slug, is_active) VALUES (?, ?, ?, ?, 1)`,
      [productId, category.id, title, slug]
    );

    // 3. Insert Variant
    const variantId = 'var_' + crypto.randomUUID().slice(0, 8);
    let finalSku = sku || ('NB-' + crypto.randomBytes(3).toString('hex').toUpperCase());
    let existingSku = queryOne('SELECT id FROM product_variants WHERE sku = ?', [finalSku]);
    if (existingSku) {
      finalSku = `${finalSku}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    }
    const stockQty = Math.max(0, parseInt(stock, 10) || 0);
    const unitPrice = parseFloat(price);
    const unitCost = parseFloat(cost_price) || (unitPrice * 0.65);

    execute(
      `INSERT INTO product_variants (id, product_id, sku, title, weight_volume, price, cost_price, stock_quantity, low_stock_threshold, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 10, 1)`,
      [variantId, productId, finalSku, title, weight_volume, unitPrice, unitCost, stockQty]
    );

    // 4. Record initial stock log if stock > 0
    if (stockQty > 0) {
      const logId = 'invlog_' + crypto.randomUUID().slice(0, 8);
      execute(
        `INSERT INTO inventory_logs (id, product_variant_id, store_id, change_qty, balance_after, reason, reference_id, user_id)
         VALUES (?, ?, 'store_hyd_ddc', ?, ?, 'RESTOCK', 'PRODUCT_CREATION', ?)`,
        [logId, variantId, stockQty, stockQty, user_id]
      );
    }

    return {
      product_id: productId,
      variant_id: variantId,
      title,
      category_name: category.name,
      price: unitPrice,
      stock_quantity: stockQty,
      sku: finalSku
    };
  });
}

module.exports = {
  listCatalogWithStock,
  adjustStock,
  getInventoryLogs,
  createProduct
};
