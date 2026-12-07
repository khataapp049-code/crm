const fs = require('fs');

async function checkHampers() {
  const loginRes = await fetch('https://nastroblu.in/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@nastroblu.in', password: 'NastroBlu@Admin2026' })
  });
  const { token } = await loginRes.json();
  const res = await fetch('https://nastroblu.in/api/hampers/admin', { headers: { 'Authorization': 'Bearer ' + token } });
  const hampers = await res.json();
  console.log('Hampers count:', hampers ? (Array.isArray(hampers) ? hampers.length : (hampers.hampers ? hampers.hampers.length : Object.keys(hampers))) : 'null');
  const sample = Array.isArray(hampers) ? hampers[0] : (hampers.hampers ? hampers.hampers[0] : hampers);
  console.log('Sample hamper:', JSON.stringify(sample, null, 2));
}

checkHampers().catch(console.error);
