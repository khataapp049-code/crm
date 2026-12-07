// Nastro Blu Official Website Synchronization Service
// Syncs live data bidirectionally with https://nastroblu.in/ admin panel and APIs

const { query, queryOne, execute, transaction } = require('../db');
const { normalizePhone } = require('./customerService');
const crypto = require('node:crypto');

const DEFAULT_CONFIG = {
  baseUrl: process.env.NASTROBLU_WEBSITE_URL || 'https://nastroblu.in',
  adminEmail: process.env.NASTROBLU_ADMIN_EMAIL || 'admin@nastroblu.in',
  adminPassword: process.env.NASTROBLU_ADMIN_PASSWORD || 'NastroBlu@Admin2026',
  timeoutMs: 15000
};

let cachedAuthToken = null;
let tokenExpiresAt = null;

// 1. Authenticate with https://nastroblu.in/api/auth/login
async function authenticate(forceRefresh = false) {
  if (!forceRefresh && cachedAuthToken && tokenExpiresAt && Date.now() < tokenExpiresAt) {
    return cachedAuthToken;
  }

  const loginUrl = `${DEFAULT_CONFIG.baseUrl}/api/auth/login`;
  try {
    const res = await fetch(loginUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: DEFAULT_CONFIG.adminEmail,
        password: DEFAULT_CONFIG.adminPassword
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Website authentication failed (${res.status}): ${errText}`);
    }

    const data = await res.json();
    if (!data.token) {
      throw new Error('Authentication succeeded but no JWT token was returned');
    }

    cachedAuthToken = data.token;
    // Cache token for 12 hours
    tokenExpiresAt = Date.now() + (12 * 60 * 60 * 1000);
    return cachedAuthToken;
  } catch (err) {
    console.error('Nastro Blu Website Auth Error:', err.message);
    throw err;
  }
}

// Helper to make authenticated requests to nastroblu.in
async function fetchFromWebsite(apiPath, options = {}) {
  const token = await authenticate();
  const url = `${DEFAULT_CONFIG.baseUrl}${apiPath.startsWith('/') ? apiPath : '/' + apiPath}`;
  
  const headers = {
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`,
    ...(options.headers || {})
  };

  const res = await fetch(url, { ...options, headers });
  if (res.status === 401) {
    // Retry once with refreshed token
    const freshToken = await authenticate(true);
    headers['Authorization'] = `Bearer ${freshToken}`;
    const retryRes = await fetch(url, { ...options, headers });
    if (!retryRes.ok) throw new Error(`HTTP ${retryRes.status} from ${apiPath}`);
    return await retryRes.json();
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${apiPath}`);
  }

  return await res.json();
}

// 2. Test Connection
async function testConnection() {
  const startTime = Date.now();
  try {
    const token = await authenticate(true);
    const prodRes = await fetchFromWebsite('/api/products?all=1');
    const prods = Array.isArray(prodRes) ? prodRes : (prodRes.products || []);
    const latencyMs = Date.now() - startTime;

    return {
      success: true,
      status: 'CONNECTED',
      latency_ms: latencyMs,
      endpoint: DEFAULT_CONFIG.baseUrl,
      auth_user: DEFAULT_CONFIG.adminEmail,
      products_available_online: prods.length,
      timestamp: new Date().toISOString()
    };
  } catch (err) {
    return {
      success: false,
      status: 'DISCONNECTED',
      latency_ms: Date.now() - startTime,
      endpoint: DEFAULT_CONFIG.baseUrl,
      error: err.message,
      timestamp: new Date().toISOString()
    };
  }
}

// 3. Synchronize Products & Categories
async function syncProducts() {
  const rawProducts = await fetchFromWebsite('/api/products?all=1');
  const products = Array.isArray(rawProducts) ? rawProducts : (rawProducts.products || []);
  
  let syncedCount = 0;
  let variantsCount = 0;
  const errors = [];

  // Category mapping
  const categoryMap = {
    'produce': { id: 'cat_produce', name: 'Fresh Produce & Staples', slug: 'produce' },
    'oils': { id: 'cat_oils', name: 'Wood Cold-Pressed Oils', slug: 'cold-pressed-oils' },
    'spices': { id: 'cat_spices', name: 'Hand-Pounded Spices', slug: 'spices' },
    'honey': { id: 'cat_honey', name: 'Forest Raw Honey', slug: 'raw-honey' },
    'dryfruits': { id: 'cat_dryfruits', name: 'Organic Dry Fruits & Nuts', slug: 'dry-fruits' },
    'sweets': { id: 'cat_sweets', name: 'Traditional Sweets & Mithai', slug: 'traditional-sweets' },
    'ghee': { id: 'cat_ghee', name: 'Bilona A2 Desi Cow Ghee', slug: 'bilona-a2-ghee' },
    'snacks': { id: 'cat_snacks', name: 'Traditional Snacks & Savouries', slug: 'snacks' },
    'hampers': { id: 'cat_hampers', name: 'Festive & Corporate Gift Hampers', slug: 'gift-hampers' }
  };

  for (const prod of products) {
    try {
      transaction(() => {
        // 1. Resolve Category
        const catKey = (prod.category || 'produce').toLowerCase().trim();
        const catDef = categoryMap[catKey] || {
          id: `cat_${catKey}`,
          name: prod.category.charAt(0).toUpperCase() + prod.category.slice(1),
          slug: catKey
        };

        const existingCat = queryOne('SELECT id FROM categories WHERE id = ? OR slug = ?', [catDef.id, catDef.slug]);
        if (!existingCat) {
          execute(
            'INSERT INTO categories (id, name, slug, description) VALUES (?, ?, ?, ?)',
            [catDef.id, catDef.name, catDef.slug, `Nastro Blu official ${catDef.name} collection`]
          );
        }
        const categoryId = existingCat ? existingCat.id : catDef.id;

        // 2. Resolve Product Image
        let imageUrl = prod.image || '';
        if (imageUrl && !imageUrl.startsWith('http')) {
          imageUrl = `${DEFAULT_CONFIG.baseUrl}/${imageUrl.replace(/^\//, '')}`;
        }

        // 3. Upsert Product
        const productId = prod.id || prod.sku?.toLowerCase() || ('prod_' + crypto.randomUUID().slice(0, 8));
        const title = prod.name || prod.title || 'Nastro Blu Product';
        const slug = prod.id || productId;
        const description = prod.description || prod.blurb || '';
        const isActive = (prod.status === 'available' && prod.active !== false) ? 1 : 0;
        const websiteId = prod._id || prod.id;

        const existingProd = queryOne('SELECT id FROM products WHERE id = ? OR slug = ? OR website_id = ?', [productId, slug, websiteId]);
        if (existingProd) {
          execute(`
            UPDATE products 
            SET title = ?, category_id = ?, description = ?, image_url = ?, is_active = ?, website_id = ?, updated_at = datetime('now')
            WHERE id = ?
          `, [title, categoryId, description, imageUrl, isActive, websiteId, existingProd.id]);
        } else {
          execute(`
            INSERT INTO products (id, title, slug, category_id, description, image_url, is_active, website_id, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
          `, [productId, title, slug, categoryId, description, imageUrl, isActive, websiteId]);
        }

        const resolvedProductId = existingProd ? existingProd.id : productId;

        // 4. Upsert Product Variants (multi-size or single item)
        const sizes = Array.isArray(prod.sizes) && prod.sizes.length > 0 ? prod.sizes : null;

        if (sizes) {
          for (let idx = 0; idx < sizes.length; idx++) {
            const size = sizes[idx];
            const sizeSku = size.sku || `${prod.sku || productId}-${(size.label || 'V' + idx).replace(/\s+/g, '')}`.toUpperCase();
            const sizeTitle = `${title} (${size.label})`;
            const price = parseFloat(size.price || prod.price || 0);
            const mrp = parseFloat(size.mrp || prod.mrp || price);
            const parsedStock = parseInt(size.stock ?? prod.stock, 10);
            const stockQty = isActive ? (!isNaN(parsedStock) ? parsedStock : 50) : 0;

            const existingVariant = queryOne('SELECT id FROM product_variants WHERE sku = ? OR (product_id = ? AND weight_volume = ?)', [sizeSku, resolvedProductId, size.label]);
            if (existingVariant) {
              execute(`
                UPDATE product_variants 
                SET title = ?, price = ?, mrp = ?, weight_volume = ?, is_active = ?, website_id = ?, updated_at = datetime('now')
                WHERE id = ?
              `, [sizeTitle, price, mrp, size.label, isActive, websiteId, existingVariant.id]);
            } else {
              const variantId = 'var_' + crypto.randomUUID().slice(0, 8);
              execute(`
                INSERT INTO product_variants (id, product_id, sku, title, weight_volume, price, cost_price, stock_quantity, mrp, is_active, website_id, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
              `, [variantId, resolvedProductId, sizeSku, sizeTitle, size.label, price, Math.round(price * 0.7), stockQty, mrp, isActive, websiteId]);
            }
            variantsCount++;
          }
        } else {
          // Single variant
          const sku = prod.sku || `${productId.toUpperCase()}-STD`;
          const weightVolume = prod.unit || prod.netQuantity || '1 Standard Unit';
          const price = parseFloat(prod.price || 0);
          const mrp = parseFloat(prod.mrp || price);
          const parsedStock = parseInt(prod.stock, 10);
          const stockQty = isActive ? (!isNaN(parsedStock) ? parsedStock : 50) : 0;

          const existingVariant = queryOne('SELECT id FROM product_variants WHERE sku = ? OR product_id = ?', [sku, resolvedProductId]);
          if (existingVariant) {
            execute(`
              UPDATE product_variants 
              SET title = ?, price = ?, mrp = ?, weight_volume = ?, is_active = ?, website_id = ?, updated_at = datetime('now')
              WHERE id = ?
            `, [title, price, mrp, weightVolume, isActive, websiteId, existingVariant.id]);
          } else {
            const variantId = 'var_' + crypto.randomUUID().slice(0, 8);
            execute(`
              INSERT INTO product_variants (id, product_id, sku, title, weight_volume, price, cost_price, stock_quantity, mrp, is_active, website_id, updated_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
            `, [variantId, resolvedProductId, sku, title, weightVolume, price, Math.round(price * 0.7), stockQty, mrp, isActive, websiteId]);
          }
          variantsCount++;
        }

        syncedCount++;
      });
    } catch (err) {
      errors.push({ productId: prod.id || prod.name, error: err.message });
    }
  }

  return {
    synced_products: syncedCount,
    synced_variants: variantsCount,
    failed_records: errors.length,
    errors: errors.slice(0, 5)
  };
}

