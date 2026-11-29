const fs = require('fs');
const path = require('path');
const { DEFAULT_CITIES } = require('./cities');

const DEFAULTS = { left: null, top: null, topmost: true, use24h: true, showSeconds: false, theme: 'weather', scale: 1, fahrenheit: false, coords: {}, cities: DEFAULT_CITIES };
let file = null;

function validZone(z) { try { new Intl.DateTimeFormat('en-US', { timeZone: z }); return true; } catch { return false; } }

function load(dir, reset) {
  file = path.join(dir, 'settings.json');
  const s = { ...DEFAULTS, coords: {}, cities: DEFAULT_CITIES.map(c => ({ ...c })) };
  if (!reset && fs.existsSync(file)) {
    try {
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
      for (const k of Object.keys(DEFAULTS)) if (k in saved) s[k] = saved[k];
      if (!('theme' in saved) && 'sky' in saved) s.theme = saved.sky ? 'sky' : 'dark';   // upgrade from v1.0.x
    } catch { /* ignore corrupt file */ }
  }
  if (!['dark', 'sky', 'weather'].includes(s.theme)) s.theme = 'weather';
  s.scale = Math.min(2.5, Math.max(0.6, Number(s.scale) || 1));
  if (!s.coords || typeof s.coords !== 'object') s.coords = {};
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