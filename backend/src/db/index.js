// Database Layer using native node:sqlite DatabaseSync
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const config = require('../config');

let dbInstance = null;

function getDb(customPath = null) {
  if (dbInstance && !customPath) {
    return dbInstance;
  }

  const targetPath = customPath || config.dbPath;

  if (targetPath !== ':memory:') {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(targetPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 5000;');

  // Run schema
  const schemaPath = path.join(__dirname, 'schema.sql');
  if (fs.existsSync(schemaPath)) {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schemaSql);
  }

  // Run WhatsApp CRM schema extension (21 tables)
  const waSchemaPath = path.join(__dirname, 'whatsapp_schema.sql');
  if (fs.existsSync(waSchemaPath)) {
    const waSchemaSql = fs.readFileSync(waSchemaPath, 'utf8');
    db.exec(waSchemaSql);
  }

  // Ensure paise columns exist in existing database tables for integer-safe financial math
  const tablesToUpdate = [
    { table: 'whatsapp_chat_messages', column: 'cost_paise', type: 'INTEGER NOT NULL DEFAULT 0' },
    { table: 'whatsapp_campaigns', column: 'total_cost_paise', type: 'INTEGER NOT NULL DEFAULT 0' },
    { table: 'whatsapp_campaign_recipients', column: 'cost_paise', type: 'INTEGER NOT NULL DEFAULT 78' },
    { table: 'whatsapp_campaign_recipients', column: 'cost_inr', type: 'REAL NOT NULL DEFAULT 0.7846' },
    { table: 'whatsapp_usage_costs', column: 'rate_paise', type: 'INTEGER NOT NULL DEFAULT 78' },
    { table: 'whatsapp_usage_costs', column: 'total_cost_paise', type: 'INTEGER NOT NULL DEFAULT 0' },
    { table: 'customers', column: 'website_id', type: 'TEXT' },
    { table: 'orders', column: 'website_id', type: 'TEXT' },
    { table: 'orders', column: 'payment_utr', type: 'TEXT' },
    { table: 'orders', column: 'shipping_address', type: 'TEXT' },
    { table: 'product_variants', column: 'website_id', type: 'TEXT' },
    { table: 'product_variants', column: 'mrp', type: 'REAL' },
    { table: 'product_variants', column: 'updated_at', type: 'TEXT' }
  ];
  for (const { table, column, type } of tablesToUpdate) {
    try {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type};`);
    } catch (e) {
      // Column already exists
    }
  }

  // Create integration_sync_logs table for continuous website synchronization monitoring
  db.exec(`
    CREATE TABLE IF NOT EXISTS integration_sync_logs (
      id TEXT PRIMARY KEY,
      sync_type TEXT NOT NULL,
      status TEXT NOT NULL,
      products_synced INTEGER DEFAULT 0,
      customers_synced INTEGER DEFAULT 0,
      orders_synced INTEGER DEFAULT 0,
      failed_records INTEGER DEFAULT 0,
      error_message TEXT,
      details TEXT,
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at TEXT
    );
  `);

  if (!customPath) {
    dbInstance = db;
  }

  return db;
}

function closeDb() {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch (e) {
      // ignore
    }
    dbInstance = null;
  }
}

// Helper methods for queries
function query(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  return stmt.all(...params);
}

function queryOne(sql, params = []) {
  const rows = query(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

function execute(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  return stmt.run(...params);
}

let inTransaction = 0;

function transaction(callback) {
  const db = getDb();
  const isOuter = inTransaction === 0;
  if (isOuter) {
    db.exec('BEGIN TRANSACTION;');
  } else {
    db.exec(`SAVEPOINT sp_${inTransaction};`);
  }
  inTransaction++;
  try {
    const result = callback(db);
    inTransaction--;
    if (isOuter) {
      db.exec('COMMIT;');
    } else {
      db.exec(`RELEASE SAVEPOINT sp_${inTransaction};`);
    }
    return result;
  } catch (err) {
    inTransaction--;
    if (isOuter) {
      db.exec('ROLLBACK;');
    } else {
      db.exec(`ROLLBACK TO SAVEPOINT sp_${inTransaction};`);
    }
    throw err;
  }
}

module.exports = {
  getDb,
  closeDb,
  query,
  queryOne,
  execute,
  transaction
};
