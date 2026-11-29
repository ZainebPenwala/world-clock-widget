<h1 align="center">🌍 World Clock Widget</h1>

<p align="center">
  A slim, always-on-top desktop bar that shows the current time in the cities your team works in,<br>
  with live weather scenes behind each city.<br>
  Works on <b>Windows, macOS and Linux</b>. Free, open source, no account, no tracking.<br>
  <sub>The clock works offline; the default Weather theme needs an internet connection (<a href="#internet-access-and-privacy">details</a>).</sub>
</p>

<p align="center">
  <a href="https://github.com/ZainebPenwala/world-clock-widget/releases/latest">Download</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://zainebpenwala.github.io/world-clock-widget/demo.html">Live demo</a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="#install">Install guide</a>
</p>

<p align="center">
  <img src="docs/ss_1.png" alt="World Clock widget showing several cities with live weather scenes" width="48%">
  &nbsp;
  <img src="docs/ss_2.png" alt="World Clock widget screenshot" width="48%">
</p>

---

**Jump to:** [Install](#install) · [Run from source](#run-from-source-developers) · [Using the widget](#using-the-widget) · [Themes](#themes-and-weather) · [Privacy](#internet-access-and-privacy) · [Troubleshooting](#troubleshooting)

## Features

- Any number of cities side by side (defaults: Tokyo, Hong Kong, Mumbai, London, New York, Chicago)
- Searchable **Add city** dialog covering every IANA time zone (`sing`, `sydney`, `india`, `UTC+8`...)
- Three themes: **Weather** (default), **Sky colours** and **Dark**
- Live weather scenes with an icon and temperature (°C or °F)
- Hover tooltip with the full date, UTC offset, time of day and weather
- Drag to move, drag a corner or side to resize, **×** button to close; position and size are remembered
- Always on top (optional), 12/24-hour clock, optional seconds, start at login
- Daylight saving handled automatically

### How to read the bar

- **Status dot:** 🟢 working hours (Mon-Fri 09-18), 🟠 early/late (07-09, 18-21), ⚪ night or weekend
- **Outlined city:** the one in your own time zone
- **Highlighted day name:** that city is on a different day from you
- **`+9h` / `-5h30`:** how far ahead of or behind you that city is

## Install

### Download

Go to the [**Releases**](../../releases/latest) page and download the file for your system:

| OS | File | How to install |
|----|------|----------------|
| Windows | `World Clock Setup x.y.z.exe` (installer) or `World Clock x.y.z.exe` (portable) | Double-click. If SmartScreen warns, see [Windows first launch](#windows-first-launch). |
| macOS | `World Clock-x.y.z-arm64.dmg` (Apple Silicon: M1, M2, M3, M4...) or `World Clock-x.y.z.dmg` (Intel) | Open the dmg and drag **World Clock** to **Applications**, then follow [macOS first launch](#macos-first-launch). |
| Linux (AppImage) | `World Clock-x.y.z.AppImage` | Works on any distro. Make it executable and run it: see [Linux first launch](#linux-first-launch). |
| Linux (Debian/Ubuntu) | `world-clock-widget_x.y.z_amd64.deb` | Install with `apt`, then open it from your Applications menu: see [Linux first launch](#linux-first-launch). |

Once it is running, right-click the bar and tick **Start at login** if you want it every time.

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

The app isn't code-signed, so if Windows SmartScreen shows "Windows protected your PC", click **More info → Run anyway**.

### Linux first launch

Replace `x.y.z` with the version you downloaded.

**AppImage (any distro):**

```bash
cd ~/Downloads
chmod +x "World Clock-x.y.z.AppImage"
./"World Clock-x.y.z.AppImage"
```

If it doesn't start on Ubuntu 22.04 or later, install the missing library with `sudo apt install libfuse2`.

**Debian / Ubuntu (.deb):**

```bash
cd ~/Downloads
sudo apt install ./world-clock-widget_x.y.z_amd64.deb
```

Then launch **World Clock** from your Applications menu.

### Updates

New versions are published on the [Releases page](https://github.com/ZainebPenwala/world-clock-widget/releases).
To get notified when a release is published, click **Watch** at the top of this repository, choose **Custom**, then enable **Releases**.

The widget doesn't update itself. To update, download the new version and install it over the old one; your cities, theme, position and size are kept.

## Run from source (developers)

Requires [Node.js](https://nodejs.org) 18 or newer and git.

```bash
git clone https://github.com/ZainebPenwala/world-clock-widget.git
cd world-clock-widget
npm install
npm start
```

Installing Node.js first:

- **Windows:** download it from nodejs.org, or run `winget install OpenJS.NodeJS.LTS`, then use **PowerShell** or **Command Prompt**.
- **macOS:** `brew install node` (or the installer from nodejs.org), then use **Terminal**.
- **Linux:** distro packages are often too old, so use [nvm](https://github.com/nvm-sh/nvm):
  ```bash
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
  # reopen the terminal, then:
  nvm install --lts
  ```

To build your own installer:

```bash
npm run dist
```
The result appears in `dist/` for the OS you build on (Windows: `.exe`, macOS: `.dmg`, Linux: `.AppImage` and `.deb`).

## Using the widget

| Action | How |
|--------|-----|
| Move it | Drag it anywhere |
| Resize it | Drag any corner (or the left/right edge); the whole widget scales. Corner marks appear when you hover it |
| Reset the size | Right-click → **Reset size** |
| Open the menu | Right-click |
| Add a city | Right-click → **Add city...**, search, pick, optionally rename, Enter |
| Reorder / remove | Right-click → **Move or remove a city** |
| Back to default cities | Right-click → **Reset to default cities** |
| Change the theme | Right-click → **Theme** → **Dark**, **Sky colours** or **Weather (live)** |
| Switch °C / °F | Right-click → **Temperature in °F** |
| Keep it above other windows | Right-click → **Always on top** |
| 12/24-hour clock, seconds | Right-click → **24-hour clock**, **Show seconds** |
| Fix a lost position | Right-click → **Reset position** (puts it top-right) |
| Start with your computer | Right-click → **Start at login** |
| Quit | Click the **×** in the top-right corner, or right-click → **Exit** |

## Themes and weather

| Theme | What you get | Internet needed? |
|-------|--------------|------------------|
| **Weather** (default) | Sky colours by local time **plus** a live animated scene per city and a weather icon with temperature | Yes, for weather data |
| **Sky colours** | Each city tinted by its local time of day (night navy, dawn violet, sunrise orange, daytime blue, golden hour, sunset red, dusk purple), blended into one bar | No |
| **Dark** | Plain charcoal bar | No |

Weather scenes:

| Condition | Scene |
|-----------|-------|
| Clear day | Bright glowing sun with slowly rotating rays |
| Clear night | Moon and twinkling stars |
| Partly cloudy | Dimmer sun with drifting clouds |
| Cloudy | Grey overcast with drifting clouds |
| Rain / drizzle | Falling raindrops under dark clouds |
| Snow | Falling snowflakes |
| Thunderstorm | Heavy rain, dark clouds and lightning flashes |
| Fog | Soft drifting fog bands |

## Internet access and privacy

The clock itself works fully offline. Only the Weather theme uses the internet:

- **What it does:** it asks the free [Open-Meteo](https://open-meteo.com) service (no account or API key) for each city's location and current weather, and refreshes every 15 minutes.
- **What is sent:** the city names and their coordinates. Nothing else about you or your computer is sent, but, like any web request, the service can see your IP address.
- **What is stored:** looked-up coordinates are cached in your local `settings.json` so cities aren't searched again.
- **Offline or blocked network (e.g. a firewall or corporate VDI):** the clock keeps working normally; the weather icons and scenes simply don't appear. Switch to **Sky colours** or **Dark** for a fully offline widget that makes no network requests at all.
- **City names matter:** weather is looked up by the name shown on the clock. If you rename a city to something that isn't a real place (e.g. "HQ"), the app falls back to the time zone's city; if that fails, that city shows no weather.

Weather data by [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0).

## Customise

- **Default cities:** edit `DEFAULT_CITIES` in `src/cities.js` (IANA ids such as `Asia/Kolkata`), then run `npm run start:reset`.
- **Default theme:** change `theme` in `src/settings.js` (`'weather'`, `'sky'` or `'dark'`).
- **Working hours / colours:** dot logic is in `update()` in `renderer/clock.js`; colours and weather animations are in `renderer/clock.css`.
- **Settings file** (delete it to forget everything, or start with `--reset`):
  - Windows: `%APPDATA%\world-clock-widget\settings.json`
  - macOS: `~/Library/Application Support/world-clock-widget/settings.json`
  - Linux: `~/.config/world-clock-widget/settings.json`

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Won't open after install (macOS "damaged", Windows SmartScreen, Linux AppImage) | See [macOS](#macos-first-launch), [Windows](#windows-first-launch) or [Linux](#linux-first-launch) first launch. |
| Nothing appears | Run `npm run start:reset`; check it isn't already running (only one instance is allowed). |
| No weather icons or scenes | You're offline, the network blocks `open-meteo.com`, or the city name isn't a real place. Check your connection, or rename the city to a real name. Switch to **Sky colours** to hide the gap. |
| Weather looks stale | It refreshes every 15 minutes; switch the theme away and back to refresh immediately. |
| Resize arrows don't show | The widget still resizes: drag the highlighted corner marks. (macOS only updates the cursor for the active app.) |
| Widget is too big/small or looks clipped | Right-click → **Reset size**. |
| No Dock icon on macOS | Intentional; use the **×** button or right-click → **Exit**. |
| Linux: black/opaque background | Needs a compositing window manager; try `--disable-gpu`. |
| Linux Wayland: can't drag/resize / position not remembered | Run with `--ozone-platform=x11`, or use an X11 session. |
| Linux: sandbox error | Run with `--no-sandbox` (from source: `npx electron . --no-sandbox`). |

## Uninstall

Untick **Start at login**, click **×** (or **Exit**), then remove the app (Windows: Apps & features; macOS: drag to Trash; Linux: `sudo apt remove world-clock-widget` or delete the AppImage). Delete the settings folder listed under [Customise](#customise) to remove saved preferences.

## Contributing

Issues and pull requests are welcome. Ideas: custom icon, tray icon, per-city working hours, more themes, vertical layout, weather for custom locations.

```bash
git checkout -b my-feature
npm start        # try your change
git commit -am "Describe the change"
git push origin my-feature   # then open a Pull Request
```

## Project layout

```
main.js        window, menu, always-on-top, drag, resize, settings, IPC
preload.js     safe bridge between UI and main process
src/           cities list, settings storage, weather lookup (Open-Meteo), start-at-login per OS
renderer/      the clock bar, weather scenes, tooltip and the Add-city dialog
.github/       CI workflow that builds installers for all three OSes
```

## License

[MIT](LICENSE) - free to use, modify and share. Weather data by [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0).