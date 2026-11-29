const api = window.worldClock;
const card = document.getElementById('card'), row = document.getElementById('row');
let S = null, cells = [], lastSig = '', resizing = false, tipTimer = null, W = {};
let hoverCell = null;
function hideTip() { clearTimeout(tipTimer); hoverCell = null; api.tipHide(); }

// ---- Sky colour by local hour: night, dawn, sunrise, morning, noon, golden hour, sunset, dusk ----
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

// ---- Time-zone maths with Intl (DST handled by the platform) ----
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

// ---- Weather theme ----
const wkey = c => `${c.zone}|${c.name}`;
function condition(code) {   // WMO weather code -> scene
  if (code <= 1) return 'clear';
  if (code === 2) return 'partly';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  return 'rain';
}
const WX_NAME = { clear: 'Clear', partly: 'Partly cloudy', cloudy: 'Cloudy', fog: 'Fog', rain: 'Rain', snow: 'Snow', storm: 'Thunderstorm' };
const icon = (cond, day) => ({ clear: day ? '☀️' : '🌙', partly: day ? '⛅' : '☁️', cloudy: '☁️', fog: '🌫️', rain: '🌧️', snow: '❄️', storm: '⛈️' })[cond];
const tempText = t => `${Math.round(S.fahrenheit ? t * 9 / 5 + 32 : t)}°`;
const rnd = (a, b) => a + Math.random() * (b - a);
function mk(parent, cls, css) { const e = el(cls); if (css) Object.assign(e.style, css); parent.appendChild(e); return e; }

// Rebuilds a city's animated scene only when its weather changes.
function renderFx(x) {
  const w = S.theme === 'weather' ? W[wkey(x.c)] : null;
  const cond = w ? condition(w.code) : '', day = w ? w.day : true;
  const sig = w ? cond + day : '';
  if (x.fxSig === sig) return;
  x.fxSig = sig; x.fx.textContent = '';
  x.fx.className = 'fx' + (w ? ` ${cond} ${day ? 'day' : 'night'}` : '');
  if (!w) return;
  const f = x.fx;
  if (cond === 'clear' || cond === 'partly') {
    if (day) { const sun = mk(f, 'sun'); mk(sun, 'rays'); }
    else { mk(f, 'moon'); for (let i = 0; i < 6; i++) mk(f, 'star', { left: rnd(4, 96) + '%', top: rnd(6, 70) + '%', animationDelay: rnd(0, 2.4) + 's' }); }
  }
  const clouds = { partly: 2, cloudy: 3, rain: 2, storm: 3, snow: 2 }[cond] || 0;
  for (let i = 0; i < clouds; i++) mk(f, 'cloud', { top: rnd(2, 26) + 'px', width: rnd(34, 54) + 'px', animationDuration: rnd(14, 26) + 's', animationDelay: -rnd(0, 20) + 's' });
  if (cond === 'rain' || cond === 'storm') for (let i = 0; i < 16; i++) mk(f, 'drop', { left: rnd(0, 100) + '%', height: rnd(8, 14) + 'px', animationDuration: rnd(.55, .95) + 's', animationDelay: -rnd(0, 1) + 's' });
  if (cond === 'storm') mk(f, 'flash', { animationDelay: -rnd(0, 6) + 's' });
  if (cond === 'snow') for (let i = 0; i < 14; i++) { const s = rnd(2.5, 5) + 'px'; mk(f, 'flake', { left: rnd(0, 100) + '%', width: s, height: s, animationDuration: rnd(3, 5.5) + 's', animationDelay: -rnd(0, 5) + 's' }); }
  if (cond === 'fog') [18, 44, 70].forEach((t, i) => mk(f, 'fogb', { top: t + '%', animationDelay: -i * 3 + 's' }));
}

function applyScale(s) { card.style.setProperty('--s', s); if (!resizing) requestAnimationFrame(() => reportSize(true)); }

