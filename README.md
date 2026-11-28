# 🌍 World Clock Widget

A slim, always-on-top desktop bar that shows the current time in the cities your team works in.
Works on **Windows, macOS and Linux**. Free, open source, no account, no tracking, no network access.

## Demo

[▶ Open the demo full size](https://raw.githubusercontent.com/ZainebPenwala/world-clock-widget/main/docs/demo.gif)


![World Clock screenshot](docs/screenshot.png)

## Features

- Shows any number of cities side by side (defaults: Tokyo, Hong Kong, Mumbai, London, New York, Chicago)
- Searchable **Add city** dialog covering every IANA time zone (`sing`, `sydney`, `india`, `UTC+8`...)
- **Sky colours**: each city is tinted by its local time of day and blended into one bar
- Status dot per city: 🟢 working hours (Mon-Fri 09-18), 🟠 early/late (07-09, 18-21), ⚪ night or weekend
- Highlights the city in your own time zone and any city that's on a different day
- Custom hover tooltip with full date, UTC offset and time of day that always appears above other windows
- Shows `+9h` style offsets relative to you; hover a city for its full date and UTC offset
- Drag anywhere, position remembered, stays on screen, always on top (optional)
- 12/24-hour clock, optional seconds, start at login
- Daylight saving handled automatically

## Download (easiest)

Go to the [**Releases**](../../releases/latest) page and download the file for your system:

| OS | File | How to install |
|----|------|----------------|
| Windows | `World Clock Setup x.y.z.exe` (installer) or `World Clock x.y.z.exe` (portable) | Double-click. If SmartScreen warns, click **More info → Run anyway** (the app isn't code-signed). |
| macOS | `World Clock-x.y.z-arm64.dmg` (Apple Silicon: M1, M2, M3, M4...) or `World Clock-x.y.z.dmg` (Intel) | Open the dmg, drag **World Clock** to **Applications**, then follow [**macOS first launch**](#macos-first-launch) below. |
| Linux (any) | `World Clock-x.y.z.AppImage` | Download it, then open Terminal and run `cd ~/Downloads`, `chmod +x "World Clock-x.y.z.AppImage"`, and `./"World Clock-x.y.z.AppImage"` (replace `x.y.z` with the downloaded version). |
| Linux (Debian/Ubuntu) | `world-clock-widget_x.y.z_amd64.deb` | In Terminal, go to Downloads and run `sudo apt install ./world-clock-widget_x.y.z_amd64.deb` (replace `x.y.z` with the downloaded version). Then launch **World Clock** from your Applications menu. |

Then right-click the bar and tick **Start at login** if you want it every time.

### macOS first launch

The app is open source but not signed with a paid Apple Developer certificate, so macOS may say
**"World Clock is damaged and can't be opened"**. The app is fine: macOS just blocks unsigned downloads.
Fix it once, in Terminal:

```bash
xattr -cr "/Applications/World Clock.app"
```

Then open World Clock normally. (You can also try **System Settings → Privacy & Security → Open Anyway**.)
You only need to do this once per download.

### Windows first launch

If Windows SmartScreen shows "Windows protected your PC", click **More info → Run anyway**.

## Run from source

Requires [Node.js](https://nodejs.org) 18 or newer and git.

```bash
git clone https://github.com/ZainebPenwala/world-clock-widget.git
cd world-clock-widget
npm install
npm start
```

### Windows
Install Node.js from nodejs.org (or `winget install OpenJS.NodeJS.LTS`), open **PowerShell** or **Command Prompt**, then run the commands above.

### macOS
`brew install node` (or the installer from nodejs.org), open **Terminal**, then run the commands above.

### Linux
Install Node 18+ (the version in older distro repos is often too old; use [nvm](https://github.com/nvm-sh/nvm) or NodeSource):
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
# reopen the terminal, then:
nvm install --lts
```
Then run the commands above. If Electron complains about the sandbox, use `npx electron . --no-sandbox`.

## Build your own installer

```bash
npm run dist
```
The result appears in `dist/` for the OS you build on (build on Windows for `.exe`, on macOS for `.dmg`, on Linux for `.AppImage`/`.deb`).

## Using the widget

| Action | How |
|--------|-----|
| Move it | Drag it anywhere |
| Open the menu | Right-click |
| Add a city | Right-click → **Add city...**, search, pick, optionally rename, Enter |
| Reorder / remove | Right-click → **Move or remove a city** |
| Back to defaults | Right-click → **Reset to default cities** |
| Toggle looks and behaviour | **Sky colours**, **Always on top**, **24-hour clock**, **Show seconds** |
| Fix a lost position | **Reset position** (puts it top-right) |
| Start with your computer | **Start at login** |
| Quit | **Exit** |

## Customise

- **Default cities:** edit `DEFAULT_CITIES` in `src/cities.js` (IANA ids such as `Asia/Kolkata`), then run `npm run start:reset`.
- **Working hours / colours:** dot logic is in `update()` in `renderer/clock.js`; colours are in `renderer/clock.css`.
- **Settings file** (delete it to forget everything, or start with `--reset`):
  - Windows: `%APPDATA%\world-clock-widget\settings.json`
  - macOS: `~/Library/Application Support/world-clock-widget/settings.json`
  - Linux: `~/.config/world-clock-widget/settings.json`

## Updates

New versions are published on the [Releases page](https://github.com/ZainebPenwala/world-clock-widget/releases). To get notified when a release is published, click **Watch** at the top of this repository, choose **Custom**, then enable **Releases**.

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Nothing appears | Run `npm run start:reset`; check it isn't already running (only one instance is allowed). |
| macOS: "World Clock is damaged and can't be opened" | Run `xattr -cr "/Applications/World Clock.app"` in Terminal, then open it again (see [macOS first launch](#macos-first-launch)). |
| Windows SmartScreen warning | **More info → Run anyway** (unsigned build). |
| Linux: black/opaque background | Needs a compositing window manager; try `--disable-gpu`. |
| Linux Wayland: can't drag / position not remembered | Run with `--ozone-platform=x11`, or use an X11 session. |
| Linux: sandbox error | Run with `--no-sandbox`. |
| Linux AppImage won't start | `chmod +x` it; install `libfuse2` on Ubuntu 22.04+. |
| No Dock icon on macOS | Intentional; use right-click → **Exit**. |

## Uninstall

Untick **Start at login**, **Exit**, then remove the app (Windows: Apps & features; macOS: drag to Trash; Linux: `sudo apt remove world-clock-widget` or delete the AppImage). Delete the settings folder above to remove saved preferences.

## Contributing

Issues and pull requests are welcome. Ideas: custom icon, tray icon, per-city working hours, themes, vertical layout.

```bash
git checkout -b my-feature
npm start        # try your change
git commit -am "Describe the change"
git push origin my-feature   # then open a Pull Request
```

## Project layout

```
main.js        window, menu, always-on-top, drag, settings, IPC
preload.js     safe bridge between UI and main process
src/           cities list, settings storage, start-at-login per OS
renderer/      the clock bar and the Add-city dialog
.github/       CI workflow that builds installers for all three OSes
```

## License

[MIT](LICENSE) - free to use, modify and share.
