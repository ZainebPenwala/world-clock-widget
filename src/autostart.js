// Start-at-login on Windows, macOS and Linux (no admin rights needed).
const { app } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

function launch() {
  if (process.env.APPIMAGE) return { exe: process.env.APPIMAGE, args: [] };
  return app.isPackaged ? { exe: process.execPath, args: [] } : { exe: process.execPath, args: [app.getAppPath()] };
}
function linuxFile() {
  const base = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
  return path.join(base, 'autostart', 'world-clock.desktop');
}

function isEnabled() {
  if (process.platform === 'linux') return fs.existsSync(linuxFile());
  const { exe, args } = launch();
  return app.getLoginItemSettings({ path: exe, args }).openAtLogin;
}

function set(enabled) {
  const { exe, args } = launch();
  if (process.platform === 'linux') {
    const f = linuxFile();
    if (!enabled) { try { fs.unlinkSync(f); } catch {} return; }
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const cmd = [exe, ...args].map(a => `"${a}"`).join(' ');
    fs.writeFileSync(f, `[Desktop Entry]\nType=Application\nName=World Clock\nComment=World clock desktop widget\nExec=${cmd}\nX-GNOME-Autostart-enabled=true\nTerminal=false\n`);
    return;
  }
  app.setLoginItemSettings({ openAtLogin: enabled, path: exe, args });
}

module.exports = { isEnabled, set };
