const { app, BrowserWindow, Menu, ipcMain, screen, dialog } = require('electron');
const path = require('path');
const { CITY_CATALOG, DEFAULT_CITIES } = require('./src/cities');
const store = require('./src/settings');
const autostart = require('./src/autostart');
const wx = require('./src/weather');

if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }   // single instance
if (process.platform === 'linux') app.commandLine.appendSwitch('enable-transparent-visuals');

let S, win = null, dlg = null, busy = false, menuOpen = false, drag = null;
let tip = null, tipWanted = false, tipVisible = false, tipLeft = 0;
const WIN_FRAME = process.platform === 'win32' ? { thickFrame: false } : {};
const MIN_SCALE = 0.6, MAX_SCALE = 2.5;
let nat = { cw: 300, ch: 60 }, fitSize = null, rs = null, wxSig = null, weather = {};   // natural card size, resize drag, weather state
const PAD = 14; // transparent margin around the card (room for the shadow)

const save = () => store.save(S);
const push = () => { if (win && !win.isDestroyed()) win.webContents.send('settings:changed', S); maybeWeather(); };
function sendWeather() { if (win && !win.isDestroyed()) win.webContents.send('weather:update', weather); }
async function refreshWeather() { weather = { ...weather, ...(await wx.fetchAll(S, save)) }; sendWeather(); }
function maybeWeather() {   // fetch only when the Weather theme is on and the city list/theme changed
  const sig = S.theme === 'weather' ? S.cities.map(wx.keyOf).sort().join(';') : null;
  if (sig === wxSig) return;
  wxSig = sig;
  if (sig) refreshWeather();
}
function virtualBounds() {
  const d = screen.getAllDisplays();
  const l = Math.min(...d.map(x => x.bounds.x)), t = Math.min(...d.map(x => x.bounds.y));
  const r = Math.max(...d.map(x => x.bounds.x + x.bounds.width)), b = Math.max(...d.map(x => x.bounds.y + x.bounds.height));
  return { l, t, r, b };
}
function confirmOnScreen() {
  if (!win) return;
  const v = virtualBounds(), b = win.getBounds();
  const x = Math.min(Math.max(b.x, v.l - PAD), v.r - b.width + PAD);
  const y = Math.min(Math.max(b.y, v.t - PAD), v.b - b.height + PAD);
  if (x !== b.x || y !== b.y) win.setPosition(Math.round(x), Math.round(y));
}
function savePosition() { const [x, y] = win.getPosition(); S.left = x; S.top = y; save(); }
function defaultPosition() {
  const wa = screen.getPrimaryDisplay().workArea, b = win.getBounds();
  win.setPosition(wa.x + wa.width - b.width, wa.y);
}
function applyTopmost() {
  if (!win) return;
  win.setAlwaysOnTop(S.topmost, S.topmost ? 'screen-saver' : 'normal');
  win.setSkipTaskbar(S.topmost);
  if (process.platform === 'darwin') {
    win.setVisibleOnAllWorkspaces(S.topmost, { visibleOnFullScreen: S.topmost });
    app.dock.hide();
  }
}

function createWindow() {
  win = new BrowserWindow({
    width: 600, height: 100, show: false, frame: false, transparent: true, hasShadow: false,
    resizable: false, maximizable: false, minimizable: false, fullscreenable: false,
    backgroundColor: '#00000000', title: 'World Clock', ...WIN_FRAME,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true }
  });
  win.setMenu(null);
  applyTopmost();
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.on('closed', () => { win = null; });
}

// ---- IPC -------------------------------------------------------------
ipcMain.handle('settings:get', () => S);
ipcMain.handle('catalog:get', () => CITY_CATALOG);

// The renderer reports the card's natural size (cw, ch) and the size it actually occupies on screen (fw, fh).
ipcMain.on('window:resize', (_e, cw, ch, fw, fh) => { nat = { cw, ch }; fitSize = fw && fh ? { w: fw, h: fh } : null; if (!rs) applySize(); });
function applySize() {
  if (!win) return;
  const w = fitSize ? fitSize.w : Math.ceil(nat.cw * S.scale) + 2 * PAD;
  const h = fitSize ? fitSize.h : Math.ceil(nat.ch * S.scale) + 2 * PAD;
  const b = win.getBounds(), v = virtualBounds();
  const anchorRight = b.x + b.width / 2 > (v.l + v.r) / 2;   // grow/shrink towards the left on the right half
  const x = anchorRight ? b.x + b.width - w : b.x;
  const flip = process.platform !== 'win32';   // toggling resizable on Windows redraws a ghost title bar
  if (flip) win.setResizable(true);
  win.setBounds({ x, y: b.y, width: w, height: h });
  { const g = win.getBounds(); if (g.width !== w || g.height !== h) win.setSize(w, h); }   // some platforms ignore setBounds sizes
  if (flip) win.setResizable(false);
  if (S.left == null || S.top == null) defaultPosition();
  else if (!win.isVisible()) win.setPosition(S.left, S.top);
  confirmOnScreen();
  if (!win.isVisible()) win.show();
  savePosition();
}

