# Customizing TapCount

Common changes, step by step. After any change: refresh the browser (`npm start`),
then run `npm test`.

---

## Add or change a theme

Open `www/js/themes.js` and add a line to the `THEMES` list:

```js
{ id: 'cherry', name: 'Cherry', dark: true, bg: '#1a0508', bg2: '#3d0d16', sheet: '#24080d',
  text: '#ffeef0', muted: '#c99aa2', accent: '#ff4d6d', accentText: '#1a0508' },
```

| Field | Meaning |
|-------|---------|
| `id` | Unique, lowercase, no spaces. It's saved on users' devices, so **never rename an existing id** |
| `name` | Shown under the swatch in Settings |
| `dark` | `true` if the background is dark (makes phone status-bar icons white) |
| `bg` / `bg2` | Page background / the soft glow in the middle |
| `sheet` | Settings panel and dialog background |
| `text` / `muted` | Main text / secondary text |
| `accent` / `accentText` | Highlight color / text drawn on top of it |

The Settings screen picks the new theme up automatically.
Tip: make sure `text` is easy to read on `bg`.

---

## Add or change a sound

Open `www/js/sounds.js` and add an entry inside one of the `SOUND_GROUPS`:

```js
{ id: 'pop-soft', name: 'Soft pop', layers: [tone(500, 0.05, 0.6, { to: 900 })] },
```

Building blocks:

| Helper | Use for | Example |
|--------|---------|---------|
| `tone(freq, dur, vol, opts)` | Notes, beeps, bells, thumps | `tone(880, 0.2, 0.5)` |
| `noise(freq, dur, vol, opts)` | Clicks, ticks, snaps, hi-hats | `noise(3000, 0.02, 0.8, { filter: 'highpass' })` |
| `bell(base, ratios, dur, vol)` | Metallic bells | `bell(880, [1, 2.76, 5.4], 1.0, 0.6)` |
| `repeatAfter(layers, delay)` | Double sounds | `repeatAfter(fingerTap, 0.07)` |

`tone` options: `wave` (`'sine'` soft, `'triangle'` warm, `'square'` retro, `'sawtooth'` buzzy),
`to` (slide pitch to this frequency), `delay` (seconds), `attack` (fade-in seconds).

`noise` options: `filter` (`'bandpass'` default, `'highpass'` = crisp, `'lowpass'` = dull/thuddy),
`q` (higher = more tonal), `delay`.

Rules of thumb: low freq (60–300) sounds like a thump; high freq (2000–6000) sounds
like a click or tick. Short `dur` (0.01–0.05) sounds sharp; long (0.5+) rings.

To try a sound quickly, open the browser console (F12) on the running app and type:
`SoundLibrary.play('pop-soft')`

**Never rename an existing `id`.** Users may have it saved. If you remove a sound,
users who had it selected automatically fall back to the default.

> The tests check there are exactly 50 sounds. If you change the count, update
> `'has 50 sounds'` in `tests/e2e.mjs`.

---

## Change the default settings

`www/js/storage.js` → `DEFAULTS`. Example: start with the Ocean theme and vibration off:

```js
themeId: 'ocean',
vibrationOn: false,
```

Defaults only apply to new users (or after clearing data).

---

## Change the default tap key

`www/js/keybinding.js` → `DEFAULT_KEY`, **and** `tapKey` in `www/js/storage.js` → `DEFAULTS`.
Use a `KeyboardEvent.code` value: `'Space'`, `'Enter'`, `'KeyA'`, `'ArrowRight'`, `'PageDown'`…
To find a key's code, press it at https://www.toptal.com/developers/keycode.

---

## Change the app icon

The icon is drawn in code in `scripts/generate-icons.mjs` (the `GLYPH`, `BRAND_FROM`
and `BRAND_TO` values). After editing:

```bash
npm run icons          # web, desktop and source images
npm run mobile:icons   # Android + iOS icon sets and splash screens
npx cap sync
```

To use your own artwork instead, replace `assets/icon-only.png` (1024×1024, no
transparency), `assets/icon-foreground.png`, `assets/icon-background.png` and
`assets/splash.png` (2732×2732), then run `npm run mobile:icons`.

---

## Change the app name

| Where | What |
|-------|------|
| `www/index.html` | `<title>`, `apple-mobile-web-app-title`, the `.brand` text |
| `www/manifest.webmanifest` | `name`, `short_name` |
| `package.json` | `productName`, `build.productName` |
| `capacitor.config.json` | `appName` |
| `android/app/src/main/res/values/strings.xml` | `app_name`, `title_activity_main` |
| iOS | In Xcode: target **App → General → Display Name** |

---

## Change colors, sizes or spacing

`www/css/styles.css`. Sections are labeled (Base, App layout, Tap area & counter,
Bottom bar, Overlays…). Use theme variables (`var(--accent)` etc.), never fixed colors,
so all themes keep working.
