# How TapCount Works

This guide explains how the pieces fit together, so you can change things with confidence.

---

## The big picture

```
                 ┌──────────────────────────────┐
                 │   www/   (the actual app)    │
                 │   HTML + CSS + JavaScript    │
                 └──────────────┬───────────────┘
        ┌───────────────┬───────┴────────┬──────────────────┐
        ▼               ▼                ▼                  ▼
   GitHub Pages     Electron         Capacitor          Capacitor
   (website/PWA)   (Win/Mac/Linux)   (Android)          (iPhone/iPad)
   .github/        electron/         android/           ios/
   workflows/      main.js
```

Every platform shows **the same `www/` folder**. A bug fix or new feature in `www/`
reaches every platform. The wrappers (`electron/`, `android/`, `ios/`) only add a
native window or app shell around it.

---

## Files in `www/` and their jobs

Scripts load in this order (see the bottom of `index.html`). Each file creates **one
global object**, and `app.js` (loaded last) uses them all.

| File | Global object | Job |
|------|---------------|-----|
| `js/storage.js` | `AppStorage` | Load/save the state in `localStorage` |
| `js/themes.js` | `ThemeManager` | List of 10 themes; `applyTheme()` sets CSS variables |
| `js/sounds.js` | `SoundLibrary` | 50 sound recipes + Web Audio engine; `play(id)` |
| `js/haptics.js` | `HapticFeedback` | `tap()` / `warning()` vibration; picks native or browser API |
| `js/keybinding.js` | `KeyBinding` | Matching key events to the tap key; friendly key names |
| `js/app.js` | _(none)_ | Controller: wires the screen to everything above |
| `css/styles.css` | | All visual styling |
| `index.html` | | Page structure: main screen, settings sheet, reset dialog |
| `sw.js` | | Service worker: offline caching for the website |
| `manifest.webmanifest` | | Makes the website installable (name, icons, colors) |

**Why globals instead of `import`/`export`?** The desktop app opens `index.html`
from disk (`file://`), where ES modules are unreliable. Plain scripts work everywhere
with no build step. Each module is wrapped in `(() => { ... })()` so only its public
object leaks out.

---

## The state

Everything the app remembers is one object, saved under the key `tapcount:v1`:

```js
{
  count: 0,                 // current number of taps
  themeId: 'midnight',      // one of ThemeManager.THEMES[].id
  soundOn: true,
  soundId: 'tick-classic',  // one of the ids in SoundLibrary.SOUND_GROUPS
  volume: 70,               // 0–100
  vibrationOn: true,
  tapKey: 'Space'           // a KeyboardEvent.code, e.g. 'Space', 'KeyK', 'PageDown'
}
```

Defaults live in `AppStorage.DEFAULTS`. On startup `repairInvalidState()` in `app.js`
fixes any saved value that's no longer valid (e.g. a sound that was removed).

**The rule:** change `state` → call `saveState()` → call the matching `render…()` function.
The screen is always redrawn from `state`, never the other way around.

---

## What happens on a tap

```
finger/mouse ──pointerdown──┐
                            ├──► countTap(point)
tap key ──────keydown───────┘        │
                                     ├─ state.count += 1
                                     ├─ saveState()          → localStorage
                                     ├─ renderCount()        → number, "tap/taps", buttons
                                     ├─ playTapFeedback()    → SoundLibrary.play + HapticFeedback.tap
                                     └─ animateTap(point)    → bump + ripple
```

- We listen to **`pointerdown`**, not `click`, so the count happens the instant
  the finger touches (no 300 ms delay).
- Holding a key down counts **once** (`event.repeat` is ignored).

### Keyboard handling order (`handleKeyDown` in `app.js`)

