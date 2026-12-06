# Start Here: Setting Up TapCount on a New Computer

Follow these steps in order, from a computer with nothing installed to running TapCount.
It takes about 15 minutes.

---

## Step 1: Install the tools

| Tool | Why you need it | Where to get it |
|------|-----------------|-----------------|
| **Git** | Download the code and upload changes | https://git-scm.com/downloads |
| **Node.js 22 or newer** (LTS) | Runs the scripts, tests and desktop app | https://nodejs.org |
| **VS Code** (recommended) | Edit the code | https://code.visualstudio.com |
| **Google Chrome** or Microsoft Edge | Run the tests (`npm test`) | Usually already installed |

**Windows only:** also install the **Microsoft Visual C++ Redistributable (x64)** from
https://aka.ms/vs/17/release/vc_redist.x64.exe. Without it, the desktop app (Electron)
fails to install. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md#electron-failed-to-install-correctly).

Only needed for phone apps (skip for now if you're only working on the website or desktop app):

| Tool | For | Where |
|------|-----|-------|
| **Android Studio** | Building the Android app (Google Play) | https://developer.android.com/studio |
| **Xcode** (Mac only) | Building the iPhone/iPad app (App Store) | Mac App Store |

Check that everything is installed by opening a terminal (Windows: **PowerShell**; Mac: **Terminal**):

```bash
git --version     # should print a version, e.g. git version 2.x
node -v           # should print v22 or higher
npm -v            # should print a version
```

---

## Step 2: Download the project

```bash
cd C:\Work                      # or any folder you like (Mac: cd ~/Projects)
git clone https://github.com/DewanTechUS/TapCount.git
cd TapCount
```

The first time you push changes, Git asks you to sign in to GitHub. Use the
**DewanTechUS** account.

Tell Git who you are (once per computer). **Use GitHub's private "noreply" email,
not your real email.** Every commit is public and shows this email:

```bash
git config --global user.name "DewanTechUS"
git config --global user.email "221415561+DewanTechUS@users.noreply.github.com"
```

(Find your own noreply address at GitHub → Settings → Emails. Also tick
**"Keep my email addresses private"** and **"Block command line pushes that expose my email"**.)

### Your private notes

Personal details (emails, passwords, keystore locations, account info) go in
**`PRIVATE-NOTES.md`** in the project folder. That file is listed in `.gitignore`, so it
**never uploads to GitHub**. It also won't come with `git clone`. Copy it to a new
computer yourself (USB stick, password manager or private cloud folder).
A blank template is in [PRIVATE-NOTES.example.md](../PRIVATE-NOTES.example.md).

---

## Step 3: Install the project's packages

```bash
npm install
```

This downloads everything listed in `package.json` into a `node_modules/` folder.
That folder is **not** on GitHub (it's large and can be re-created at any time).

---

## Step 4: Run it

```bash
npm start
```

Open **http://localhost:8080** in your browser. That's the full app.
Stop the server with `Ctrl + C`.

Other ways to run it:

```bash
npm run desktop   # opens TapCount as a desktop app window
npm test          # runs the 24 automatic checks in a headless browser
```

---

## Step 5: Make a change and publish it

1. Edit a file in `www/` (for example a theme color in `www/js/themes.js`).
2. Refresh the browser to see it.
3. Run `npm test` and make sure everything says PASS.
4. Upload it:
   ```bash
   git add -A
   git commit -m "Describe what you changed"
   git push
   ```
5. About a minute later the live website updates automatically:
   **https://dewantechus.github.io/TapCount/**

---

## What to read next

| If you want to… | Read |
|-----------------|------|
| See what's finished and what's left to do | [PROJECT-STATUS.md](PROJECT-STATUS.md) |
| Understand how the code fits together | [ARCHITECTURE.md](ARCHITECTURE.md) |
| Add a theme, sound, or change the icon | [CUSTOMIZING.md](CUSTOMIZING.md) |
| Publish to Google Play, App Store, or desktop | [RELEASING.md](RELEASING.md) |
| Fix an error | [TROUBLESHOOTING.md](TROUBLESHOOTING.md) |
