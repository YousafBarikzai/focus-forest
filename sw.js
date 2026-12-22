// Offline-first service worker. __BUILD__ is stamped with the commit id by the deploy workflow,
// so every release gets a fresh cache and old ones are removed.
const BUILD = '__BUILD__';
const CACHE = `focus-forest-${BUILD}`;
const ASSETS = ['./', './index.html', './css/styles.css', './css/kingdom.css', './css/woodland.woff2', './manifest.webmanifest', './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
  './js/app.js', './js/util.js', './js/state.js', './js/art.js', './js/ui.js', './js/timer.js', './js/fx.js', './js/views.js', './js/share.js',
  './js/px.js', './js/nature.js', './js/chars.js', './js/buildings.js', './js/decor.js', './js/catalog.js', './js/world.js', './js/engine.js', './js/pix.js', './js/village.js', './js/ambient.js',
  './js/realm.js', './js/furniture.js', './js/rooms.js', './js/bits.js', './js/life.js', './js/scenes.js'];

// Fetch every file fresh (never a mix of old and new), then take over at once so the next reload is the new version.
// Open pages have already loaded all their modules, so switching underneath them is safe.
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('focus-forest-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
