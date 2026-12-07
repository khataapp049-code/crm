function formatTime(isoString) {
  if (!isoString) return '';
  try {
    let clean = String(isoString).trim();
    if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}/.test(clean) && !clean.endsWith('Z') && !/[+-]\d{2}:\d{2}$/.test(clean)) {
      clean = clean.replace(' ', 'T') + 'Z';
    }
    const d = new Date(clean);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return isoString;
  }
}

console.log('msg1 (12:11:15 UTC):', formatTime('2026-11-27 12:11:15'));
console.log('msg2 (13:11:19 UTC):', formatTime('2026-11-27 13:11:19'));
