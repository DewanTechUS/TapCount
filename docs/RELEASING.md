# Releasing TapCount

How to publish a new version to every platform.

| Platform | How it's published | Automatic? |
|----------|--------------------|------------|
| Website | GitHub Pages | ✅ Every push to `main` |
| Windows, macOS, Linux | GitHub Releases | ✅ When you push a version tag |
| Android | Google Play | Manual: Android Studio → upload |
| iPhone / iPad | App Store | Manual: Xcode on a Mac → upload |

---

## 1. Bump the version number (every release)

Use the same version everywhere, for example `1.0.1`. There are **7 places**:

| File | Field | Example |
|------|-------|---------|
| `package.json` | `"version"` | `"1.0.1"` |
| `www/js/app.js` | `APP_VERSION` | `'1.0.1'` |
| `www/sw.js` | `CACHE_NAME` | `'tapcount-1.0.1'` |
| `android/app/build.gradle` | `versionName` | `"1.0.1"` |
| `android/app/build.gradle` | `versionCode` | `2` (**whole number, +1 for every Play upload**) |
| `ios/App/App.xcodeproj/project.pbxproj` (or Xcode → App → General) | `MARKETING_VERSION` | `1.0.1` |
| same | `CURRENT_PROJECT_VERSION` | `2` (+1 for every App Store upload) |

Then add a section to `CHANGELOG.md`, and commit:

```bash
npm test
git add -A
git commit -m "Release 1.0.1"
git push
```

---

## 2. Check every platform builds (dry run, nothing is published)

```bash
git push -f origin HEAD:release-check
```

This runs the **Release** workflow without publishing: Windows, macOS and Linux
installers, the Android app and the iOS app are all built on GitHub (about 10 minutes).
Watch it at https://github.com/DewanTechUS/TapCount/actions. Every job should be green.
If one fails, open the run: the error appears as a red annotation at the top.

---

## 3. Website (automatic)

Every push to `main` deploys `www/` to **https://dewantechus.github.io/TapCount/**
("Deploy website" in the Actions tab).

One-time setup (already done): repo **Settings → Pages → Source: GitHub Actions**.

---

## 4. Desktop: Windows, macOS, Linux (automatic)

```bash
git tag v1.0.1
git push origin v1.0.1
```

GitHub builds everything again and publishes a **Release** at
https://github.com/DewanTechUS/TapCount/releases with:

| File | For |
|------|-----|
| `TapCount-Setup-1.0.1.exe` | Windows installer |
| `TapCount-Portable-1.0.1.exe` | Windows, no install |
| `TapCount-1.0.1-mac.dmg` | macOS (universal: Apple silicon + Intel) |
| `TapCount-1.0.1-linux-x86_64.AppImage` | Linux, any distribution |
| `TapCount-1.0.1-linux-amd64.deb` | Debian / Ubuntu |

The release notes (download table, first-launch tips, developer credit) are written
in `.github/workflows/release.yml` under `body:`.

Build locally instead: `npm run build:win` / `build:mac` (on a Mac) / `build:linux` → `dist/`.

### Code signing (recommended)

Without signing, Windows shows "Windows protected your PC" and macOS may say the app
"is damaged" (the release notes explain the workaround). To sign, add these in
**repo → Settings → Secrets and variables → Actions**:

| Secret | What |
|--------|------|
| `CSC_LINK` | Your certificate (`.p12`/`.pfx`) encoded as base64 |
| `CSC_KEY_PASSWORD` | Its password |
| `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID` | macOS notarization (Apple Developer account) |

The workflow uses them automatically when they exist and skips signing when they don't.
(Blank signing secrets used to break the macOS build; the workflow now removes them first.)

---

## 5. Android: Google Play

**Needs:** Android Studio, a Google Play Console account ($25 one-time).

```bash
npx cap sync android
npx cap open android
```

In Android Studio:
1. **Build → Generate Signed App Bundle / APK → Android App Bundle**.
2. First time only: **Create new…** keystore. Save the `.jks` file and both passwords
   **outside** the project (password manager + a second backup). Write where in
   `PRIVATE-NOTES.md`. **If you lose it, you can never update the app again.**
   (`.jks` files are git-ignored on purpose.)
3. Choose **release** → Finish. The `.aab` is in `android/app/release/`.

In the [Play Console](https://play.google.com/console): **Create app** → package name
**`com.dewantech.tapcount`** → upload the `.aab` under **Internal testing** first, then
**Production**. The text for the listing is ready in [store/LISTING.md](../store/LISTING.md).

A test APK (unsigned for stores, installable on your own phone) is also built by every
Release workflow run: open the run → **Artifacts** → `android-test-apk`.

---

## 6. iPhone / iPad: App Store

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

In [App Store Connect](https://appstoreconnect.apple.com): **New App** → bundle ID
**`com.dewantech.tapcount`**, then fill in the listing from
[store/LISTING.md](../store/LISTING.md) and **Submit for Review**.

---

## 7. Store listings & screenshots

```bash
npm run screenshots
```

Creates every required size in `store/screenshots/` (iPhone 6.9" and 6.5", iPad 13",
Android phone and tablet, desktop) and refreshes the README images in `docs/images/`.
`store/screenshots/` is local only (large; regenerate any time).

Listing text, keywords, categories and privacy answers: [store/LISTING.md](../store/LISTING.md).

---

## App ID

The app ID is **`com.dewantech.tapcount`** on every platform (set Dec 6, 2026).
It's permanent once uploaded to a store. It lives in `capacitor.config.json` (`appId`),
`package.json` (`build.appId`), `android/app/build.gradle` and the iOS project.
To change it **before** the first store upload only: update the first two, delete
`android/` and `ios/`, run `npx cap add android`, `npx cap add ios`,
`npm run mobile:icons`, and commit.

---

## Release checklist

- [ ] Version bumped in all 7 places
- [ ] `CHANGELOG.md` updated
- [ ] `npm test` passes
- [ ] Tried on a real phone
- [ ] `release-check` run is all green
- [ ] Pushed to `main` (website updates)
- [ ] Tag pushed (desktop release published)
- [ ] Android `.aab` uploaded
- [ ] iOS build uploaded
- [ ] Store screenshots refreshed if the look changed
- [ ] `docs/PROJECT-STATUS.md` updated