ipcMain.handle('weather:get', () => weather);
ipcMain.on('app:quit', () => app.quit());

// Corner resize: scales the whole widget, keeping the opposite corner fixed.
ipcMain.on('rs:start', (_e, corner, sx, sy) => { hideTip(); if (win) rs = { corner, sx, sy, b: win.getBounds() }; });
ipcMain.on('rs:move', (_e, sx, sy) => {
  if (!rs || !win) return;
  const c = rs.corner, edge = c.length === 1, left = c.includes('l'), top = c.includes('t');
  const sX = (rs.b.width - 2 * PAD + (left ? -(sx - rs.sx) : sx - rs.sx)) / nat.cw;
  const sY = (rs.b.height - 2 * PAD + (top ? -(sy - rs.sy) : sy - rs.sy)) / nat.ch;
  const s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, edge ? sX : (sX + sY) / 2));   // left/right edges scale by width only
  const w = Math.ceil(nat.cw * s) + 2 * PAD, h = Math.ceil(nat.ch * s) + 2 * PAD;
  S.scale = s;
  const flip = process.platform !== 'win32';
  if (flip) win.setResizable(true);
  win.setBounds({ x: Math.round(left ? rs.b.x + rs.b.width - w : rs.b.x), y: Math.round(top ? rs.b.y + rs.b.height - h : rs.b.y), width: w, height: h });
  if (flip) win.setResizable(false);
  win.webContents.send('scale:changed', s);
});
ipcMain.on('rs:end', () => { if (!rs) return; rs = null; confirmOnScreen(); savePosition(); });

ipcMain.on('drag:start', (_e, sx, sy) => { hideTip(); const [x, y] = win.getPosition(); drag = { sx, sy, x, y }; });
ipcMain.on('drag:move', (_e, sx, sy) => { if (drag && win) win.setPosition(Math.round(drag.x + sx - drag.sx), Math.round(drag.y + sy - drag.sy)); });
ipcMain.on('drag:end', () => { if (!drag) return; drag = null; confirmOnScreen(); savePosition(); });

ipcMain.handle('city:add', (_e, city) => {
  const name = String(city && city.name || '').trim().slice(0, 24);
  if (!name) return { error: 'Please enter a name.' };
  if (!store.validZone(city.zone)) return { error: 'Unknown time zone.' };
  if (S.cities.some(c => c.name === name)) return { error: `'${name}' is already on the clock. Choose a different name.` };
  S.cities.push({ name, zone: city.zone });
  save(); push();
  if (dlg) dlg.close();
  return { ok: true };
});
ipcMain.on('dialog:cancel', () => { if (dlg) dlg.close(); });

// ---- Custom tooltip (a native one is drawn *behind* an always-on-top window) ----
function createTip() {
  tip = new BrowserWindow({
    width: 260, height: 90, show: false, frame: false, transparent: true, hasShadow: false,
    resizable: false, focusable: false, skipTaskbar: true, alwaysOnTop: true, fullscreenable: false,
    backgroundColor: '#00000000', ...WIN_FRAME,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, backgroundThrottling: false }
  });
  tip.setMenu(null);
  tip.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });   // follow you across macOS Spaces / full-screen apps
  if (process.platform === 'darwin') app.dock.hide();
  tip.setIgnoreMouseEvents(true);
  tip.loadFile(path.join(__dirname, 'renderer', 'tooltip.html'));
}
function hideTip() {
  tipWanted = false; tipVisible = false;
  if (tip && !tip.isDestroyed()) tip.hide();
}
ipcMain.on('tip:show', (_e, text, left) => {
  if (!tip || busy || menuOpen || drag) return;
  tipWanted = true; tipLeft = left;
  tip.webContents.send('tip:text', text);
});
ipcMain.on('tip:hide', hideTip);
ipcMain.on('tip:size', (_e, w, h) => {
  if (!tip || !win || !tipWanted) return;
  w = Math.ceil(w); h = Math.ceil(h);
  const wb = win.getBounds(), wa = screen.getDisplayMatching(wb).workArea;
  const x = Math.round(Math.min(Math.max(tipLeft - 8, wa.x), wa.x + wa.width - w));
  let y = wb.y + wb.height - PAD + 2;                          // just under the bar
  if (y + h > wa.y + wa.height) y = wb.y + PAD - h - 2;        // no room below: show above
  tip.setBounds({ x, y: Math.round(y), width: w, height: h });
  tip.setAlwaysOnTop(true, 'screen-saver');
  tip.showInactive();
  tipVisible = true;
});

