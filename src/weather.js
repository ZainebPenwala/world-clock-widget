// Live weather for the optional "Weather" theme, from the free Open-Meteo API (no API key, no account).
// Only city names / coordinates are sent. Nothing is requested unless the Weather theme is on.
const keyOf = c => `${c.zone}|${c.name}`;

async function getJson(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

async function locate(S, c) {
  const key = keyOf(c);
  if (S.coords[key]) return S.coords[key];
  for (const q of [c.name, c.zone.split('/').pop().replace(/_/g, ' ')]) {
    try {
      const j = await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=en&format=json`);
      const rs = j.results || [];
      const hit = rs.find(r => r.timezone === c.zone) || rs[0];
      if (hit) return (S.coords[key] = { lat: hit.latitude, lon: hit.longitude });
    } catch { /* try the next name */ }
  }
  return null;
}

// Returns { "<zone>|<name>": { code, day, temp } } for every city we could resolve.
async function fetchAll(S, save) {
  const out = {};
  await Promise.all(S.cities.map(async c => {
    try {
      const p = await locate(S, c);
      if (!p) return;
      const j = await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,weather_code,is_day`);
      out[keyOf(c)] = { code: j.current.weather_code, day: j.current.is_day === 1, temp: j.current.temperature_2m };
    } catch { /* offline or API hiccup: keep the previous reading */ }
  }));
  save();
  return out;
}

module.exports = { fetchAll, keyOf };