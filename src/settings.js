const fs = require('fs');
const path = require('path');
const { DEFAULT_CITIES } = require('./cities');

const DEFAULTS = { left: null, top: null, topmost: true, use24h: true, showSeconds: false, sky: true, cities: DEFAULT_CITIES };
let file = null;

function validZone(z) { try { new Intl.DateTimeFormat('en-US', { timeZone: z }); return true; } catch { return false; } }

function load(dir, reset) {
  file = path.join(dir, 'settings.json');
  const s = { ...DEFAULTS, cities: DEFAULT_CITIES.map(c => ({ ...c })) };
  if (!reset && fs.existsSync(file)) {
    try {
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
      for (const k of Object.keys(DEFAULTS)) if (k in saved) s[k] = saved[k];
    } catch { /* ignore corrupt file */ }
  }
  s.cities = (Array.isArray(s.cities) ? s.cities : [])
    .filter(c => c && c.name && c.zone && validZone(c.zone))
    .map(c => ({ name: String(c.name), zone: String(c.zone) }));
  if (!s.cities.length) s.cities = DEFAULT_CITIES.map(c => ({ ...c }));
  return s;
}

function save(s) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(s, null, 2), 'utf8');
  } catch { /* best effort */ }
}

module.exports = { load, save, validZone };
