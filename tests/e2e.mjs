/**
 * tests/e2e.mjs — End-to-end test of the web app in a real (headless) browser.
 *
 * Usage:
 *   npm test                          run all checks
 *   npm test -- --screenshots out/    also save screenshots into out/
 *   APP_URL=https://dewantechus.github.io/TapCount/ npm test   test the live site
 *
 * How it works (no test libraries needed):
 *   1. Starts the local web server (scripts/serve.mjs) on port 8090.
 *   2. Starts Chrome or Edge in headless mode with remote debugging on.
 *   3. Drives the page through the Chrome DevTools Protocol (CDP): real mouse
 *      clicks and real key presses, exactly like a user.
 *   4. Prints PASS/FAIL per check and exits with code 1 if anything failed.
 *
 * Set CHROME_PATH if your browser is installed somewhere unusual.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SERVER_PORT = 8090;
const DEBUG_PORT = 9333;
const APP_URL = process.env.APP_URL || `http://localhost:${SERVER_PORT}/`;
const screenshotDir = readScreenshotArg();

/* ------------------------------------------------------------------ */
/* Browser + server startup                                            */
/* ------------------------------------------------------------------ */

/** Finds an installed Chromium-based browser (Chrome, Edge, Chromium). */
function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  const found = candidates.find((path) => path && existsSync(path));
  if (!found) throw new Error('No Chrome/Edge found. Set CHROME_PATH to your browser executable.');
  return found;
}

function readScreenshotArg() {
  const index = process.argv.indexOf('--screenshots');
  return index > -1 ? process.argv[index + 1] : null;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Retries an async function until it succeeds (used while processes boot). */
async function retry(fn, attempts = 40, delay = 250) {
  for (let i = 0; i < attempts; i++) {
    try { return await fn(); } catch { await wait(delay); }
  }
  return fn();
}

/* ------------------------------------------------------------------ */
/* Chrome DevTools Protocol helpers                                    */
/* ------------------------------------------------------------------ */

/** Opens a CDP connection to the browser's first tab and returns small helpers. */
async function connectToPage() {
  const targets = await retry(async () => (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json`)).json());
  const tab = targets.find((target) => target.type === 'page');
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));

  let nextId = 0;
  const waiting = new Map();
  const pageErrors = [];

  socket.onmessage = (message) => {
    const data = JSON.parse(message.data);
    if (data.id && waiting.has(data.id)) {
      waiting.get(data.id)(data);
      waiting.delete(data.id);
    }
    if (data.method === 'Runtime.exceptionThrown') {
      pageErrors.push(data.params.exceptionDetails.exception?.description || data.params.exceptionDetails.text);
    }
  };

  /** Sends one CDP command and waits for its answer. */
  const send = (method, params = {}) => new Promise((resolve) => {
    const id = ++nextId;
    waiting.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });

  /** Runs JavaScript inside the page and returns the result. */
  const evaluate = async (expression) =>
    (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value;

  /** Presses and releases a key (code like "Space", key like " ", keyCode like 32). */
  const pressKey = async (code, key, keyCode) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key, windowsVirtualKeyCode: keyCode });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key, windowsVirtualKeyCode: keyCode });
  };

  /** Scrolls an element into view and clicks its center with the mouse. */
  const click = async (selector) => {
    await evaluate(`document.querySelector('${selector}').scrollIntoView({ block: 'center' })`);
    await wait(50);
    const [x, y] = await evaluate(`(() => {
      const r = document.querySelector('${selector}').getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    })()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  };

  const setViewport = (width, height) =>
    send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });

  const reload = async () => { await send('Page.reload'); await wait(800); };

  const screenshot = async (name) => {
    if (!screenshotDir) return;
    const { result } = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(screenshotDir, name), Buffer.from(result.data, 'base64'));
  };

  await send('Runtime.enable');
  await send('Page.enable');
  return { send, evaluate, pressKey, click, setViewport, reload, screenshot, pageErrors, close: () => socket.close() };
}

/* ------------------------------------------------------------------ */
/* The checks                                                          */
/* ------------------------------------------------------------------ */

