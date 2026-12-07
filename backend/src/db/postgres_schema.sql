-- ====================================================================
-- NASTRO BLU CRM & WHATSAPP MARKETING PLATFORM
-- Complete PostgreSQL DDL Production Migration Schema
-- Brand: Nastro Blu (https://nastroblu.in/)
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------------------
-- 1. AUTH & ROLES (RBAC)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS crm_users (
    id VARCHAR(64) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    salt VARCHAR(64) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'sales_rep', -- super_admin, store_manager, pos_cashier, sales_rep, marketing_manager
    store_id VARCHAR(64),
    phone VARCHAR(32),
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_crm_users_email ON crm_users(email);
CREATE INDEX IF NOT EXISTS idx_crm_users_role ON crm_users(role);

-- --------------------------------------------------------------------
-- 2. STORES & PHYSICAL OUTLETS
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stores (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(32) UNIQUE NOT NULL,
    address_line TEXT,
    city VARCHAR(100) DEFAULT 'Hyderabad',
    state VARCHAR(100) DEFAULT 'Telangana',
    pincode VARCHAR(20) DEFAULT '500013',
    phone VARCHAR(32),
    gstin VARCHAR(32),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 3. CUSTOMER 360 & LOYALTY
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
    id VARCHAR(64) PRIMARY KEY,
    phone VARCHAR(32) UNIQUE NOT NULL,
    full_name VARCHAR(255),
    email VARCHAR(255),
    rfm_segment VARCHAR(50) DEFAULT 'NEW', -- NEW, VIP, RETURNING, AT_RISK, CHURNED
    total_orders INTEGER DEFAULT 0,
    total_spent NUMERIC(12, 2) DEFAULT 0.00,
    loyalty_points INTEGER DEFAULT 50,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
CREATE INDEX IF NOT EXISTS idx_customers_rfm ON customers(rfm_segment);

CREATE TABLE IF NOT EXISTS customer_addresses (
    id VARCHAR(64) PRIMARY KEY,
    customer_id VARCHAR(64) REFERENCES customers(id) ON DELETE CASCADE,
    address_line1 TEXT NOT NULL,
    address_line2 TEXT,
    landmark VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(20),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customer_notes (
    id VARCHAR(64) PRIMARY KEY,
    customer_id VARCHAR(64) REFERENCES customers(id) ON DELETE CASCADE,
    author_id VARCHAR(64) REFERENCES crm_users(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 4. INVENTORY & PRODUCT CATALOG
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    parent_id VARCHAR(64) REFERENCES categories(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    category_id VARCHAR(64) REFERENCES categories(id) ON DELETE SET NULL,
    description TEXT,
    tags TEXT,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_variants (
    id VARCHAR(64) PRIMARY KEY,
    product_id VARCHAR(64) REFERENCES products(id) ON DELETE CASCADE,
    sku VARCHAR(64) UNIQUE NOT NULL,
    barcode VARCHAR(64),
    weight_volume VARCHAR(50),
    price NUMERIC(10, 2) NOT NULL,
    cost_price NUMERIC(10, 2) DEFAULT 0.00,
    current_stock INTEGER DEFAULT 0,
    low_stock_threshold INTEGER DEFAULT 10,
    hsn_code VARCHAR(32) DEFAULT '1515',
    gst_rate NUMERIC(4, 2) DEFAULT 5.00,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_product_variants_sku ON product_variants(sku);

CREATE TABLE IF NOT EXISTS inventory_logs (
    id VARCHAR(64) PRIMARY KEY,
    variant_id VARCHAR(64) REFERENCES product_variants(id) ON DELETE CASCADE,
    store_id VARCHAR(64) REFERENCES stores(id) ON DELETE SET NULL,
    change_qty INTEGER NOT NULL,
    previous_stock INTEGER NOT NULL,
    new_stock INTEGER NOT NULL,
    reason VARCHAR(64) NOT NULL, -- SALE, RESTOCK, DAMAGE, RETURN, AUDIT_ADJUSTMENT
    reference_id VARCHAR(64),
    user_id VARCHAR(64) REFERENCES crm_users(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 5. ORDERS & POS SALES
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(64) PRIMARY KEY,
    order_number VARCHAR(64) UNIQUE NOT NULL,
    customer_id VARCHAR(64) REFERENCES customers(id) ON DELETE SET NULL,
    store_id VARCHAR(64) REFERENCES stores(id) ON DELETE SET NULL,
    channel VARCHAR(32) NOT NULL, -- STORE_POS, ONLINE_WEBSITE, WHATSAPP_ORDER
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING', -- PENDING, PROCESSING, COMPLETED, DELIVERED, CANCELLED
    subtotal NUMERIC(12, 2) NOT NULL,
    discount_amount NUMERIC(12, 2) DEFAULT 0.00,
    tax_amount NUMERIC(12, 2) DEFAULT 0.00,
    grand_total NUMERIC(12, 2) NOT NULL,
    payment_method VARCHAR(32) DEFAULT 'CASH', -- CASH, UPI_QR, CARD, RAZORPAY, COD
    payment_status VARCHAR(32) DEFAULT 'PAID', -- PAID, PENDING, REFUNDED
    staff_id VARCHAR(64) REFERENCES crm_users(id) ON DELETE SET NULL,
    shipping_address_json JSONB,
    order_metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

CREATE TABLE IF NOT EXISTS order_items (
    id VARCHAR(64) PRIMARY KEY,
    order_id VARCHAR(64) REFERENCES orders(id) ON DELETE CASCADE,
    variant_id VARCHAR(64) REFERENCES product_variants(id) ON DELETE SET NULL,
    product_title VARCHAR(255) NOT NULL,
    sku VARCHAR(64),
    quantity INTEGER NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL,
    tax_amount NUMERIC(10, 2) DEFAULT 0.00,
    total_price NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- --------------------------------------------------------------------
-- 6. LOYALTY LEDGER (DOUBLE-ENTRY)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS loyalty_ledger (
    id VARCHAR(64) PRIMARY KEY,
    customer_id VARCHAR(64) REFERENCES customers(id) ON DELETE CASCADE,
    order_id VARCHAR(64) REFERENCES orders(id) ON DELETE SET NULL,
    points_change INTEGER NOT NULL, -- Positive for earn, negative for redeem
    balance_after INTEGER NOT NULL,
    transaction_type VARCHAR(32) NOT NULL, -- SIGNUP_BONUS, PURCHASE_EARN, ORDER_REDEMPTION, EXPIRED, MANUAL_ADJUST
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_loyalty_customer ON loyalty_ledger(customer_id);

-- --------------------------------------------------------------------
-- 7. WHATSAPP BUSINESS SUITE (AISENSY-STYLE)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS whatsapp_accounts (
    id VARCHAR(64) PRIMARY KEY,
    waba_id VARCHAR(128) UNIQUE NOT NULL,
    phone_number_id VARCHAR(128) UNIQUE NOT NULL,
    display_phone_number VARCHAR(32) NOT NULL,
    business_profile_name VARCHAR(255) NOT NULL,
    verified_name VARCHAR(255),
    quality_rating VARCHAR(32) DEFAULT 'GREEN', -- GREEN, YELLOW, RED
    status VARCHAR(32) DEFAULT 'CONNECTED',
    messaging_limit_tier VARCHAR(64) DEFAULT 'TIER_10K', -- TIER_1K, TIER_10K, TIER_100K, UNLIMITED
    access_token TEXT,
    webhook_verify_token VARCHAR(255),
    app_id VARCHAR(128),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS whatsapp_contacts (
    id VARCHAR(64) PRIMARY KEY,
    phone VARCHAR(32) UNIQUE NOT NULL,
    wa_id VARCHAR(64) UNIQUE,
    full_name VARCHAR(255),
    profile_pic_url TEXT,
    customer_id VARCHAR(64) REFERENCES customers(id) ON DELETE SET NULL,
    source VARCHAR(64) DEFAULT 'ORGANIC', -- ORGANIC, CLICK_TO_WHATSAPP_AD, WEBSITE_WIDGET, QR_CODE, STORE_POS
    tags TEXT, -- JSON Array or Comma separated
    custom_attributes JSONB,
    opt_in_status VARCHAR(32) DEFAULT 'OPTED_IN',
    opt_in_timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    opt_out_timestamp TIMESTAMPTZ,
    last_active_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_wa_contacts_phone ON whatsapp_contacts(phone);

CREATE TABLE IF NOT EXISTS whatsapp_contact_consents (
    id VARCHAR(64) PRIMARY KEY,
    contact_id VARCHAR(64) REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    consent_channel VARCHAR(64) NOT NULL,
    is_consent_given BOOLEAN DEFAULT TRUE,
    proof_reference TEXT,
    ip_address VARCHAR(64),
    recorded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS whatsapp_conversations (
    id VARCHAR(64) PRIMARY KEY,
    waba_id VARCHAR(128) NOT NULL,
    contact_id VARCHAR(64) REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    assigned_agent_id VARCHAR(64) REFERENCES crm_users(id) ON DELETE SET NULL,
    status VARCHAR(32) DEFAULT 'OPEN', -- OPEN, PENDING, RESOLVED, SNOOZED
    priority VARCHAR(16) DEFAULT 'MEDIUM', -- LOW, MEDIUM, HIGH, URGENT
    source VARCHAR(64) DEFAULT 'DIRECT',
    category VARCHAR(32) DEFAULT 'SERVICE', -- SERVICE, MARKETING, UTILITY, AUTHENTICATION
    window_expires_at TIMESTAMPTZ, -- 24h Customer Service Window
    last_message_preview TEXT,
    last_message_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    unread_agent_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_wa_conv_contact ON whatsapp_conversations(contact_id);
CREATE INDEX IF NOT EXISTS idx_wa_conv_status ON whatsapp_conversations(status);

CREATE TABLE IF NOT EXISTS whatsapp_chat_messages (
    id VARCHAR(64) PRIMARY KEY,
    wamsg_id VARCHAR(128) UNIQUE, -- Meta wamid.HBg...
    conversation_id VARCHAR(64) REFERENCES whatsapp_conversations(id) ON DELETE CASCADE,
    direction VARCHAR(16) NOT NULL, -- INBOUND, OUTBOUND
    sender_type VARCHAR(16) NOT NULL, -- USER, AGENT, BOT, CAMPAIGN, SYSTEM
    sender_id VARCHAR(64),
    message_type VARCHAR(32) NOT NULL, -- text, image, document, video, audio, template, interactive, button, location
    body TEXT,
    media_url TEXT,
    media_caption TEXT,
    template_name VARCHAR(128),
    interactive_json JSONB,
    status VARCHAR(32) DEFAULT 'SENT', -- QUEUED, SENT, DELIVERED, READ, FAILED
    error_code VARCHAR(32),
    error_message TEXT,
    cost_inr NUMERIC(6, 4) DEFAULT 0.0000,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_wa_chat_conv ON whatsapp_chat_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_wa_chat_wamid ON whatsapp_chat_messages(wamsg_id);

CREATE TABLE IF NOT EXISTS whatsapp_templates (
    id VARCHAR(64) PRIMARY KEY,
    waba_id VARCHAR(128) NOT NULL,
    name VARCHAR(128) NOT NULL,
    category VARCHAR(32) NOT NULL, -- MARKETING, UTILITY, AUTHENTICATION
    language VARCHAR(16) DEFAULT 'en_US',
    status VARCHAR(32) DEFAULT 'APPROVED', -- APPROVED, PENDING, REJECTED, PAUSED
    meta_template_id VARCHAR(128),
    header_type VARCHAR(32), -- TEXT, IMAGE, VIDEO, DOCUMENT
    header_content TEXT,
    body_text TEXT NOT NULL,
    footer_text TEXT,
    buttons_json JSONB,
    variables_example JSONB,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_waba_template_lang UNIQUE(waba_id, name, language)
);

CREATE TABLE IF NOT EXISTS whatsapp_campaigns (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    template_id VARCHAR(64) REFERENCES whatsapp_templates(id) ON DELETE SET NULL,
    segment_query JSONB,
    scheduled_at TIMESTAMPTZ,
    status VARCHAR(32) DEFAULT 'DRAFT', -- DRAFT, SCHEDULED, QUEUED, SENDING, COMPLETED, CANCELLED
    total_recipients INTEGER DEFAULT 0,
    sent_count INTEGER DEFAULT 0,
    delivered_count INTEGER DEFAULT 0,
    read_count INTEGER DEFAULT 0,
    replied_count INTEGER DEFAULT 0,
    clicked_count INTEGER DEFAULT 0,
    failed_count INTEGER DEFAULT 0,
    conversion_count INTEGER DEFAULT 0,
    attributed_revenue NUMERIC(12, 2) DEFAULT 0.00,
    total_cost NUMERIC(10, 4) DEFAULT 0.0000,
    created_by VARCHAR(64) REFERENCES crm_users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS whatsapp_campaign_recipients (
    id VARCHAR(64) PRIMARY KEY,
    campaign_id VARCHAR(64) REFERENCES whatsapp_campaigns(id) ON DELETE CASCADE,
    contact_id VARCHAR(64) REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    phone VARCHAR(32) NOT NULL,
    status VARCHAR(32) DEFAULT 'QUEUED', -- QUEUED, SENT, DELIVERED, READ, REPLIED, FAILED
    wamsg_id VARCHAR(128),
    cost_inr NUMERIC(6, 4) DEFAULT 0.0000,
    sent_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,
    replied_at TIMESTAMPTZ,
    error_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_wa_camp_recip ON whatsapp_campaign_recipients(campaign_id, phone);

CREATE TABLE IF NOT EXISTS whatsapp_ad_leads (
    id VARCHAR(64) PRIMARY KEY,
    meta_ad_id VARCHAR(128),
    meta_campaign_name VARCHAR(255),
    ad_headline VARCHAR(255),
    creative_thumbnail TEXT,
    contact_id VARCHAR(64) REFERENCES whatsapp_contacts(id) ON DELETE SET NULL,
    lead_phone VARCHAR(32) NOT NULL,
    status VARCHAR(32) DEFAULT 'NEW_LEAD', -- NEW_LEAD, CONTACTED, CONVERTED, DROPPED
    spend_inr NUMERIC(10, 2) DEFAULT 0.00,
    attributed_revenue_inr NUMERIC(10, 2) DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES crm_users(id) ON DELETE SET NULL,
    action VARCHAR(64) NOT NULL,
    entity_type VARCHAR(64) NOT NULL,
    entity_id VARCHAR(64),
    old_state JSONB,
    new_state JSONB,
    ip_address VARCHAR(64),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
