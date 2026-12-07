const https = require('https');

https.get('https://nastroblu.in/assets/uploads/products/ajmeri-kalakand-jaggery-250g.jpg', (res) => {
  console.log('StatusCode:', res.statusCode);
  console.log('Content-Type:', res.headers['content-type']);
  console.log('Content-Length:', res.headers['content-length']);
}).on('error', (e) => {
  console.error('Error:', e.message);
});
