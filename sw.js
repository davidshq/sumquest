// Network first, cache as fallback: online players always get the latest
// files, and every successful response refreshes the offline copy. ASSETS
// is pre-cached on install so the game works offline after the first
// visit. Add any new file the game loads to this list.
const CACHE = 'sumquest';
const ASSETS = [
  './',
  './index.html',
  './about.html',
  './print.html',
  './styles/pages.css',
  './styles/game.css',
  './src/game.js',
  './src/puzzles.js',
  './src/tutorials.js',
  './src/characters.js',
  './src/audio.js',
  './src/storage.js',
  './src/state.js',
  './src/scenes.js',
  './src/finale.js',
  './src/worksheet.js',
  './src/print.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // "reload" skips the HTTP cache, so the offline copy is never a mix
      // of old and new files.
      .then((cache) =>
        cache.addAll(
          ASSETS.map((url) => new Request(url, { cache: 'reload' })),
        ),
      )
      // Take over from an older worker straight away instead of waiting
      // for every tab to close.
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  // Remove caches from earlier versions (sumquest-v1, sumquest-v2).
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('sumquest-'))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request) {
  try {
    // "no-cache" makes the browser check with the server instead of using
    // its HTTP cache. Otherwise, right after a deploy, a stale module can be
    // mixed with fresh ones and the game fails to start.
    const response = await fetch(request, { cache: 'no-cache' });
    if (response.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    // Offline: ignore query strings such as ?utm_source=… when matching.
    const cached = await caches.match(request, { ignoreSearch: true });
    return cached ?? Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (
    request.method !== 'GET' ||
    new URL(request.url).origin !== self.location.origin
  )
    return;
  event.respondWith(networkFirst(request));
});
