/**
 * scripts/screenshots.mjs — Creates App Store / Google Play / README screenshots.
 * Usage:  npm run screenshots
 *
 * Opens the real app in headless Chrome/Edge with demo data and saves PNGs into
 * store/screenshots/<device>/. The sizes match what the stores ask for:
 *
 *   iphone-6.9    1320 × 2868   App Store, required iPhone size
 *   iphone-6.5    1242 × 2688   App Store, older iPhone size
 *   ipad-13       2064 × 2752   App Store, iPad
 *   android-phone 1080 × 1920   Google Play, phone
 *   android-tab   1600 × 2560   Google Play, 10-inch tablet
 *   desktop       2560 × 1600   README / website
 *
 * It also refreshes the small README images in docs/images/.
 *
 * Set CHROME_PATH if your browser is in an unusual place.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const SERVER_PORT = 8091;
const DEBUG_PORT = 9334;
const APP_URL = `http://localhost:${SERVER_PORT}/`;
const OUTPUT_DIR = 'store/screenshots';

/** Device sizes: CSS width/height × scale = final pixel size. */
const DEVICES = [
  { name: 'iphone-6.9', width: 440, height: 956, scale: 3 },
  { name: 'iphone-6.5', width: 414, height: 896, scale: 3 },
  { name: 'ipad-13', width: 1032, height: 1376, scale: 2 },
  { name: 'android-phone', width: 360, height: 640, scale: 3 },
  { name: 'android-tablet', width: 800, height: 1280, scale: 2 },
  { name: 'desktop', width: 1280, height: 800, scale: 2 },
];

/** The scenes captured on every device. */
const SCENES = [
  { file: '1-counter.png', theme: 'orchard', count: 128 },
  { file: '2-history.png', theme: 'orchard', count: 42, open: 'history' },
  { file: '3-themes.png', theme: 'watermelon', count: 256, open: 'settings', scrollTo: '.group:has(#themeGrid)' },
  { file: '4-light-theme.png', theme: 'sunrise', count: 1024 },
  { file: '5-sounds.png', theme: 'lagoon', count: 77, open: 'settings', scrollTo: '.group:has(#soundList)' },
];

/** Demo history shown in the screenshots. */
function demoHistory() {
  const day = 24 * 60 * 60 * 1000;
  const items = [
    ['Push-ups', 120, 0.1], ['Rosary', 108, 0.6], ['Laps', 32, 1.2],
    ['Squats', 200, 2.1], ['Visitors', 57, 3.4], ['Push-ups', 110, 4.2],
  ];
  return items.map(([label, count, daysAgo], index) => ({
    id: `demo-${index}`,
    label,
    count,
    savedAt: new Date(Date.now() - daysAgo * day).toISOString(),
  }));
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ];
  const found = candidates.find((path) => path && existsSync(path));
  if (!found) throw new Error('No Chrome/Edge found. Set CHROME_PATH to your browser executable.');
  return found;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function retry(fn, attempts = 40) {
  for (let i = 0; i < attempts; i++) {
    try { return await fn(); } catch { await wait(250); }
  }
  return fn();
}

/** Minimal Chrome DevTools Protocol connection. */
async function connect() {
  const targets = await retry(async () => (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json`)).json());
  const socket = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  let nextId = 0;
  const waiting = new Map();
  socket.onmessage = (message) => {
    const data = JSON.parse(message.data);
    if (data.id && waiting.has(data.id)) { waiting.get(data.id)(data); waiting.delete(data.id); }
  };
  const send = (method, params = {}) => new Promise((resolve) => {
    const id = ++nextId;
    waiting.set(id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = (expression) => send('Runtime.evaluate', { expression, awaitPromise: true });
  return { send, evaluate, close: () => socket.close() };
}

async function captureScene(page, device, scene) {
  const state = { count: scene.count, themeId: scene.theme };
  await page.evaluate(`localStorage.setItem('tapcount:v1', ${JSON.stringify(JSON.stringify(state))})`);
  await page.evaluate(`localStorage.setItem('tapcount:history:v1', ${JSON.stringify(JSON.stringify(demoHistory()))})`);
  await page.send('Page.reload');
  await wait(900);

  if (scene.open) {
    await page.evaluate(`document.getElementById('${scene.open}Button').click()`);
    await wait(500);
  }
  if (scene.scrollTo) {
    await page.evaluate(`document.querySelector('${scene.scrollTo}').scrollIntoView({ block: 'start' })`);
    await wait(200);
  }

  const { result } = await page.send('Page.captureScreenshot', { format: 'png' });
  const folder = join(OUTPUT_DIR, device.name);
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, scene.file), Buffer.from(result.data, 'base64'));
  console.log(`  ✓ ${device.name}/${scene.file}  (${device.width * device.scale}×${device.height * device.scale})`);
}

/** Small copies of a few screenshots for the README (docs/images/). */
async function refreshReadmeImages() {
  await mkdir('docs/images', { recursive: true });
  for (const name of ['1-counter', '2-history', '3-themes', '4-light-theme']) {
    await sharp(join(OUTPUT_DIR, 'android-phone', `${name}.png`)).resize(360).png({ compressionLevel: 9, palette: true }).toFile(`docs/images/${name}.png`);
  }
  await sharp(join(OUTPUT_DIR, 'desktop', '1-counter.png')).resize(1200).png({ compressionLevel: 9, palette: true }).toFile('docs/images/desktop.png');
  console.log('  ✓ README images in docs/images/');
}

async function main() {
  const server = spawn(process.execPath, ['scripts/serve.mjs'], { env: { ...process.env, PORT: String(SERVER_PORT) } });
  const profileDir = await mkdtemp(join(tmpdir(), 'tapcount-shots-'));
  const browser = spawn(findBrowser(), [
    '--headless=new', `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${profileDir}`,
    '--hide-scrollbars', '--no-first-run', 'about:blank',
  ]);

  try {
    await retry(() => fetch(APP_URL));
    const page = await connect();
    await page.send('Page.enable');
    await page.send('Page.navigate', { url: APP_URL });
    await wait(1200);
    // Hide the blinking text cursor and the "or press Space" keyboard hint on touch devices.
    for (const device of DEVICES) {
      const isTouch = !device.name.startsWith('desktop');
      await page.send('Emulation.setDeviceMetricsOverride', {
        width: device.width, height: device.height, deviceScaleFactor: device.scale, mobile: isTouch,
      });
      await page.send('Emulation.setTouchEmulationEnabled', { enabled: isTouch });
      for (const scene of SCENES) await captureScene(page, device, scene);
    }
    page.close();
    await refreshReadmeImages();
    console.log(`\nDone. Screenshots are in ${OUTPUT_DIR}/`);
  } finally {
    browser.kill();
    server.kill();
    await wait(300);
    await rm(profileDir, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
