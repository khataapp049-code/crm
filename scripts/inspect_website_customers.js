const websiteSyncService = require('../backend/src/services/websiteSyncService');

async function listAllWebCustomers() {
  const token = await websiteSyncService.authenticate();
  const res = await fetch('https://nastroblu.in/api/customer/admin/all', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const data = await res.json();
  const customers = Array.isArray(data) ? data : data.customers;
  console.log(`Total customers on website: ${customers.length}`);
  
  const phoneMap = new Map();
  for (const c of customers) {
    const p = c.phone || 'NO_PHONE';
    if (!phoneMap.has(p)) phoneMap.set(p, []);
    phoneMap.get(p).push(c);
  }

  console.log('\nCustomers grouped by phone number:');
  for (const [phone, list] of phoneMap.entries()) {
    console.log(`Phone: ${phone} (${list.length} accounts): ${list.map(x => `${x.name} [id:${x.id}]`).join(', ')}`);
  }
}

listAllWebCustomers().catch(console.error);
