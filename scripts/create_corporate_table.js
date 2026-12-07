const { query, execute } = require('../backend/src/db');

console.log('inventory_logs columns:', query('PRAGMA table_info(inventory_logs)'));

execute(`
  CREATE TABLE IF NOT EXISTS corporate_gifting_enquiries (
    id TEXT PRIMARY KEY,
    company_name TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    min_order_qty TEXT NOT NULL,
    delivery_locations TEXT NOT NULL,
    budget_per_hamper REAL,
    required_delivery_date TEXT,
    selected_products_json TEXT,
    custom_packaging_req TEXT,
    status TEXT NOT NULL DEFAULT 'NEW' CHECK(status IN ('NEW', 'CONTACTED', 'QUOTED', 'SAMPLE_SENT', 'APPROVED', 'IN_PACKING', 'DISPATCHED', 'COMPLETED', 'CANCELLED')),
    assigned_staff_id TEXT REFERENCES crm_users(id),
    quotation_amount REAL,
    internal_notes TEXT,
    converted_order_id TEXT,
    follow_up_date TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);
console.log('corporate_gifting_enquiries table created or verified.');