async function runChecks(page) {
  const results = [];
  const check = (name, passed, detail = '') => results.push({ name, passed, detail });

  const count = () => page.evaluate(`document.getElementById('countValue').textContent`);
  const accentColor = () => page.evaluate(`getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()`);
  const saveState = (state) => page.evaluate(`localStorage.setItem('tapcount:v1', '${JSON.stringify(state)}')`);

  // --- Fresh start ---
  await page.setViewport(400, 800);
  await page.send('Page.navigate', { url: APP_URL });
  await wait(1200);
  await page.evaluate('localStorage.clear()');
  await page.reload();

  check('starts at 0', (await count()) === '0');
  check('has 50 sounds', (await page.evaluate(`document.querySelectorAll('[data-sound-id]').length`)) === 50);
  check('has 10 themes', (await page.evaluate(`document.querySelectorAll('[data-theme-id]').length`)) === 10);
  check('credits the developer', (await page.evaluate(`document.getElementById('developerLink')?.href`)) === 'https://dewanmahmud.com/');
  await page.screenshot('1-start.png');

  // --- Counting with mouse and keyboard ---
  for (let i = 0; i < 3; i++) await page.click('#tapArea');
  check('3 clicks count 3', (await count()) === '3');

  await page.pressKey('Space', ' ', 32);
  await page.pressKey('Space', ' ', 32);
  check('Space counts (5)', (await count()) === '5');
  check('label says "taps"', (await page.evaluate(`document.getElementById('countLabel').textContent`)) === 'taps');

  await page.pressKey('Backspace', 'Backspace', 8);
  check('Backspace undoes (4)', (await count()) === '4');

  await page.click('#undoButton');
  check('Undo button undoes (3)', (await count()) === '3');

  await page.evaluate(`document.getElementById('soundToggle').focus()`);
  await page.pressKey('Space', ' ', 32);
  const soundStillOn = (await page.evaluate(`document.getElementById('soundToggle').getAttribute('aria-pressed')`)) === 'true';
  check('Space on a focused button counts instead of pressing it', (await count()) === '4' && soundStillOn);
  await page.screenshot('2-counted.png');

  // --- Settings panel ---
  await page.click('#settingsButton');
  check('settings opens', await page.evaluate(`!document.getElementById('settingsOverlay').hidden`));

  await page.pressKey('Space', ' ', 32);
  check('Space does nothing while settings is open', (await count()) === '4');

  await page.click('#keyButton');
  await page.pressKey('KeyK', 'k', 75);
  check('tap key can be changed to K', (await page.evaluate(`document.getElementById('keyLabel').textContent`)) === 'K');

  await page.click('[data-sound-id="bell-chime"]');
  check('sound can be selected', (await page.evaluate(`document.getElementById('currentSoundName').textContent`)) === 'Bells · Chime');

  await page.click('[data-theme-id="ocean"]');
  check('theme can be selected', (await accentColor()) === '#38bdf8');
  await page.screenshot('3-settings.png');

  await page.pressKey('Escape', 'Escape', 27);
  check('Escape closes settings', await page.evaluate(`document.getElementById('settingsOverlay').hidden`));

  await page.pressKey('KeyK', 'k', 75);
  check('new tap key K counts (5)', (await count()) === '5');
  await page.pressKey('Space', ' ', 32);
  check('old key Space no longer counts', (await count()) === '5');

  // --- Remembering ---
  await page.reload();
  check('count is remembered after reload', (await count()) === '5');
  check('theme is remembered after reload', (await accentColor()) === '#38bdf8');

  // --- Reset ---
  await page.click('#resetButton');
  await page.screenshot('4-confirm-reset.png');
  await page.click('#confirmReset');
  check('reset returns to 0', (await count()) === '0');

  // --- Big numbers ---
  await saveState({ count: 12345678, themeId: 'daylight' });
  await page.reload();
  const fits = await page.evaluate(`document.getElementById('countValue').getBoundingClientRect().width <= innerWidth`);
  check('12,345,678 fits on a phone screen', fits);
  await page.screenshot('5-big-number.png');

  // --- Desktop size ---
  await page.setViewport(1280, 800);
  await saveState({ count: 42, themeId: 'neon' });
  await page.reload();
  await page.screenshot('6-desktop.png');

  // --- Sound engine ---
  const soundResult = await page.evaluate(`(() => {
    try {
      for (const group of SoundLibrary.SOUND_GROUPS) for (const sound of group.sounds) SoundLibrary.play(sound.id);
      return 'ok';
    } catch (error) { return error.message; }
  })()`);
  check('all 50 sounds play without errors', soundResult === 'ok', soundResult);

  check('no JavaScript errors on the page', page.pageErrors.length === 0, page.pageErrors.join(' | '));
  return results;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function main() {
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });

  const server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT: String(SERVER_PORT) } });
  const profileDir = await mkdtemp(join(tmpdir(), 'tapcount-test-'));
  const browser = spawn(findBrowser(), [
    '--headless=new',
    `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${profileDir}`,
    '--autoplay-policy=no-user-gesture-required',
    '--no-first-run',
    'about:blank',
  ]);

  let failed = 0;
  try {
    await retry(() => fetch(APP_URL));
    const page = await connectToPage();
    const results = await runChecks(page);
    page.close();

    for (const { name, passed, detail } of results) {
      console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}${!passed && detail ? `  (${detail})` : ''}`);
      if (!passed) failed++;
    }
    console.log(`\n${results.length - failed}/${results.length} checks passed.`);
  } finally {
    browser.kill();
    server.kill();
    await wait(300);
    await rm(profileDir, { recursive: true, force: true }).catch(() => {});
  }
  process.exit(failed ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
