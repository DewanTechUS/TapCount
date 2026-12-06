<div align="center">

<img src="www/icons/icon-192.png" width="96" height="96" alt="TapCount icon">

# TapCount

**A simple, fast tap counter for every device.**
Tap anywhere (or press a key) to count. Save your counts, back them up to your own cloud, and make it yours with 50 sounds and 10 themes.

[![Open TapCount](https://img.shields.io/badge/▶_Open_TapCount-Live_App-2fae66?style=for-the-badge)](https://dewantechus.github.io/TapCount/)
[![Download](https://img.shields.io/badge/Download-Windows_·_Mac_·_Linux-ffc83d?style=for-the-badge)](https://github.com/DewanTechUS/TapCount/releases/latest)

[![Test](https://github.com/DewanTechUS/TapCount/actions/workflows/test.yml/badge.svg)](https://github.com/DewanTechUS/TapCount/actions/workflows/test.yml)
[![Deploy website](https://github.com/DewanTechUS/TapCount/actions/workflows/deploy-website.yml/badge.svg)](https://github.com/DewanTechUS/TapCount/actions/workflows/deploy-website.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-5fd38d.svg)](LICENSE)

<img src="docs/images/1-counter.png" width="210" alt="TapCount counter screen">
<img src="docs/images/2-history.png" width="210" alt="Counting history with cloud backup">
<img src="docs/images/3-themes.png" width="210" alt="Ten color themes">
<img src="docs/images/4-light-theme.png" width="210" alt="Light theme with a large count">

</div>

---

## Features

- **Tap anywhere to count.** Instant response: a big 3D button visibly presses down on every tap, with a pulse and a "+1".
- **Counting history.** Save any count with an optional name (for example "Push-ups"), or choose **Save & reset**.
- **Back up to your own cloud.** Send your history to Google Drive, iCloud Drive, OneDrive, Dropbox or email, restore it on any device, or export a CSV for spreadsheets.
- **50 tap sounds** in 10 groups (ticks, taps, clicks, pops, beeps, wood, bells, drums, digital, musical), with volume control.
- **Vibration** on or off, with native haptics on iPhone and Android.
- **10 themes** in warm color mixes: Orchard, Sunrise, Mango, Watermelon, Lime, Ember, Meadow, Honey, Charcoal and Lagoon.
- **Keyboard and input devices.** Choose any key to count (Space by default). Works with foot pedals, presenter clickers and macro pads.
- **Undo** (button or Backspace) and **Reset** with confirmation.
- **Private by design.** No account, no ads, no tracking. Everything stays on your device unless you choose to back it up.
- **Works offline** and installs like an app.

## Get TapCount

| Platform | How |
|---|---|
| **Any browser** | Open **[dewantechus.github.io/TapCount](https://dewantechus.github.io/TapCount/)** |
| **iPhone / iPad** | Open the link in Safari → **Share → Add to Home Screen** (App Store version coming soon) |
| **Android** | Open the link in Chrome → **Install app** (Google Play version coming soon) |
| **Windows** | [Download](https://github.com/DewanTechUS/TapCount/releases/latest) `TapCount-Setup-<version>.exe` (or the portable `.exe`) |
| **macOS** | [Download](https://github.com/DewanTechUS/TapCount/releases/latest) `TapCount-<version>-mac.dmg` (Apple silicon and Intel) |
| **Linux** | [Download](https://github.com/DewanTechUS/TapCount/releases/latest) the `.AppImage` or `.deb` |

## Keyboard shortcuts

| Key | Action |
|---|---|
| **Space** (changeable in Settings) | Count a tap |
| **Backspace** | Undo the last tap |
| **Esc** | Close a panel or dialog |

## Privacy

TapCount collects no data. Your count, settings and history are stored only on your device.
Backups are files that **you** choose where to save. TapCount never uploads anything.
Read the full [privacy policy](PRIVACY.md).

---

## For developers

TapCount is written in plain HTML, CSS and JavaScript, with no framework and no build step.
The same `www/` folder runs on every platform:

| Platform | Technology |
|---|---|
| Website / PWA | GitHub Pages + service worker |
| Android and iOS | [Capacitor](https://capacitorjs.com) |
| Windows, macOS, Linux | [Electron](https://www.electronjs.org) |

```bash
git clone https://github.com/DewanTechUS/TapCount.git
cd TapCount
npm install
npm start        # http://localhost:8080
npm test         # end-to-end tests in a headless browser
```

Requires **Node.js 24 or newer**.

### Documentation

| Guide | Contents |
|---|---|
| [Getting started](docs/GETTING-STARTED.md) | Set up a computer from scratch, run, change and publish |
| [Architecture](docs/ARCHITECTURE.md) | How the code works: files, state, taps, sounds, themes, history |
| [Customizing](docs/CUSTOMIZING.md) | Add themes and sounds, change the icon, name and defaults |
| [Releasing](docs/RELEASING.md) | Versioning, website, desktop, Google Play and App Store |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Known problems and fixes |
| [Project status](docs/PROJECT-STATUS.md) | What's done and what's next |
| [Changelog](CHANGELOG.md) | Changes in each version |

## Developer

**Dewan Mahmud**, Full-Stack Software Engineer

[Website](https://dewanmahmud.com) · [GitHub](https://github.com/DewanTechUS) · [LinkedIn](https://www.linkedin.com/in/dewan-mahmud-a579a0265/)

Found a bug or have an idea? [Open an issue](https://github.com/DewanTechUS/TapCount/issues).

## License

[MIT](LICENSE) © 2026 Dewan Mahmud. The bundled Nunito font is licensed under the [SIL Open Font License](www/fonts/OFL.txt).