1. **Capturing a new tap key?** The pressed key becomes the tap key (Escape cancels).
2. **Escape:** closes the top panel.
3. **A panel is open?** Do nothing (the keyboard works normally inside panels).
4. **The tap key?** Count (unless it's a shortcut like Ctrl+R). `preventDefault()`
   stops Space from scrolling or pressing a focused button.
5. **Backspace:** undo.

`handleKeyUp` also blocks the tap key's key-up, because browsers "click" a focused
button when Space is *released*.

---

## How sounds work

There are no audio files. Each sound is a list of **layers** that the Web Audio API
synthesizes live:

```js
{ id: 'tap-glass', name: 'Glass', layers: [
    tone(2200, 0.35, 0.4),                          // 2200 Hz note, 0.35 s, volume 0.4
    tone(5300, 0.2, 0.15),                          // a higher overtone
    noise(5000, 0.01, 0.4, { filter: 'highpass' }), // tiny click of noise
]}
```

- `tone(freq, duration, volume, { wave, to, delay, attack })` creates an oscillator.
  `to` slides the pitch.
- `noise(filterFreq, duration, volume, { filter, q, delay })` creates filtered white noise.
- Every layer gets an **envelope**: a fast fade-in, then a fade-out to silence.
- All layers go through one `masterGain` node, which is the volume slider.
- The `AudioContext` is created on the first tap, because browsers only allow
  audio after a user gesture. iPhones also need `unlock()` on `touchend`.

---

## How themes work

`styles.css` never uses fixed colors. It uses variables like `var(--accent)`.
`ThemeManager.applyTheme(id)` sets 7 variables on `<html>`:
`--bg`, `--bg-2`, `--sheet`, `--text`, `--muted`, `--accent`, `--accent-text`.
Softer colors (`--surface`, `--line`) are mixed automatically from `--text` with
`color-mix()`, so every theme stays consistent.

On phones it also sets the system status bar color (Capacitor `StatusBar` plugin).

---

## Platform detection

| Check | Meaning |
|-------|---------|
| `window.Capacitor?.isNativePlatform()` | Running as the Android/iOS app |
| `window.Capacitor.Plugins.Haptics` | Native vibration (used by `haptics.js`) |
| `window.Capacitor.Plugins.App` | Android back button (used by `app.js`) |
| `location.protocol === 'file:'` | Running in the desktop app (service worker skipped) |

Capacitor plugins in use: `@capacitor/haptics`, `@capacitor/app`, `@capacitor/status-bar`.

---

## Desktop app (`electron/main.js`)

- Opens `www/index.html` in a 440×760 window (resizable, min 340×480).
- Security: `contextIsolation`, `sandbox`, no Node.js access from the page.
  External links open in the normal browser.
- Only one window at a time (a second launch focuses the first).
- `autoplay-policy` switch so the first key press already makes a sound.
- Packaging config is the `"build"` section of `package.json` (electron-builder).
  Only `electron/`, `www/` and the icon are packaged; the app payload is about 230 KB.

---

## Offline support (`www/sw.js`)

The service worker uses **stale-while-revalidate**: it serves files from the cache
instantly, then downloads fresh copies in the background for next time. Changes reach
users on their second visit after a deploy. Bump `CACHE_NAME` on each release to
clear old caches. The service worker only runs on the website (not in the desktop or
phone apps, which already have their files locally).

---

## Tests (`tests/e2e.mjs`)

Starts the local server and a headless Chrome/Edge, then clicks and types like a
real user through the Chrome DevTools Protocol. Run with `npm test`. GitHub runs it on
every push (`.github/workflows/test.yml`). Add a new `check(...)` in `runChecks()`
whenever you add a feature.

---

## GitHub workflows (`.github/workflows/`)

| File | When it runs | What it does |
|------|--------------|--------------|
| `test.yml` | Every push and pull request | Runs `npm test` |
| `deploy-website.yml` | Push to `main` | Publishes `www/` to GitHub Pages |
| `release-desktop.yml` | Push of a tag like `v1.0.1` | Builds Windows/macOS/Linux installers and attaches them to a GitHub Release |
