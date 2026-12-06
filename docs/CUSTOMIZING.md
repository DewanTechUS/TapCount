# Customizing TapCount

Common changes, step by step. After any change: refresh the browser (`npm start`),
then run `npm test`. For the phone apps, also run `npx cap sync`.

---

## Add or change a theme

Open `www/js/themes.js` and add a line to the `THEMES` list:

```js
{ id: 'cherry', name: 'Cherry', dark: true, bg: '#1a0508', bg2: '#3d0d16', sheet: '#24080d',
  text: '#ffeef0', muted: '#c99aa2', accent: '#ff4d6d', accent2: '#ffd166', accent3: '#7ddc6f',
  accentText: '#1a0508' },
```

| Field | Meaning |
|-------|---------|
| `id` | Unique, lowercase, no spaces. It's saved on users' devices, so **never rename an existing id** after release |
| `name` | Shown on the swatch in Settings |
| `dark` | `true` if the background is dark (makes phone status-bar icons white) |
| `bg` / `bg2` | Page background / the soft glow in the middle |
| `sheet` | Panel and dialog background |
| `text` / `muted` | Main text / secondary text |
| `accent` | Main color: the big tap button, pulse ring, "+1", selected items |
| `accent2` | Second color: Reset button, delete actions, decorations |
| `accent3` | Third color: Save and Back up buttons, switches, decorations |
| `accentText` | Text on top of `accent` (the big number). Use a **dark** color unless `accent` is very dark |

The Settings screen picks the new theme up automatically.
Check readability: `text` must be easy to read on `bg`, and `accentText` on `accent`.

> The tests expect exactly 10 themes and use `lagoon` and `sunrise`. If you change
> the count or remove those, update `tests/e2e.mjs`.

---

## Add or change a sound

Open `www/js/sounds.js` and add an entry inside one of the `SOUND_GROUPS`:

```js
{ id: 'pop-soft', name: 'Soft pop', layers: [tone(500, 0.05, 0.6, { to: 900 })] },
```

| Helper | Use for | Example |
|--------|---------|---------|
| `tone(freq, dur, vol, opts)` | Notes, beeps, bells, thumps | `tone(880, 0.2, 0.5)` |
| `noise(freq, dur, vol, opts)` | Clicks, ticks, snaps, hi-hats | `noise(3000, 0.02, 0.8, { filter: 'highpass' })` |
| `bell(base, ratios, dur, vol)` | Metallic bells | `bell(880, [1, 2.76, 5.4], 1.0, 0.6)` |
| `repeatAfter(layers, delay)` | Double sounds | `repeatAfter(fingerTap, 0.07)` |

`tone` options: `wave` (`'sine'` soft, `'triangle'` warm, `'square'` retro, `'sawtooth'` buzzy),
`to` (slide pitch to this frequency), `delay` (seconds), `attack` (fade-in seconds).

`noise` options: `filter` (`'bandpass'` default, `'highpass'` crisp, `'lowpass'` dull/thuddy),
`q` (higher = more tonal), `delay`.

Rules of thumb: low frequencies (60–300 Hz) sound like a thump; high frequencies
(2000–6000 Hz) sound like a click or tick. Short durations (0.01–0.05 s) sound sharp;
long ones (0.5 s+) ring.

To try a sound quickly, open the browser console (F12) on the running app and type
`SoundLibrary.play('pop-soft')`.

**Never rename an existing `id`** after release. If you remove a sound, users who had it
selected automatically fall back to the default.

> The tests expect exactly 50 sounds and use `bell-chime`. Update `tests/e2e.mjs` if
> you change those.

---

## Change the default settings

`www/js/storage.js` → `DEFAULTS`. For example, to start with the Sunrise theme and
vibration off:

```js
themeId: 'sunrise',
vibrationOn: false,
```

Defaults only apply to new users (or after clearing data). If you change the default
theme, also update the startup colors so there's no flash of the old color:
`<meta name="theme-color">` in `index.html`, the `:root` variables in `styles.css`,
`background_color`/`theme_color` in `manifest.webmanifest`, `backgroundColor` in
`capacitor.config.json` and `electron/main.js`.

---

## Change the default tap key

`www/js/keybinding.js` → `DEFAULT_KEY`, **and** `tapKey` in `www/js/storage.js` → `DEFAULTS`.
Use a `KeyboardEvent.code` value: `'Space'`, `'Enter'`, `'KeyA'`, `'ArrowRight'`, `'PageDown'`…
To find a key's code, press it at https://www.toptal.com/developers/keycode.

---

## Change the app icon

The icon is drawn in code in `scripts/generate-icons.mjs` (`GLYPH` and the color
constants at the top). After editing:

```bash
npm run icons          # web, desktop and source images
npm run mobile:icons   # Android + iOS icon sets and splash screens
npx cap sync
```

To use your own artwork instead, replace `assets/icon-only.png` (1024×1024, no
transparency), `assets/icon-foreground.png`, `assets/icon-background.png` and
`assets/splash.png` / `splash-dark.png` (2732×2732), then run `npm run mobile:icons`.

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

`www/css/styles.css`. Sections are numbered (1. Font & variables … 10. Animations).
Use theme variables (`var(--accent)` etc.), never fixed colors, so all themes keep working.
For a new 3D button, give it the class `btn` and set `--face` to its color.

---

## Update the store screenshots

After visual changes:

```bash
npm run screenshots
```

This writes App Store / Google Play sizes into `store/screenshots/<device>/`.
The scenes and demo history are defined at the top of `scripts/screenshots.mjs`.
To refresh the README images, copy small versions into `docs/images/` (see
`docs/RELEASING.md`, "Store listings").
