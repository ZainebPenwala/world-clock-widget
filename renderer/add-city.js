const api = window.worldClock;
const search = document.getElementById('search'), list = document.getElementById('results');
const nameBox = document.getElementById('name'), hint = document.getElementById('hint');
let entries = [], shown = [], sel = -1;

const pad = n => String(n).padStart(2, '0');
function offsetMin(zone) {
  const now = new Date(), f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric',
    day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }), p = {};
  for (const x of f.formatToParts(now)) p[x.type] = +x.value;
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - Math.floor(now / 1000) * 1000) / 60000);
}
function utc(zone) {
  const m = offsetMin(zone), a = Math.abs(m), sg = m < 0 ? '-' : '+';
  return { long: `UTC${sg}${pad(Math.floor(a / 60))}:${pad(a % 60)}`, short: `utc${sg}${Math.floor(a / 60)}${a % 60 ? ':' + pad(a % 60) : ''}` };
}
function makeEntry(name, zone) {
  const u = utc(zone);
  return { text: `${name}   -   ${zone.replace(/_/g, ' ')} (${u.long})`, name, zone,
    key: `${name} ${zone} ${zone.replace(/_/g, ' ')} ${u.long} ${u.short}`.toLowerCase() };
}

async function init() {
  const catalog = await api.getCatalog();
  entries = catalog.map(([n, z]) => makeEntry(n, z));
  let zones = []; try { zones = Intl.supportedValuesOf('timeZone'); } catch {}
  if (!zones.includes('UTC')) zones.push('UTC');
  for (const z of zones) entries.push(makeEntry(z.split('/').pop().replace(/_/g, ' ').slice(0, 20), z));
  fill(); search.focus();
}

function fill() {
  const q = search.value.trim().toLowerCase();
  shown = entries.filter(e => !q || e.key.includes(q)).slice(0, 400);
  list.textContent = '';
  shown.forEach((e, i) => {
    const li = document.createElement('li'); li.textContent = e.text;
    li.addEventListener('click', () => select(i)); li.addEventListener('dblclick', accept);
    list.appendChild(li);
  });
  select(shown.length ? 0 : -1);
}
function select(i) {
  sel = i; hint.textContent = '';
  [...list.children].forEach((li, k) => li.classList.toggle('sel', k === i));
  if (i >= 0) { nameBox.value = shown[i].name; list.children[i].scrollIntoView({ block: 'nearest' }); }
}
async function accept() {
  if (sel < 0) { hint.textContent = 'Pick a city or time zone from the list.'; return; }
  const r = await api.addCity({ name: nameBox.value.trim() || shown[sel].name, zone: shown[sel].zone });
  if (r && r.error) hint.textContent = r.error;
}

search.addEventListener('input', fill);
document.getElementById('add').addEventListener('click', accept);
document.getElementById('cancel').addEventListener('click', () => api.cancelDialog());
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') api.cancelDialog();
  else if (e.key === 'Enter') accept();
  else if (e.key === 'ArrowDown' && document.activeElement !== nameBox) { e.preventDefault(); select(Math.min(sel + 1, shown.length - 1)); }
  else if (e.key === 'ArrowUp' && document.activeElement !== nameBox) { e.preventDefault(); select(Math.max(sel - 1, 0)); }
});
init();
