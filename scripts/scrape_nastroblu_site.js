const fs = require('fs');
const path = require('path');

async function inspectWebsite() {
  console.log('--- Fetching https://nastroblu.in/ ---');
  try {
    const resHome = await fetch('https://nastroblu.in/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    console.log('Homepage Status:', resHome.status);
    const htmlHome = await resHome.text();
    fs.writeFileSync(path.join(__dirname, 'homepage.html'), htmlHome, 'utf8');
    console.log('Saved homepage.html (' + htmlHome.length + ' bytes)');
  } catch (err) {
    console.error('Error fetching homepage:', err.message);
  }

  console.log('--- Fetching https://nastroblu.in/hampers.html ---');
  try {
    const resHampers = await fetch('https://nastroblu.in/hampers.html', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    console.log('Hampers Status:', resHampers.status);
    const htmlHampers = await resHampers.text();
    fs.writeFileSync(path.join(__dirname, 'hampers.html'), htmlHampers, 'utf8');
    console.log('Saved hampers.html (' + htmlHampers.length + ' bytes)');
  } catch (err) {
    console.error('Error fetching hampers:', err.message);
  }
}

inspectWebsite();
