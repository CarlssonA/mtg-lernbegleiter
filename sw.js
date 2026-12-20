// Bei jeder Änderung an der App hochzählen, sonst sehen installierte Geräte die alte Version.
const VERSION = 1;

// Andere Projekte unter carlssona.github.io teilen sich denselben Cache-Speicher, daher der Präfix.
const PREFIX = 'mtg-lernbegleiter-';
const CACHE = `${PREFIX}v${VERSION}`;

const FILES = [
  './',
  'styles.css',
  'app.js',
  'js/dom.js',
  'js/state.js',
  'js/terms.js',
  'js/navigator.js',
  'js/glossar.js',
  'data/steps.json',
  'data/keywords.json',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // "reload" umgeht den Browser-Cache, damit nie alte und neue Dateien gemischt werden.
    await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(request.mode === 'navigate' ? './' : request);
    return hit ?? fetch(request);
  })());
});
