const token = process.env.WHATSAPP_ACCESS_TOKEN || 'EAAaFoXl4Tp8BTN8WRGZAe4yvl88kBGRXQWyZBSQWQVXKalrbjZCh5ixCv6AbkbfEaZB2Y6Qcnqe83oSfYcla8jM5Rd1w5GYYuRLje1k7lpihDRnqknf2veW81TKjN6vszFX2ZBxWw9zYzwZBTmwHtmIdgJdZBibntcsDsNJRtmIEuZCZCJVFi0Q0HVskGI3AXfQnn3vKfNwvGALKccZBlZCPfYoo0CR7BAY2Y7MZAe8N9lhJFT7k0VHLIjDIQQBKwMaapmvwY6wZBP8ZBW9qU7TYaYY2gy';
const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || '1402329936306731';

async function main() {
  console.log('Testing Meta Token...');
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}?access_token=${token}`);
    const data = await res.json();
    console.log('Phone ID Query Status:', res.status);
    console.log('Phone ID Query Data:', JSON.stringify(data, null, 2));

    const testSend = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: '919063917836',
        type: 'text',
        text: { body: 'Test message from Nastro Blu CRM' }
      })
    });
    const sendData = await testSend.json();
    console.log('Test Send Status:', testSend.status);
    console.log('Test Send Data:', JSON.stringify(sendData, null, 2));
  } catch (err) {
    console.error('Network / Fetch error:', err.message);
  }
}

main();
