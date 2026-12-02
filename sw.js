// Offline: app shell cache-first, trip data network-first, map tiles cache-first.
const V = 'v12';
const SHELL = 'shell-' + V;
const TILES = 'tiles-v2';
const ASSETS = 'mapassets-v1';
const DATA = 'data-v1';
const DEM = 'dem-v1';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css', 'vendor/qrcode.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'data.enc.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => (k.startsWith('shell-') && k !== SHELL) || k === 'tiles-v1').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function cacheFirst(req, name, key) {
  const k = key || req;
  const hit = await caches.match(k, { ignoreSearch: name === SHELL });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) (await caches.open(name)).put(k, res.clone());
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
// vector tiles: stored without the weekly version folder, so saved maps keep working
const tileKey = (u) => u.replace(/\/planet\/[^/]+\/(\d+\/\d+\/\d+\.pbf)/, '/planet/$1');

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
  if (url.hostname === 'tiles.openfreemap.org') {
    if (/\/planet\/[^/]+\/\d+\/\d+\/\d+\.pbf$/.test(url.pathname)) { e.respondWith(cacheFirst(req, TILES, tileKey(req.url))); return; }
    if (url.pathname.startsWith('/styles/') || /^\/planet\/?$/.test(url.pathname)) { e.respondWith(networkFirst(req, ASSETS)); return; }
    e.respondWith(cacheFirst(req, ASSETS));
    return;
  }
  if (url.hostname === 's3.amazonaws.com' && url.pathname.startsWith('/elevation-tiles-prod/')) { e.respondWith(cacheFirst(req, DEM)); return; }
  if (url.hostname === 'api.open-meteo.com' || url.hostname === 'router.project-osrm.org') { e.respondWith(networkFirst(req, DATA)); }
});