// ---- City list edits -----------------------------------------------------
function moveCity(i, delta) {
  const j = i + delta;
  if (j < 0 || j >= S.cities.length) return;
  [S.cities[i], S.cities[j]] = [S.cities[j], S.cities[i]];
  save(); push();
}
async function ask(message) {
  busy = true;
  try {
    const r = await dialog.showMessageBox(win, { type: 'question', buttons: ['Yes', 'No'], defaultId: 1, cancelId: 1, title: 'World Clock', message });
    return r.response === 0;
  } finally { busy = false; }
}
async function removeCity(i) {
  if (S.cities.length <= 1) { busy = true; await dialog.showMessageBox(win, { type: 'info', title: 'World Clock', message: 'The clock needs at least one city.' }); busy = false; return; }
  if (!(await ask(`Remove ${S.cities[i].name} from the clock?`))) return;
  S.cities.splice(i, 1); save(); push();
}
async function resetCities() {
  if (!(await ask('Go back to the default cities (Tokyo, Hong Kong, Mumbai, London, New York, Chicago)?'))) return;
  S.cities = DEFAULT_CITIES.map(c => ({ ...c })); save(); push();
}
function showAddCity() {
  if (dlg) { dlg.focus(); return; }
  hideTip();
  busy = true;
  dlg = new BrowserWindow({
    width: 500, height: 560, title: 'World Clock - Add a city', resizable: false, minimizable: false,
    maximizable: false, alwaysOnTop: true, autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true }
  });
  dlg.setMenu(null);
  dlg.loadFile(path.join(__dirname, 'renderer', 'add-city.html'));
  dlg.on('closed', () => { dlg = null; busy = false; });
}

// ---- Right-click menu (rebuilt each time so the city list is current) ------
function toggle(label, key, after) {
  return { label, type: 'checkbox', checked: !!S[key], click: m => { S[key] = m.checked; save(); if (after) after(); push(); } };
}
ipcMain.on('menu:show', () => {
  hideTip();
  const n = S.cities.length;
  const menu = Menu.buildFromTemplate([
    { label: 'Add city...', click: showAddCity },
    { label: 'Move or remove a city', submenu: S.cities.map((c, i) => ({
        label: c.name,
        submenu: [
          { label: 'Move left', enabled: i > 0, click: () => moveCity(i, -1) },
          { label: 'Move right', enabled: i < n - 1, click: () => moveCity(i, 1) },
          { type: 'separator' },
          { label: 'Remove', click: () => removeCity(i) }
        ] })) },
    { label: 'Reset to default cities', click: resetCities },
    { type: 'separator' },
    { label: 'Theme', submenu: [['dark', 'Dark'], ['sky', 'Sky colours'], ['weather', 'Weather (live)']].map(([id, label]) =>
        ({ label, type: 'radio', checked: S.theme === id, click: () => { S.theme = id; save(); push(); } })) },
    toggle('Temperature in °F', 'fahrenheit'),
    toggle('Always on top', 'topmost', applyTopmost),
    toggle('24-hour clock', 'use24h'),
    toggle('Show seconds', 'showSeconds'),
    { label: 'Reset position', click: () => { defaultPosition(); savePosition(); } },
    { label: 'Reset size', click: () => { S.scale = 1; fitSize = null; save(); win.webContents.send('scale:changed', 1); applySize(); } },
    { label: 'Start at login', type: 'checkbox', checked: autostart.isEnabled(), click: m => autostart.set(m.checked) },
    { type: 'separator' },
    { label: 'Exit', click: () => app.quit() }
  ]);
  menuOpen = true;
  menu.popup({ window: win, callback: () => { menuOpen = false; } });
});

// ---- Lifecycle -------------------------------------------------------------
app.whenReady().then(() => {
  S = store.load(app.getPath('userData'), process.argv.includes('--reset'));
  if (process.platform === 'darwin') app.dock.hide();
  createWindow();
  createTip();
  maybeWeather();
  setInterval(() => { if (S.theme === 'weather') refreshWeather(); }, 15 * 60 * 1000);
  // Keep it on top: other apps / full-screen windows / screen switches can bury it.
  let ticks = 0;
  setInterval(() => {
    if (!win || busy || menuOpen || drag) return;
    ticks++;
    if (tipVisible && tip && !tip.isDestroyed()) { tip.moveTop(); return; }   // keep the tooltip above the bar
    if (S.topmost) {
      if (win.isMinimized()) win.restore();
      if (!win.isVisible()) win.showInactive();
      win.setAlwaysOnTop(true, 'screen-saver');
    }
    if (ticks % 8 === 0) confirmOnScreen();
  }, 2000);
  screen.on('display-metrics-changed', confirmOnScreen);
  screen.on('display-removed', confirmOnScreen);
  // Hover detection: DOM mouse events don't reach an inactive app on macOS, so poll the cursor instead.
  let lastHover = '';
  setInterval(() => {
    if (!win || win.isDestroyed() || !win.isVisible() || busy || menuOpen || drag || rs) return;
    const p = screen.getCursorScreenPoint(), b = win.getBounds();
    const inside = p.x >= b.x && p.x < b.x + b.width && p.y >= b.y && p.y < b.y + b.height;
    const key = inside ? `${p.x},${p.y}` : '';
    if (key === lastHover) return;
    lastHover = key;
    win.webContents.send('hover', inside ? { x: p.x - b.x, y: p.y - b.y, sx: b.x } : null);
  }, 100);
});
app.on('second-instance', () => { if (win) win.showInactive(); });
app.on('window-all-closed', () => app.quit());
app.on('before-quit', () => { if (S) save(); });