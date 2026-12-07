async function check() {
  try {
    const res = await fetch('http://localhost:3000/api/v1/health');
    const data = await res.json();
    console.log('HEALTH OK:', data);
  } catch (err) {
    console.log('HEALTH ERROR:', err.message);
  }
}
check();
