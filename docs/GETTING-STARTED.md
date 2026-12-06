# Getting Started: Setting Up TapCount on a New Computer

Follow these steps in order, from a computer with nothing installed to running TapCount.
It takes about 15 minutes.

---

## Step 1: Install the tools

| Tool | Why you need it | Where to get it |
|------|-----------------|-----------------|
| **Git** | Download the code and upload changes | https://git-scm.com/downloads |
| **Node.js 24 or newer** | Runs the scripts, tests and desktop app (Capacitor 9 requires 24+) | https://nodejs.org |
| **VS Code** (recommended) | Edit the code | https://code.visualstudio.com |
| **Google Chrome** or Microsoft Edge | Runs the tests and screenshot script | Usually already installed |

**Windows only:** also install the **Microsoft Visual C++ Redistributable (x64)** from
https://aka.ms/vs/17/release/vc_redist.x64.exe. Without it, the desktop app (Electron)
can fail to install. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md#electron-failed-to-install-correctly).

Only needed for building the phone apps yourself:

| Tool | For | Where |
|------|-----|-------|
| **Android Studio** (includes Java 21) | Android app / Google Play | https://developer.android.com/studio |
| **Xcode** (Mac only) | iPhone/iPad app / App Store | Mac App Store |

Check that everything is installed by opening a terminal (Windows: **PowerShell**; Mac: **Terminal**):

```bash
git --version     # any recent version
node -v           # must be v24 or higher
npm -v
```

---

## Step 2: Download the project

```bash
cd C:\Work                      # or any folder you like (Mac: cd ~/Projects)
git clone https://github.com/DewanTechUS/TapCount.git
cd TapCount
```

The first time you push changes, Git asks you to sign in to GitHub with the
**DewanTechUS** account.

Tell Git who you are (once per computer). **Use GitHub's private "noreply" email,
not a personal email.** Every commit is public and shows this email:

```bash
git config --global user.name "DewanTechUS"
git config --global user.email "221415561+DewanTechUS@users.noreply.github.com"
```

On GitHub → **Settings → Emails**, keep **"Keep my email addresses private"** and
**"Block command line pushes that expose my email"** switched on.

### Your private notes

Personal details (emails, passwords, keystore locations, account info) live in
**`PRIVATE-NOTES.md`** in the project folder. That file is in `.gitignore`, so it
**never uploads to GitHub** and does **not** come with `git clone`.
Copy it to the new computer yourself (password manager, USB stick or private cloud folder).
A blank template is in [PRIVATE-NOTES.example.md](../PRIVATE-NOTES.example.md).

---

## Step 3: Install the project's packages

```bash
npm install
```

This downloads everything listed in `package.json` into `node_modules/`.
That folder is **not** on GitHub (it's large and can be re-created at any time).

---

## Step 4: Run it

```bash
npm start
```

Open **http://localhost:8080** in your browser. That's the full app.
Stop the server with `Ctrl + C`.

Other commands:

| Command | What it does |
|---------|--------------|
| `npm test` | Runs the 45 end-to-end checks in a headless browser |
| `npm run desktop` | Opens TapCount as a desktop app window |
| `npm run screenshots` | Creates App Store / Google Play screenshots in `store/screenshots/` |
| `npm run icons` | Rebuilds every icon from `scripts/generate-icons.mjs` |
| `npx cap sync` | Copies `www/` into the Android and iOS projects |

---

## Step 5: Make a change and publish it

1. Edit a file in `www/` (for example a theme color in `www/js/themes.js`).
2. Refresh the browser to see it.
3. Run `npm test` and make sure every line says PASS.
4. Upload it:
   ```bash
   git add -A
   git commit -m "Describe what you changed"
   git push
   ```
5. About a minute later the live website updates automatically:
   **https://dewantechus.github.io/TapCount/**

To publish new desktop installers, see [RELEASING.md](RELEASING.md).

---

## What to read next

| If you want to… | Read |
|-----------------|------|
| See what's finished and what's left to do | [PROJECT-STATUS.md](PROJECT-STATUS.md) |
| Understand how the code fits together | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Add a theme or sound, or change the icon | [CUSTOMIZING.md](CUSTOMIZING.md) |
| Publish to Google Play, the App Store, or desktop | [RELEASING.md](RELEASING.md) |
| Fix an error | [TROUBLESHOOTING.md](TROUBLESHOOTING.md) |