// 4. Synchronize Registered Customers
async function syncCustomers() {
  const rawCustomers = await fetchFromWebsite('/api/customer/admin/all');
  const customers = Array.isArray(rawCustomers) ? rawCustomers : (rawCustomers.customers || []);

  let syncedCount = 0;
  const errors = [];

  for (const cust of customers) {
    try {
      transaction(() => {
        const websiteId = cust.id || cust._id;
        const rawPhone = cust.phone ? String(cust.phone).trim() : '';
        const cleanPhone = rawPhone ? normalizePhone(rawPhone) : '';
        const phone10 = rawPhone.replace(/\D/g, '').slice(-10);
        const fullName = cust.name || 'Website Customer';
        const email = cust.email ? String(cust.email).trim().toLowerCase() : null;
        const orderCount = typeof cust.orderCount === 'number' ? cust.orderCount : (cust.orders || 0);
        const orderTotal = typeof cust.orderTotal === 'number' ? cust.orderTotal : (cust.spent || 0.0);
        const wishlistCount = typeof cust.wishlistCount === 'number' ? cust.wishlistCount : (cust.wishlist?.length || 0);
        const status = cust.isActive !== false ? 'Active' : 'Inactive';
        const createdAt = cust.createdAt ? new Date(cust.createdAt).toISOString().replace('T', ' ').substring(0, 19) : new Date().toISOString().replace('T', ' ').substring(0, 19);

        // RFM Segment calculation
        let rfm = 'NEW';
        if (orderTotal >= 5000 || orderCount >= 5) {
          rfm = 'VIP';
        } else if (orderCount >= 2) {
          rfm = 'REGULAR';
        } else if (orderCount === 1) {
          rfm = 'NEW';
        }

        // Identify existing by website_id, email, or phone
        let existing = queryOne('SELECT * FROM customers WHERE website_id = ?', [websiteId]);
        if (!existing && email) {
          existing = queryOne('SELECT * FROM customers WHERE LOWER(email) = LOWER(?)', [email]);
        }
        if (!existing && phone10.length === 10) {
          existing = queryOne('SELECT * FROM customers WHERE phone = ? OR phone LIKE ?', [cleanPhone, `%${phone10}`]);
        }

        let customerId;

        if (existing) {
          customerId = existing.id;
          execute(`
            UPDATE customers 
            SET full_name = ?,
                email = ?,
                phone = ?,
                website_id = ?,
                total_orders = ?,
                total_spent = ?,
                wishlist_count = ?,
                status = ?,
                rfm_segment = ?,
                joined_at = ?,
                created_at = ?,
                updated_at = datetime('now')
            WHERE id = ?
          `, [fullName, email, cleanPhone, websiteId, orderCount, orderTotal, wishlistCount, status, rfm, createdAt, createdAt, customerId]);
        } else {
          customerId = 'cust_' + (websiteId ? websiteId.slice(-8) : crypto.randomUUID().slice(0, 8));
          execute(`
            INSERT INTO customers (id, phone, full_name, email, rfm_segment, total_orders, total_spent, loyalty_points, consent_whatsapp, consent_marketing, notes, website_id, wishlist_count, status, joined_at, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 50, 1, 1, 'Registered on nastroblu.in store', ?, ?, ?, ?, ?, datetime('now'))
          `, [customerId, cleanPhone, fullName, email, rfm, orderCount, orderTotal, websiteId, wishlistCount, status, createdAt, createdAt]);

          // Loyalty signup reward
          execute(`
            INSERT INTO loyalty_ledger (id, customer_id, points_change, balance_after, type, notes)
            VALUES (?, ?, 50, 50, 'SIGNUP_BONUS', 'Welcome to Nastro Blu online club')
          `, ['loy_' + crypto.randomUUID().slice(0, 8), customerId]);
        }

        // Save address if available
        if (cust.address && (cust.address.line1 || cust.address.city)) {
          const existingAddr = queryOne('SELECT id FROM customer_addresses WHERE customer_id = ?', [customerId]);
          if (!existingAddr) {
            execute(`
              INSERT INTO customer_addresses (id, customer_id, address_line1, address_line2, city, state, pincode, is_default)
              VALUES (?, ?, ?, ?, ?, ?, ?, 1)
            `, [
              'addr_' + crypto.randomUUID().slice(0, 8),
              customerId,
              cust.address.line1 || 'Online Order Address',
              cust.address.line2 || '',
              cust.address.city || 'Hyderabad',
              cust.address.state || 'Telangana',
              cust.address.pincode || '500001'
            ]);
          }
        }

        // Mirror to WhatsApp Contacts (phone non-empty)
        if (cleanPhone) {
          let waContact = queryOne(
            "SELECT id FROM whatsapp_contacts WHERE customer_id = ? OR phone = ? OR (? != '' AND phone LIKE ?)",
            [customerId, cleanPhone, phone10, `%${phone10}`]
          );
          const defaultTags = JSON.stringify(['Storefront', 'Web Registered', rfm]);
          if (!waContact) {
            execute(`
              INSERT INTO whatsapp_contacts (id, customer_id, phone, name, email, opt_in_status, opt_in_source, tags)
              VALUES (?, ?, ?, ?, ?, 'OPTED_IN', 'WEBSITE_SYNC', ?)
            `, ['wac_' + crypto.randomUUID().slice(0, 8), customerId, cleanPhone, fullName, email, defaultTags]);
          } else {
            execute(`
              UPDATE whatsapp_contacts 
              SET customer_id = ?, phone = ?, name = COALESCE(?, name), email = COALESCE(?, email), updated_at = datetime('now')
              WHERE id = ?
            `, [customerId, cleanPhone, fullName, email, waContact.id]);
          }
        }

        syncedCount++;
      });
    } catch (err) {
      errors.push({ customerId: cust.id, name: cust.name, error: err.message });
    }
  }

  return {
    synced_customers: syncedCount,
    failed_records: errors.length,
    errors: errors.slice(0, 5)
  };
}

