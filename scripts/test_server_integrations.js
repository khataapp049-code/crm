async function checkIntegrationsEndpoint() {
  // 1. Authenticate with local CRM server
  const loginRes = await fetch('http://localhost:3000/api/v1/crm/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@nastroblu.in', password: 'NastroBlu@Admin2026' })
  });
  const { token, user } = await loginRes.json();
  console.log('CRM Admin Logged in:', user.email, 'Role:', user.role);

  const headers = { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' };

  // 2. Query Website Integration Status
  const statusRes = await fetch('http://localhost:3000/api/v1/crm/integrations/website/status', { headers });
  const status = await statusRes.json();
  console.log('Website Integration Status:', JSON.stringify(status, null, 2));

  // 3. Query Overview Metrics (Step 5 Dynamic Segments)
  const overviewRes = await fetch('http://localhost:3000/api/v1/crm/whatsapp-suite/overview', { headers });
  const overview = await overviewRes.json();
  console.log('Overview Dynamic Customer Segments:', JSON.stringify(overview.customer_segments, null, 2));
  console.log('Product Categories with Real Counts:', JSON.stringify(overview.product_categories.slice(0, 4), null, 2));

  // 4. Test Website Connection Trigger
  console.log('\nTesting Website Connection endpoint:');
  const testConnRes = await fetch('http://localhost:3000/api/v1/crm/integrations/website/test', { method: 'POST', headers });
  const testConnData = await testConnRes.json();
  console.log('Test Connection Result:', testConnData);
}

checkIntegrationsEndpoint().catch(console.error);
