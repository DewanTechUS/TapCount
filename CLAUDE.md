# CLAUDE.md: context for Claude Code

TapCount: a lightweight tap counter (tap / press a key → count) with counting history
and cloud backup, 50 synthesized sounds, 10 warm themes, 3D buttons, a vibration toggle
and a configurable tap key (default Space). One web codebase in `www/` ships to
Web (GitHub Pages PWA), Android + iOS (Capacitor 9) and Windows/macOS/Linux (Electron).

## Start here
- New computer setup: `docs/GETTING-STARTED.md`
- What's done / what's next / links / decisions: `docs/PROJECT-STATUS.md` (keep it updated)
- How the code fits together: `docs/ARCHITECTURE.md`
- Releases, versioning (7 places), store submission: `docs/RELEASING.md`
- Store listing text and privacy answers: `store/LISTING.md`
- Known problems and fixes: `docs/TROUBLESHOOTING.md`
- Owner's local-only notes (accounts, machine quirks): `PRIVATE-NOTES.md`, if present on this machine

## Commands
- `npm start`: serve `www/` at http://localhost:8080
- `npm test`: 45 headless-Chrome end-to-end checks (`tests/e2e.mjs`); **must pass before committing**
- `npm run screenshots`: store screenshots → `store/screenshots/` (git-ignored) + README images → `docs/images/`
- `npm run icons` then `npm run mobile:icons`: regenerate all icons + Play feature graphic
- `npx cap sync`: copy `www/` into android/ and ios/ after web changes
- `git push -f origin HEAD:release-check`: build every platform on GitHub without publishing
- `git tag vX.Y.Z && git push origin vX.Y.Z`: publish a release

## Requirements
- **Node.js 24+** (Capacitor 9 CLI requires it; `.nvmrc` and `package.json` engines say 24).

## Code rules
- Plain HTML/CSS/JS, **no framework, no build step, no ES modules** (desktop loads from `file://`).
  Each `www/js/*.js` file is an IIFE exposing one global; `app.js` loads last.
  Load order: storage, themes, sounds, haptics, keybinding, history, app.
- Human-readable code is a priority: every file has a header comment and every function a
  one-line comment saying what it does.
- Colors only via theme CSS variables (`--accent`, `--accent-2`, `--accent-3`, …), never hard-coded.
  The owner wants a warm green/yellow/red look, a clean design, 3D buttons (`--face` per button)
  and every tap clearly visible (the big button sinks: `.is-pressed`). Avoid plain blue or busy designs.
- Never rename existing theme/sound ids after release (saved on users' devices).
- State flow: change `state` → `saveState()` → `render…()`.
- User-provided text (history names, imported backups) is rendered with `textContent` only.
- New files in `www/` must be added to `APP_FILES` in `www/sw.js`.
- Add a `check(...)` in `tests/e2e.mjs` for every new feature.
- App ID is `com.dewantech.tapcount` (capacitor.config.json + package.json build.appId). Do not change it.

## Developer (public, OK to show)
- Dewan Mahmud, Full-Stack Software Engineer: https://dewanmahmud.com, GitHub @DewanTechUS.
  Credited in the app (Settings → About), README, LICENSE, PRIVACY, package.json author.

## Privacy rules (owner's explicit request)
- **Never put private information in tracked files** (personal email, passwords,
  keystore paths, account logins, machine details). The repo is public.
- Private info lives in `PRIVATE-NOTES.md` (git-ignored, local only). Template: `PRIVATE-NOTES.example.md`.
- Commits must use the GitHub noreply email `221415561+DewanTechUS@users.noreply.github.com`
  (check `git config user.email` before committing on a new machine).
- Before every commit, check the staged diff for personal emails or secrets.
- README is the public face: keep it professional, user-focused, no internal or machine notes.
