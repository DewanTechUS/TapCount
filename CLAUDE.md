# CLAUDE.md: context for Claude Code

TapCount: a lightweight tap counter (tap/press key → count) with 50 synthesized sounds,
10 themes, vibration toggle and a configurable tap key (default Space).
One web codebase in `www/` shipped to Web (GitHub Pages PWA), Android + iOS (Capacitor),
and Windows/macOS/Linux (Electron).

## Start here
- New computer setup: `docs/GETTING-STARTED.md`
- What's done / what's next / links: `docs/PROJECT-STATUS.md` (keep it updated)
- How the code fits together: `docs/ARCHITECTURE.md`
- Releases & store submission: `docs/RELEASING.md`
- Known problems: `docs/TROUBLESHOOTING.md`

## Commands
- `npm start`: serve `www/` at http://localhost:8080
- `npm test`: headless Chrome end-to-end tests (`tests/e2e.mjs`); must pass before committing
- `npm run desktop`: Electron window
- `npx cap sync`: copy `www/` into android/ and ios/ after web changes
- `npm run icons` + `npm run mobile:icons`: regenerate all icons

## Code rules
- Plain HTML/CSS/JS, **no framework, no build step, no ES modules** (desktop loads from `file://`).
  Each `www/js/*.js` file is an IIFE exposing one global; `app.js` loads last.
- Human-readable code is a priority: every file has a header comment and every function a
  one-line comment saying what it does.
- Colors only via theme CSS variables (`var(--accent)` etc.), never hard-coded.
- Never rename existing theme/sound ids (they're saved on users' devices).
- State flow: change `state` → `saveState()` → `render…()`.
- Add a `check(...)` in `tests/e2e.mjs` for every new feature.
- Version lives in 6 places; see `docs/RELEASING.md` step 1.
- App ID is `com.dewantech.tapcount` (capacitor.config.json + package.json build.appId). Do not change it.

## Developer (public, OK to show)
- Dewan Mahmud, Full-Stack Software Engineer: https://dewanmahmud.com, GitHub @DewanTechUS.
  Credited in the app (Settings → About), README, LICENSE, package.json author.

## Privacy rules (owner's explicit request)
- **Never put private information in tracked files** (personal email, passwords,
  keystore paths, account logins). The repo is public.
- Personal info lives in `PRIVATE-NOTES.md` (git-ignored, local only). Template: `PRIVATE-NOTES.example.md`.
- Commits must use the GitHub noreply email `221415561+DewanTechUS@users.noreply.github.com`
  (check `git config user.email` before committing on a new machine).

## Environment notes (original Windows dev PC)
- VC++ Redistributable missing → Electron postinstall fails; workaround in TROUBLESHOOTING.md.
- Smart App Control blocks unsigned exes → can't launch Electron/desktop builds there.
- GitHub CLI (`gh`) is not installed; git push works via cached credentials.