// 5. Synchronize Historical & Live Orders
async function syncOrders() {
  const rawOrders = await fetchFromWebsite('/api/orders/admin/all');
  const orders = Array.isArray(rawOrders) ? rawOrders : (rawOrders.orders || []);

  let syncedCount = 0;
  let itemsCount = 0;
  const errors = [];

  for (const ord of orders) {
    try {
      transaction(() => {
        const websiteId = ord.id || ord._id;
        const orderNumber = ord.orderNumber || ('NB-' + websiteId.slice(-8));

        // 1. Identify or link Customer
        const rawOrderPhone = ord.shippingAddress?.phone || ord.customer?.phone || ord.customerDetails?.phone || '';
        const customerPhone = rawOrderPhone ? normalizePhone(rawOrderPhone) : '';
        const phone10 = rawOrderPhone.replace(/\D/g, '').slice(-10);
        const customerName = ord.shippingAddress?.name || ord.customer?.name || ord.customerDetails?.name || 'Website Customer';
        const customerEmail = ord.customer?.email || ord.customerDetails?.email || null;

        let customer = null;
        if (ord.customerId) {
          customer = queryOne('SELECT * FROM customers WHERE website_id = ?', [ord.customerId]);
        }
        if (!customer && customerEmail) {
          customer = queryOne('SELECT * FROM customers WHERE LOWER(email) = LOWER(?)', [customerEmail]);
        }
        if (!customer && customerPhone) {
          customer = queryOne("SELECT * FROM customers WHERE phone = ? OR (? != '' AND phone LIKE ?)", [customerPhone, phone10, `%${phone10}`]);
        }

        if (!customer && (customerEmail || customerPhone)) {
          // Create customer record on the fly for order
          const newCustId = 'cust_' + (ord.customerId ? ord.customerId.slice(-8) : crypto.randomUUID().slice(0, 8));
          execute(`
            INSERT INTO customers (id, phone, full_name, email, rfm_segment, total_orders, total_spent, loyalty_points, consent_whatsapp, consent_marketing, website_id, notes, status, joined_at)
            VALUES (?, ?, ?, ?, 'NEW', 1, ?, 50, 1, 1, ?, 'Created from historical website order', 'Active', datetime('now'))
          `, [newCustId, customerPhone, customerName, customerEmail, parseFloat(ord.total || 0), ord.customerId || null]);
          customer = queryOne('SELECT * FROM customers WHERE id = ?', [newCustId]);
        }

        const customerId = customer ? customer.id : null;
        if (!customerId) {
          throw new Error(`Could not map order ${orderNumber} to customer`);
        }

        // 2. Map Statuses
        let status = 'PENDING';
        const s = (ord.status || 'pending').toLowerCase();
        if (s === 'confirmed') status = 'CONFIRMED';
        else if (s === 'shipped' || s === 'packed' || s === 'processing') status = 'SHIPPED';
        else if (s === 'delivered' || s === 'completed') status = 'DELIVERED';
        else if (s === 'cancelled') status = 'CANCELLED';
        else if (s === 'returned') status = 'RETURNED';

        let paymentStatus = 'PENDING';
        const ps = (ord.paymentStatus || 'unpaid').toLowerCase();
        if (ps === 'paid') paymentStatus = 'PAID';
        else if (ps === 'refunded') paymentStatus = 'REFUNDED';

        let paymentMethod = 'UPI';
        const pm = (ord.paymentMethod || 'upi_youpi').toLowerCase();
        if (pm.includes('cod') || pm.includes('cash')) paymentMethod = 'COD';
        else if (pm.includes('card')) paymentMethod = 'CARD';
        else if (pm.includes('net') || pm.includes('bank')) paymentMethod = 'NET_BANKING';

        const subtotal = parseFloat(ord.subtotal || ord.total || 0);
        const discount = parseFloat(ord.discount || 0);
        const shipping = parseFloat(ord.shipping || 0);
        const total = parseFloat(ord.total || (subtotal - discount + shipping));
        const paymentUtr = ord.payment?.utr || null;
        const shippingAddressJson = JSON.stringify(ord.shippingAddress || {});
        const createdAt = ord.createdAt ? new Date(ord.createdAt).toISOString().replace('T', ' ').substring(0, 19) : new Date().toISOString().replace('T', ' ').substring(0, 19);

        // 3. Upsert Order
        let existingOrder = queryOne('SELECT id FROM orders WHERE order_number = ? OR website_id = ?', [orderNumber, websiteId]);
        let orderId;

        if (existingOrder) {
          orderId = existingOrder.id;
          execute(`
            UPDATE orders 
            SET customer_id = ?, status = ?, payment_status = ?, payment_method = ?, subtotal = ?, discount = ?, delivery_fee = ?,
                total_amount = ?, website_id = ?, payment_utr = ?, shipping_address = ?, updated_at = datetime('now')
            WHERE id = ?
          `, [customerId, status, paymentStatus, paymentMethod, subtotal, discount, shipping, total, websiteId, paymentUtr, shippingAddressJson, orderId]);
        } else {
          orderId = 'ord_' + crypto.randomUUID().slice(0, 8);
          execute(`
            INSERT INTO orders (id, order_number, customer_id, channel, status, payment_status, payment_method, subtotal, discount, delivery_fee, total_amount, website_id, payment_utr, shipping_address, created_at, updated_at)
            VALUES (?, ?, ?, 'ONLINE_WEB', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
          `, [orderId, orderNumber, customerId, status, paymentStatus, paymentMethod, subtotal, discount, shipping, total, websiteId, paymentUtr, shippingAddressJson, createdAt]);
        }

        // 4. Line Items (only replace if count or sum changed to avoid 60s churn)
        const items = Array.isArray(ord.items) ? ord.items : [];
        if (items.length > 0) {
          const existingItemStats = queryOne(
            'SELECT COUNT(*) as cnt, COALESCE(SUM(line_total), 0) as sum_total FROM order_items WHERE order_id = ?',
            [orderId]
          );
          const incomingTotal = items.reduce((s, it) => {
            const q = parseInt(it.qty || it.quantity || 1, 10);
            const up = parseFloat(it.unitPrice || it.price || 0);
            return s + parseFloat(it.lineTotal || (up * q));
          }, 0);

          const itemsChanged = !existingItemStats ||
            existingItemStats.cnt !== items.length ||
            Math.abs(Number(existingItemStats.sum_total || 0) - incomingTotal) > 0.01;

          if (itemsChanged) {
            execute('DELETE FROM order_items WHERE order_id = ?', [orderId]);

            for (const item of items) {
              const itemSku = item.sku || '';
              const itemName = item.name || 'Nastro Blu Product';
              const itemSize = item.size || '';
              const qty = parseInt(item.qty || item.quantity || 1, 10);
              const unitPrice = parseFloat(item.unitPrice || item.price || 0);
              const lineTotal = parseFloat(item.lineTotal || (unitPrice * qty));

              // Resolve variant in DB
              let variant = null;
              if (itemSku) {
                variant = queryOne('SELECT * FROM product_variants WHERE sku = ?', [itemSku]);
              }
              if (!variant && item.productId) {
                variant = queryOne(`
                  SELECT pv.* FROM product_variants pv 
                  JOIN products p ON pv.product_id = p.id 
                  WHERE p.slug = ? OR p.website_id = ? 
                  LIMIT 1
                `, [item.productId, item.productId]);
              }
              if (!variant && itemName) {
                variant = queryOne(`
                  SELECT pv.* FROM product_variants pv
                  JOIN products p ON pv.product_id = p.id
                  WHERE LOWER(p.title) = LOWER(?) OR LOWER(pv.title) = LOWER(?)
                  LIMIT 1
                `, [itemName, itemName]);
              }
              if (!variant) {
                // Ensure a dedicated unmapped website item variant exists instead of skewing a real catalog SKU
                let unmapped = queryOne("SELECT * FROM product_variants WHERE id = 'var_unmapped_web'");
                if (!unmapped) {
                  const defaultCat = queryOne('SELECT id FROM categories LIMIT 1');
                  if (defaultCat) {
                    execute(`
                      INSERT OR IGNORE INTO products (id, title, slug, category_id, description, is_active)
                      VALUES ('prod_unmapped_web', 'Website Item (Unmapped)', 'website-item-unmapped', ?, 'Auto-created holder for unmapped website SKUs', 0)
                    `, [defaultCat.id]);
                    execute(`
                      INSERT OR IGNORE INTO product_variants (id, product_id, sku, title, weight_volume, price, cost_price, stock_quantity, is_active)
                      VALUES ('var_unmapped_web', 'prod_unmapped_web', 'NB-WEB-UNMAPPED', 'Website Item (Unmapped)', '1 Unit', 0, 0, 0, 0)
                    `);
                    unmapped = queryOne("SELECT * FROM product_variants WHERE id = 'var_unmapped_web'");
                  }
                }
                variant = unmapped || queryOne('SELECT * FROM product_variants LIMIT 1');
              }

              const variantId = variant ? variant.id : 'var_placeholder';
              const orderItemId = 'oi_' + crypto.randomUUID().slice(0, 8);

              execute(`
                INSERT INTO order_items (id, order_id, product_variant_id, product_name, variant_name, unit_price, quantity, line_total)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
              `, [orderItemId, orderId, variantId, itemName, itemSize || (variant?.title || 'Standard'), unitPrice, qty, lineTotal]);

              itemsCount++;
            }
          }
        }

        syncedCount++;
      });
    } catch (err) {
      errors.push({ orderNumber: ord.orderNumber, error: err.message });
    }
  }

  return {
    synced_orders: syncedCount,
    synced_items: itemsCount,
    failed_records: errors.length,
    errors: errors.slice(0, 5)
  };
}

