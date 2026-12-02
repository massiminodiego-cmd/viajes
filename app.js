{
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const ICON = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  fwd: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  go: '<svg viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
  ticket: '<svg viewBox="0 0 24 24"><path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/></svg>',
  car: '<svg viewBox="0 0 24 24"><path d="M5 16h14v-4l-2-5H7l-2 5zM7 16v2M17 16v2M5 12h14"/></svg>',
  fork: '<svg viewBox="0 0 24 24"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 2-2 6 0 8v10"/></svg>',
  plane: '<svg viewBox="0 0 24 24"><path d="M2 14l20-6-3 4-8 3-2 5-2-1 1-4-5 1z"/></svg>',
  walk: '<svg viewBox="0 0 24 24"><circle cx="13" cy="4" r="2"/><path d="M11 21l2-6-3-3 1-4 4 3 3 1M10 12l-2 4"/></svg>',
  bed: '<svg viewBox="0 0 24 24"><path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/></svg>',
  film: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/></svg>',
  umbrella: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 0 1 18 0zM12 12v6a2 2 0 0 0 4 0M12 3v0"/></svg>',
  alert: '<svg viewBox="0 0 24 24"><path d="M12 4l9 16H3zM12 10v4M12 17h.01"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19"/></svg>',
  cloudsun: '<svg viewBox="0 0 24 24"><path d="M9 4v1.5M3.5 9.5H5M5 5l1 1M13 5l-1 1"/><path d="M6.3 11.5A3.5 3.5 0 0 1 12.6 8"/><path d="M8 20h9a4 4 0 0 0 .5-8 5 5 0 0 0-9.5 1A3.5 3.5 0 0 0 8 20z"/></svg>',
  cloud: '<svg viewBox="0 0 24 24"><path d="M7 19h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 19z"/></svg>',
  fog: '<svg viewBox="0 0 24 24"><path d="M7 13h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.5 1.5A3.3 3.3 0 0 0 7 13zM4 17h16M6 21h12"/></svg>',
  rain: '<svg viewBox="0 0 24 24"><path d="M7 15h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 15zM8 18l-1 3M12 18l-1 3M16 18l-1 3"/></svg>',
  snow: '<svg viewBox="0 0 24 24"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/></svg>',
  storm: '<svg viewBox="0 0 24 24"><path d="M7 14h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 14zM13 15l-3 4h4l-3 4"/></svg>',
  thermo: '<svg viewBox="0 0 24 24"><path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v7"/></svg>',
};
const BOXICON = { leer: 'book', pelicula: 'film', datos: 'spark', buscar: 'search', kids: 'star', comer: 'fork', practico: 'info', lluvia: 'umbrella', ojo: 'alert' };
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtDay = (s) => { const d = pd(s); return `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`; };
const fmtRange = (a, b) => { const x = pd(a), y = pd(b); if (a === b) return `${WD[x.getDay()]} ${x.getDate()} ${MO[x.getMonth()]} ${x.getFullYear()}`; return x.getMonth() === y.getMonth() ? `${x.getDate()}–${y.getDate()} ${MO[y.getMonth()]} ${y.getFullYear()}` : `${x.getDate()} ${MO[x.getMonth()]} – ${y.getDate()} ${MO[y.getMonth()]} ${y.getFullYear()}`; };
const dayDiff = (a, b) => Math.round((pd(a) - pd(b)) / 864e5);
const isDesk = () => matchMedia('(min-width:900px)').matches;
const norm = (p) => p.normalize('NFC').trim().toLowerCase().replace(/\s+/g, '-');
const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const LISTEN = new Set(['leer', 'datos', 'kids', 'pelicula', 'buscar']);

const S = { data: null, trip: null, view: 'home', day: null, stop: null, me: null, watch: null, follow: false, speaking: null, sheetState: 'half' };
const sheet = $('#sheet'), sbody = $('#sbody'), fabs = $('#fabs'), home = $('#home');
let BOXES = [];

/* ---------------- toast ---------------- */
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }

/* ---------------- crypto ---------------- */
async function decrypt(enc, pass) {
  const b = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(norm(pass)), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(enc.salt), iterations: enc.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b(enc.iv) }, key, b(enc.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}

