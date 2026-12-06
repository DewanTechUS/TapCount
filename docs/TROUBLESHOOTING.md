# Troubleshooting

Problems we've actually hit, plus the most likely ones, with fixes.

---

## Setup & installing

### "Electron failed to install correctly" / "Cannot find native binding"
**Seen on:** the original Windows development PC.
**Cause:** the Microsoft **Visual C++ Redistributable** is missing, so Electron's
unzip helper can't load.
**Fix (best):** install https://aka.ms/vs/17/release/vc_redist.x64.exe, then:
```bash
rm -rf node_modules package-lock.json   # PowerShell: Remove-Item -Recurse -Force node_modules, package-lock.json
npm install
```
**Fix (workaround without installing anything):** download Electron yourself and unpack it:
1. Find the version: `node -p "require('./node_modules/electron/package.json').version"`
2. Download `https://github.com/electron/electron/releases/download/v<VERSION>/electron-v<VERSION>-win32-x64.zip`
3. In PowerShell:
   ```powershell
   tar.exe -xf electron.zip -C node_modules\electron\dist
   Set-Content node_modules\electron\path.txt "electron.exe" -NoNewline
   ```

### "An Application Control policy has blocked this file"
**Seen on:** the original Windows development PC.
**Cause:** Windows **Smart App Control** (or a company WDAC policy) blocks unsigned
programs, and Electron and your own unsigned builds are unsigned.
**Options:**
- Work on the web version (`npm start`). It's the same app.
- Let GitHub build the desktop installers (push a tag, see RELEASING.md) and test them on another PC.
- Sign your builds with a code-signing certificate (fixes it for your users too).
- Smart App Control can be turned off in **Windows Security → App & browser control**,
  but on Windows 11 it can't be turned back on without reinstalling Windows. Not recommended.

### `npm install` warns about "install scripts not yet covered by allowScripts"
Harmless for this project. It refers to an optional Windows installer helper.

### `npm test` says "No Chrome/Edge found"
Install Google Chrome, or point to your browser:
```bash
CHROME_PATH="/path/to/chrome" npm test       # PowerShell: $env:CHROME_PATH="C:\...\chrome.exe"; npm test
```

### Port 8080 already in use
`PORT=3000 npm start` (PowerShell: `$env:PORT=3000; npm start`).

---

## Website / GitHub

### Live site shows 404
GitHub Pages isn't enabled yet. Repo **Settings → Pages → Source: GitHub Actions**, then
**Actions → Deploy website → Re-run all jobs**. Wait about a minute.

### I pushed but the website didn't change
1. Check **Actions**. Did "Deploy website" succeed?
2. The offline cache serves the old version first. Reload the page **twice**, or bump
   `CACHE_NAME` in `www/sw.js` on every release.

### `git push` is rejected ("fetch first")
Someone (or you, on another computer) pushed changes. Run `git pull`, then `git push`.

---

## App behavior

### No sound on iPhone
- The ring/silent switch on the side of the phone mutes web audio. Flip it.
- The very first tap may be silent. iOS only unlocks audio after a full touch.
- Check the volume slider in Settings and that Sound is on.

### No vibration
- **iPhone in Safari / website:** Apple doesn't allow web vibration. It works in the
  App Store version (native haptics).
- **Desktop:** no vibration hardware. Settings shows "Not available on this device".
- **Android:** check the phone isn't in "vibration off" / battery-saver mode.

### Space (or my tap key) doesn't count
- Is the Settings panel open? Keys don't count while it's open (press Esc).
- The tap key may have been changed. Look at the hint at the bottom, or Settings → Tap key.
- Ctrl/Alt/Cmd + key combinations are ignored on purpose (so shortcuts still work).

### My foot pedal / clicker doesn't work
In Settings → Tap key, click the key box and press the pedal. If nothing is detected,
the device isn't sending keyboard events. Use its own software to map it to a key
(e.g. Space or F13).

### Count reset itself / settings lost
Data is stored in the browser for that exact website address. Clearing browsing data,
private/incognito windows, or using a different browser starts fresh.

---

## Phone builds

### Changes in `www/` don't show in the Android/iOS app
Run `npx cap sync` after every change, then rebuild in Android Studio / Xcode.

### Android Studio: "SDK location not found"
Open the `android/` folder once in Android Studio and let it finish syncing. It creates
`android/local.properties` (git-ignored, per computer).

### iOS: "Signing requires a development team"
Xcode → target **App** → **Signing & Capabilities** → choose your Team.