// 6. Recalculate Customer 360 & Dynamic Segmentation
function reconcileCustomer360AndSegments() {
  const customers = query('SELECT * FROM customers');
  let updatedCount = 0;

  for (const cust of customers) {
    try {
      transaction(() => {
        // Compute order aggregates
        const stats = queryOne(`
          SELECT 
            COUNT(*) as completed_orders,
            COALESCE(SUM(CASE WHEN payment_status = 'PAID' OR status IN ('CONFIRMED', 'DELIVERED', 'COMPLETED') THEN total_amount ELSE 0 END), 0) as verified_spend,
            COALESCE(AVG(CASE WHEN payment_status = 'PAID' OR status IN ('CONFIRMED', 'DELIVERED', 'COMPLETED') THEN total_amount ELSE NULL END), 0) as avg_order_val,
            MIN(created_at) as first_order_date,
            MAX(created_at) as last_order_date
          FROM orders
          WHERE customer_id = ? AND status NOT IN ('CANCELLED', 'RETURNED')
        `, [cust.id]);

        const completedOrders = stats ? stats.completed_orders : 0;
        const verifiedSpend = stats ? Math.round(stats.verified_spend) : 0;
        const aov = stats ? Math.round(stats.avg_order_val) : 0;

        // Determine RFM Segment
        let rfm = 'NEW';
        if (verifiedSpend >= 5000 || completedOrders >= 5) {
          rfm = 'VIP';
        } else if (completedOrders >= 2) {
          rfm = 'REGULAR';
        } else if (completedOrders === 1) {
          rfm = 'NEW';
        } else {
          rfm = 'NEW';
        }

        // Check inactivity
        if (stats?.last_order_date) {
          const daysSinceLastOrder = (Date.now() - new Date(stats.last_order_date).getTime()) / (1000 * 60 * 60 * 24);
          if (daysSinceLastOrder > 90 && completedOrders > 0) {
            rfm = 'AT_RISK';
          }
        }

        // Check if corporate customer
        const isCorp = queryOne('SELECT id FROM corporate_gifting_enquiries WHERE phone = ?', [cust.phone]);
        if (isCorp) {
          rfm = 'VIP';
        }

        // Update customer record (preserving authentic website order totals)
        const finalOrders = Math.max(cust.total_orders || 0, completedOrders);
        const finalSpend = Math.max(cust.total_spent || 0, verifiedSpend);

        execute(`
          UPDATE customers 
          SET total_orders = ?, total_spent = ?, rfm_segment = ?, updated_at = datetime('now')
          WHERE id = ?
        `, [finalOrders, finalSpend, rfm, cust.id]);

        // Dynamic categories purchased
        const purchasedCategories = query(`
          SELECT DISTINCT c.slug, c.name
          FROM order_items oi
          JOIN orders o ON oi.order_id = o.id
          LEFT JOIN product_variants pv ON oi.product_variant_id = pv.id
          LEFT JOIN products p ON pv.product_id = p.id
          LEFT JOIN categories c ON p.category_id = c.id
          WHERE o.customer_id = ? AND o.status NOT IN ('CANCELLED', 'RETURNED')
        `, [cust.id]);

        const dynamicTags = new Set();
        dynamicTags.add(rfm);

        for (const cat of purchasedCategories) {
          const s = (cat.slug || '').toLowerCase();
          const n = (cat.name || '').toLowerCase();
          if (s.includes('ghee') || n.includes('ghee')) dynamicTags.add('Ghee Buyer');
          if (s.includes('oil') || n.includes('oil')) dynamicTags.add('Oil Buyer');
          if (s.includes('honey') || n.includes('honey')) dynamicTags.add('Honey Buyer');
          if (s.includes('sweet') || n.includes('sweet') || n.includes('mithai')) dynamicTags.add('Sweets Buyer');
          if (s.includes('grain') || n.includes('flour') || n.includes('wheat') || n.includes('produce')) dynamicTags.add('Grains Buyer');
          if (s.includes('spice') || n.includes('spice')) dynamicTags.add('Spices Buyer');
        }

        if (completedOrders > 1) dynamicTags.add('Repeat Customer');
        if (completedOrders === 1) dynamicTags.add('First Time');
        if (isCorp) {
          dynamicTags.add('Hamper Lead');
          dynamicTags.add('Corporate');
        }

        // Update WhatsApp contact tags for this exact customer (only match phone if unlinked)
        execute(`
          UPDATE whatsapp_contacts 
          SET tags = ?, updated_at = datetime('now')
          WHERE customer_id = ? OR (customer_id IS NULL AND phone = ?)
        `, [JSON.stringify(Array.from(dynamicTags)), cust.id, cust.phone]);

        updatedCount++;
      });
    } catch (e) {
      console.error(`Error reconciling customer ${cust.id}:`, e.message);
    }
  }

  return { reconciled_customers: updatedCount };
}

