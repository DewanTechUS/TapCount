# Troubleshooting

Problems that have actually happened on this project, plus the most likely ones, with fixes.

---

## Setup & installing

### `npx cap sync` fails, or Capacitor says the Node version is too old
Capacitor 9 requires **Node.js 24 or newer**. Check with `node -v`.
Install the current version from https://nodejs.org (the project's `.nvmrc` says `24`;
with nvm: `nvm install && nvm use`). GitHub workflows already use Node 24.

### "Electron failed to install correctly" / "Cannot find native binding"
**Cause:** on Windows, the Microsoft **Visual C++ Redistributable** is missing, so
Electron's unzip helper can't load.
**Fix (best):** install https://aka.ms/vs/17/release/vc_redist.x64.exe, then:
```bash
rm -rf node_modules package-lock.json   # PowerShell: Remove-Item -Recurse -Force node_modules, package-lock.json
npm install
```
**Workaround without installing anything:** download Electron yourself and unpack it:
1. Find the version: `node -p "require('./node_modules/electron/package.json').version"`
2. Download `https://github.com/electron/electron/releases/download/v<VERSION>/electron-v<VERSION>-win32-x64.zip`
3. In PowerShell:
   ```powershell
   tar.exe -xf electron.zip -C node_modules\electron\dist
   Set-Content node_modules\electron\path.txt "electron.exe" -NoNewline
   ```

### "An Application Control policy has blocked this file"
**Cause:** Windows **Smart App Control** (or a company policy) blocks unsigned programs,
including Electron and unsigned TapCount builds.
**Options:**
- Work on the web version (`npm start`). It's the same app.
- Let GitHub build the desktop installers and test them on another PC.
- Sign the builds with a code-signing certificate (see RELEASING.md). This also fixes it for users.
- Smart App Control can be turned off in **Windows Security → App & browser control**,
  but on Windows 11 it can't be turned back on without reinstalling Windows. Not recommended.

### `npm install` warns about "install scripts not yet covered by allowScripts"
Harmless for this project. It refers to an optional Windows installer helper.

### `npm test` or `npm run screenshots` says "No Chrome/Edge found"
Install Google Chrome, or point to your browser:
```bash
CHROME_PATH="/path/to/chrome" npm test       # PowerShell: $env:CHROME_PATH="C:\...\chrome.exe"; npm test
```

### Port 8080 already in use
`PORT=3000 npm start` (PowerShell: `$env:PORT=3000; npm start`).

---

## GitHub & builds

### Live site shows 404
GitHub Pages must be enabled once: repo **Settings → Pages → Source: GitHub Actions**,
then **Actions → Deploy website → Run workflow**.

### I pushed but the website didn't change
1. Check **Actions**. Did "Deploy website" succeed?
2. The offline cache serves the old version first. Reload the page **twice**, and bump
   `CACHE_NAME` in `www/sw.js` on every release.

### A Release workflow job failed
Open the run on the Actions tab. The last lines of the failing build are shown as a
red **annotation** at the top of the run page. Fixes for errors we've seen:

| Error | Fix |
|-------|-----|
| macOS: `⨯ /Users/runner/work/TapCount/TapCount not a file` | An empty signing secret was passed. The workflow now removes empty `CSC_LINK`/`APPLE_ID`; if you edit the workflow, keep that step. |
| Android / iOS: `npx cap sync` failed | Node.js too old: workflows must use `node-version: 24`. |
| `Resource not accessible by integration` | Repo **Settings → Actions → General → Workflow permissions → Read and write**. |

Test any fix without publishing: `git push -f origin HEAD:release-check`.

### `git push` is rejected ("fetch first")
Changes were pushed from somewhere else. Run `git pull`, then `git push`.

### `git push` is rejected because it would "publish a private email address"
Your commit uses a personal email. Set the noreply one and fix the last commit:
```bash
git config user.email "221415561+DewanTechUS@users.noreply.github.com"
git commit --amend --reset-author --no-edit
git push
```

---

## App behavior

### No sound on iPhone
- The ring/silent switch on the side of the phone mutes web audio. Flip it.
- The very first tap may be silent: iOS only unlocks audio after a full touch.
- Check the volume slider in Settings and that Sound is on.

### No vibration
- **iPhone, website version:** Apple doesn't allow web vibration. It works in the App Store version.
- **Desktop:** no vibration hardware. Settings shows "Not available on this device".
- **Android:** check the phone isn't in silent/vibration-off or battery-saver mode.

### Space (or my tap key) doesn't count
- Is a panel or dialog open? Keys don't count while one is open (press Esc).
- The tap key may have been changed: look at the hint at the bottom, or Settings → Tap key.
- Ctrl/Alt/Cmd + key combinations are ignored on purpose (so shortcuts still work).

### My foot pedal or clicker doesn't work
In Settings → Tap key, click the key box and press the pedal. If nothing is detected,
the device isn't sending keyboard events; use its own software to map it to a key
(for example Space or F13).

### Count or history disappeared
Data is stored in the browser or app for that exact website address or app. Clearing
browsing data, private/incognito windows, uninstalling the app, or using a different
browser starts fresh. **Back up** regularly (History → Back up) and use **Restore** to
bring it back.

### "Back up" does nothing / where did my backup go?
- **Phone app:** a share sheet opens; choose **Save to Files**, **Drive**, etc. If you
  close it without choosing, nothing is saved.
- **Desktop:** a "Save As" window opens; the file goes where you choose.
- **Older browsers:** the file is downloaded to the Downloads folder.
- Nothing saved yet? Backup needs at least one saved count.

### Restore says "This file is not a TapCount backup"
Pick the `.json` backup file (`TapCount-backup-YYYY-MM-DD.json`), not the `.csv`
spreadsheet export. Restore only adds entries that aren't already there.

---

## Phone builds

### Changes in `www/` don't show in the Android/iOS app
Run `npx cap sync` after every change, then rebuild in Android Studio / Xcode.

### Android Studio: "SDK location not found"
Open the `android/` folder once in Android Studio and let it finish syncing. It creates
`android/local.properties` (git-ignored, per computer).

### Android Studio: Java / Gradle version errors
Capacitor 9 needs **Java 21**. Android Studio's bundled JDK works: **Settings → Build →
Gradle → Gradle JDK → jbr-21** (or newer).

### iOS: "Signing requires a development team"
Xcode → target **App** → **Signing & Capabilities** → choose your Team.
