/**
 * sw.js — Service worker: makes the website version work offline.
 *
 * Strategy "stale-while-revalidate": answer instantly from the cache, then
 * quietly fetch a fresh copy for next time. Updates arrive automatically.
 * Change CACHE_NAME when you release a big update to clear old files.
 */
const CACHE_NAME = 'tapcount-1.0.0';

const APP_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/storage.js',
  './js/themes.js',
  './js/sounds.js',
  './js/haptics.js',
  './js/keybinding.js',
  './js/history.js',
  './js/app.js',
  './fonts/nunito-latin.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

/** On install: download and store all app files. */
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

/** On activate: delete caches from older versions. */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))),
    ),
  );
  self.clients.claim();
});

/** On every request: serve from cache, refresh in the background. */
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request, { ignoreSearch: true });
      const network = fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
