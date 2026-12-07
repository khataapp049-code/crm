const fs = require('fs');

async function inspectSampleData() {
  const loginRes = await fetch('https://nastroblu.in/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@nastroblu.in', password: 'NastroBlu@Admin2026' })
  });
  const { token } = await loginRes.json();
  const headers = { 'Authorization': 'Bearer ' + token };

  const prodRes = await fetch('https://nastroblu.in/api/products?all=1', { headers });
  const prods = await prodRes.json();
  const sampleProd = (Array.isArray(prods) ? prods : prods.products)[0];
  console.log('--- SAMPLE PRODUCT ---');
  console.log(JSON.stringify(sampleProd, null, 2));

  const ordRes = await fetch('https://nastroblu.in/api/orders/admin/all', { headers });
  const orders = await ordRes.json();
  const sampleOrder = (Array.isArray(orders) ? orders : orders.orders)[0];
  console.log('--- SAMPLE ORDER ---');
  console.log(JSON.stringify(sampleOrder, null, 2));

  const custRes = await fetch('https://nastroblu.in/api/customer/admin/all', { headers });
  const customers = await custRes.json();
  const sampleCustomer = (Array.isArray(customers) ? customers : customers.customers)[0];
  console.log('--- SAMPLE CUSTOMER ---');
  console.log(JSON.stringify(sampleCustomer, null, 2));
}

inspectSampleData().catch(console.error);
