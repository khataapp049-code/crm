// Nastro Blu CRM Configuration
const path = require('node:path');
const fs = require('node:fs');

// Load environment variables from .env if present
const envPath = path.join(__dirname, '..', '..', '.env');
if (fs.existsSync(envPath)) {
  try {
    process.loadEnvFile(envPath);
  } catch (e) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx !== -1) {
        const k = trimmed.slice(0, idx).trim();
        const v = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        if (!process.env[k]) process.env[k] = v;
      }
    }
  }
}

const env = process.env.NODE_ENV || 'development';

module.exports = {
  env,
  port: parseInt(process.env.PORT || '3000', 10),
  jwtSecret: process.env.JWT_SECRET || 'nastroblu-crm-dev-secret-key-2026',
  jwtExpiresIn: '8h',
  dbPath: process.env.DB_PATH || path.join(__dirname, '..', 'data', 'nastroblu_crm.db'),
  storeName: 'Nastro Blu',
  storeTagline: 'Choose Better. Eat Better.',
  flagshipStore: {
    name: 'Nastro Blu Flagship Store',
    code: 'HYD-DDC-01',
    address: 'D.D. Colony, Bagh Amberpet',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500013',
    phone: '+919100012345'
  },
  loyalty: {
    pointsPer100Rupees: 5, // 5% reward rate
    pointsValueRupees: 1   // 1 point = ₹1
  }
};