function build() {
  hideTip(); row.textContent = ''; cells = [];
  document.body.className = S.theme === 'dark' ? 'dark' : S.theme === 'weather' ? 'sky weather' : 'sky';
  applyScale(S.scale || 1);
  const home = canon(Intl.DateTimeFormat().resolvedOptions().timeZone);
  let first = true;
  for (const c of S.cities) {
    try { new Intl.DateTimeFormat('en-US', { timeZone: c.zone }); } catch { continue; }
    if (!first) row.appendChild(el('sep')); first = false;
    const cell = el('cell'); if (canon(c.zone) === home) cell.classList.add('home');
    const fx = el('fx'), head = el('head'), dot = el('dot'), name = el('name'), wxs = el('wx', 'span'), time = el('time'), sub = el('sub');
    name.textContent = c.name; head.append(dot, name, wxs); cell.append(fx, head, time, sub); row.appendChild(cell);
    const x = { c, cell, dot, time, sub, fx, wx: wxs, tip: '', fxSig: null };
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
    if (S.use24h) x.time.textContent = `${pad(p.h)}:${pad(p.mi)}${S.showSeconds ? ':' + pad(p.s) : ''}`;
    else x.time.textContent = `${p.h % 12 || 12}:${pad(p.mi)}${S.showSeconds ? ':' + pad(p.s) : ''} ${p.h < 12 ? 'AM' : 'PM'}`;

    const weekday = p.wd >= 1 && p.wd <= 5;
    x.dot.style.background = !weekday ? 'var(--off)' : frac >= 9 && frac < 18 ? 'var(--work)' :
      (frac >= 7 && frac < 21) ? 'var(--amber)' : 'var(--off)';

    const otherDay = p.y !== local.y || p.mo !== local.mo || p.d !== local.d;
    const diff = diffLabel(p.offset - local.offset);
    x.sub.textContent = '';
    const day = document.createElement('span'); day.textContent = p.wdName; if (otherDay) day.className = 'next';
    x.sub.appendChild(day);
    if (diff) x.sub.appendChild(document.createTextNode(' ' + diff));

    const w = S.theme === 'weather' ? W[wkey(x.c)] : null, cond = w ? condition(w.code) : '';
    x.wx.textContent = w ? `${icon(cond, w.day)} ${tempText(w.temp)}` : '';
    x.tip = `${new Intl.DateTimeFormat(undefined, { timeZone: x.c.zone, dateStyle: 'full' }).format(now)}\n` +
      `${utcLabel(p.offset)}  -  ${x.c.zone}` + (S.theme !== 'dark' ? `\n${skyPhase(frac)}` : '') +
      (w ? `\n${WX_NAME[cond]}, ${tempText(w.temp)}` : '');
    renderFx(x);
    colors.push(skyColor(frac));
  }
  if (S.theme !== 'dark') paintSky(colors); else card.style.background = '';
  reportSize();
}

// Blend the city colours into one smooth bar, each colour centred on its city (layout px, unaffected by scale).
function paintSky(colors) {
  if (!card.offsetWidth) return;
  const stops = cells.map((x, i) => `rgb(${colors[i].join(',')}) ${(row.offsetLeft + x.cell.offsetLeft + x.cell.offsetWidth / 2).toFixed(0)}px`);
  card.style.background = stops.length > 1 ? `linear-gradient(to right, ${stops.join(', ')})` : `rgb(${colors[0].join(',')})`;
}

// Tell the main process the card's natural size AND the space it really occupies (measured, so the window never clips it).
function reportSize(force) {
  window.scrollTo(0, 0);
  const r = card.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
  const fw = Math.ceil(r.right + 14), fh = Math.ceil(r.bottom + 14);
  const sig = `${w}x${h}@${fw}x${fh}`;
  if (force || sig !== lastSig) { lastSig = sig; api.resize(w, h, fw, fh); }
}

// ---- Drag (manual, so right-click keeps working on every OS) ----
let dragging = false;
document.addEventListener('pointerdown', e => {
  if (e.button !== 0 || e.target.closest('.grip, #close')) return;
  hideTip(); dragging = true; document.body.setPointerCapture(e.pointerId); api.dragStart(e.screenX, e.screenY);
});
document.addEventListener('pointermove', e => { if (dragging) api.dragMove(e.screenX, e.screenY); });
document.addEventListener('pointerup', () => { if (dragging) { dragging = false; api.dragEnd(); } });
document.addEventListener('contextmenu', e => { e.preventDefault(); hideTip(); api.showMenu(); });

// ---- Close button and corner resize grips ----
document.getElementById('close').addEventListener('click', () => api.quit());
for (const g of document.querySelectorAll('.grip')) {
  let on = false;
  g.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.stopPropagation(); hideTip(); on = true; resizing = true; g.setPointerCapture(e.pointerId);
    api.resizeStart(g.dataset.c, e.screenX, e.screenY);
  });
  g.addEventListener('pointermove', e => { if (on) api.resizeMove(e.screenX, e.screenY); });
  g.addEventListener('pointerup', () => { if (on) { on = false; resizing = false; api.resizeEnd(); requestAnimationFrame(() => reportSize(true)); } });
}

api.onScale(applyScale);
// Hover comes from the main process (cursor position), so it works even when another app is active.
api.onHover(pt => {
  let x = null;
  if (pt) { const e = document.elementFromPoint(pt.x, pt.y), c = e && e.closest('.cell'); x = c ? cells.find(k => k.cell === c) : null; }
  if (x === hoverCell) return;
  hoverCell = x; clearTimeout(tipTimer);
  if (!x) { api.tipHide(); return; }
  tipTimer = setTimeout(() => api.tipShow(x.tip, pt.sx + x.cell.getBoundingClientRect().left), 350);
});
api.onWeather(w => { W = w; update(); });
api.onSettings(s => { S = s; build(); });
api.getSettings().then(s => { S = s; build(); setInterval(update, 1000); });
api.getWeather().then(w => { W = w || {}; update(); });