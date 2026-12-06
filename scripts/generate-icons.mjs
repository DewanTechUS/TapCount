/**
 * scripts/generate-icons.mjs — Creates every icon and splash screen from one design.
 * Usage:  npm run icons
 *
 * Outputs:
 *   www/icons/*        website / PWA icons + favicon
 *   build/icon.png     desktop app icon (Windows, macOS, Linux)
 *   assets/*           source images for Android/iOS (then run `npm run mobile:icons`)
 */
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

// Brand colors: the same warm green / yellow / red mix as the default "Orchard" theme.
const BRAND_FROM = '#2fae66';   // green (top-left)
const BRAND_TO = '#145a36';     // deep green (bottom-right)
const RING_OUTER = '#ffc83d';   // yellow
const RING_INNER = '#b9f3cf';   // light green
const CENTER = '#ff5d4e';       // red
const SPLASH_BG = '#10241a';

/** The "tap ripple" mark, drawn on a 1024×1024 canvas: two rings + a 3D center button. */
const GLYPH = `
  <g fill="none" stroke-linecap="round">
    <circle cx="512" cy="512" r="300" stroke="${RING_OUTER}" stroke-width="34" opacity="0.9"/>
    <circle cx="512" cy="512" r="212" stroke="${RING_INNER}" stroke-width="30" opacity="0.75"/>
  </g>
  <circle cx="512" cy="530" r="126" fill="#9c2a20"/>
  <circle cx="512" cy="512" r="126" fill="${CENTER}"/>
  <ellipse cx="478" cy="470" rx="54" ry="34" fill="#fff" opacity="0.45"/>`;

const GRADIENT = `
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${BRAND_FROM}"/>
      <stop offset="1" stop-color="${BRAND_TO}"/>
    </linearGradient>
  </defs>`;

/** Full icon. rounded=true for web/desktop; false (square, no transparency) for app stores. */
function iconSvg({ rounded }) {
  const radius = rounded ? 230 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${GRADIENT}
    <rect width="1024" height="1024" rx="${radius}" fill="url(#g)"/>${GLYPH}</svg>`;
}

/** Glyph shrunk into the "safe zone" for Android adaptive / maskable icons. */
function glyphOnlySvg(scale) {
  const offset = (1024 * (1 - scale)) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
    <g transform="translate(${offset} ${offset}) scale(${scale})">${GLYPH}</g></svg>`;
}

function backgroundSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${GRADIENT}<rect width="1024" height="1024" fill="url(#g)"/></svg>`;
}

function maskableSvg() {
  const offset = (1024 * 0.25) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${GRADIENT}
    <rect width="1024" height="1024" fill="url(#g)"/>
    <g transform="translate(${offset} ${offset}) scale(0.75)">${GLYPH}</g></svg>`;
}

/** Renders an SVG string to a PNG file at the given size. */
async function png(svg, size, outFile) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(outFile);
  console.log('  ✓', outFile);
}

/** Splash screen: dark background with the rounded icon in the middle. */
async function splash(outFile) {
  const icon = await sharp(Buffer.from(iconSvg({ rounded: true }))).resize(560, 560).png().toBuffer();
  await sharp({ create: { width: 2732, height: 2732, channels: 4, background: SPLASH_BG } })
    .composite([{ input: icon, gravity: 'center' }])
    .png()
    .toFile(outFile);
  console.log('  ✓', outFile);
}

async function main() {
  await Promise.all(['www/icons', 'build', 'assets'].map((dir) => mkdir(dir, { recursive: true })));

  console.log('Web / PWA');
  await writeFile('www/icons/icon.svg', iconSvg({ rounded: true }));
  await png(iconSvg({ rounded: true }), 32, 'www/icons/favicon-32.png');
  await png(iconSvg({ rounded: true }), 192, 'www/icons/icon-192.png');
  await png(iconSvg({ rounded: true }), 512, 'www/icons/icon-512.png');
  await png(maskableSvg(), 512, 'www/icons/maskable-512.png');
  await png(iconSvg({ rounded: false }), 180, 'www/icons/apple-touch-icon.png');

  console.log('Desktop');
  await png(iconSvg({ rounded: true }), 1024, 'build/icon.png');

  console.log('Mobile sources (for @capacitor/assets)');
  await png(iconSvg({ rounded: false }), 1024, 'assets/icon-only.png');
  await png(glyphOnlySvg(0.62), 1024, 'assets/icon-foreground.png');
  await png(backgroundSvg(), 1024, 'assets/icon-background.png');
  await splash('assets/splash.png');
  await splash('assets/splash-dark.png');

  console.log('Done.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