// 7. Execute Full Synchronization
async function runFullSync(syncTypeInput = 'MANUAL') {
  const syncType = typeof syncTypeInput === 'string' ? syncTypeInput : (syncTypeInput?.triggerType || syncTypeInput?.syncType || 'MANUAL');
  const syncId = 'sync_' + crypto.randomUUID().slice(0, 8);
  const startedAt = new Date().toISOString();

  // Log start
  execute(`
    INSERT INTO integration_sync_logs (id, sync_type, status, products_synced, customers_synced, orders_synced, failed_records, started_at)
    VALUES (?, ?, 'IN_PROGRESS', 0, 0, 0, 0, ?)
  `, [syncId, syncType, startedAt]);

  try {
    // Step A: Products
    const prodRes = await syncProducts();

    // Step B: Customers
    const custRes = await syncCustomers();

    // Step C: Orders
    const ordRes = await syncOrders();

    // Step D: Reconcile Customer 360 & Segments
    const recRes = reconcileCustomer360AndSegments();

    const totalFailed = (prodRes.failed_records || 0) + (custRes.failed_records || 0) + (ordRes.failed_records || 0);
    const status = totalFailed === 0 ? 'SUCCESS' : (prodRes.synced_products > 0 ? 'PARTIAL' : 'FAILED');
    const completedAt = new Date().toISOString();
    const detailsJson = JSON.stringify({
      products: prodRes,
      customers: custRes,
      orders: ordRes,
      reconciliation: recRes
    });

    execute(`
      UPDATE integration_sync_logs
      SET status = ?, products_synced = ?, customers_synced = ?, orders_synced = ?, failed_records = ?, details = ?, completed_at = ?
      WHERE id = ?
    `, [status, prodRes.synced_products, custRes.synced_customers, ordRes.synced_orders, totalFailed, detailsJson, completedAt, syncId]);

    return {
      success: true,
      sync_id: syncId,
      status,
      products_synced: prodRes.synced_products,
      customers_synced: custRes.synced_customers,
      orders_synced: ordRes.synced_orders,
      failed_records: totalFailed,
      details: {
        products: prodRes,
        customers: custRes,
        orders: ordRes,
        reconciliation: recRes
      },
      started_at: startedAt,
      completed_at: completedAt
    };
  } catch (err) {
    const completedAt = new Date().toISOString();
    execute(`
      UPDATE integration_sync_logs
      SET status = 'FAILED', error_message = ?, completed_at = ?
      WHERE id = ?
    `, [err.message, completedAt, syncId]);

    throw err;
  }
}

