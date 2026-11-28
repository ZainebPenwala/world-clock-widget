const api = window.worldClock;
const card = document.getElementById('card'), row = document.getElementById('row');
let S = null, cells = [], lastW = 0, lastH = 0, tipTimer = null;
function hideTip() { clearTimeout(tipTimer); api.tipHide(); }

// Sky colour by local hour: night, dawn, sunrise, morning, noon, golden hour, sunset, dusk.
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const SKY = [[0,'#0B1230'],[4.5,'#161B45'],[5.5,'#4E3A7A'],[6.5,'#D9704E'],[7.5,'#E39A55'],[9,'#3C8CCB'],[12,'#2C7CC0'],
  [15.5,'#3585C4'],[17.5,'#DB8E47'],[18.5,'#C9504E'],[19.5,'#623875'],[21,'#1C2050'],[24,'#0B1230']].map(([h, c]) => ({ h, c: hex(c) }));
function skyColor(h) {
  for (let k = 1; k < SKY.length; k++) {
    const a = SKY[k - 1], b = SKY[k];
    if (h <= b.h) { const t = (h - a.h) / (b.h - a.h); return a.c.map((v, i) => Math.round(v + (b.c[i] - v) * t)); }
  }
  return SKY[0].c;
}
function skyPhase(h) {
  return h < 5 ? 'Night' : h < 6.5 ? 'Dawn' : h < 8 ? 'Sunrise' : h < 11.5 ? 'Morning' : h < 14 ? 'Midday' :
    h < 17 ? 'Afternoon' : h < 18.5 ? 'Golden hour' : h < 20 ? 'Sunset' : h < 21.5 ? 'Dusk' : 'Night';
}

// Time-zone maths with Intl (DST handled by the platform).
const fmts = {};
function parts(date, zone) {
  const f = fmts[zone] || (fmts[zone] = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', weekday: 'short' }));
  const p = {}; for (const x of f.formatToParts(date)) p[x.type] = x.value;
  const y = +p.year, mo = +p.month, d = +p.day, h = +p.hour % 24, mi = +p.minute, s = +p.second;
  const offset = Math.round((Date.UTC(y, mo - 1, d, h, mi, s) - Math.floor(date.getTime() / 1000) * 1000) / 60000);
  return { y, mo, d, h, mi, s, wd: new Date(Date.UTC(y, mo - 1, d)).getUTCDay(), wdName: p.weekday, offset };
}
const canon = z => { try { return new Intl.DateTimeFormat('en-US', { timeZone: z }).resolvedOptions().timeZone; } catch { return z; } };
const pad = n => String(n).padStart(2, '0');
function utcLabel(min) { const a = Math.abs(min); return `UTC${min < 0 ? '-' : '+'}${pad(Math.floor(a / 60))}:${pad(a % 60)}`; }
function diffLabel(min) {
  if (!min) return '';
  const a = Math.abs(min), h = Math.floor(a / 60), m = a % 60;
  return `${min < 0 ? '-' : '+'}${h}h${m ? pad(m) : ''}`;
}
const el = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; return e; };

function build() {
  document.body.className = S.sky ? 'sky' : 'dark';
  hideTip(); row.textContent = ''; cells = [];
  const home = canon(Intl.DateTimeFormat().resolvedOptions().timeZone);
  let first = true;
  for (const c of S.cities) {
    try { new Intl.DateTimeFormat('en-US', { timeZone: c.zone }); } catch { continue; }
    if (!first) row.appendChild(el('sep')); first = false;
    const cell = el('cell'); if (canon(c.zone) === home) cell.classList.add('home');
    const head = el('head'), dot = el('dot'), name = el('name'), time = el('time'), sub = el('sub');
    name.textContent = c.name; head.append(dot, name); cell.append(head, time, sub); row.appendChild(cell);
    const x = { c, cell, dot, time, sub, tip: '' };
    cell.addEventListener('mouseenter', () => {
      clearTimeout(tipTimer);
      tipTimer = setTimeout(() => api.tipShow(x.tip, window.screenX + cell.getBoundingClientRect().left), 350);
    });
    cell.addEventListener('mouseleave', hideTip);
    cells.push(x);
  }
  update();
}

function update() {
  if (!S) return;
  const now = new Date();
  const local = parts(now, Intl.DateTimeFormat().resolvedOptions().timeZone);
  const colors = [];
  for (const x of cells) {
    const p = parts(now, x.c.zone), frac = p.h + p.mi / 60;
    let t;
    if (S.use24h) t = `${pad(p.h)}:${pad(p.mi)}${S.showSeconds ? ':' + pad(p.s) : ''}`;
    else t = `${p.h % 12 || 12}:${pad(p.mi)}${S.showSeconds ? ':' + pad(p.s) : ''} ${p.h < 12 ? 'AM' : 'PM'}`;
    x.time.textContent = t;

    const weekday = p.wd >= 1 && p.wd <= 5;
    x.dot.style.background = !weekday ? 'var(--off)' : frac >= 9 && frac < 18 ? 'var(--work)' :
      (frac >= 7 && frac < 21) ? 'var(--amber)' : 'var(--off)';

    const otherDay = p.y !== local.y || p.mo !== local.mo || p.d !== local.d;
    const diff = diffLabel(p.offset - local.offset);
    x.sub.textContent = '';
    const day = document.createElement('span'); day.textContent = p.wdName; if (otherDay) day.className = 'next';
    x.sub.appendChild(day);
    if (diff) x.sub.appendChild(document.createTextNode(' ' + diff));

    x.tip = `${new Intl.DateTimeFormat(undefined, { timeZone: x.c.zone, dateStyle: 'full' }).format(now)}\n` +
      `${utcLabel(p.offset)}  -  ${x.c.zone}` + (S.sky ? `\n${skyPhase(frac)}` : '');
    colors.push(skyColor(frac));
  }
  if (S.sky) paintSky(colors); else card.style.background = '';
  reportSize();
}

// Blend the city colours into one smooth bar, each colour centred on its city.
function paintSky(colors) {
  const box = card.getBoundingClientRect();
  if (!box.width) return;
  const stops = cells.map((x, i) => {
    const r = x.cell.getBoundingClientRect(), mid = r.left - box.left + r.width / 2;
    return `rgb(${colors[i].join(',')}) ${mid.toFixed(0)}px`;
  });
  card.style.background = stops.length > 1 ? `linear-gradient(to right, ${stops.join(', ')})` : `rgb(${colors[0].join(',')})`;
}

function reportSize() {
  const w = card.offsetWidth + 28, h = card.offsetHeight + 28;
  if (w !== lastW || h !== lastH) { lastW = w; lastH = h; api.resize(w, h); }
}

// Manual drag (so right-click keeps working on every OS).
let dragging = false;
document.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  hideTip(); dragging = true; document.body.setPointerCapture(e.pointerId); api.dragStart(e.screenX, e.screenY);
});
document.addEventListener('pointermove', e => { if (dragging) api.dragMove(e.screenX, e.screenY); });
document.addEventListener('pointerup', () => { if (dragging) { dragging = false; api.dragEnd(); } });
document.addEventListener('contextmenu', e => { e.preventDefault(); hideTip(); api.showMenu(); });

api.onSettings(s => { S = s; build(); });
api.getSettings().then(s => { S = s; build(); setInterval(update, 1000); });