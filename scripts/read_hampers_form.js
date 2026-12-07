const fs = require('fs');
const html = fs.readFileSync('scripts/hampers.html', 'utf8');
const formIdx = html.indexOf('hb-corp-form');
if (formIdx !== -1) {
  console.log(html.substring(formIdx - 100, formIdx + 1200));
} else {
  console.log('hb-corp-form not found, looking for form');
  const m = html.match(/<form[\s\S]*?<\/form>/i);
  if (m) console.log(m[0].substring(0, 1000));
}
