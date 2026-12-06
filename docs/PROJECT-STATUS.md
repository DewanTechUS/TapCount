# Project Status

The single page that answers "where are we, and what's next?"
**Update this file whenever something important changes.**

_Last updated: December 6, 2026 · Current version: **1.0.0**_

---

## Important links

| What | Where |
|------|-------|
| Code (GitHub) | https://github.com/DewanTechUS/TapCount |
| Live website | https://dewantechus.github.io/TapCount/ |
| Desktop downloads | https://github.com/DewanTechUS/TapCount/releases |
| Automatic builds | https://github.com/DewanTechUS/TapCount/actions |
| Developer | Dewan Mahmud, Full-Stack Software Engineer, https://dewanmahmud.com |
| GitHub account | DewanTechUS |
| App ID (all platforms) | `com.dewantech.tapcount` |
| Private info (emails, passwords, keystores) | `PRIVATE-NOTES.md`: on your own computer only, never on GitHub |

---

## ✅ Done

**App**
- [x] Tap to count (touch, mouse, keyboard, input devices); undo; reset with confirmation
- [x] 50 synthesized tap sounds (10 groups × 5), sound on/off, volume
- [x] Vibration on/off (native haptics in the phone apps)
- [x] 10 warm themes (green / yellow / red mixes), 3D buttons, Nunito font
- [x] Big arcade-style 3D tap button: sinks into its socket on every tap, pulse ring, floating "+1"
- [x] Custom tap key (default Space)
- [x] **Counting history**: save with optional name, Save & reset, delete, clear all
- [x] **Backup to the user's own cloud** (share sheet / Save As), CSV export, restore
- [x] Works offline; installable website (PWA)
- [x] Developer credit in the app (Settings → About), README, LICENSE

**Platforms**
- [x] Website live on GitHub Pages
- [x] Desktop installers build on GitHub for Windows, macOS (universal) and Linux
- [x] Android project builds on GitHub (test APK available as a workflow artifact)
- [x] iOS project compiles on GitHub
- [x] Full all-platform check green on Dec 6, 2026 (Windows, macOS, Linux, Android, iOS)
- [x] **Desktop release v1.0.0 published** (Dec 6, 2026): Windows installer + portable,
      macOS universal DMG, Linux AppImage + .deb: https://github.com/DewanTechUS/TapCount/releases/tag/v1.0.0
- [x] App ID `com.dewantech.tapcount`; icons and splash screens for every platform

**Quality & docs**
- [x] 45 automated end-to-end checks (`npm test`), run on every push
- [x] Store screenshots for every required size (`npm run screenshots`)
- [x] Google Play feature graphic (`store/feature-graphic.png`)
- [x] Store listing text and privacy answers (`store/LISTING.md`)
- [x] Privacy policy, MIT license, changelog, full documentation in `docs/`
- [x] Personal info kept out of the public repo (noreply email, `PRIVATE-NOTES.md`)

## ⏳ To do: in this order

1. **Test on real phones**: one iPhone, one Android (sound, vibration, backup to Drive/iCloud,
   notch/safe areas). Use the website (Add to Home Screen) or the test APK.
2. **Developer accounts**: Google Play Console ($25 once) and Apple Developer ($99/year).
3. **Android release**: create the upload keystore (**back it up!**), build the `.aab`, upload.
   Steps: [RELEASING.md § 5](RELEASING.md#5-android-google-play).
4. **iOS release**: needs a Mac + Xcode. Steps: [RELEASING.md § 6](RELEASING.md#6-iphone--ipad-app-store).
5. **Code signing for desktop** (optional but recommended): Windows certificate +
   Apple notarization, so users don't see security warnings.

## 💡 Ideas for later (not started)

- Direct "Sign in with Google" sync to Google Drive (needs a Google Cloud project,
  OAuth consent screen verification, and a privacy policy update)
- Multiple named counters at the same time
- Target / goal with a sound when reached
- Keep-screen-awake option
- Charts of daily totals
- Gamepad button support

---

## Decisions made (and why)

| Decision | Reason |
|----------|--------|
| Plain HTML/CSS/JavaScript, no framework, no build step | Small, fast, easy to read; the same files run everywhere |
| Classic `<script>` files, not ES modules | ES modules don't load reliably from `file://` (desktop app) |
| Sounds synthesized with Web Audio, not audio files | Tiny app and near-zero delay |
| Capacitor (phones) + Electron (desktop) | Both wrap the same `www/` folder: one codebase |
| GitHub Pages for the website | Free, automatic on every push |
| `localStorage` for count, settings and history | Nothing leaves the device, so the privacy policy stays "no data collected" |
| Cloud backup through the system share/save window, not a Google sign-in | Works with every cloud on every platform, no server, no account, no OAuth review |
| Warm three-accent themes + 3D buttons | Requested by the owner: friendlier, less "blue and robotic" |
| Clean arcade-style button that visibly sinks on tap (min 110 ms) | Requested by the owner: every tap must be clearly visible; busy ring/ripples removed |
| Store screenshots kept local (`store/screenshots/` ignored) | 24 MB of images; regenerate any time with `npm run screenshots` |
| Node.js 24 everywhere | Required by Capacitor 9 |