/* ---------------- map ---------------- */
const C = { green: '#4D7C0F', coral: '#EA580C' };
const OFM = 'https://tiles.openfreemap.org';
const darkQ = matchMedia('(prefers-color-scheme: dark)');
const DAYC = {
  light: ['#4D7C0F', '#EA580C', '#57534E', '#CA8A04', '#365314', '#9A3412', '#A16207', '#292524'],
  dark: ['#A3C76D', '#FB8B4E', '#D6D3D1', '#F2B23E', '#7FA14A', '#F0845C', '#E0B055', '#FAF7F2'],
};
const isDark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : darkQ.matches;
const dayColor = (n, mode) => { const a = DAYC[mode || (isDark() ? 'dark' : 'light')]; return a[(n - 1) % a.length]; };
const styleUrl = () => OFM + '/styles/' + ((document.documentElement.dataset.theme || (darkQ.matches ? 'dark' : 'light')) === 'dark' ? 'dark' : 'positron');
const map = new maplibregl.Map({ container: 'map', style: styleUrl(), center: [-3, 47], zoom: 4, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, fadeDuration: 0 });
map.touchZoomRotate.disableRotation();
map.addControl(new maplibregl.AttributionControl({ compact: true }), 'top-left');
let routeFC = { type: 'FeatureCollection', features: [] };
function applyRoutes() {
  if (!map.isStyleLoaded()) return;
  const src = map.getSource('trip-route');
  if (src) { src.setData(routeFC); return; }
  map.addSource('trip-route', { type: 'geojson', data: routeFC });
  map.addLayer({ id: 'trip-route-casing', type: 'line', source: 'trip-route', filter: ['==', ['get', 'dash'], false], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': ['get', 'cw'], 'line-opacity': 0.85 } });
  map.addLayer({ id: 'trip-route-line', type: 'line', source: 'trip-route', filter: ['==', ['get', 'dash'], false], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': ['get', 'w'], 'line-opacity': 0.9 } });
  map.addLayer({ id: 'trip-route-dash', type: 'line', source: 'trip-route', filter: ['==', ['get', 'dash'], true], layout: { 'line-cap': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 3, 'line-dasharray': [1.5, 2] } });
}
// relief: open elevation tiles (AWS Terrain Tiles, Terrarium format), shaded under the labels
const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
let curStyle = styleUrl();
function addRelief() {
  if (map.getSource('dem-hs')) return;
  const src = { type: 'raster-dem', tiles: [DEM], tileSize: 256, encoding: 'terrarium', maxzoom: 15, attribution: 'Relief © <a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a>' };
  map.addSource('dem-hs', src);
  map.addSource('dem-3d', { ...src });
  const dark = /\/dark$/.test(curStyle);
  const firstSym = (map.getStyle().layers || []).find((l) => l.type === 'symbol');
  map.addLayer({ id: 'relief', type: 'hillshade', source: 'dem-hs', paint: {
    'hillshade-exaggeration': dark ? 0.6 : 0.5,
    'hillshade-shadow-color': dark ? '#000000' : '#5b4a32',
    'hillshade-highlight-color': dark ? '#4a4440' : '#ffffff',
    'hillshade-accent-color': dark ? '#1c1917' : '#6b5a3e',
  } }, firstSym && firstSym.id);
  if (S.tilt) map.setTerrain({ source: 'dem-3d', exaggeration: 1.4 });
}
map.on('style.load', () => { try { addRelief(); } catch (e) {} applyRoutes(); });
function setStyleUrl(u) { curStyle = u; map.setStyle(u); }
let styleFallback = false;
map.on('error', (e) => {
  // if the dark style is missing, use the light one
  const msg = String((e && e.error && (e.error.url || e.error.message)) || '');
  if (!styleFallback && !map.isStyleLoaded() && /\/styles\/dark/.test(curStyle) && /styles/.test(msg)) { styleFallback = true; setStyleUrl(OFM + '/styles/positron'); }
});
darkQ.addEventListener('change', () => { styleFallback = false; setStyleUrl(styleUrl()); });
function setTilt(on) {
  S.tilt = on;
  const b = $('#tiltBtn'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  try {
    if (on) {
      if (map.getSource('dem-3d')) map.setTerrain({ source: 'dem-3d', exaggeration: 1.4 });
      map.dragRotate.enable(); map.touchPitch.enable(); map.touchZoomRotate.enableRotation();
      map.easeTo({ pitch: 60, duration: 800, animate: animOK() });
    } else {
      map.setTerrain(null);
      map.dragRotate.disable(); map.touchPitch.disable(); map.touchZoomRotate.disableRotation();
      map.easeTo({ pitch: 0, bearing: 0, duration: 600, animate: animOK() });
    }
  } catch (e) {}
}
const markers = {};
let meMk = null;

function headerH() { return $('.top').getBoundingClientRect().height; }
function sheetVisH() { return isDesk() ? 0 : sheet.getBoundingClientRect().height; }
function padding() {
  const top = headerH() + 28;
  if (isDesk()) return { top, left: 470, right: 70, bottom: 30 };
  const H = map.getContainer().clientHeight;
  return { top, left: 30, right: 72, bottom: Math.min(sheetVisH() + 24, Math.max(40, H - top - 160)) };
}
const animOK = () => map.isStyleLoaded() && S.view !== 'home';
function panTo(ll, z) {
  const zoom = z ?? Math.max(map.getZoom(), 14);
  const c = map.getContainer();
  const W = c.clientWidth, H = c.clientHeight;
  const top = headerH(), bottom = sheetVisH(), left = isDesk() ? 450 : 0;
  const tx = left + (W - left) / 2, ty = top + (H - top - bottom) / 2;
  map.flyTo({ center: [ll[1], ll[0]], zoom, offset: [tx - W / 2, ty - H / 2], duration: 700, essential: true, animate: animOK() });
}
function fitPts(pts, maxZoom) {
  if (!pts.length) return;
  const b = new maplibregl.LngLatBounds();
  for (const p of pts) b.extend([p[1], p[0]]);
  try { map.fitBounds(b, { padding: padding(), maxZoom, duration: 600, animate: animOK() }); } catch (e) {}
}
const segsOf = (r) => (r && r.length && Array.isArray(r[0][0]) ? r : [r || []]);
function numMap(d) { const m = {}; let n = 0; for (const s of d.stops) if (s.lat != null) m[s.id] = ++n; return m; }
function kindCls(s) { return s.kind === 'hotel' ? 'h' : s.kind === 'parking' ? 'p' : ''; }
function clearMarkers() { for (const k in markers) { markers[k].remove(); delete markers[k]; } }
function addMarker(key, s, txt, cls, onClick, color) {
  const el = document.createElement('div');
  el.innerHTML = `<div class="mk ${cls}">${esc(txt)}</div>`;
  if (color) { el.firstChild.style.background = color; el.firstChild.style.color = isDark() ? '#1C1917' : '#fff'; }
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', s.name);
  el.addEventListener('click', (e) => { e.stopPropagation(); onClick(); });
  markers[key] = new maplibregl.Marker({ element: el }).setLngLat([s.lon, s.lat]).addTo(map);
}
function setRoutes(list) { routeFC = { type: 'FeatureCollection', features: list }; applyRoutes(); }
function routeFeature(d, main, segs, dash) {
  return { type: 'Feature', properties: { day: d.n, dash, color: main ? C.green : dayColor(d.n), w: main ? 5 : 3, cw: main ? 8 : 5 }, geometry: { type: 'MultiLineString', coordinates: segs.map((seg) => seg.map((p) => [p[1], p[0]])) } };
}
function routeKey(d) { let h = 0; const str = JSON.stringify(d.route); for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return 'rt2:' + S.trip.id + ':' + d.n + ':' + h; }
function dayRoute(d) { const c = LS.get(routeKey(d), null); return c ? { segs: c, real: true } : { segs: segsOf(d.route), real: false }; }

function drawDay(d, fit = true) {
  clearMarkers();
  const nums = numMap(d), done = doneSet();
  const pts = [];
  for (const s of d.stops) {
    if (s.lat == null) continue;
    addMarker(s.id, s, nums[s.id], kindCls(s) + (done.has(s.id) ? ' done' : ''), () => openStop(s.id, true));
    if (!s.nofit) pts.push([s.lat, s.lon]);
  }
  for (const seg of segsOf(d.route)) for (const p of seg) pts.push(p);
  const r = dayRoute(d);
  setRoutes([routeFeature(d, true, r.segs, !r.real)]);
  if (!r.real && navigator.onLine) fetchRoute(d).then((x) => { if (x && S.day === d && S.view !== 'overview' && S.view !== 'home') setRoutes([routeFeature(d, true, x, false)]); });
  if (fit) fitPts(pts, 15);
}
function drawOverview(fit = true) {
  clearMarkers();
  const pts = [], missing = [];
  const feats = () => S.trip.days.map((d) => { const r = dayRoute(d); return routeFeature(d, false, r.segs, !r.real); });
  for (const d of S.trip.days) {
    if (!dayRoute(d).real) missing.push(d);
    const seen = new Set();
    for (const s of d.stops) {
      if (s.lat == null || s.nofit) continue;
      if (s.kind !== 'hotel' && s.kind !== 'sight') continue;
      const key = s.lat.toFixed(3) + s.lon.toFixed(3);
      if (seen.has(key)) continue; seen.add(key);
      addMarker('o-' + s.id, s, d.n, 'sm' + (s.kind === 'hotel' ? ' sq' : ''), () => openStop(s.id, true), dayColor(d.n));
      pts.push([s.lat, s.lon]);
    }
  }
  setRoutes(feats());
  if (missing.length && navigator.onLine) Promise.all(missing.map(fetchRoute)).then(() => { if (S.view === 'overview') setRoutes(feats()); });
  if (fit) fitPts(pts, 12);
}
async function fetchRoute(d) {
  try {
    const out = [];
    for (const seg of segsOf(d.route)) {
      if (seg.length < 2) continue;
      const coords = seg.map((p) => p[1] + ',' + p[0]).join(';');
      const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`);
      const j = await r.json();
      if (j.code !== 'Ok') return null;
      const raw = j.routes[0].geometry.coordinates;
      const pts = [];
      let last = null;
      for (const c of raw) {
        const p = [+c[1].toFixed(5), +c[0].toFixed(5)];
        if (!last || Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) > 0.0007) { pts.push(p); last = p; }
      }
      const end = raw[raw.length - 1]; pts.push([+end[1].toFixed(5), +end[0].toFixed(5)]);
      out.push(pts);
    }
    if (!out.length) return null;
    LS.set(routeKey(d), out);
    return out;
  } catch (e) { return null; }
}
function markerEl(id) { const m = markers[id]; return m ? m.getElement().firstChild : null; }
function selectMarker(id) {
  for (const k in markers) { const el = markers[k].getElement(); el.firstChild.classList.toggle('sel', k === id); el.style.zIndex = k === id ? 5 : ''; }
}

/* ---------------- location ---------------- */
let wantCenter = false;
function nearestTripKm() {
  let best = Infinity;
  for (const d of S.trip ? S.trip.days : []) for (const s of d.stops) if (s.lat != null && !s.nofit) best = Math.min(best, km(S.me, [s.lat, s.lon]));
  return best;
}
function centerOnMe() {
  wantCenter = false;
  panTo(S.me, Math.max(map.getZoom(), 14));
  const far = nearestTripKm();
  if (far > 150 && far < Infinity) toast(`You are here, ${Math.round(far).toLocaleString('en-GB')} km from this trip.`);
}
function onPos(p) {
  S.me = [p.coords.latitude, p.coords.longitude];
  if (!meMk) {
    const el = document.createElement('div'); el.className = 'me'; el.setAttribute('aria-label', 'You are here');
    meMk = new maplibregl.Marker({ element: el }).setLngLat([S.me[1], S.me[0]]).addTo(map);
    meMk.getElement().style.zIndex = 10;
  } else meMk.setLngLat([S.me[1], S.me[0]]);
  if (wantCenter) centerOnMe();
  updateDist();
}
function onGeoErr(e) {
  if (e.code === 1) {
    toast('Location is off for this app. On the iPhone: Settings → Privacy & Security → Location Services → Safari Websites → While Using the App.', 9000);
    stopGeo(); LS.del('geo');
  } else if (e.code === 2) {
    if (!S.me) toast('Location not available. Check that Location Services is on.', 5000);
  } else if (wantCenter && !S.me) toast('Still looking for GPS…');
}
function startGeo(center) {
  if (!('geolocation' in navigator)) { toast('This device has no location.'); return; }
  if (center) wantCenter = true;
  if (S.watch != null) {
    if (center) { if (S.me) centerOnMe(); else toast('Finding your location…'); }
    return;
  }
  $('#locBtn').classList.add('on');
  if (center) toast('Finding your location…');
  // a quick first fix, then precise updates
  navigator.geolocation.getCurrentPosition(onPos, onGeoErr, { enableHighAccuracy: false, maximumAge: 120000, timeout: 15000 });
  S.watch = navigator.geolocation.watchPosition(onPos, onGeoErr, { enableHighAccuracy: true, maximumAge: 10000, timeout: 60000 });
  LS.set('geo', 1);
}
function stopGeo() {
  if (S.watch != null) navigator.geolocation.clearWatch(S.watch);
  S.watch = null; wantCenter = false; $('#locBtn').classList.remove('on');
}
function km(a, b) {
  const R = 6371, r = Math.PI / 180;
  const dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function distTxt(s) {
  if (!S.me || s.lat == null) return '';
  const d = km(S.me, [s.lat, s.lon]);
  return d < 1 ? `${Math.round(d * 1000)} m from you` : `${d < 10 ? d.toFixed(1) : Math.round(d)} km from you`;
}
function updateDist() {
  for (const el of document.querySelectorAll('[data-dist]')) { const s = findStop(el.dataset.dist); if (s) el.textContent = distTxt(s); }
}

/* ---------------- helpers ---------------- */
function findStop(id, trip = S.trip) { for (const d of trip.days) for (const s of d.stops) if (s.id === id) return s; return null; }
function dayOf(id) { return S.trip.days.find((d) => d.stops.some((s) => s.id === id)); }
function doneSet() { return new Set(LS.get('done:' + S.trip.id, [])); }
function toggleDone(id) { const set = doneSet(); set.has(id) ? set.delete(id) : set.add(id); LS.set('done:' + S.trip.id, [...set]); return set.has(id); }
function wazeUrl(s) {
  if (s.q) return 'https://waze.com/ul?q=' + encodeURIComponent(s.q) + (s.lat != null ? `&ll=${s.lat},${s.lon}` : '') + '&navigate=yes';
  return `https://waze.com/ul?ll=${s.lat},${s.lon}&navigate=yes`;
}
function bookingById(id) { return (S.trip.bookings || []).find((b) => b.id === id); }
function tagHTML(t) { const c = { gratis: 'gratis', pago: 'pago', reservar: 'pago', opcional: 'opc' }[t] || 'hora'; return `<span class="tag ${c}">${esc(t)}</span>`; }
function kindIcon(s) { return { drive: ICON.car, food: ICON.fork, transport: ICON.plane, walk: ICON.walk, hotel: ICON.bed, parking: ICON.car }[s.kind] || ICON.clock; }
function spoken(b) {
  const parts = [b.title.replace(/^Antes de llegar · /, '')];
  if (b.text) parts.push(b.text);
  if (b.items) parts.push(...b.items);
  return parts.map((x) => x.replace(/[.:]?\s*$/, '.')).join('\n');
}
function boxHTML(b) {
  const i = BOXES.push(b) - 1;
  const txt = b.text ? b.text.split('\n\n').map((p) => `<p>${mk(esc(p))}</p>`).join('') : '';
  const items = b.items ? `<ul>${b.items.map((x) => `<li>${mk(esc(x))}</li>`).join('')}</ul>` : '';
  const play = LISTEN.has(b.type) ? `<button class="play" type="button" data-say="${i}" aria-label="Listen">${ICON.play}<span>Listen</span></button>` : '';
  const ic = ICON[BOXICON[b.type]] || ICON.info;
  return `<div class="box ${esc(b.type)}${LISTEN.has(b.type) ? ' story' : ''}"><h3><span class="bi" aria-hidden="true">${ic}</span><span class="sp">${esc(b.title)}</span>${play}</h3>${txt}${items}</div>`;
}


/* ---------------- words: marks in stories, word card, word hunt ---------------- */
let MARKED = new Set();
const wordsOf = (t = S.trip) => (t && t.words) || [];
const wordById = (id) => wordsOf().find((w) => w.id === id);
const formsOf = (w) => [...w.w.split(' / '), ...(w.alt || [])].filter(Boolean);
let WRX = null, WRXtrip = null, WFORM = new Map();
function wordRx() {
  if (WRXtrip === S.trip) return WRX;
  WRXtrip = S.trip; WFORM = new Map();
  const forms = [];
  for (const w of wordsOf()) for (const f of formsOf(w)) { const k = f.toLocaleLowerCase('es'); if (!WFORM.has(k)) { WFORM.set(k, w.id); forms.push(f); } }
  forms.sort((a, b) => b.length - a.length);
  WRX = forms.length ? new RegExp('(^|[^\\p{L}\\p{N}])(' + forms.map((f) => esc(f).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}\\p{N}])', 'giu') : null;
  return WRX;
}
function mk(html) {
  // mark the first time each word shows in this view; tap opens the word card
  const rx = wordRx(); if (!rx) return html;
  return html.replace(rx, (m, pre, f) => {
    const id = WFORM.get(f.toLocaleLowerCase('es'));
    if (!id || MARKED.has(id)) return m;
    MARKED.add(id);
    return `${pre}<button type="button" class="wd" data-word="${esc(id)}">${f}</button>`;
  });
}
const wordsAt = (ids) => { const set = new Set(ids); return wordsOf().filter((w) => w.at.some((a) => set.has(a))); };
function wordChips(list, title) {
  if (!list.length) return '';
  return `<div class="sec wsec"><span>${esc(title)}</span><button class="lnkbtn" type="button" data-words="1">All words</button></div>
    <div class="wchips">${list.map((w) => `<button class="wchip${isFound(w.id) ? ' f' : ''}" type="button" data-word="${esc(w.id)}"><b>${esc(w.w)}</b><small>${esc(w.es)}</small></button>`).join('')}</div>`;
}
const players = () => LS.get('players', []);
const foundKey = () => 'found:' + S.trip.id;
const foundMap = () => LS.get(foundKey(), {});
const foundBy = (id) => foundMap()[id] || [];
const isFound = (id) => foundBy(id).length > 0;
function toggleFound(id, who) {
  const m = foundMap(), a = new Set(m[id] || []);
  a.has(who) ? a.delete(who) : a.add(who);
  if (a.size) m[id] = [...a]; else delete m[id];
  LS.set(foundKey(), m);
  return a.has(who);
}
function scoreHTML() {
  const ws = wordsOf(), ps = players(), m = foundMap();
  if (!ps.length) return `<b>${ws.filter((w) => (m[w.id] || []).length).length}</b> of ${ws.length} found`;
  return ps.map((p) => `<span class="sc"><b>${ws.filter((w) => (m[w.id] || []).includes(p)).length}</b> ${esc(p)}</span>`).join('') + `<span class="muted"> of ${ws.length}</span>`;
}
function initialOf(p) {
  // first letter, or two letters when two players share the first one
  const ps = players(), one = (x) => x.slice(0, 1).toUpperCase();
  return ps.filter((x) => one(x) === one(p)).length > 1 ? p.slice(0, 2) : one(p);
}
const rowMarks = (id) => foundBy(id).map((p) => (p === '*' ? '✓' : esc(initialOf(p)))).join(' ');
function voiceFor(lang) {
  if (!lang || !('speechSynthesis' in window)) return null;
  if (/^es/i.test(lang)) { if (!voice) pickVoice(); return voice; }
  const base = lang.split('-')[0].toLowerCase();
  let best = null, bs = -1;
  for (const v of speechSynthesis.getVoices()) {
    const vl = v.lang.replace('_', '-');
    if (vl.split('-')[0].toLowerCase() !== base || NOVELTY.test(v.name)) continue;
    let sc = 0;
    if (/premium/i.test(v.name)) sc += 40; else if (/enhanced|mejorad/i.test(v.name)) sc += 25;
    if (vl.toLowerCase() === lang.toLowerCase()) sc += 6;
    if (v.localService) sc += 2;
    if (sc > bs) { bs = sc; best = v; }
  }
  return best;
}
function wordPieces(w) {
  // the word in its own language (or the written pronunciation), then the meaning in Spanish
  const sp = voiceFor('es-ES'), spl = sp ? sp.lang : 'es-ES';
  const v = w.tts ? voiceFor(w.tts) : null;
  const word = w.w.split(' · ')[0].replace(/ \/ /g, ', ');
  const first = v ? { t: word, v, l: v.lang, r: voiceRate() * 0.85, end: true }
    : { t: (w.say || word).split(',')[0].replace(/ · /g, ', ').replace(/-/g, ''), v: sp, l: spl, r: voiceRate() * 0.9, end: true };
  return [first, { t: w.es, v: sp, l: spl, end: true }];
}
function openWord(id) {
  const w = wordById(id); if (!w) return;
  const v = $('#wordview'), ps = players(), who = foundBy(id);
  const stops = (w.at || []).map((sid) => findStop(sid)).filter(Boolean);
  const fb = (key, label) => `<button class="btn fnd" type="button" data-found="${esc(key)}" aria-pressed="${who.includes(key)}">${ICON.check}<span>${esc(label)}</span></button>`;
  v.innerHTML = `<div class="wcard" role="dialog" aria-modal="true" aria-labelledby="wvW">
    <div class="wl">${esc(w.ln)}${w.hunt ? ' · on signs' : ''}</div>
    <h2 id="wvW">${esc(w.w)}</h2>
    ${w.say ? `<div class="wsay">se dice «${esc(w.say)}»</div>` : ''}
    <p class="wes">${esc(w.es)}</p>
    ${w.note ? `<p class="wnote">${esc(w.note)}</p>` : ''}
    ${stops.length ? `<div class="wat"><span>Where</span>${stops.map((s) => `<button type="button" class="wst" data-wopen="${esc(s.id)}">${esc(s.name)}</button>`).join('')}</div>` : ''}
    <div class="wbtns"><button class="btn" type="button" data-say="w">${ICON.play}<span>Listen</span></button>${ps.length ? ps.map((p) => fb(p, p)).join('') : fb('*', 'Found it')}</div>
    <button class="btn wclose" type="button" data-wx="1">Close</button></div>`;
  v.dataset.id = id;
  v.hidden = false;
}
function closeWord() {
  const v = $('#wordview'); if (v.hidden) return;
  if (S.speaking && v.contains(S.speaking)) stopSpeech();
  v.hidden = true;
}
function refreshWord(id) {
  const f = isFound(id), q = CSS.escape(id);
  for (const el of document.querySelectorAll(`.wchip[data-word="${q}"], .wrow[data-word="${q}"]`)) el.classList.toggle('f', f);
  for (const el of document.querySelectorAll(`.wrow[data-word="${q}"] .wf`)) el.innerHTML = rowMarks(id);
  const sc = $('#wscore'); if (sc) sc.innerHTML = scoreHTML();
}
$('#wordview').addEventListener('click', (e) => {
  const v = e.currentTarget, w = wordById(v.dataset.id);
  if (e.target === v || e.target.closest('[data-wx]')) { closeWord(); return; }
  const sy = e.target.closest('[data-say]'); if (sy && w) { say(wordPieces(w), sy); return; }
  const f = e.target.closest('[data-found]');
  if (f && w) { const on = toggleFound(w.id, f.dataset.found); f.setAttribute('aria-pressed', on); refreshWord(w.id); return; }
  const o = e.target.closest('[data-wopen]'); if (o) { closeWord(); page.hidden = true; openStop(o.dataset.wopen); }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('#wordview').hidden) closeWord(); else if (!$('#qrview').hidden) $('#qrview').hidden = true;
});
function openWords(keepScroll) {
  const t = S.trip, ws = wordsOf(t), y = pbody.scrollTop;
  const row = (w) => `<li><button class="wrow${isFound(w.id) ? ' f' : ''}" type="button" data-word="${esc(w.id)}"><span class="ww"><b>${esc(w.w)}</b>${w.say ? `<small>«${esc(w.say)}»</small>` : ''}</span><span class="wm">${esc(w.es)}</span><span class="wf">${rowMarks(w.id)}</span></button></li>`;
  const sign = ws.filter((w) => w.hunt), hear = ws.filter((w) => !w.hunt);
  openPage('Words', `
    <p class="muted" style="margin:0 0 12px">${esc(t.wordsSub || '')}</p>
    <div class="card"><div class="wgame"><b>Word hunt</b><span id="wscore">${scoreHTML()}</span></div>
      <p class="muted" style="margin:6px 0 10px">Tap a word. Mark who found it on a sign or heard it.</p>
      <form class="plf" id="plForm"><input id="plIn" type="text" autocomplete="off" autocapitalize="words" placeholder="Players: names, separated by commas" value="${esc(players().join(', '))}" aria-label="Players"><button class="btn" type="submit">Save</button></form></div>
    ${sign.length ? `<div class="sec">On signs</div><ul class="wlist">${sign.map(row).join('')}</ul>` : ''}
    ${hear.length ? `<div class="sec">You'll hear</div><ul class="wlist">${hear.map(row).join('')}</ul>` : ''}`);
  if (keepScroll) pbody.scrollTop = y;
}
$('#pbody').addEventListener('submit', (e) => {
  if (e.target.id !== 'plForm') return;
  e.preventDefault();
  const names = [...new Set($('#plIn').value.split(/[,;]+/).map((x) => x.trim().slice(0, 20)).filter(Boolean))].slice(0, 6);
  LS.set('players', names);
  $('#plIn').blur();
  openWords(true);
  toast(names.length ? 'Players saved' : 'No players: one shared count');
});

/* ---------------- booking times panel ---------------- */
function bookingPanel(b, date, inPage) {
  if (!b) return '';
  const head = (icon, title, sub) => (inPage ? '' : `<div class="txh">${icon}<span class="txw"><b>${esc(title)}</b><em>${esc(sub)}</em></span></div>`);
  const row = (k, v, cls = '', note = '') => `<dt>${esc(k)}</dt><dd class="${cls}">${esc(v)}${note ? `<small>${esc(note)}</small>` : ''}</dd>`;
  if (b.legs) {
    const legs = date ? b.legs.filter((l) => l.date === date || l.arrDate === date) : b.legs;
    return legs.map((l) => `<div class="tx">
      <div class="txh">${ICON.plane}<b>${esc(l.flight)}</b><span>${esc(l.from)} → ${esc(l.to)}</span><em>${esc(fmtDay(l.date))}</em></div>
      <dl class="txt">${row('Be at the airport', l.arriveBy)}${row('Check-in closes', l.checkin)}${row('Boarding · gate closes', l.gate)}${row('Take-off', l.dep, 'big')}</dl>
      <div class="txa"><span>Landing</span><b>${esc(fmtDay(l.arrDate))} · ${esc(l.arr)}</b><span>${esc(l.to.replace(/ \(.*/, ''))} · local time</span></div>
    </div>`).join('') + (b.legNote ? `<p class="txn">${esc(b.legNote)}</p>` : '');
  }
  if (b.rental) {
    const r = b.rental;
    const hl = (x) => (date && x.date === date ? 'big' : '');
    return `<div class="tx">${head(ICON.car, b.name.replace(/^Auto · /, ''), b.code)}
      <dl class="txt">${row('Pick-up', `${fmtDay(r.pick.date)} · ${r.pick.time}`, hl(r.pick))}${row('Return', `${fmtDay(r.ret.date)} · ${r.ret.time}`, hl(r.ret))}${row('Where', r.pick.place)}</dl></div>`;
  }
  if (b.stay) {
    const st = b.stay;
    return `<div class="tx">${head(ICON.bed, b.name, `${st.nights} night${st.nights === 1 ? '' : 's'}`)}
      <dl class="txt">${row('Check-in', `${fmtDay(st.in)} · ${st.inTime}`, date === st.in ? 'big' : '', st.inNote || '')}${row('Check-out', `${fmtDay(st.out)} · ${st.outTime}`, date === st.out ? 'big' : '')}${row('Breakfast', st.breakfast ? 'Included' : 'Not included', st.breakfast ? 'yes' : 'no')}</dl>
      ${st.note ? `<p class="txn">${esc(st.note)}</p>` : ''}</div>`;
  }
  if (b.entry) {
    const e = b.entry;
    return `<div class="tx">${head(ICON.ticket, b.name, fmtDay(e.date))}
      <dl class="txt">${e.rows.map((r, i) => row(r[0], r[1], i === e.rows.length - 1 ? 'big' : '')).join('')}</dl>
      ${e.note ? `<p class="txn">${esc(e.note)}</p>` : ''}</div>`;
  }
  return '';
}

/* ---------------- speech ---------------- */
let voice = null;
const NOVELTY = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph)\b/i;
function voiceScore(v) {
  if (!/^es\b|^es-/i.test(v.lang) || NOVELTY.test(v.name)) return -1;
  let s = 0;
  if (/premium|prémium/i.test(v.name)) s += 40;
  else if (/enhanced|mejorad/i.test(v.name)) s += 25;
  if (/^es-ES$/i.test(v.lang)) s += 6; else if (/^es-(AR|MX|US)$/i.test(v.lang)) s += 4;
  if (/Mónica|Monica|Marisol|Jorge|Diego|Isabela|Paulina|Juan|Lucía|Lucia|Elvira|Álvaro|Alvaro/i.test(v.name)) s += 8;
  if (v.localService) s += 2;
  return s;
}
function spanishVoices() {
  if (!('speechSynthesis' in window)) return [];
  return speechSynthesis.getVoices().map((v) => ({ v, s: voiceScore(v) })).filter((x) => x.s >= 0).sort((a, b) => b.s - a.s).map((x) => x.v);
}
function pickVoice() {
  const list = spanishVoices();
  const want = LS.get('voice', null);
  voice = (want && list.find((v) => v.voiceURI === want)) || list[0] || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
const voiceRate = () => LS.get('rate', 0.92);
const SILENT = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
let audioReady = false;
function unlockAudio() {
  // iPhone: use the "playback" audio session so speech is heard, and wake audio with a silent sound
  if (audioReady) return;
  audioReady = true;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try { const a = new Audio(SILENT); a.playsInline = true; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
function chunks(text) {
  // one sentence per piece; mark the end of each paragraph for a longer pause
  const out = [];
  for (const para of text.split(/\n+/)) {
    const parts = (para.match(/[^.!?;]+[.!?;»"]*\s*/g) || [para]).map((x) => x.trim()).filter(Boolean);
    let cur = '';
    const flush = () => { if (cur) out.push({ t: cur, end: false }); cur = ''; };
    for (const p of parts) {
      if (cur && (cur + ' ' + p).length > 240) flush();
      cur = cur ? cur + ' ' + p : p;
      if (cur.length > 90) flush();
    }
    flush();
    if (out.length) out[out.length - 1].end = true;
  }
  return out;
}
function stopSpeech() {
  if ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  S.speaking = null; resetPlayBtns();
}
function say(text, btn) {
  if (!('speechSynthesis' in window)) { toast('This phone cannot read aloud.'); return; }
  unlockAudio();
  if (!voice) pickVoice();
  const synth = speechSynthesis;
  const was = S.speaking;
  const busy = synth.speaking || synth.pending;
  if (busy) synth.cancel();
  S.speaking = null; resetPlayBtns();
  if (was === btn) return;
  const list = Array.isArray(text) ? text : chunks(text);
  if (!list.length) return;
  const token = {};
  S.speaking = btn; S.token = token;
  btn.innerHTML = ICON.stop + '<span>Stop</span>';
  const done = () => { if (S.speaking === btn) { S.speaking = null; resetPlayBtns(); } };
  let i = 0;
  const next = () => {
    if (S.token !== token || S.speaking !== btn) return;
    if (i >= list.length) { done(); return; }
    const piece = list[i++];
    const u = new SpeechSynthesisUtterance(piece.t);
    const vv = piece.v !== undefined ? piece.v : voice;
    u.lang = piece.l || (vv ? vv.lang : 'es-ES');
    if (vv) u.voice = vv;
    u.rate = piece.r || voiceRate(); u.pitch = 1;
    // storyteller pauses: short after a sentence, longer after a title or paragraph
    u.onend = () => setTimeout(next, piece.end ? 650 : 260);
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') { toast('Cannot read aloud: ' + e.error); done(); } };
    synth.speak(u);
    if (synth.paused) synth.resume();
  };
  // Safari drops speech that starts right after a cancel: wait a moment
  if (busy) setTimeout(next, 150); else next();
  setTimeout(() => { if (S.speaking === btn && !synth.speaking) toast('No sound? Turn off Silent Mode and raise the volume.'); }, 3000);
}
function resetPlayBtns() { for (const b of document.querySelectorAll('[data-say]')) b.innerHTML = ICON.play + '<span>Listen</span>'; }

/* ---------------- sheet ---------------- */
function setSheet(state) {
  sheet.classList.remove('peek', 'half', 'full');
  sheet.classList.add(state);
  S.sheetState = state;
  placeFabs();
}
function placeFabs() {
  const st = S.sheetState;
  if (isDesk()) { fabs.style.bottom = '24px'; fabs.style.display = ''; return; }
  const h = st === 'peek' ? 132 : st === 'half' ? innerHeight * 0.52 : innerHeight;
  fabs.style.display = st === 'full' ? 'none' : '';
  fabs.style.bottom = `calc(${Math.round(h)}px + 12px${st === 'peek' ? ' + env(safe-area-inset-bottom,0px)' : ''})`;
}
(function dragSheet() {
  const grab = $('#grab');
  let y0 = 0, h0 = 0, t0 = 0, moved = false;
  grab.addEventListener('pointerdown', (e) => {
    if (isDesk()) return;
    y0 = e.clientY; h0 = sheet.getBoundingClientRect().height; t0 = Date.now(); moved = false;
    sheet.classList.add('drag'); try { grab.setPointerCapture(e.pointerId); } catch (err) {}
  });
  grab.addEventListener('pointermove', (e) => {
    if (!sheet.classList.contains('drag')) return;
    const dy = e.clientY - y0;
    if (Math.abs(dy) > 4) moved = true;
    sheet.style.height = Math.max(110, Math.min(innerHeight - headerH() + 8, h0 - dy)) + 'px';
  });
  const end = (e) => {
    if (!sheet.classList.contains('drag')) return;
    sheet.classList.remove('drag');
    const h = sheet.getBoundingClientRect().height;
    sheet.style.height = '';
    if (!moved) { setSheet(S.sheetState === 'peek' ? 'half' : S.sheetState === 'half' ? 'full' : 'half'); return; }
    const v = (e.clientY - y0) / Math.max(1, Date.now() - t0);
    const H = innerHeight;
    let st;
    if (v > 0.6) st = S.sheetState === 'full' ? 'half' : 'peek';
    else if (v < -0.6) st = S.sheetState === 'peek' ? 'half' : 'full';
    else st = h < H * 0.33 ? 'peek' : h < H * 0.72 ? 'half' : 'full';
    setSheet(st);
  };
  grab.addEventListener('pointerup', end);
  grab.addEventListener('pointercancel', end);
})();

/* ---------------- home: trip buttons + search ---------------- */
function tripStatus(t) {
  const today = todayStr();
  const a = dayDiff(t.start, today), b = dayDiff(t.end, today);
  if (a <= 0 && b >= 0) return { rank: 0, key: 0, pill: `Now · Day ${1 - a}`, cls: 'now' };
  if (a > 0) return { rank: 1, key: a, pill: a === 1 ? 'Tomorrow' : a < 60 ? `In ${a} days` : `In ${Math.round(a / 30.4)} months`, cls: 'soon' };
  return { rank: 2, key: -b, pill: 'Done', cls: 'past' };
}
function sortedTrips() {
  return [...S.data.trips].sort((x, y) => { const a = tripStatus(x), b = tripStatus(y); return a.rank - b.rank || a.key - b.key; });
}
function tripKm(t) { return t.days.reduce((n, d) => n + (d.km || 0), 0); }
const STAMP_D = (() => {
  // a postage stamp outline: a square with round bites along every edge
  const r = 3.4, step = 10, n = 10, W = 100;
  let d = 'M0 0';
  for (let i = 0; i < n; i++) { const x = step / 2 + i * step; d += `L${x - r} 0A${r} ${r} 0 0 0 ${x + r} 0`; }
  d += `L${W} 0`;
  for (let i = 0; i < n; i++) { const y = step / 2 + i * step; d += `L${W} ${y - r}A${r} ${r} 0 0 0 ${W} ${y + r}`; }
  d += `L${W} ${W}`;
  for (let i = n - 1; i >= 0; i--) { const x = step / 2 + i * step; d += `L${x + r} ${W}A${r} ${r} 0 0 0 ${x - r} ${W}`; }
  d += `L0 ${W}`;
  for (let i = n - 1; i >= 0; i--) { const y = step / 2 + i * step; d += `L0 ${y + r}A${r} ${r} 0 0 0 0 ${y - r}`; }
  return d + 'Z';
})();
const bulbs = (n) => Array.from({ length: n }, (_, i) => { const t = 0.12 + i * (0.76 / (n - 1)); const x = (1 - t) ** 2 * 18 + 2 * (1 - t) * t * 50 + t * t * 82, y = (1 - t) ** 2 * 30 + 2 * (1 - t) * t * 50 + t * t * 30; return `<circle class="bulb" cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" r="2.6"/>`; }).join('');
const STAMP_ART = {
  mountains: '<path d="M18 70L37 40l10 13 13-21 22 38"/><path d="M33 46.5l4-6.5 4 5"/><path d="M22 80q5-4 10 0t10 0t10 0t10 0t10 0"/>',
  coast: '<circle cx="50" cy="40" r="10"/><path d="M50 22v4M50 54v4M32 40h4M64 40h4M37.3 27.3l2.8 2.8M59.9 49.9l2.8 2.8M62.7 27.3l-2.8 2.8M40.1 49.9l-2.8 2.8"/><path d="M18 68q8-6 16 0t16 0t16 0t16 0"/><path d="M24 78q6.5-5 13 0t13 0t13 0t13 0"/>',
  lights: '<path d="M18 30Q50 50 82 30"/>' + '__BULBS__' + '<path d="M22 80V58h8v6h8v-6h8v6h8v-6h8v6h8v-6h8v22"/><path d="M44 80v-7a6 6 0 0 1 12 0v7"/>',
  city: '<path d="M20 80V52h14v28M34 80V38h14v42M48 80V58h12v22M60 80V46h20v34"/><path d="M39 46h4M39 54h4M39 62h4M66 54h8M66 62h8"/>',
};
STAMP_ART.lights = STAMP_ART.lights.replace('__BULBS__', bulbs(6));
function stamp(t) {
  const art = STAMP_ART[t.art] || STAMP_ART.city;
  const post = tripStatus(t).cls === 'past' ? '<g class="pm"><circle cx="72" cy="28" r="15"/><circle cx="72" cy="28" r="11"/><path d="M30 20q7-4 14 0t14 0M30 28q7-4 14 0t14 0M30 36q7-4 14 0t14 0"/></g>' : '';
  return `<svg class="stamp ${esc(t.tint || 'sage')}" viewBox="-4 -4 108 108" aria-hidden="true"><path class="sp-bg" d="${STAMP_D}"/><rect class="sp-fr" x="8" y="8" width="84" height="84" rx="1.5"/><g class="sp-art">${art}</g>${post}</svg>`;
}
function openHome() {
  S.view = 'home';
  stopSpeech();
  home.hidden = false;
  $('#page').hidden = true;
  renderHome($('#q').value);
}
function renderHome(q) {
  const list = $('#homeList');
  const term = fold(q).trim();
  const trips = sortedTrips();
  if (!term) {
    list.innerHTML = trips.map(tripCard).join('') + `<p class="muted center">${trips.length} trip${trips.length === 1 ? '' : 's'} · data updated ${esc(S.data.updated)}</p>`;
    return;
  }
  const tHits = trips.filter((t) => fold([t.title, t.subtitle, t.travelers, t.keywords, t.start.slice(0, 4)].join(' ')).includes(term));
  const sHits = [];
  for (const t of trips) for (const d of t.days) for (const s of d.stops) {
    if (fold(s.name + ' ' + (s.desc || '')).includes(term)) sHits.push({ t, d, s });
  }
  const wHits = [];
  for (const t of trips) for (const w of t.words || []) if (fold([w.w, ...(w.alt || []), w.es].join(' ')).includes(term)) wHits.push({ t, w });
  let html = tHits.map(tripCard).join('');
  if (sHits.length) html += `<div class="sec">Places</div><ul class="hits">${sHits.slice(0, 40).map((h) => `<li><button type="button" data-hit="${esc(h.t.id)}|${esc(h.s.id)}">${ICON.pin}<span><b>${esc(h.s.name)}</b><small>${esc(h.t.title)} · Day ${h.d.n} · ${esc(fmtDay(h.d.date))}</small></span></button></li>`).join('')}</ul>`;
  if (wHits.length) html += `<div class="sec">Words</div><ul class="hits">${wHits.slice(0, 30).map((h) => `<li><button type="button" data-whit="${esc(h.t.id)}|${esc(h.w.id)}"><span class="wico" aria-hidden="true">Aa</span><span><b>${esc(h.w.w)}</b><small>${esc(h.w.es)} · ${esc(h.t.title)}</small></span></button></li>`).join('')}</ul>`;
  if (!html) html = `<p class="muted center">Nothing found for "${esc(q)}".</p>`;
  list.innerHTML = html;
}
function tripCard(t) {
  const st = tripStatus(t);
  return `<button class="tcard ${st.cls}" type="button" data-trip="${esc(t.id)}">
    <span class="tinfo"><span class="pill ${st.cls}">${esc(st.pill)}</span><b class="tt">${esc(t.title)}</b><span class="ts">${esc(t.subtitle)}</span>
    <span class="tm">${esc(fmtRange(t.start, t.end))} · ${t.days.length === 1 ? 'Day trip' : t.days.length + ' days'} · ${tripKm(t).toLocaleString('en-GB')} km</span></span>
    ${stamp(t)}</button>`;
}
$('#q').addEventListener('input', (e) => renderHome(e.target.value));
$('#qClear').addEventListener('click', () => { $('#q').value = ''; renderHome(''); $('#q').focus(); });
$('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); $('#q').blur(); });
$('#homeList').addEventListener('click', (e) => {
  const c = e.target.closest('[data-trip]'); if (c) { setTrip(c.dataset.trip); startGeo(false); return; }
  const wh = e.target.closest('[data-whit]');
  if (wh) { const [tid, wid] = wh.dataset.whit.split('|'); setTrip(tid); startGeo(false); openWord(wid); return; }
  const h = e.target.closest('[data-hit]');
  if (h) { const [tid, sid] = h.dataset.hit.split('|'); setTrip(tid, true); openStop(sid); startGeo(false); }
});

/* ---------------- chips ---------------- */
function renderChips() {
  const t = todayStr();
  const chips = [`<button class="chip" type="button" data-day="0" aria-current="${S.view === 'overview'}" aria-label="Whole trip"><b>Trip</b></button>`];
  for (const d of S.trip.days) {
    const dd = pd(d.date);
    chips.push(`<button class="chip${d.date === t ? ' today' : ''}" type="button" data-day="${d.n}" aria-current="${S.view !== 'overview' && !!S.day && S.day.n === d.n}" aria-label="Day ${d.n}, ${fmtDay(d.date)}${d.date === t ? ', today' : ''}"><i style="background:${dayColor(d.n, 'dark')}"></i><b>${WD[dd.getDay()]} ${dd.getDate()}</b></button>`);
  }
  $('#days').innerHTML = chips.join('');
  measure();
  const cur = $('#days [aria-current=true]');
  if (cur) cur.scrollIntoView({ inline: 'center', block: 'nearest' });
}
$('#days').addEventListener('click', (e) => {
  const b = e.target.closest('[data-day]'); if (!b) return;
  const n = +b.dataset.day;
  n ? openDay(n) : openOverview();
});

/* ---------------- views ---------------- */
function openOverview() {
  S.view = 'overview'; S.day = null; S.stop = null; BOXES = []; MARKED = new Set();
  stopSpeech();
  renderChips();
  const t = S.trip, today = todayStr();
  const until = dayDiff(t.start, today), left = dayDiff(t.end, today);
  let cnt = '';
  if (until > 0) cnt = `<div class="cnt"><b>${until}</b><span>${until === 1 ? 'day to go' : 'days to go'}</span></div>`;
  else if (left < 0) cnt = `<p class="muted">Trip finished.</p>`;
  const doneT = new Set(LS.get('todo:' + t.id, []));
  const pend = (t.todo || []).filter((x) => !doneT.has(x.id)).length;
  sbody.innerHTML = `
    <div class="eyebrow">${esc(fmtRange(t.start, t.end))} · ${esc(t.travelers)}</div>
    <h2 class="ovh">${esc(t.subtitle)}</h2>
    ${cnt}
    ${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}
    <div class="meta"><span>${esc(t.summary)}</span>${pend ? `<button class="lnkbtn" type="button" data-more="1"><b>${pend}</b> to do before the trip</button>` : ''}${wordsOf(t).length ? `<button class="lnkbtn" type="button" data-words="1"><b>${wordsOf(t).length}</b> words to find</button>` : ''}</div>
    <ul class="dl">${t.days.map((d) => { const dd = pd(d.date); return `<li><button type="button" data-goday="${d.n}"><span class="d"><i class="dd" style="background:${dayColor(d.n)}"></i>${WD[dd.getDay()]} ${dd.getDate()}<small>Day ${d.n}</small></span><span>${esc(d.title)}<br><small class="muted">${esc(d.sleep)}</small></span><span class="km">${d.km} km</span></button></li>`; }).join('')}</ul>`;
  sbody.scrollTop = 0;
  drawOverview();
}

function openDay(n, keepSheet) {
  const d = S.trip.days.find((x) => x.n === n); if (!d) return;
  S.view = 'day'; S.day = d; S.stop = null; BOXES = []; MARKED = new Set();
  stopSpeech();
  renderChips();
  const nums = numMap(d), done = doneSet();
  const isToday = d.date === todayStr();
  sbody.innerHTML = `
    <div class="eyebrow">Day ${d.n} · ${fmtDay(d.date)}${isToday ? ' · Today' : ''}</div>
    <h2 class="dtitle">${esc(d.title)}</h2>
    <div class="meta"><span><b>${d.km} km</b> by car</span><span>Sleep: <b>${esc(d.sleep)}</b></span>${d.sunset ? `<span>Sunset <b>${esc(d.sunset)}</b></span>` : ''}</div>
    ${d.lead ? `<p class="lead">${mk(esc(d.lead))}</p>` : ''}
    <div class="wx" id="wx"><span class="muted">Weather…</span></div>
    <ul class="tl">${d.stops.map((s) => {
      const n = nums[s.id];
      const nb = n ? `<span class="nb ${kindCls(s)}">${n}</span>` : `<span class="nb x">${kindIcon(s)}</span>`;
      const story = (s.boxes || []).some((b) => b.type === 'leer');
      const xtra = [...(s.tags || []).map(tagHTML), s.booking ? '<span class="tag bk">booking</span>' : '', story ? '<span class="tag st">story</span>' : '', s.lat != null ? `<span class="dist" data-dist="${esc(s.id)}">${esc(distTxt(s))}</span>` : ''].join('');
      return `<li class="${done.has(s.id) ? 'done' : ''}" data-row="${esc(s.id)}">
        <div class="tm${(s.tags || []).includes('hora fija') ? ' fix' : ''}">${esc(s.time)}</div><div>${nb}</div>
        <div class="bd" data-open="${esc(s.id)}" role="button" tabindex="0"><div class="nm">${esc(s.name)}</div>${s.desc ? `<div class="ds">${esc(s.desc)}</div>` : ''}${xtra ? `<div class="xtra">${xtra}</div>` : ''}</div>
        <button class="chk" type="button" data-done="${esc(s.id)}" aria-pressed="${done.has(s.id)}" aria-label="Mark ${esc(s.name)} as done"><i></i></button></li>`;
    }).join('')}</ul>
    ${wordChips(wordsAt(d.stops.map((x) => x.id)), 'Words of the day')}
    ${(d.boxes && d.boxes.length) || d.food ? '<div class="sec">About the day</div>' : ''}
    ${(d.boxes || []).map(boxHTML).join('')}
    ${d.food ? boxHTML({ type: 'comer', title: 'Dónde comer · qué probar', text: d.food }) : ''}`;
  sbody.scrollTop = 0;
  drawDay(d);
  loadWx(d);
  if (!keepSheet && S.sheetState === 'peek') setSheet('half');
}

function openStop(id) {
  const s = findStop(id); if (!s) return;
  const d = dayOf(id);
  if (!S.day || S.day.n !== d.n || S.view === 'overview') { S.day = d; drawDay(d, false); }
  S.view = 'stop'; S.stop = s; BOXES = []; MARKED = new Set();
  stopSpeech();
  renderChips();
  const done = doneSet().has(id);
  const idx = d.stops.indexOf(s);
  const prev = d.stops[idx - 1], next = d.stops[idx + 1];
  const listen = (s.boxes || []).filter((b) => LISTEN.has(b.type));
  const bk = s.booking ? bookingById(s.booking) : null;
  const fixed = (s.tags || []).includes('hora fija');
  sbody.innerHTML = `
    <button class="back2" type="button" data-goday="${d.n}">${ICON.back}<span>Day ${d.n} · ${fmtDay(d.date)}</span></button>
    <div class="shead"><span class="stime${fixed ? ' fix' : ''}">${esc(s.time)}${fixed ? '<small>fixed</small>' : ''}</span>${(s.tags || []).filter((x) => !(fixed && x === 'hora fija')).map(tagHTML).join('')}${s.lat != null ? `<span class="dist" data-dist="${esc(s.id)}">${esc(distTxt(s))}</span>` : ''}</div>
    <h2 class="stitle">${esc(s.name)}</h2>
    ${s.desc ? `<p class="sdesc">${mk(esc(s.desc))}</p>` : ''}
    <div class="btns main">
      ${s.lat != null || s.q ? `<a class="btn pri" href="${esc(wazeUrl(s))}" target="_blank" rel="noopener">${ICON.go}Waze</a>` : ''}
      ${listen.length ? `<button class="btn" type="button" data-say="all">${ICON.play}<span>Listen</span></button>` : ''}
      <button class="btn" type="button" data-done="${esc(s.id)}" aria-pressed="${done}" aria-label="Mark as done">${ICON.check}<span>Done</span></button>
      ${bk ? `<button class="btn" type="button" data-book="${esc(bk.id)}">${ICON.ticket}Booking</button>` : ''}
    </div>
    ${bk ? bookingPanel(bk, d.date) : s.kind === 'hotel' && !(S.trip.bookings || []).length ? `<div class="tx none"><div class="txh">${ICON.bed}<b>Not booked yet</b></div><p class="txn">No booking found in the mail for this night.</p></div>` : ''}
    ${wordChips(wordsAt([s.id]), "Words you'll see")}
    ${(s.boxes || []).map(boxHTML).join('')}
    <div class="btns pn">
      ${prev ? `<button class="btn" type="button" data-open="${esc(prev.id)}">${ICON.back}<span>${esc(prev.time)}</span></button>` : '<span></span>'}
      ${next ? `<button class="btn" type="button" data-open="${esc(next.id)}"><span>${esc(next.time)}</span>${ICON.fwd}</button>` : ''}
    </div>`;
  sbody.scrollTop = 0;
  if (S.sheetState === 'peek') setSheet('half');
  selectMarker(id);
  if (s.lat != null) setTimeout(() => panTo([s.lat, s.lon], s.nofit ? 12 : Math.max(map.getZoom(), 14)), 30);
}

sbody.addEventListener('click', (e) => {
  const t = e.target;
  const wd = t.closest('[data-word]'); if (wd) { openWord(wd.dataset.word); return; }
  if (t.closest('[data-words]')) { openWords(); return; }
  const g = t.closest('[data-goday]'); if (g) { openDay(+g.dataset.goday); return; }
  const o = t.closest('[data-open]'); if (o) { openStop(o.dataset.open); return; }
  const dn = t.closest('[data-done]');
  if (dn) {
    const id = dn.dataset.done, on = toggleDone(id);
    for (const b of sbody.querySelectorAll(`[data-done="${CSS.escape(id)}"]`)) { b.setAttribute('aria-pressed', on);  }
    const row = sbody.querySelector(`[data-row="${CSS.escape(id)}"]`); if (row) row.classList.toggle('done', on);
    const me2 = markerEl(id); if (me2) me2.classList.toggle('done', on);
    return;
  }
  const sy = t.closest('[data-say]');
  if (sy) {
    let text;
    if (sy.dataset.say === 'all') text = (S.stop.boxes || []).filter((b) => LISTEN.has(b.type)).map(spoken).join('\n\n');
    else text = spoken(BOXES[+sy.dataset.say]);
    say(text, sy);
    return;
  }
  const bk = t.closest('[data-book]'); if (bk) { openBookings(bk.dataset.book); return; }
  if (t.closest('[data-more]')) openMore();
});
sbody.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const o = e.target.closest('[data-open]'); if (o) openStop(o.dataset.open); } });

/* ---------------- weather ---------------- */
const WXI = (c) => c === 0 ? 'sun' : c <= 2 ? 'cloudsun' : c === 3 ? 'cloud' : c <= 48 ? 'fog' : c <= 67 ? 'rain' : c <= 77 ? 'snow' : c <= 82 ? 'rain' : 'storm';
const WMO = (c) => c === 0 ? 'Clear' : c <= 2 ? 'Partly cloudy' : c === 3 ? 'Cloudy' : c <= 48 ? 'Fog' : c <= 57 ? 'Drizzle' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : 'Storms';
const wxKey = (d) => `wx:${d.date}:${d.wx.lat},${d.wx.lon}`;
const wxInRange = (d) => { const a = dayDiff(d.date, todayStr()); return a <= 15 && a >= -1; };
async function fetchWx(d) {
  if (!d.wx || !wxInRange(d) || !navigator.onLine) return null;
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${d.wx.lat}&longitude=${d.wx.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&start_date=${d.date}&end_date=${d.date}`;
    const j = await (await fetch(u)).json();
    const w = { code: j.daily.weather_code[0], max: j.daily.temperature_2m_max[0], min: j.daily.temperature_2m_min[0], rain: j.daily.precipitation_probability_max[0], at: new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) };
    LS.set(wxKey(d), w);
    return w;
  } catch (e) { return null; }
}
async function loadWx(d) {
  const el = $('#wx'); if (!el || !d.wx) return;
  const show = (w, stamp) => { if (S.day !== d || !el.isConnected) return; el.innerHTML = `<span class="wxi">${ICON[WXI(w.code)]}</span><span class="wxm"><b>${Math.round(w.min)}° <i>/</i> ${Math.round(w.max)}°</b><span>${esc(WMO(w.code))}${w.rain != null ? ` · rain ${w.rain}%` : ''}</span></span><span class="wxs">${esc(d.wx.name)}${stamp ? '<br>' + esc(stamp) : ''}</span>`; };
  const cap = (x) => (x ? x[0].toUpperCase() + x.slice(1) : '');
  const plain = (name, txt, right) => { if (!el.isConnected) return; el.innerHTML = `<span class="wxi">${ICON.thermo}</span><span class="wxm"><span class="wxn">${esc(name)}</span><span class="wxc">${esc(cap(txt))}</span>${right ? `<span class="wxs l">${esc(right)}</span>` : ''}</span>`; };
  const c = LS.get(wxKey(d), null);
  if (c) show(c, 'saved ' + c.at);
  else if (!wxInRange(d)) plain(d.wx.name, d.clim || '', 'Forecast opens about 16 days before');
  else if (!navigator.onLine) plain(d.wx.name + ' · offline', d.clim || '');
  const w = await fetchWx(d);
  if (w) show(w, '');
  else if (!c && wxInRange(d) && navigator.onLine) plain(d.wx.name, d.clim || 'No forecast yet');
}

/* ---------------- pages ---------------- */
const page = $('#page'), pbody = $('#pbody');
function openPage(title, html) { stopSpeech(); $('#pageTitle').textContent = title; pbody.innerHTML = html; page.hidden = false; pbody.scrollTop = 0; }
$('#pageBack').addEventListener('click', () => { page.hidden = true; });

function openBookings(focus) {
  const t = S.trip;
  const list = t.bookings || [];
  const html = list.map((b) => {
    const cancel = b.cancel ? (() => { const n = dayDiff(b.cancel, todayStr()); return n >= 0 ? `<li><b>Free cancellation: ${n} day${n === 1 ? '' : 's'} left</b> (until ${fmtDay(b.cancel)} 23:59).</li>` : ''; })() : '';
    const qr = b.qr && t.qr && t.qr[b.qr] ? `<div class="qrgrid">${t.qr[b.qr].codes.map((c, i) => `<button class="qrc" type="button" data-qr="${esc(b.qr)}:${i}" aria-label="QR ${esc(c.name)}">${qrSvg(c.msg)}<b>${esc(c.name.split(' ')[0])}</b><small>${esc(c.type)}</small></button>`).join('')}</div><p class="muted" style="margin:8px 0 0">${esc(t.qr[b.qr].note)}</p>` : '';
    return `<article class="card" id="bk-${esc(b.id)}">
      <h3>${esc(b.name)}</h3><div class="when">${esc(b.when)}</div>
      <span class="pay ${b.pay.state === 'paid' ? 'paid' : 'due'}">${esc(b.pay.text)}</span>
      ${bookingPanel(b, null, true)}
      <dl class="kv">
        ${b.code ? `<dt>Code</dt><dd><span class="code">${esc(b.code)}</span> <button class="mini" type="button" data-copy="${esc(b.code)}">${ICON.copy}Copy</button></dd>` : ''}
        ${b.pin ? `<dt>PIN</dt><dd><span class="code">${esc(b.pin)}</span></dd>` : ''}
        ${b.address ? `<dt>Address</dt><dd><a href="${esc(wazeUrl({ q: b.q || b.address }))}" target="_blank" rel="noopener">${esc(b.address)}</a></dd>` : ''}
        ${(b.phones || []).map((p) => `<dt>${esc(p.label)}</dt><dd><a href="tel:${esc(p.num.replace(/\s/g, ''))}">${esc(p.num)}</a></dd>`).join('')}
      </dl>
      <ul>${(b.lines || []).map((x) => `<li>${esc(x)}</li>`).join('')}${(b.terms || []).map((x) => `<li>${esc(x)}</li>`).join('')}${cancel}</ul>
      ${qr}
      <div class="lnk">${(b.links || []).map((l) => `<a class="mini" href="${esc(l.url)}" target="_blank" rel="noopener">${/gmail/i.test(l.label) ? ICON.mail : ICON.link}${esc(l.label)}</a>`).join('')}</div>
    </article>`;
  }).join('');
  const empty = `<div class="card"><h3>No bookings yet</h3><p class="muted" style="margin:6px 0 12px">I found no confirmation mails for this trip. When you book, ask Claude to add them here.</p>${(t.todo || []).length ? `<button class="btn" type="button" data-act="todo">See what to book</button>` : ''}</div>`;
  openPage('Bookings', list.length ? `<p class="muted" style="margin:0 0 12px">From your confirmation mails. "Open in Gmail" works only on Diego's phone.</p>${html}` : empty);
  if (focus) { const el = $('#bk-' + CSS.escape(focus)); if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 30); }
}
function qrSvg(msg) {
  try { const q = qrcode(0, 'M'); q.addData(msg); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return '<p>QR error</p>'; }
}
pbody.addEventListener('click', async (e) => {
  const wd = e.target.closest('[data-word]'); if (wd) { openWord(wd.dataset.word); return; }
  const c = e.target.closest('[data-copy]');
  if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); toast('Copied'); } catch (err) { toast(c.dataset.copy); } return; }
  const q = e.target.closest('[data-qr]'); if (q) { const [k, i] = q.dataset.qr.split(':'); showQR(k, +i); return; }
  const td = e.target.closest('[data-todo]');
  if (td) {
    const key = 'todo:' + S.trip.id, set = new Set(LS.get(key, []));
    const id = td.dataset.todo; set.has(id) ? set.delete(id) : set.add(id); LS.set(key, [...set]);
    td.setAttribute('aria-pressed', set.has(id)); td.closest('li').classList.toggle('done', set.has(id));
    return;
  }
  const a = e.target.closest('[data-act]'); if (a) settingsAct(a.dataset.act, a);
});
function showQR(k, i) {
  const set = S.trip.qr[k], c = set.codes[i], v = $('#qrview');
  v.innerHTML = `${qrSvg(c.msg)}<h2>${esc(c.name)}</h2><p>${esc(c.type)} · ${esc(set.title)}</p><div class="row">
    <button class="btn" type="button" data-q="${(i + set.codes.length - 1) % set.codes.length}">Previous</button>
    <button class="btn" type="button" data-q="x">Close</button>
    <button class="btn" type="button" data-q="${(i + 1) % set.codes.length}">Next</button></div>`;
  v.hidden = false;
  v.onclick = (e) => { const b = e.target.closest('[data-q]'); if (!b) return; if (b.dataset.q === 'x') v.hidden = true; else showQR(k, +b.dataset.q); };
}

function openMore(scrollTo) {
  const t = S.trip, doneT = new Set(LS.get('todo:' + t.id, []));
  const off = LS.get('offline:' + t.id, null);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const annex = (t.annex || []).map((a) => `<div class="sec">${esc(a.title)}</div><div class="card"><div class="muted" style="margin-bottom:6px">${esc(a.sub)}</div>${a.rows ? `<table class="gl"><tbody>${a.rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>` : `<ul>${(a.items || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`}</div>`).join('');
  openPage('More', `
    ${standalone ? '' : `<div class="hint"><b>Install first.</b> In Safari tap Share → Add to Home Screen. Open the app from the icon, then download the offline map there. Safari and the icon keep separate storage.</div>`}
    <div class="sec">Offline map · ${esc(t.title)}</div>
    <div class="card">
      <p style="margin:0 0 8px">Saves the map around every stop and along every route, plus routes and weather. GPS works without signal.</p>
      <p class="muted" id="offInfo">${off ? `Saved on ${esc(off.at)}.` : 'Nothing saved yet. Use Wi-Fi: about 50–90 MB.'}</p>
      <div class="prog" id="offProg" hidden><i></i></div>
      <div class="btns"><button class="btn pri" type="button" data-act="dl">Download this trip</button><button class="btn" type="button" data-act="clear">Delete maps</button></div>
    </div>
    <div class="sec" id="todoSec">Checklist</div>
    <div class="card">${(t.todo || []).length ? `<ul class="todo">${t.todo.map((x) => `<li class="${doneT.has(x.id) ? 'done' : ''}"><span>${esc(x.text)}</span><button class="chk" type="button" data-todo="${esc(x.id)}" aria-pressed="${doneT.has(x.id)}" aria-label="Done"><i></i></button></li>`).join('')}</ul>` : '<p class="muted" style="margin:0">Nothing pending.</p>'}</div>
    ${wordsOf(t).length ? `<div class="sec">Words</div><div class="card"><p style="margin:0 0 6px">${esc(t.wordsSub || '')}</p><p class="muted" style="margin:0 0 10px">Word hunt: ${scoreHTML()}</p><button class="btn" type="button" data-act="words">Open words</button></div>` : ''}
    ${annex}
    <div class="sec">Story voice</div>
    <div class="card" id="voiceCard"></div>
    <div class="sec">This phone</div>
    <div class="card">
      <div class="btns"><button class="btn" type="button" data-act="geo">${S.watch != null ? 'Stop location' : 'Start location'}</button><button class="btn" type="button" data-act="lock">Lock app</button></div>
      <p class="muted" style="margin:0">"Done" marks and the checklist stay on this phone only. Data updated ${esc(S.data.updated)}. Map © OpenStreetMap contributors, OpenFreeMap, OpenMapTiles. Relief: Terrain Tiles (AWS Open Data). Routes OSRM. Weather Open-Meteo.</p>
    </div>`);
  renderVoiceCard();
  if (scrollTo) { const el = $('#' + scrollTo); if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 30); }
}
function renderVoiceCard() {
  const el = $('#voiceCard'); if (!el) return;
  const list = spanishVoices();
  const best = list[0];
  const hasGood = list.some((v) => /premium|prémium|enhanced|mejorad/i.test(v.name));
  const label = (v) => `${v.name} · ${v.lang}`;
  el.innerHTML = `
    ${list.length ? `<label class="fld"><span>Voice</span><select id="voiceSel">${list.map((v) => `<option value="${esc(v.voiceURI)}"${voice && v.voiceURI === voice.voiceURI ? ' selected' : ''}>${esc(label(v))}${v === best ? ' (best)' : ''}</option>`).join('')}</select></label>` : '<p class="muted">No Spanish voice found on this phone.</p>'}
    <label class="fld"><span>Speed</span><input id="rateSel" type="range" min="0.8" max="1.1" step="0.02" value="${voiceRate()}"><b id="rateVal">${Math.round(voiceRate() * 100)}%</b></label>
    <div class="btns"><button class="btn pri" type="button" data-act="voicetest">${ICON.play}<span>Test voice</span></button></div>
    ${hasGood ? '' : `<p class="muted" style="margin:0">For a natural voice, download one on the iPhone: Settings → Accessibility → Spoken Content (or Read &amp; Speak) → Voices → Spanish → pick a voice marked Premium or Enhanced. Then reopen the app.</p>`}`;
  const sel = $('#voiceSel');
  if (sel) sel.onchange = () => { LS.set('voice', sel.value); pickVoice(); };
  const r = $('#rateSel');
  r.oninput = () => { LS.set('rate', +r.value); $('#rateVal').textContent = Math.round(r.value * 100) + '%'; };
}

/* ---------------- offline download ---------------- */
const lon2x = (lon, z) => Math.floor((lon + 180) / 360 * 2 ** z);
const lat2y = (lat, z) => { const r = lat * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z); };
const tileKey = (u) => u.replace(/\/planet\/[^/]+\/(\d+\/\d+\/\d+\.pbf)/, '/planet/$1');
function addBox(set, la1, lo1, la2, lo2, z) {
  const x1 = lon2x(Math.min(lo1, lo2), z), x2 = lon2x(Math.max(lo1, lo2), z), y1 = lat2y(Math.max(la1, la2), z), y2 = lat2y(Math.min(la1, la2), z);
  for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) set.add(`${z}/${x}/${y}`);
}
function tileList() {
  const set = new Set();
  for (const d of S.trip.days) {
    const pts = d.stops.filter((s) => s.lat != null && !s.nofit).map((s) => [s.lat, s.lon]);
    if (!pts.length) continue;
    const la = pts.map((p) => p[0]), lo = pts.map((p) => p[1]);
    for (let z = 4; z <= 9; z++) addBox(set, Math.min(...la) - 0.1, Math.min(...lo) - 0.1, Math.max(...la) + 0.1, Math.max(...lo) + 0.1, z);
    for (const route of dayRoute(d).segs) {
      for (let i = 1; i < route.length; i++) {
        const a = route[i - 1], b = route[i];
        const steps = Math.max(1, Math.ceil(km(a, b) / 1.2));
        for (let k = 0; k <= steps; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps];
          for (let z = 10; z <= 13; z++) set.add(`${z}/${lon2x(p[1], z)}/${lat2y(p[0], z)}`);
        }
      }
    }
    for (const p of pts) {
      addBox(set, p[0] - 0.02, p[1] - 0.025, p[0] + 0.02, p[1] + 0.025, 13);
      addBox(set, p[0] - 0.012, p[1] - 0.015, p[0] + 0.012, p[1] + 0.015, 14);
    }
  }
  return [...set];
}
function demList() {
  const set = new Set();
  for (const d of S.trip.days) {
    const pts = d.stops.filter((s) => s.lat != null && !s.nofit).map((s) => [s.lat, s.lon]);
    if (!pts.length) continue;
    const la = pts.map((p) => p[0]), lo = pts.map((p) => p[1]);
    for (let z = 5; z <= 9; z++) addBox(set, Math.min(...la) - 0.1, Math.min(...lo) - 0.1, Math.max(...la) + 0.1, Math.max(...lo) + 0.1, z);
    for (const route of dayRoute(d).segs) for (let i = 1; i < route.length; i++) {
      const a = route[i - 1], b = route[i], steps = Math.max(1, Math.ceil(km(a, b) / 3));
      for (let k = 0; k <= steps; k++) { const p = [a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps]; for (let z = 10; z <= 11; z++) set.add(`${z}/${lon2x(p[1], z)}/${lat2y(p[0], z)}`); }
    }
    for (const p of pts) addBox(set, p[0] - 0.02, p[1] - 0.025, p[0] + 0.02, p[1] + 0.025, 12);
  }
  return [...set].map((k) => { const [z, x, y] = k.split('/'); return DEM.replace('{z}', z).replace('{x}', x).replace('{y}', y); });
}
async function styleAssets() {
  const out = { urls: new Set(), tiles: null };
  for (const name of ['positron', 'dark']) {
    const su = `${OFM}/styles/${name}`;
    let st;
    try { st = await (await fetch(su)).json(); } catch (e) { continue; }
    out.urls.add(su);
    for (const src of Object.values(st.sources || {})) {
      if (src.url) { out.urls.add(src.url); if (!out.tiles) { const tj = await (await fetch(src.url)).json(); out.tiles = tj.tiles[0]; } }
    }
    const sprites = Array.isArray(st.sprite) ? st.sprite.map((x) => x.url) : st.sprite ? [st.sprite] : [];
    for (const sp of sprites) for (const sfx of ['.json', '.png', '@2x.json', '@2x.png']) out.urls.add(sp + sfx);
    const stacks = new Set();
    for (const l of st.layers || []) { const f = l.layout && l.layout['text-font']; if (Array.isArray(f) && typeof f[0] === 'string') stacks.add(f.join(',')); }
    if (st.glyphs) for (const fs of stacks) for (const r of ['0-255', '256-511', '8192-8447']) out.urls.add(st.glyphs.replace('{fontstack}', fs).replace('{range}', r));
  }
  if (!out.tiles) throw new Error('no tiles');
  return out;
}
async function downloadAll(btn) {
  if (!('caches' in window)) { toast('This browser cannot save maps.'); return; }
  if (!navigator.onLine) { toast('You are offline.'); return; }
  btn.disabled = true;
  const info = $('#offInfo'), prog = $('#offProg'), bar = prog.firstElementChild;
  prog.hidden = false;
  try {
    info.textContent = 'Getting routes and weather…';
    for (const d of S.trip.days) if (!dayRoute(d).real) await fetchRoute(d);
    for (const d of S.trip.days) await fetchWx(d);
    info.textContent = 'Getting map styles…';
    const sa = await styleAssets();
    const assets = await caches.open('mapassets-v1');
    for (const u of sa.urls) { try { const r = await fetch(u); if (r.ok) await assets.put(u, r); } catch (e) {} }
    const tiles = await caches.open('tiles-v2');
    const dem = await caches.open('dem-v1');
    const vec = tileList().map((k) => { const [z, x, y] = k.split('/'); return sa.tiles.replace('{z}', z).replace('{x}', x).replace('{y}', y); });
    const list = vec.concat(demList());
    let done = 0, fail = 0, i = 0;
    const one = async (u) => {
      const isDem = u.startsWith('https://s3.amazonaws.com/');
      const c = isDem ? dem : tiles, key = isDem ? u : tileKey(u);
      try { if (await c.match(key)) return; const r = await fetch(u, { mode: 'cors' }); if (r.ok) await c.put(key, r); else fail++; } catch (e) { fail++; }
    };
    const worker = async () => { while (i < list.length) { const u = list[i++]; await one(u); done++; if (done % 5 === 0 || done === list.length) { bar.style.width = (done / list.length * 100).toFixed(1) + '%'; info.textContent = `Saving map: ${done} of ${list.length}${fail ? ` (${fail} failed)` : ''}`; } } };
    await Promise.all(Array.from({ length: 6 }, worker));
    const at = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    LS.set('offline:' + S.trip.id, { n: list.length - fail, at });
    info.textContent = fail ? `Saved ${list.length - fail} map pieces. ${fail} failed: try again.` : `Done. Map saved on ${at}.`;
  } catch (e) { info.textContent = 'Download stopped. Check the connection and try again.'; }
  btn.disabled = false;
}
async function settingsAct(act, btn) {
  if (act === 'dl') downloadAll(btn);
  if (act === 'clear') { if ('caches' in window) { await caches.delete('tiles-v2'); await caches.delete('mapassets-v1'); await caches.delete('dem-v1'); } LS.del('offline:' + S.trip.id); $('#offInfo').textContent = 'Maps deleted.'; }
  if (act === 'geo') { if (S.watch != null) { stopGeo(); LS.del('geo'); btn.textContent = 'Start location'; } else { startGeo(false); btn.textContent = 'Stop location'; } }
  if (act === 'lock') { LS.del('pass'); location.reload(); }
  if (act === 'todo') openMore('todoSec');
  if (act === 'words') openWords();
  if (act === 'voicetest') say('Esta es la voz que va a leer las historias. Glen Coe es el valle más famoso de Escocia, y su fama tiene dos motivos: uno geológico y uno humano.', btn);
}

/* ---------------- trips ---------------- */
function setTrip(id, quiet) {
  S.trip = S.data.trips.find((t) => t.id === id) || S.data.trips[0];
  LS.set('trip', S.trip.id);
  $('#tripTitle').innerHTML = `${esc(S.trip.title)}<small>${esc(S.trip.subtitle)}</small>`;
  home.hidden = true;
  page.hidden = true;
  measure();
  if (quiet) return;
  const today = S.trip.days.find((d) => d.date === todayStr());
  today ? openDay(today.n) : openOverview();
}

/* ---------------- start ---------------- */
function measure() {
  const top = $('.top');
  const pad = parseFloat(getComputedStyle(top).paddingTop) || 0;
  document.documentElement.style.setProperty('--hh', (top.getBoundingClientRect().height - pad) + 'px');
  placeFabs();
}
function start(data) {
  S.data = data;
  $('#lock').hidden = true;
  setSheet('half');
  openHome();
  if (LS.get('geo', 0)) startGeo(false);
  addEventListener('resize', () => { measure(); map.resize(); });
}
$('#tripBtn').addEventListener('click', openHome);
$('#bookBtn').addEventListener('click', () => openBookings());
$('#moreBtn').addEventListener('click', () => openMore());
$('#locBtn').addEventListener('click', () => startGeo(true));
$('#tiltBtn').addEventListener('click', () => setTilt(!S.tilt));
$('#fitBtn').addEventListener('click', () => { if (S.view === 'overview' || !S.day) drawOverview(); else drawDay(S.day); });
$('#homeLock').addEventListener('click', () => { LS.del('pass'); location.reload(); });

async function boot() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  let enc = null;
  try { const r = await fetch('data.enc.json', { cache: 'no-cache' }); if (r.ok) { enc = await r.json(); LS.set('enc', enc); } } catch (e) {}
  if (!enc) enc = LS.get('enc', null);
  if (!enc) { $('#lock').hidden = false; $('#lockErr').textContent = 'Cannot load the trip data. Connect once to the internet.'; return; }
  const saved = LS.get('pass', null);
  if (saved) { try { start(await decrypt(enc, saved)); return; } catch (e) { LS.del('pass'); } }
  $('#lock').hidden = false;
  $('#lockForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const p = $('#pass').value; if (!p.trim()) return;
    $('#unlockBtn').disabled = true; $('#lockErr').textContent = 'Opening…';
    try { const data = await decrypt(enc, p); LS.set('pass', norm(p)); $('#lockErr').textContent = ''; start(data); }
    catch (err) { $('#lockErr').textContent = 'Wrong passphrase. Check the words and the number.'; }
    $('#unlockBtn').disabled = false;
  });
}
boot();
}
