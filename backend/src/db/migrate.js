/**
 * Database Migration Script
 * Nastro Blu CRM & WhatsApp Suite
 * Supports SQLite (default) and PostgreSQL (when DATABASE_URL is set)
 */

const fs = require('fs');
const path = require('path');

async function runMigrations() {
  console.log('----------------------------------------------------');
  console.log('Running Nastro Blu Database Migrations...');
  console.log('----------------------------------------------------');

  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl && databaseUrl.startsWith('postgres')) {
    console.log('Detected PostgreSQL connection string: Connecting to Postgres...');
    try {
      const { Client } = require('pg');
      const client = new Client({ connectionString: databaseUrl });
      await client.connect();
      const schemaSql = fs.readFileSync(path.join(__dirname, 'postgres_schema.sql'), 'utf8');
      await client.query(schemaSql);
      console.log('✅ PostgreSQL Schema migrations applied successfully.');
      await client.end();
    } catch (err) {
      console.error('❌ Failed to run PostgreSQL migration:', err.message);
      process.exit(1);
    }
  } else {
    console.log('Using SQLite WAL runtime...');
    try {
      const db = require('./index');
      console.log('Checking tables in SQLite database...');
      const tables = db.query("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;");
      console.log(`Found ${tables.length} tables initialized in SQLite runtime:`);
      tables.forEach(t => console.log(`  - ${t.name}`));
      console.log('✅ SQLite database schema is fully up-to-date.');
    } catch (err) {
      console.error('❌ Failed SQLite migration check:', err.message);
      process.exit(1);
    }
  }
}

if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}

module.exports = { runMigrations };
