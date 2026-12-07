const websiteSyncService = require('../backend/src/services/websiteSyncService');

async function checkDivya() {
  const token = await websiteSyncService.authenticate();
  const res = await fetch('https://nastroblu.in/api/customer/admin/all', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const data = await res.json();
  const divya = (Array.isArray(data) ? data : data.customers).find(c => c.name && c.name.toLowerCase().includes('divya'));
  console.log('Divya from website:', divya);
}

checkDivya().catch(console.error);
