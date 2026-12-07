const http = require('http');

http.get('http://localhost:3000/assets/brand/logo.png', res => {
  console.log('Logo status:', res.statusCode, res.headers['content-type'], res.headers['content-length']);
});

http.get('http://localhost:3000/assets/brand/Bilona%20A2%20Desi%20Cow%20Ghee.jpeg', res => {
  console.log('Ghee asset status:', res.statusCode, res.headers['content-type'], res.headers['content-length']);
});
