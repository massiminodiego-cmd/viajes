// Offline: app shell cache-first, trip data network-first, map tiles cache-first.
const V = 'v1';
const SHELL = 'shell-' + V;
const TILES = 'tiles-v1';
const DATA = 'data-v1';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'vendor/leaflet.js', 'vendor/leaflet.css', 'vendor/qrcode.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'data.enc.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('shell-') && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function cacheFirst(req, name) {
  const hit = await caches.match(req, { ignoreSearch: name === SHELL });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) (await caches.open(name)).put(req, res.clone());
  return res;
}
async function networkFirst(req, name) {
  try {
    const res = await fetch(req);
    if (res.ok) (await caches.open(name)).put(req, res.clone());
    return res;
  } catch (e) {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    throw e;
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.endsWith('data.enc.json')) { e.respondWith(networkFirst(req, SHELL)); return; }
    if (req.mode === 'navigate') { e.respondWith(networkFirst(req, SHELL).catch(() => caches.match('index.html'))); return; }
    e.respondWith(cacheFirst(req, SHELL));
    return;
  }
  if (url.hostname.endsWith('basemaps.cartocdn.com')) { e.respondWith(cacheFirst(req, TILES)); return; }
  if (url.hostname === 'api.open-meteo.com' || url.hostname === 'router.project-osrm.org') { e.respondWith(networkFirst(req, DATA)); }
});
