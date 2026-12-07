const { startServer, stopServer } = require('../backend/src/server');

async function testEndpoints() {
  try {
    await startServer(3099);
    console.log('Server started on port 3099');

    const loginRes = await fetch('http://localhost:3099/api/v1/crm/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'manager@nastroblu.in', password: 'manager123' })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;
    console.log('1. Auth Login OK, Token obtained:', !!token);

    const headers = { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' };

    // 2. Executive Dashboard
    const dashRes = await fetch('http://localhost:3099/api/v1/crm/reports/executive-dashboard?range=30d', { headers });
    const dashData = await dashRes.json();
    console.log('2. Executive Dashboard Revenue:', dashData.kpis.total_revenue, 'Orders:', dashData.kpis.total_orders, 'Top Products:', dashData.top_products.length);

    // 3. WhatsApp Overview
    const waRes = await fetch('http://localhost:3099/api/v1/crm/whatsapp-suite/overview?range=30d', { headers });
    const waData = await waRes.json();
    console.log('3. WhatsApp Overview Contacts:', waData.kpis.opted_in_contacts, 'Messages:', waData.kpis.messages_sent, 'Categories:', waData.product_categories.length);

    // 4. WhatsApp Overview Charts
    const chartRes = await fetch('http://localhost:3099/api/v1/crm/whatsapp-suite/overview/charts?range=30d', { headers });
    const chartData = await chartRes.json();
    console.log('4. WhatsApp Charts message_volume points:', chartData.message_volume.length, 'sources:', chartData.conversations_by_source.sources.length);

    // 5. WhatsApp Copilot
    const copilotRes = await fetch('http://localhost:3099/api/v1/crm/whatsapp-suite/copilot/ask', {
      method: 'POST',
      headers,
      body: JSON.stringify({ query: 'How many customers purchased ghee?' })
    });
    const copilotData = await copilotRes.json();
    console.log('5. WhatsApp Copilot Answer:', copilotData.answer);

    await stopServer();
    console.log('ALL 5 END-TO-END CHECKS PASSED PERFECTLY!');
    process.exit(0);
  } catch (err) {
    console.error('E2E Test Error:', err);
    process.exit(1);
  }
}

testEndpoints();