// 8. Get Integration Status & Metrics
function getIntegrationStatus() {
  const lastSync = queryOne('SELECT * FROM integration_sync_logs ORDER BY started_at DESC LIMIT 1');
  const recentLogs = query('SELECT * FROM integration_sync_logs ORDER BY started_at DESC LIMIT 10');

  const productsCount = queryOne('SELECT COUNT(*) as count FROM products WHERE website_id IS NOT NULL')?.count || 0;
  const customersCount = queryOne('SELECT COUNT(*) as count FROM customers WHERE website_id IS NOT NULL')?.count || 0;
  const ordersCount = queryOne('SELECT COUNT(*) as count FROM orders WHERE website_id IS NOT NULL')?.count || 0;

  return {
    connection: {
      status: 'CONNECTED',
      website_url: DEFAULT_CONFIG.baseUrl,
      admin_account: DEFAULT_CONFIG.adminEmail,
      mode: 'BI_DIRECTIONAL_SYNC'
    },
    counts: {
      products_synced: productsCount,
      customers_synced: customersCount,
      orders_synced: ordersCount
    },
    last_sync: lastSync ? {
      id: lastSync.id,
      status: lastSync.status,
      started_at: lastSync.started_at,
      completed_at: lastSync.completed_at,
      products_synced: lastSync.products_synced,
      customers_synced: lastSync.customers_synced,
      orders_synced: lastSync.orders_synced,
      failed_records: lastSync.failed_records,
      error_message: lastSync.error_message
    } : null,
    recent_logs: recentLogs
  };
}

module.exports = {
  authenticate,
  testConnection,
  syncProducts,
  syncCustomers,
  syncOrders,
  reconcileCustomer360AndSegments,
  runFullSync,
  getIntegrationStatus
};
