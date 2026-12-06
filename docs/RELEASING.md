# Releasing TapCount

How to publish a new version to every platform.

---

## 1. Bump the version number (every release)

Use the same version everywhere, e.g. `1.0.1`. There are **6 places**:

| File | Field | Example |
|------|-------|---------|
| `package.json` | `"version"` | `"1.0.1"` |
| `www/js/app.js` | `APP_VERSION` | `'1.0.1'` |
| `www/sw.js` | `CACHE_NAME` | `'tapcount-v1.0.1'` |
| `android/app/build.gradle` | `versionName` | `"1.0.1"` |
| `android/app/build.gradle` | `versionCode` | `2` (**whole number, +1 every Play upload**) |
| iOS (Xcode → target App → General) | Version / Build | `1.0.1` / `2` |

Add a section to `CHANGELOG.md`, then commit:

```bash
npm test
git add -A
git commit -m "Release 1.0.1"
git push
```

---

## 2. Website (automatic)

Every push to `main` deploys `www/` to **https://dewantechus.github.io/TapCount/**.
Watch it under the repo's **Actions** tab ("Deploy website").

One-time setup (already needed once): repo **Settings → Pages → Source: GitHub Actions**.

---

## 3. Desktop: Windows, macOS, Linux (automatic)

```bash
git tag v1.0.1
git push origin v1.0.1
```

GitHub builds all three (about 10 minutes) and attaches them to a new **Release**:
- Windows: `TapCount-Setup-1.0.1.exe` (installer) and `TapCount-Portable-1.0.1.exe` (no install)
- macOS: `TapCount-1.0.1-mac.dmg` (universal: Apple chip + Intel)
- Linux: `TapCount-1.0.1-linux-x86_64.AppImage`, `TapCount-1.0.1-linux-amd64.deb`

Build locally instead: `npm run build:win` / `build:mac` (on a Mac) / `build:linux` → `dist/`.

### Code signing (strongly recommended)
Without signing, Windows shows "Unknown publisher" or blocks the app, and macOS
refuses to open it. Add these as **repo → Settings → Secrets and variables → Actions**:

| Secret | What |
|--------|------|
| `CSC_LINK` | Your certificate (.p12/.pfx) as base64 |
| `CSC_KEY_PASSWORD` | Its password |
| `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | For macOS notarization |

The release workflow already uses them when they exist.

---

## 4. Android: Google Play

**Needs:** Android Studio, Google Play Console account ($25 one-time).

```bash
npx cap sync android
npx cap open android
```

In Android Studio:
1. **Build → Generate Signed App Bundle / APK → Android App Bundle**.
2. First time only: **Create new…** keystore. Save the `.jks` file and both passwords
   somewhere safe **outside** the project (password manager + cloud backup).
   **If you lose it, you can never update the app again.** (`.jks` files are git-ignored on purpose.)
3. Choose **release** → Finish → the `.aab` is in `android/app/release/`.

In the [Play Console](https://play.google.com/console): Create app → upload the `.aab`
under **Production** (or **Internal testing** first). Fill in:
- **Privacy policy URL:** `https://github.com/DewanTechUS/TapCount/blob/main/PRIVACY.md`
- **Data safety:** no data collected or shared
- **Content rating** questionnaire: utility app, no sensitive content
- Screenshots (phone + 7"/10" tablet), icon 512×512 (`www/icons/icon-512.png`),
  feature graphic 1024×500

---

## 5. iPhone / iPad: App Store

**Needs:** a Mac with Xcode, Apple Developer Program ($99/year).

```bash
npm install
npx cap sync ios
npx cap open ios
```

In Xcode:
1. Target **App → Signing & Capabilities** → select your **Team**.
2. Set Version / Build (see step 1).
3. Choose **Any iOS Device (arm64)** → **Product → Archive** → **Distribute App →
   App Store Connect → Upload**.

In [App Store Connect](https://appstoreconnect.apple.com): create the app (same bundle
ID), add screenshots (6.7" and 6.5" iPhone, 12.9" iPad), description, privacy policy
URL, **App Privacy: Data Not Collected**, then **Submit for Review**.

---

## Changing the app ID

Do this **once, before the first store upload**. It can't change afterwards.
Current ID: **`com.dewantech.tapcount`** (set Dec 6, 2026). Only change it if no store upload has happened yet.

1. `capacitor.config.json` → `appId`
2. `package.json` → `build.appId`
3. Re-create the native projects (they have no custom changes yet, so this is safe):
   ```bash
   rm -rf android ios        # Windows PowerShell: Remove-Item -Recurse -Force android, ios
   npx cap add android
   npx cap add ios
   npm run mobile:icons
   ```
4. Commit.

---

## Release checklist

- [ ] Version bumped in all 6 places
- [ ] `CHANGELOG.md` updated
- [ ] `npm test` passes
- [ ] Tried on a real phone
- [ ] Pushed to `main` (website updates)
- [ ] Tag pushed (desktop builds)
- [ ] Android `.aab` uploaded
- [ ] iOS build uploaded
- [ ] `docs/PROJECT-STATUS.md` updated
