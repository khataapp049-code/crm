// Nastro Blu Database Seed Script
const { getDb, execute, queryOne } = require('./index');
const { hashPassword } = require('../middleware/auth');
const crypto = require('node:crypto');

function seedDatabase(dbPath = null) {
  const db = getDb(dbPath);
  console.log('Seeding Nastro Blu Retail CRM Database...');

  // 1. Seed Stores
  const stores = [
    {
      id: 'store_hyd_ddc',
      name: 'Nastro Blu Flagship Retail Store',
      code: 'HYD-DDC-01',
      address: 'Plot 42, D.D. Colony, Bagh Amberpet',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500013',
      phone: '+919100012345'
    },
    {
      id: 'store_online_wh',
      name: 'Nastro Blu Central Fulfillment Hub',
      code: 'HYD-CENTRAL-WH',
      address: 'Industrial Area, Uppal',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500039',
      phone: '+919100012346'
    }
  ];

  for (const store of stores) {
    execute(
      `INSERT OR REPLACE INTO stores (id, name, code, address, city, state, pincode, phone, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [store.id, store.name, store.code, store.address, store.city, store.state, store.pincode, store.phone]
    );
  }

  // 2. Seed Staff Users
  const users = [
    {
      id: 'usr_owner',
      email: 'owner@nastroblu.in',
      password: 'admin123',
      full_name: 'Venkata Rao (Founder & Owner)',
      role: 'SUPER_ADMIN',
      store_id: 'store_hyd_ddc'
    },
    {
      id: 'usr_manager',
      email: 'manager@nastroblu.in',
      password: 'manager123',
      full_name: 'Ananya Reddy (Store Manager)',
      role: 'STORE_MANAGER',
      store_id: 'store_hyd_ddc'
    },
    {
      id: 'usr_cashier',
      email: 'cashier@nastroblu.in',
      password: 'cashier123',
      full_name: 'Karthik Sharma (POS Cashier)',
      role: 'CASHIER',
      store_id: 'store_hyd_ddc'
    },
    {
      id: 'usr_marketing',
      email: 'marketing@nastroblu.in',
      password: 'mkt123',
      full_name: 'Sowmya Iyer (Growth & CRM)',
      role: 'MARKETING_MANAGER',
      store_id: 'store_hyd_ddc'
    },
    {
      id: 'usr_inventory',
      email: 'inventory@nastroblu.in',
      password: 'inv123',
      full_name: 'Rajesh Goud (Stock Controller)',
      role: 'INVENTORY_MANAGER',
      store_id: 'store_online_wh'
    }
  ];

  for (const u of users) {
    const hashed = hashPassword(u.password);
    execute(
      `INSERT OR REPLACE INTO crm_users (id, email, password_hash, full_name, role, store_id, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [u.id, u.email, hashed, u.full_name, u.role, u.store_id]
    );
  }

  // 3. Seed Categories
  const categories = [
    { id: 'cat_oils', name: 'Cold-Pressed Oils', slug: 'cold-pressed-oils', description: 'Wood churned traditional edible oils' },
    { id: 'cat_ghee', name: 'Desi Cow Ghee', slug: 'desi-cow-ghee', description: 'Bilona method A2 Desi Cow Ghee' },
    { id: 'cat_honey', name: 'Raw Forest Honey', slug: 'raw-forest-honey', description: 'Unprocessed natural multiflora honey' },
    { id: 'cat_spices', name: 'Kerala Spices', slug: 'kerala-spices', description: 'Single-origin estate black pepper and cardamom' },
    { id: 'cat_dryfruits', name: 'Kashmiri Dry Fruits', slug: 'kashmiri-dry-fruits', description: 'Sun-dried Mamra almonds and walnuts' },
    { id: 'cat_grains', name: 'Native Grains & Millets', slug: 'native-grains-millets', description: 'Unpolished traditional rice and sprouted flours' },
    { id: 'cat_sweets', name: 'Traditional Sweets & Snacks', slug: 'traditional-sweets-snacks', description: 'Slow-cooked rabri and sun-dried papads' }
  ];

  for (const c of categories) {
    execute(
      `INSERT OR REPLACE INTO categories (id, name, slug, description)
       VALUES (?, ?, ?, ?)`,
      [c.id, c.name, c.slug, c.description]
    );
  }

  // 4. Seed Products & Variants
  const products = [
    {
      id: 'prod_groundnut_oil',
      title: 'Wood Cold-Pressed Groundnut Oil',
      slug: 'wood-cold-pressed-groundnut-oil',
      category_id: 'cat_oils',
      description: 'Extracted using traditional wooden Vaagai Mara Chekku at low temperatures to preserve natural nutrients and aroma.',
      image_url: 'https://nastroblu.in/assets/uploads/products/peanut-cold-pressed-oil-1l.jpg',
      variants: [
        { id: 'var_gn_1l', sku: 'NB-OIL-GN-1L', title: '1 Litre Glass Bottle', weight_volume: '1000ml', price: 340.0, cost_price: 240.0, stock_quantity: 85, low_stock_threshold: 15, batch_number: 'BN-GN26A', expiry_date: '2027-05-15' },
        { id: 'var_gn_5l', sku: 'NB-OIL-GN-5L', title: '5 Litre Tin Canister', weight_volume: '5000ml', price: 1620.0, cost_price: 1150.0, stock_quantity: 32, low_stock_threshold: 8, batch_number: 'BN-GN26A', expiry_date: '2027-05-15' }
      ]
    },
    {
      id: 'prod_sesame_oil',
      title: 'Wood Cold-Pressed Sesame (Gingelly) Oil',
      slug: 'wood-cold-pressed-sesame-oil',
      category_id: 'cat_oils',
      description: 'Native black sesame seeds pressed with organic palm jaggery for rich, authentic flavor.',
      image_url: 'https://nastroblu.in/assets/uploads/products/white-sesame-cold-pressed-oil-1l.jpg',
      variants: [
        { id: 'var_ses_500ml', sku: 'NB-OIL-SES-500', title: '500ml Glass Bottle', weight_volume: '500ml', price: 260.0, cost_price: 180.0, stock_quantity: 45, low_stock_threshold: 10, batch_number: 'BN-SES26B', expiry_date: '2027-04-10' },
        { id: 'var_ses_1l', sku: 'NB-OIL-SES-1L', title: '1 Litre Glass Bottle', weight_volume: '1000ml', price: 490.0, cost_price: 350.0, stock_quantity: 60, low_stock_threshold: 12, batch_number: 'BN-SES26B', expiry_date: '2027-04-10' }
      ]
    },
    {
      id: 'prod_a2_ghee',
      title: 'Traditional Bilona A2 Desi Cow Ghee',
      slug: 'traditional-bilona-a2-desi-cow-ghee',
      category_id: 'cat_ghee',
      description: 'Handcrafted from grass-fed Gir cow milk curd churned clockwise and anti-clockwise using wooden bilona.',
      image_url: 'https://nastroblu.in/assets/uploads/products/desi-cow-ghee-250g.jpg',
      variants: [
        { id: 'var_ghee_500ml', sku: 'NB-GHEE-A2-500', title: '500ml Glass Jar', weight_volume: '500ml', price: 1150.0, cost_price: 820.0, stock_quantity: 42, low_stock_threshold: 10, batch_number: 'BN-GH26C', expiry_date: '2027-08-20' },
        { id: 'var_ghee_1l', sku: 'NB-GHEE-A2-1L', title: '1000ml Glass Jar', weight_volume: '1000ml', price: 2200.0, cost_price: 1580.0, stock_quantity: 28, low_stock_threshold: 8, batch_number: 'BN-GH26C', expiry_date: '2027-08-20' }
      ]
    },
    {
      id: 'prod_forest_honey',
      title: 'Wild Forest Raw Multiflora Honey',
      slug: 'wild-forest-raw-multiflora-honey',
      category_id: 'cat_honey',
      description: 'Single-source raw unheated wild honey collected responsibly from Eastern Ghats forest flora.',
      image_url: 'https://nastroblu.in/assets/uploads/products/raw-wild-honey-forest-500g.jpg',
      variants: [
        { id: 'var_honey_500g', sku: 'NB-HON-WF-500', title: '500g Hexagonal Glass Jar', weight_volume: '500g', price: 520.0, cost_price: 360.0, stock_quantity: 55, low_stock_threshold: 12, batch_number: 'BN-HN26A', expiry_date: '2028-02-15' }
      ]
    },
    {
      id: 'prod_black_pepper',
      title: 'Wayanad Bold Black Pepper',
      slug: 'wayanad-bold-black-pepper',
      category_id: 'cat_spices',
      description: 'High piperine bold black pepper harvested from high altitude estates in Wayanad, Kerala.',
      image_url: 'https://nastroblu.in/assets/uploads/products/neelamundi-black-pepper-50g.jpg',
      variants: [
        { id: 'var_pep_200g', sku: 'NB-SPC-PEP-200', title: '200g Fresh Seal Pouch', weight_volume: '200g', price: 290.0, cost_price: 190.0, stock_quantity: 70, low_stock_threshold: 15, batch_number: 'BN-SP26B', expiry_date: '2027-11-01' }
      ]
    },
    {
      id: 'prod_mamra_almonds',
      title: 'Kashmiri Organic Mamra Almonds',
      slug: 'kashmiri-organic-mamra-almonds',
      category_id: 'cat_dryfruits',
      description: 'Native Kashmiri Mamra rich in natural oils, non-GMO, zero chemical polishing.',
      image_url: 'https://nastroblu.in/assets/uploads/products/desi-mamra-badam-250g.jpg',
      variants: [
        { id: 'var_alm_250g', sku: 'NB-DF-ALM-250', title: '250g Vacuum Sealed', weight_volume: '250g', price: 780.0, cost_price: 580.0, stock_quantity: 38, low_stock_threshold: 8, batch_number: 'BN-ALM26A', expiry_date: '2027-09-30' },
        { id: 'var_alm_500g', sku: 'NB-DF-ALM-500', title: '500g Vacuum Sealed', weight_volume: '500g', price: 1520.0, cost_price: 1120.0, stock_quantity: 24, low_stock_threshold: 5, batch_number: 'BN-ALM26A', expiry_date: '2027-09-30' }
      ]
    },
    {
      id: 'prod_signature_rabri',
      title: 'Nastro Blu Slow-Cooked Fresh Rabri',
      slug: 'nastro-blu-slow-cooked-fresh-rabri',
      category_id: 'cat_sweets',
      description: 'Our Hyderabad store signature: simmering whole Gir cow milk reduced for 4 hours with green cardamom and saffron.',
      image_url: 'https://nastroblu.in/assets/uploads/products/ajmeri-kalakand-jaggery-250g.jpg',
      variants: [
        { id: 'var_rabri_150g', sku: 'NB-SWT-RAB-150', title: 'Single-Serve Earthen Pot 150g', weight_volume: '150g', price: 140.0, cost_price: 75.0, stock_quantity: 18, low_stock_threshold: 8, batch_number: 'BN-RAB-TODAY', expiry_date: '2026-11-23' }
      ]
    },
    {
      id: 'prod_rice_papads',
      title: 'Sun-Dried Traditional Rice Appadalu',
      slug: 'sun-dried-traditional-rice-appadalu',
      category_id: 'cat_sweets',
      description: 'Authentic handmade rice and cumin sun-dried papads crafted using Andhra grandmother recipes.',
      image_url: 'https://nastroblu.in/assets/uploads/products/appadalu-250g.jpg',
      variants: [
        { id: 'var_papad_250g', sku: 'NB-SNK-PAP-250', title: '250g Hand Packed', weight_volume: '250g', price: 120.0, cost_price: 65.0, stock_quantity: 50, low_stock_threshold: 15, batch_number: 'BN-PAP26', expiry_date: '2027-06-30' }
      ]
    }
  ];

  for (const p of products) {
    execute(
      `INSERT OR REPLACE INTO products (id, title, slug, category_id, description, image_url, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [p.id, p.title, p.slug, p.category_id, p.description, p.image_url]
    );

    for (const v of p.variants) {
      execute(
        `INSERT OR REPLACE INTO product_variants (id, product_id, sku, title, weight_volume, price, cost_price, stock_quantity, low_stock_threshold, batch_number, expiry_date, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [v.id, p.id, v.sku, v.title, v.weight_volume, v.price, v.cost_price, v.stock_quantity, v.low_stock_threshold, v.batch_number, v.expiry_date]
      );
    }
  }

  // 5. Seed Realistic Hyderabad Customers
  const customers = [
    {
      id: 'cust_01',
      phone: '+919849012345',
      full_name: 'Dr. Srinivas Rao',
      email: 'srinivas.rao@gmail.com',
      rfm_segment: 'VIP',
      total_orders: 8,
      total_spent: 14800.0,
      loyalty_points: 740,
      consent_whatsapp: 1,
      notes: 'Consultant cardiologist. Prefers Bilona A2 ghee 1L and Cold-pressed sesame oil. Regular monthly store visitor.',
      city: 'Hyderabad',
      address: 'Flat 402, Royal Residency, Street No. 6, Habsiguda'
    },
    {
      id: 'cust_02',
      phone: '+919989123456',
      full_name: 'Priyanka Sharma',
      email: 'priyanka.s@outlook.com',
      rfm_segment: 'REGULAR',
      total_orders: 4,
      total_spent: 5600.0,
      loyalty_points: 280,
      consent_whatsapp: 1,
      notes: 'Orders via WhatsApp catalog. Loves the signature rabri and groundnut oil.',
      city: 'Hyderabad',
      address: 'House 12-2-417, D.D. Colony, Bagh Amberpet'
    },
    {
      id: 'cust_03',
      phone: '+919885234567',
      full_name: 'Mahesh Varma',
      email: 'm.varma@techmahindra.com',
      rfm_segment: 'REGULAR',
      total_orders: 3,
      total_spent: 4200.0,
      loyalty_points: 210,
      consent_whatsapp: 1,
      notes: 'Purchases dry fruits and forest honey for family.',
      city: 'Hyderabad',
      address: 'Plot 88, Telecom Nagar, Gachibowli'
    },
    {
      id: 'cust_04',
      phone: '+919701345678',
      full_name: 'Sunita Krishnan',
      email: 'sunita.k@gmail.com',
      rfm_segment: 'NEW',
      total_orders: 1,
      total_spent: 1490.0,
      loyalty_points: 75,
      consent_whatsapp: 1,
      notes: 'First time walk-in at D.D. Colony store.',
      city: 'Hyderabad',
      address: 'B-14, Kakatiya Nagar, Amberpet'
    },
    {
      id: 'cust_05',
      phone: '+919618456789',
      full_name: 'Rajendra Prasad',
      email: 'rajendra.p@yahoo.co.in',
      rfm_segment: 'AT_RISK',
      total_orders: 5,
      total_spent: 7200.0,
      loyalty_points: 360,
      consent_whatsapp: 1,
      notes: 'Has not purchased in 45 days. Previously ordered 5L Groundnut oil every month.',
      city: 'Hyderabad',
      address: 'H.No 3-4-874, Barkatpura'
    }
  ];

  for (const c of customers) {
    execute(
      `INSERT OR REPLACE INTO customers (id, phone, full_name, email, rfm_segment, total_orders, total_spent, loyalty_points, consent_whatsapp, consent_marketing, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      [c.id, c.phone, c.full_name, c.email, c.rfm_segment, c.total_orders, c.total_spent, c.loyalty_points, c.consent_whatsapp, c.notes]
    );

    execute(
      `INSERT OR REPLACE INTO customer_addresses (id, customer_id, address_line1, city, state, pincode, is_default)
       VALUES (?, ?, ?, ?, 'Telangana', '500013', 1)`,
      ['addr_' + c.id, c.id, c.address, c.city]
    );
  }

  // 6. Seed Realistic Orders
  const sampleOrders = [
    {
      id: 'ord_1001',
      order_number: 'NB-2026-1001',
      customer_id: 'cust_01',
      store_id: 'store_hyd_ddc',
      channel: 'STORE_POS',
      status: 'COMPLETED',
      payment_status: 'PAID',
      payment_method: 'UPI',
      subtotal: 2540.0,
      discount: 100.0,
      tax: 0.0,
      delivery_fee: 0.0,
      total_amount: 2440.0,
      items: [
        { variant_id: 'var_ghee_1l', name: 'Traditional Bilona A2 Desi Cow Ghee', variant: '1000ml Glass Jar', price: 2200.0, qty: 1 },
        { variant_id: 'var_gn_1l', name: 'Wood Cold-Pressed Groundnut Oil', variant: '1 Litre Glass Bottle', price: 340.0, qty: 1 }
      ]
    },
    {
      id: 'ord_1002',
      order_number: 'NB-2026-1002',
      customer_id: 'cust_02',
      store_id: 'store_online_wh',
      channel: 'WHATSAPP_DIRECT',
      status: 'DELIVERED',
      payment_status: 'PAID',
      payment_method: 'UPI',
      subtotal: 1290.0,
      discount: 0.0,
      tax: 0.0,
      delivery_fee: 50.0,
      total_amount: 1340.0,
      items: [
        { variant_id: 'var_ses_1l', name: 'Wood Cold-Pressed Sesame (Gingelly) Oil', variant: '1 Litre Glass Bottle', price: 490.0, qty: 1 },
        { variant_id: 'var_honey_500g', name: 'Wild Forest Raw Multiflora Honey', variant: '500g Hexagonal Glass Jar', price: 520.0, qty: 1 },
        { variant_id: 'var_rabri_150g', name: 'Nastro Blu Slow-Cooked Fresh Rabri', variant: 'Single-Serve Earthen Pot 150g', price: 140.0, qty: 2 }
      ]
    },
    {
      id: 'ord_1003',
      order_number: 'NB-2026-1003',
      customer_id: 'cust_04',
      store_id: 'store_hyd_ddc',
      channel: 'STORE_POS',
      status: 'COMPLETED',
      payment_status: 'PAID',
      payment_method: 'CASH',
      subtotal: 1490.0,
      discount: 0.0,
      tax: 0.0,
      delivery_fee: 0.0,
      total_amount: 1490.0,
      items: [
        { variant_id: 'var_alm_250g', name: 'Kashmiri Organic Mamra Almonds', variant: '250g Vacuum Sealed', price: 780.0, qty: 1 },
        { variant_id: 'var_gn_1l', name: 'Wood Cold-Pressed Groundnut Oil', variant: '1 Litre Glass Bottle', price: 340.0, qty: 1 },
        { variant_id: 'var_pep_200g', name: 'Wayanad Bold Black Pepper', variant: '200g Fresh Seal Pouch', price: 290.0, qty: 1 },
        { variant_id: 'var_papad_250g', name: 'Sun-Dried Traditional Rice Appadalu', variant: '250g Hand Packed', price: 120.0, qty: 1 }
      ]
    },
    {
      id: 'ord_1004',
      order_number: 'NB-2026-1004',
      customer_id: 'cust_03',
      store_id: 'store_online_wh',
      channel: 'ONLINE_WEB',
      status: 'CONFIRMED',
      payment_status: 'PENDING',
      payment_method: 'UPI',
      subtotal: 2320.0,
      discount: 0.0,
      tax: 0.0,
      delivery_fee: 60.0,
      total_amount: 2380.0,
      items: [
        { variant_id: 'var_alm_500g', name: 'Kashmiri Organic Mamra Almonds', variant: '500g Vacuum Sealed', price: 1520.0, qty: 1 },
        { variant_id: 'var_alm_250g', name: 'Kashmiri Organic Mamra Almonds', variant: '250g Vacuum Sealed', price: 780.0, qty: 1 }
      ]
    }
  ];

  for (const o of sampleOrders) {
    execute(
      `INSERT OR REPLACE INTO orders (id, order_number, customer_id, store_id, channel, status, payment_status, payment_method, subtotal, discount, tax, delivery_fee, total_amount, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-2 days'))`,
      [o.id, o.order_number, o.customer_id, o.store_id, o.channel, o.status, o.payment_status, o.payment_method, o.subtotal, o.discount, o.tax, o.delivery_fee, o.total_amount]
    );

    for (const item of o.items) {
      const lineTotal = item.price * item.qty;
      const itemId = 'item_' + crypto.randomUUID().slice(0, 8);
      execute(
        `INSERT OR REPLACE INTO order_items (id, order_id, product_variant_id, product_name, variant_name, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [itemId, o.id, item.variant_id, item.name, item.variant, item.price, item.qty, lineTotal]
      );
    }
  }

  // 7. Seed Loyalty Ledger records
  execute(
    `INSERT OR REPLACE INTO loyalty_ledger (id, customer_id, points_change, balance_after, type, order_id, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', '-2 days'))`,
    ['loy_01', 'cust_01', 122, 740, 'EARNED_PURCHASE', 'ord_1001', '5% Reward on Store POS Order NB-2026-1001']
  );

  // 8. Seed Retention Rules
  const retentionRules = [
    { id: 'rule_oil_reorder', name: 'Cooking Oil 28-Day Replenishment Alert', trigger_type: 'REORDER_CYCLE', days_threshold: 28, discount_pct: 5.0 },
    { id: 'rule_inactive_reactivate', name: 'At-Risk Customer 45-Day Reactivation', trigger_type: 'INACTIVE_CHURN', days_threshold: 45, discount_pct: 10.0 },
    { id: 'rule_birthday_club', name: 'Blue Ribbon Club Birthday Reward', trigger_type: 'BIRTHDAY', days_threshold: 0, discount_pct: 15.0 },
    { id: 'rule_welcome_new', name: 'Welcome Onboarding Journey', trigger_type: 'WELCOME', days_threshold: 3, discount_pct: 5.0 }
  ];

  for (const r of retentionRules) {
    execute(
      `INSERT OR REPLACE INTO retention_rules (id, name, trigger_type, days_threshold, discount_pct, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [r.id, r.name, r.trigger_type, r.days_threshold, r.discount_pct]
    );
  }

  // 9. Seed Sample Campaign
  execute(
    `INSERT OR REPLACE INTO campaigns (id, title, channel, target_segment, template_body, status, total_recipients, sent_count, delivered_count, read_count, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      'camp_01',
      'Harvest Season Fresh Bilona Ghee Special',
      'WHATSAPP',
      'VIP',
      'Namaste {{name}}! Our new winter batch of Gir Cow Bilona A2 Ghee has just arrived fresh at our D.D. Colony store. As a VIP Blue Ribbon member, enjoy your exclusive 10% privilege with code GIRGHEE10 on your next visit or WhatsApp order!',
      'COMPLETED',
      25,
      25,
      24,
      19,
      'usr_marketing'
    ]
  );

  console.log('Nastro Blu Retail CRM Database successfully seeded!');
}

if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
