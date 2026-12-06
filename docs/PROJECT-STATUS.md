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
| Automatic builds | https://github.com/DewanTechUS/TapCount/actions |
| Desktop downloads | https://github.com/DewanTechUS/TapCount/releases |
| Developer | Dewan Mahmud, Full-Stack Software Engineer, https://dewanmahmud.com |
| GitHub account | DewanTechUS |
| Private info (emails, passwords, keystores) | `PRIVATE-NOTES.md`, on your own computer only, never on GitHub |

---

## ✅ Done

- [x] Web app: counting, undo, reset with confirmation
- [x] 50 tap sounds (10 groups × 5), sound on/off, volume
- [x] Vibration on/off (native haptics in phone apps)
- [x] 10 themes
- [x] Custom tap key for keyboards / input devices (default Space)
- [x] Saves count + settings on the device; works offline (PWA, installable)
- [x] Desktop wrapper (Electron); Windows build tested
- [x] Android and iOS projects generated (Capacitor), icons and splash screens generated
- [x] Privacy policy (`PRIVACY.md`), MIT license
- [x] Automatic tests (`npm test`, 24 checks), also run on GitHub for every push
- [x] GitHub Actions: auto-deploy website; build desktop installers on version tags
- [x] Code pushed to GitHub (first push: Dec 6, 2026)
- [x] Website live on GitHub Pages: https://dewantechus.github.io/TapCount/
- [x] Full documentation in `docs/`

## ⏳ To do: in this order

1. ~~**Turn on the live website**~~ ✅ Done Dec 6, 2026. Live and passing all tests.
   GitHub repo → **Settings → Pages → Source: GitHub Actions**, then
   **Actions → Deploy website → Re-run**. Check https://dewantechus.github.io/TapCount/ works.
2. ~~**Choose the final app ID**~~ ✅ Done Dec 6, 2026: **`com.dewantech.tapcount`**
   (Android, iOS and desktop). Use this exact ID when creating the app in the
   Google Play Console and App Store Connect. It can't change after the first upload.
3. **Test on real phones**: one iPhone, one Android (sound, vibration, notch/safe areas).
4. **Developer accounts**: Google Play Console ($25 once) and Apple Developer ($99/year).
5. **Android release**: create the upload keystore (**back it up!**), build the `.aab`, upload.
6. **iOS release**: needs a Mac + Xcode. Archive and upload to App Store Connect.
7. **Store listings**: screenshots, description, privacy answers ("No data collected").
8. **Desktop release**: `git tag v1.0.0 && git push origin v1.0.0`.
   Optional but recommended: Windows code-signing certificate + Apple notarization.

## 💡 Ideas for later (not started)

- Multiple named counters (e.g. "Push-ups", "Laps")
- Target/goal with a sound when reached
- Keep-screen-awake option
- History / daily totals
- Gamepad button support

---

## Decisions made (and why)

| Decision | Reason |
|----------|--------|
| Plain HTML/CSS/JavaScript, no framework, no build step | Small, fast, easy to read; the same files run everywhere |
| Scripts are classic `<script>` files, not ES modules | ES modules don't load reliably from `file://`, which is how the desktop app opens the page |
| Sounds are synthesized (Web Audio), not audio files | Tiny app size and near-zero delay |
| Capacitor for phones, Electron for desktop | Both wrap the same `www/` folder, so there's one codebase |
| GitHub Pages for the website | Free, automatic on every push |
| `localStorage` for saving | Nothing leaves the device, so the privacy policy stays simple |

## Known issues on the original development PC (Windows)

- Electron's installer needed the **Visual C++ Redistributable**, which wasn't installed.
  Electron was unpacked by hand as a workaround.
- **Windows Application Control / Smart App Control** blocks unsigned `.exe` files,
  so the desktop app couldn't be launched there. The web version and `npm test` work fine.
  See [TROUBLESHOOTING.md](TROUBLESHOOTING.md).
