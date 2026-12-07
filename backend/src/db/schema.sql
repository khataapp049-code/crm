-- Nastro Blu Retail CRM Database Schema
-- Production Ready, Normalized 3NF Schema with Foreign Keys and Indexes

PRAGMA foreign_keys = ON;

-- 1. Staff and RBAC
CREATE TABLE IF NOT EXISTS crm_users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('SUPER_ADMIN', 'STORE_MANAGER', 'CASHIER', 'MARKETING_MANAGER', 'INVENTORY_MANAGER')),
    store_id TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Store / Outlet Locations
CREATE TABLE IF NOT EXISTS stores (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    phone TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 3. Customers (Omni-channel Identity)
CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    phone TEXT, -- E.164 or local format e.g. 9030375142, +919866206184, or empty
    full_name TEXT NOT NULL,
    email TEXT,
    rfm_segment TEXT NOT NULL DEFAULT 'NEW' CHECK(rfm_segment IN ('NEW', 'VIP', 'REGULAR', 'AT_RISK', 'INACTIVE')),
    total_orders INTEGER NOT NULL DEFAULT 0,
    total_spent REAL NOT NULL DEFAULT 0.0,
    loyalty_points INTEGER NOT NULL DEFAULT 0,
    consent_whatsapp INTEGER NOT NULL DEFAULT 1,
    consent_marketing INTEGER NOT NULL DEFAULT 1,
    notes TEXT,
    website_id TEXT UNIQUE,
    wishlist_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Active',
    joined_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
CREATE INDEX IF NOT EXISTS idx_customers_rfm ON customers(rfm_segment);

-- 4. Customer Addresses
CREATE TABLE IF NOT EXISTS customer_addresses (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    address_line1 TEXT NOT NULL,
    address_line2 TEXT,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 5. Customer Notes
CREATE TABLE IF NOT EXISTS customer_notes (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    author_id TEXT REFERENCES crm_users(id),
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 6. Product Categories
CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT
);

-- 7. Products Catalog
CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    category_id TEXT NOT NULL REFERENCES categories(id),
    description TEXT,
    image_url TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 8. Product Variants & SKU Inventory
CREATE TABLE IF NOT EXISTS product_variants (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    weight_volume TEXT NOT NULL,
    price REAL NOT NULL,
    cost_price REAL NOT NULL,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    low_stock_threshold INTEGER NOT NULL DEFAULT 10,
    batch_number TEXT,
    expiry_date TEXT,
    is_active INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_product_variants_sku ON product_variants(sku);

-- 9. Orders (Online Web + Physical POS + WhatsApp Direct)
CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    customer_id TEXT NOT NULL REFERENCES customers(id),
    store_id TEXT REFERENCES stores(id),
    channel TEXT NOT NULL CHECK(channel IN ('ONLINE_WEB', 'STORE_POS', 'WHATSAPP_DIRECT')),
    status TEXT NOT NULL CHECK(status IN ('PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'RETURNED')),
    payment_status TEXT NOT NULL CHECK(payment_status IN ('PENDING', 'PAID', 'REFUNDED')),
    payment_method TEXT NOT NULL CHECK(payment_method IN ('UPI', 'CASH', 'CARD', 'NET_BANKING', 'COD')),
    subtotal REAL NOT NULL,
    discount REAL NOT NULL DEFAULT 0.0,
    tax REAL NOT NULL DEFAULT 0.0,
    delivery_fee REAL NOT NULL DEFAULT 0.0,
    total_amount REAL NOT NULL,
    idempotency_key TEXT UNIQUE,
    notes TEXT,
    created_by TEXT REFERENCES crm_users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_channel ON orders(channel);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);

-- 10. Order Line Items
CREATE TABLE IF NOT EXISTS order_items (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_variant_id TEXT NOT NULL REFERENCES product_variants(id),
    product_name TEXT NOT NULL,
    variant_name TEXT NOT NULL,
    unit_price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    line_total REAL NOT NULL
);

-- 11. Inventory Logs (Audit trail for all stock movements)
CREATE TABLE IF NOT EXISTS inventory_logs (
    id TEXT PRIMARY KEY,
    product_variant_id TEXT NOT NULL REFERENCES product_variants(id),
    store_id TEXT REFERENCES stores(id),
    change_qty INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    reason TEXT NOT NULL CHECK(reason IN ('POS_SALE', 'WEB_ORDER', 'RESTOCK', 'DAMAGE', 'RETURN', 'ADJUSTMENT')),
    reference_id TEXT,
    user_id TEXT REFERENCES crm_users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 12. Loyalty Points Ledger (Double-entry points audit ledger)
CREATE TABLE IF NOT EXISTS loyalty_ledger (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    points_change INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('EARNED_PURCHASE', 'REDEEMED_PURCHASE', 'SIGNUP_BONUS', 'CAMPAIGN_REWARD', 'EXPIRED', 'ADJUSTMENT')),
    order_id TEXT REFERENCES orders(id),
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_loyalty_customer ON loyalty_ledger(customer_id);

-- 13. Marketing Campaigns
CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    channel TEXT NOT NULL DEFAULT 'WHATSAPP' CHECK(channel IN ('WHATSAPP', 'SMS', 'EMAIL')),
    target_segment TEXT NOT NULL,
    template_body TEXT NOT NULL,
    scheduled_at TEXT,
    status TEXT NOT NULL DEFAULT 'DRAFT' CHECK(status IN ('DRAFT', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    total_recipients INTEGER NOT NULL DEFAULT 0,
    sent_count INTEGER NOT NULL DEFAULT 0,
    delivered_count INTEGER NOT NULL DEFAULT 0,
    read_count INTEGER NOT NULL DEFAULT 0,
    created_by TEXT REFERENCES crm_users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 14. Campaign Recipients & Delivery Tracking
CREATE TABLE IF NOT EXISTS campaign_recipients (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    customer_id TEXT NOT NULL REFERENCES customers(id),
    phone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'QUEUED' CHECK(status IN ('QUEUED', 'SENT', 'DELIVERED', 'READ', 'FAILED')),
    error_message TEXT,
    sent_at TEXT
);

-- 15. WhatsApp Messages (Transactional & Two-Way Comms)
CREATE TABLE IF NOT EXISTS whatsapp_messages (
    id TEXT PRIMARY KEY,
    customer_id TEXT REFERENCES customers(id),
    phone TEXT NOT NULL,
    message_type TEXT NOT NULL CHECK(message_type IN ('TRANSACTIONAL', 'CAMPAIGN', 'SUPPORT', 'INBOUND')),
    template_name TEXT,
    content TEXT NOT NULL,
    direction TEXT NOT NULL CHECK(direction IN ('OUTBOUND', 'INBOUND')),
    status TEXT NOT NULL DEFAULT 'SENT' CHECK(status IN ('QUEUED', 'SENT', 'DELIVERED', 'READ', 'FAILED')),
    external_message_id TEXT,
    metadata TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_wa_phone ON whatsapp_messages(phone);

-- 16. Retention & Reorder Rules
CREATE TABLE IF NOT EXISTS retention_rules (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    trigger_type TEXT NOT NULL CHECK(trigger_type IN ('REORDER_CYCLE', 'INACTIVE_CHURN', 'BIRTHDAY', 'WELCOME')),
    days_threshold INTEGER NOT NULL,
    discount_pct REAL NOT NULL DEFAULT 0.0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 17. Security and System Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES crm_users(id),
    action TEXT NOT NULL,
    entity TEXT NOT NULL,
    entity_id TEXT,
    old_values TEXT,
    new_values TEXT,
    ip_address TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
