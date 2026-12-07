-- Nastro Blu WhatsApp CRM & Marketing Suite Database Schema (AiSensy-Inspired)
-- Extends the core Nastro Blu Retail CRM with 21 normalized relational tables

PRAGMA foreign_keys = ON;

-- 1. WhatsApp Accounts (Meta Business Cloud API Connection)
CREATE TABLE IF NOT EXISTS whatsapp_accounts (
    id TEXT PRIMARY KEY,
    account_name TEXT NOT NULL DEFAULT 'Nastro Blu Official',
    phone_number_id TEXT NOT NULL,
    waba_id TEXT NOT NULL,
    display_phone_number TEXT NOT NULL, -- e.g. +91 91000 12345
    verified_name TEXT NOT NULL DEFAULT 'Nastro Blu',
    quality_rating TEXT NOT NULL DEFAULT 'GREEN' CHECK(quality_rating IN ('GREEN', 'YELLOW', 'RED', 'UNKNOWN')),
    messaging_limit_tier TEXT NOT NULL DEFAULT 'TIER_100K' CHECK(messaging_limit_tier IN ('TIER_1K', 'TIER_10K', 'TIER_100K', 'TIER_UNLIMITED')),
    status TEXT NOT NULL DEFAULT 'CONNECTED' CHECK(status IN ('CONNECTED', 'DISCONNECTED', 'RESTRICTED', 'PENDING')),
    api_token_preview TEXT NOT NULL DEFAULT 'EAAG...9ZAcZD',
    webhook_secret TEXT NOT NULL DEFAULT 'nb_wh_sec_2026',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. WhatsApp Contacts (Omni-channel WhatsApp Identity)
CREATE TABLE IF NOT EXISTS whatsapp_contacts (
    id TEXT PRIMARY KEY,
    customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
    phone TEXT UNIQUE NOT NULL, -- Normalized E.164 (e.g. +919876543210)
    name TEXT NOT NULL,
    email TEXT,
    avatar_url TEXT,
    opt_in_status TEXT NOT NULL DEFAULT 'OPTED_IN' CHECK(opt_in_status IN ('OPTED_IN', 'OPTED_OUT', 'PENDING')),
    opt_in_source TEXT NOT NULL DEFAULT 'STOREFRONT_CHECKOUT',
    opt_in_at TEXT NOT NULL DEFAULT (datetime('now')),
    opt_out_at TEXT,
    tags TEXT NOT NULL DEFAULT '[]', -- JSON array of tags: ["VIP", "Ghee Lover", "Organic"]
    custom_attributes TEXT NOT NULL DEFAULT '{}', -- JSON key-values
    lead_status TEXT NOT NULL DEFAULT 'CUSTOMER' CHECK(lead_status IN ('NEW_LEAD', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'CUSTOMER', 'LOST')),
    assigned_agent_id TEXT REFERENCES crm_users(id),
    last_active_at TEXT NOT NULL DEFAULT (datetime('now')),
    total_messages_sent INTEGER NOT NULL DEFAULT 0,
    total_messages_received INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_wacontacts_phone ON whatsapp_contacts(phone);
CREATE INDEX IF NOT EXISTS idx_wacontacts_lead ON whatsapp_contacts(lead_status);
CREATE INDEX IF NOT EXISTS idx_wacontacts_opt ON whatsapp_contacts(opt_in_status);

-- 3. WhatsApp Contact Consent Audit Records
CREATE TABLE IF NOT EXISTS whatsapp_contact_consents (
    id TEXT PRIMARY KEY,
    contact_id TEXT NOT NULL REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    consent_type TEXT NOT NULL CHECK(consent_type IN ('OPT_IN', 'OPT_OUT', 'PREFERENCE_UPDATE')),
    source TEXT NOT NULL, -- 'WEBSITE_CHECKOUT', 'POS_COUNTER', 'WHATSAPP_KEYWORD', 'IMPORT'
    proof_text TEXT,
    ip_address TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 4. WhatsApp Conversations (Shared Inbox Threads)
CREATE TABLE IF NOT EXISTS whatsapp_conversations (
    id TEXT PRIMARY KEY,
    contact_id TEXT NOT NULL REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    assigned_agent_id TEXT REFERENCES crm_users(id),
    status TEXT NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN', 'PENDING', 'RESOLVED', 'UNASSIGNED')),
    priority TEXT NOT NULL DEFAULT 'MEDIUM' CHECK(priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    channel_source TEXT NOT NULL DEFAULT 'ORGANIC' CHECK(channel_source IN ('ORGANIC', 'ADS_INSTAGRAM', 'ADS_FACEBOOK', 'WEBSITE_WIDGET', 'POS_QR', 'CAMPAIGN_REPLY')),
    last_message_preview TEXT,
    last_message_direction TEXT CHECK(last_message_direction IN ('INBOUND', 'OUTBOUND')),
    last_message_at TEXT NOT NULL DEFAULT (datetime('now')),
    unread_count INTEGER NOT NULL DEFAULT 0,
    session_window_expires_at TEXT, -- 24h WhatsApp Service Window
    is_bot_active INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_waconv_contact ON whatsapp_conversations(contact_id);
CREATE INDEX IF NOT EXISTS idx_waconv_status ON whatsapp_conversations(status);
CREATE INDEX IF NOT EXISTS idx_waconv_agent ON whatsapp_conversations(assigned_agent_id);

-- 5. WhatsApp Message Records (Rich Media, Templates & Interactive Buttons)
CREATE TABLE IF NOT EXISTS whatsapp_chat_messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL REFERENCES whatsapp_conversations(id) ON DELETE CASCADE,
    contact_id TEXT NOT NULL REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    sender_type TEXT NOT NULL CHECK(sender_type IN ('AGENT', 'BOT', 'CUSTOMER', 'SYSTEM')),
    sender_id TEXT, -- crm_users(id) or 'bot' or contact_id
    message_type TEXT NOT NULL DEFAULT 'TEXT' CHECK(message_type IN ('TEXT', 'IMAGE', 'DOCUMENT', 'VIDEO', 'AUDIO', 'TEMPLATE', 'INTERACTIVE_BUTTON', 'CATALOG_PRODUCT', 'ORDER_STATUS', 'INTERNAL_NOTE')),
    content TEXT NOT NULL,
    media_url TEXT,
    media_caption TEXT,
    template_name TEXT,
    buttons_json TEXT, -- JSON array of buttons
    direction TEXT NOT NULL CHECK(direction IN ('INBOUND', 'OUTBOUND')),
    status TEXT NOT NULL DEFAULT 'SENT' CHECK(status IN ('QUEUED', 'SENT', 'DELIVERED', 'READ', 'FAILED')),
    external_wamid TEXT,
    error_code TEXT,
    error_message TEXT,
    cost_paise INTEGER NOT NULL DEFAULT 0,
    cost_inr REAL NOT NULL DEFAULT 0.0,
    metadata TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_wachat_conv ON whatsapp_chat_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_wachat_status ON whatsapp_chat_messages(status);
CREATE INDEX IF NOT EXISTS idx_wachat_wamid ON whatsapp_chat_messages(external_wamid);

-- 6. WhatsApp Message Status Lifecycle Events (Provider Receipts)
CREATE TABLE IF NOT EXISTS whatsapp_message_status_events (
    id TEXT PRIMARY KEY,
    message_id TEXT NOT NULL REFERENCES whatsapp_chat_messages(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK(status IN ('QUEUED', 'SENT', 'DELIVERED', 'READ', 'FAILED')),
    recipient_phone TEXT NOT NULL,
    external_wamid TEXT,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    raw_payload TEXT
);

-- 7. WhatsApp Live Agents (Capacity & Status Management)
CREATE TABLE IF NOT EXISTS whatsapp_agents (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL REFERENCES crm_users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'ONLINE' CHECK(status IN ('ONLINE', 'BUSY', 'OFFLINE')),
    max_concurrent_chats INTEGER NOT NULL DEFAULT 5,
    current_active_chats INTEGER NOT NULL DEFAULT 0,
    auto_assign_enabled INTEGER NOT NULL DEFAULT 1,
    avg_response_time_seconds INTEGER NOT NULL DEFAULT 120,
    resolved_count INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 8. WhatsApp Conversation Assignments History
CREATE TABLE IF NOT EXISTS whatsapp_assignments (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL REFERENCES whatsapp_conversations(id) ON DELETE CASCADE,
    agent_id TEXT NOT NULL REFERENCES crm_users(id),
    assigned_by TEXT NOT NULL REFERENCES crm_users(id),
    reason TEXT,
    assigned_at TEXT NOT NULL DEFAULT (datetime('now')),
    released_at TEXT
);

-- 9. WhatsApp Pre-Approved Templates (Meta Sync)
CREATE TABLE IF NOT EXISTS whatsapp_templates (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL, -- e.g. festive_offer_2026
    language TEXT NOT NULL DEFAULT 'en_US',
    category TEXT NOT NULL CHECK(category IN ('MARKETING', 'UTILITY', 'AUTHENTICATION')),
    status TEXT NOT NULL DEFAULT 'APPROVED' CHECK(status IN ('DRAFT', 'SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED', 'DISABLED')),
    header_type TEXT NOT NULL DEFAULT 'NONE' CHECK(header_type IN ('NONE', 'TEXT', 'IMAGE', 'VIDEO', 'DOCUMENT')),
    header_content TEXT,
    body_text TEXT NOT NULL,
    footer_text TEXT,
    buttons_json TEXT NOT NULL DEFAULT '[]', -- JSON buttons with type 'URL', 'QUICK_REPLY', 'PHONE'
    variables_example TEXT NOT NULL DEFAULT '[]',
    rejection_reason TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 10. WhatsApp Campaigns (AiSensy-Style Campaign Manager)
CREATE TABLE IF NOT EXISTS whatsapp_campaigns (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    objective TEXT NOT NULL DEFAULT 'SALES_CONVERSION' CHECK(objective IN ('SALES_CONVERSION', 'ABANDONED_CART', 'REENGAGEMENT', 'ANNOUNCEMENT', 'FEEDBACK')),
    campaign_type TEXT NOT NULL DEFAULT 'ONE_TIME_BROADCAST' CHECK(campaign_type IN ('ONE_TIME_BROADCAST', 'TRIGGERED', 'SCHEDULED_SERIES')),
    template_id TEXT NOT NULL REFERENCES whatsapp_templates(id),
    audience_segment_id TEXT,
    scheduled_at TEXT,
    status TEXT NOT NULL DEFAULT 'DRAFT' CHECK(status IN ('DRAFT', 'SCHEDULED', 'RUNNING', 'COMPLETED', 'PAUSED', 'FAILED', 'ARCHIVED')),
    total_recipients INTEGER NOT NULL DEFAULT 0,
    sent_count INTEGER NOT NULL DEFAULT 0,
    delivered_count INTEGER NOT NULL DEFAULT 0,
    read_count INTEGER NOT NULL DEFAULT 0,
    replied_count INTEGER NOT NULL DEFAULT 0,
    conversions_count INTEGER NOT NULL DEFAULT 0,
    attributed_revenue REAL NOT NULL DEFAULT 0.0,
    total_cost_paise INTEGER NOT NULL DEFAULT 0,
    total_cost_inr REAL NOT NULL DEFAULT 0.0,
    follow_up_journey TEXT, -- JSON config for automated step 2 follow-up
    created_by TEXT REFERENCES crm_users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 11. WhatsApp Campaign Recipients
CREATE TABLE IF NOT EXISTS whatsapp_campaign_recipients (
    id TEXT PRIMARY KEY,
    campaign_id TEXT NOT NULL REFERENCES whatsapp_campaigns(id) ON DELETE CASCADE,
    contact_id TEXT NOT NULL REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    phone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'QUEUED' CHECK(status IN ('QUEUED', 'SENT', 'DELIVERED', 'READ', 'REPLIED', 'CONVERTED', 'FAILED')),
    external_wamid TEXT,
    error_message TEXT,
    cost_paise INTEGER NOT NULL DEFAULT 78,
    cost_inr REAL NOT NULL DEFAULT 0.7846,
    sent_at TEXT,
    delivered_at TEXT,
    read_at TEXT,
    replied_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_wacamprec_camp ON whatsapp_campaign_recipients(campaign_id);
CREATE INDEX IF NOT EXISTS idx_wacamprec_stat ON whatsapp_campaign_recipients(status);

-- 12. WhatsApp Dynamic Audience Segments
CREATE TABLE IF NOT EXISTS whatsapp_segments (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    filter_criteria TEXT NOT NULL, -- JSON rules: { rfm: ['VIP'], min_spent: 5000, orders_min: 2 }
    contact_count INTEGER NOT NULL DEFAULT 0,
    is_smart_segment INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 13. WhatsApp Automation Flows (Visual Customer Journeys)
CREATE TABLE IF NOT EXISTS whatsapp_automation_flows (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    trigger_type TEXT NOT NULL CHECK(trigger_type IN ('CART_ABANDONED', 'ORDER_PLACED', 'ORDER_DELIVERED', 'NEW_LEAD', 'BIRTHDAY', 'CUSTOMER_REPLIED', 'PRODUCT_BACK_IN_STOCK')),
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'INACTIVE', 'DRAFT')),
    flow_nodes TEXT NOT NULL, -- JSON workflow node graph
    execution_count INTEGER NOT NULL DEFAULT 0,
    created_by TEXT REFERENCES crm_users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 14. WhatsApp Automation Execution Runs
CREATE TABLE IF NOT EXISTS whatsapp_automation_runs (
    id TEXT PRIMARY KEY,
    flow_id TEXT NOT NULL REFERENCES whatsapp_automation_flows(id) ON DELETE CASCADE,
    contact_id TEXT NOT NULL REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    current_node_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'RUNNING' CHECK(status IN ('RUNNING', 'WAITING_DELAY', 'COMPLETED', 'FAILED', 'STOPPED_PURCHASE')),
    context_data TEXT NOT NULL DEFAULT '{}',
    started_at TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT
);

-- 15. WhatsApp Chatbot Decision Trees
CREATE TABLE IF NOT EXISTS whatsapp_chatbot_flows (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    keyword_triggers TEXT NOT NULL, -- JSON array: ["hi", "hello", "menu", "namaste", "help"]
    status TEXT NOT NULL DEFAULT 'PUBLISHED' CHECK(status IN ('PUBLISHED', 'DRAFT', 'ARCHIVED')),
    flow_structure TEXT NOT NULL, -- JSON nodes & edges (Question, Option buttons, Catalog lookup, Agent handoff)
    total_triggers INTEGER NOT NULL DEFAULT 0,
    handoff_rate REAL NOT NULL DEFAULT 0.0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 16. WhatsApp Chatbot Active Sessions
CREATE TABLE IF NOT EXISTS whatsapp_chatbot_sessions (
    id TEXT PRIMARY KEY,
    contact_id TEXT UNIQUE NOT NULL REFERENCES whatsapp_contacts(id) ON DELETE CASCADE,
    flow_id TEXT NOT NULL REFERENCES whatsapp_chatbot_flows(id) ON DELETE CASCADE,
    current_node_id TEXT NOT NULL,
    user_state TEXT NOT NULL DEFAULT '{}', -- JSON collected inputs
    is_handoff_requested INTEGER NOT NULL DEFAULT 0,
    last_interaction_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 17. WhatsApp Meta Catalog Synchronization
CREATE TABLE IF NOT EXISTS whatsapp_catalog_syncs (
    id TEXT PRIMARY KEY,
    catalog_id TEXT NOT NULL DEFAULT 'fb_cat_nb_hyd_2026',
    total_products_synced INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'SUCCESS' CHECK(status IN ('SUCCESS', 'IN_PROGRESS', 'FAILED')),
    last_synced_at TEXT NOT NULL DEFAULT (datetime('now')),
    sync_details TEXT
);

-- 18. Click-to-WhatsApp Ads & AI Ads Agent Leads
CREATE TABLE IF NOT EXISTS whatsapp_ad_leads (
    id TEXT PRIMARY KEY,
    ad_id TEXT NOT NULL,
    ad_name TEXT NOT NULL,
    campaign_name TEXT NOT NULL,
    platform TEXT NOT NULL DEFAULT 'INSTAGRAM' CHECK(platform IN ('INSTAGRAM', 'FACEBOOK')),
    phone TEXT NOT NULL,
    contact_id TEXT REFERENCES whatsapp_contacts(id) ON DELETE SET NULL,
    initial_message TEXT NOT NULL,
    lead_score INTEGER NOT NULL DEFAULT 70,
    qualification_status TEXT NOT NULL DEFAULT 'QUALIFIED' CHECK(qualification_status IN ('NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'UNQUALIFIED')),
    ad_spend_inr REAL NOT NULL DEFAULT 0.0,
    attributed_order_id TEXT REFERENCES orders(id),
    attributed_revenue_inr REAL NOT NULL DEFAULT 0.0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 19. WhatsApp Webhook Audit Events
CREATE TABLE IF NOT EXISTS whatsapp_webhook_events (
    id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL, -- 'messages', 'message_status', 'template_update'
    sender_phone TEXT,
    payload TEXT NOT NULL,
    processed_status TEXT NOT NULL DEFAULT 'PROCESSED' CHECK(processed_status IN ('PROCESSED', 'IGNORED', 'FAILED')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 20. WhatsApp Meta Official Usage Costs & Billing Ledger
CREATE TABLE IF NOT EXISTS whatsapp_usage_costs (
    id TEXT PRIMARY KEY,
    conversation_category TEXT NOT NULL CHECK(conversation_category IN ('MARKETING', 'UTILITY', 'AUTHENTICATION', 'SERVICE')),
    rate_paise INTEGER NOT NULL DEFAULT 78, -- Official Meta India rate in paise (e.g. 78.46 paise rounded to basis points)
    rate_inr REAL NOT NULL DEFAULT 0.7846, -- Official Meta India rates e.g. Marketing ₹0.7846, Utility ₹0.1150, Service Free/₹0.29
    messages_count INTEGER NOT NULL DEFAULT 1,
    total_cost_paise INTEGER NOT NULL DEFAULT 0, -- Total cost in integer paise (prevents floating-point rounding errors)
    total_cost_inr REAL NOT NULL,
    reference_id TEXT, -- Campaign ID or Message ID
    billing_date TEXT NOT NULL DEFAULT (date('now')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 21. WhatsApp CRM Audit Trail
CREATE TABLE IF NOT EXISTS whatsapp_audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES crm_users(id),
    action TEXT NOT NULL, -- 'BROADCAST_LAUNCH', 'TEMPLATE_CREATE', 'AGENT_ASSIGN', 'SETTINGS_UPDATE'
    target_type TEXT NOT NULL,
    target_id TEXT,
    details TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
