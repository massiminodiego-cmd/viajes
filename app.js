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
  phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg>',
};
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtDay = (s) => { const d = pd(s); return `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`; };
const dayDiff = (a, b) => Math.round((pd(a) - pd(b)) / 864e5);
const isDesk = () => matchMedia('(min-width:900px)').matches;
const norm = (p) => p.normalize('NFC').trim().toLowerCase().replace(/\s+/g, '-');

const S = { data: null, trip: null, view: 'overview', day: null, stop: null, me: null, acc: null, watch: null, follow: false, speaking: null };
const sheet = $('#sheet'), sbody = $('#sbody'), fabs = $('#fabs');

/* ---------------- toast ---------------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------------- crypto ---------------- */
async function decrypt(enc, pass) {
  const b = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(norm(pass)), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(enc.salt), iterations: enc.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b(enc.iv) }, key, b(enc.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}

/* ---------------- map ---------------- */
const TILE = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png';
const map = L.map('map', { zoomControl: false, attributionControl: true }).setView([39, -1.5], 6);
L.tileLayer(TILE, { subdomains: 'abcd', maxZoom: 19, crossOrigin: true, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/attributions">CARTO</a>' }).addTo(map);
map.attributionControl.setPrefix(false);
const layer = L.layerGroup().addTo(map);
const routeLayer = L.layerGroup().addTo(map);
let meMk = null, meCirc = null;
const markers = {};

function headerH() { return $('.top').getBoundingClientRect().height; }
function sheetVisH() { return isDesk() ? 0 : sheet.getBoundingClientRect().height; }
function padOpts() {
  const top = headerH() + 24;
  if (isDesk()) return { paddingTopLeft: [470, top], paddingBottomRight: [70, 30] };
  return { paddingTopLeft: [28, top], paddingBottomRight: [70, sheetVisH() + 24] };
}
function panTo(ll, z) {
  const zoom = z ?? Math.max(map.getZoom(), 14);
  const size = map.getSize();
  const top = headerH();
  const bottom = sheetVisH();
  const left = isDesk() ? 450 : 0;
  const tx = left + (size.x - left) / 2, ty = top + (size.y - top - bottom) / 2;
  const p = map.project(ll, zoom).subtract([tx - size.x / 2, ty - size.y / 2]);
  map.flyTo(map.unproject(p, zoom), zoom, { duration: 0.6 });
}
function numMap(d) { const m = {}; let n = 0; for (const s of d.stops) if (s.lat != null) m[s.id] = ++n; return m; }
function mkIcon(txt, cls) { return L.divIcon({ className: '', html: `<div class="mk ${cls}">${esc(txt)}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] }); }
function kindCls(s) { return s.kind === 'hotel' ? 'h' : s.kind === 'parking' ? 'p' : ''; }

function drawDay(d, fit = true) {
  layer.clearLayers(); routeLayer.clearLayers();
  for (const k in markers) delete markers[k];
  const nums = numMap(d), done = doneSet();
  const pts = [];
  for (const s of d.stops) {
    if (s.lat == null) continue;
    const m = L.marker([s.lat, s.lon], { icon: mkIcon(nums[s.id], kindCls(s) + (done.has(s.id) ? ' done' : '')), keyboard: false, riseOnHover: true })
      .on('click', () => openStop(s.id, true)).addTo(layer);
    markers[s.id] = m;
    if (!s.nofit) pts.push([s.lat, s.lon]);
  }
  for (const p of d.route) pts.push(p);
  drawRoute(d, true);
  if (fit && pts.length) map.fitBounds(L.latLngBounds(pts), { ...padOpts(), maxZoom: 15 });
}
function drawOverview(fit = true) {
  layer.clearLayers(); routeLayer.clearLayers();
  for (const k in markers) delete markers[k];
  const pts = [];
  for (const d of S.trip.days) {
    drawRoute(d, false);
    const seen = new Set();
    for (const s of d.stops) {
      if (s.lat == null || s.nofit) continue;
      const key = s.lat.toFixed(3) + s.lon.toFixed(3);
      if (seen.has(key)) continue; seen.add(key);
      if (s.kind !== 'hotel' && s.kind !== 'sight') continue;
      L.marker([s.lat, s.lon], { icon: L.divIcon({ className: '', html: `<div class="mk sm ${kindCls(s)}">${d.n}</div>`, iconSize: [20, 20], iconAnchor: [10, 10] }) })
        .on('click', () => openStop(s.id, true)).addTo(layer);
      pts.push([s.lat, s.lon]);
    }
  }
  if (fit && pts.length) map.fitBounds(L.latLngBounds(pts), { ...padOpts(), maxZoom: 12 });
}
async function drawRoute(d, main) {
  const style = main ? { color: '#14304f', weight: 5, opacity: 0.8 } : { color: d.n % 2 ? '#14304f' : '#b08d3f', weight: 3, opacity: 0.7 };
  const cached = LS.get(routeKey(d), null);
  const line = L.polyline(cached || d.route, cached ? style : { ...style, dashArray: '6 8', weight: 3 }).addTo(routeLayer);
  if (!cached && navigator.onLine) {
    const pts = await fetchRoute(d);
    if (pts && routeLayer.hasLayer(line)) { routeLayer.removeLayer(line); L.polyline(pts, style).addTo(routeLayer); }
  }
}
function routeKey(d) { return 'rt:' + S.trip.id + ':' + d.n + ':' + d.route.map((p) => p.join(',')).join(';').length; }
async function fetchRoute(d) {
  try {
    const coords = d.route.map((p) => p[1] + ',' + p[0]).join(';');
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`);
    const j = await r.json();
    if (j.code !== 'Ok') return null;
    const raw = j.routes[0].geometry.coordinates;
    const out = [];
    let last = null;
    for (const c of raw) {
      const p = [+c[1].toFixed(5), +c[0].toFixed(5)];
      if (!last || Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) > 0.0007) { out.push(p); last = p; }
    }
    const end = raw[raw.length - 1]; out.push([+end[1].toFixed(5), +end[0].toFixed(5)]);
    LS.set(routeKey(d), out);
    return out;
  } catch (e) { return null; }
}
function selectMarker(id) {
  for (const k in markers) { const el = markers[k].getElement(); if (el) el.firstChild.classList.toggle('sel', k === id); }
  if (markers[id]) markers[id].setZIndexOffset(1000);
}

/* ---------------- location ---------------- */
function startGeo(center) {
  if (!('geolocation' in navigator)) { toast('This device has no location.'); return; }
  S.follow = !!center;
  if (S.watch != null) { if (center && S.me) panTo(S.me, Math.max(map.getZoom(), 15)); return; }
  $('#locBtn').classList.add('on');
  let first = true;
  S.watch = navigator.geolocation.watchPosition((p) => {
    S.me = [p.coords.latitude, p.coords.longitude]; S.acc = p.coords.accuracy;
    if (!meMk) {
      meMk = L.marker(S.me, { icon: L.divIcon({ className: '', html: '<div class="me"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), interactive: false, zIndexOffset: 2000 }).addTo(map);
      meCirc = L.circle(S.me, { radius: S.acc, color: '#2a7de1', weight: 1, fillOpacity: 0.08, interactive: false }).addTo(map);
    } else { meMk.setLatLng(S.me); meCirc.setLatLng(S.me).setRadius(S.acc); }
    if (first && S.follow) panTo(S.me, Math.max(map.getZoom(), 14));
    first = false;
    updateDist();
  }, (e) => {
    toast(e.code === 1 ? 'Location is blocked. Allow it in Settings → Privacy → Location.' : 'No GPS signal yet.');
    if (e.code === 1) stopGeo();
  }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 30000 });
  LS.set('geo', 1);
}
function stopGeo() {
  if (S.watch != null) navigator.geolocation.clearWatch(S.watch);
  S.watch = null; $('#locBtn').classList.remove('on');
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
  for (const el of document.querySelectorAll('[data-dist]')) {
    const s = findStop(el.dataset.dist);
    if (s) el.textContent = distTxt(s);
  }
}

/* ---------------- helpers ---------------- */
function findStop(id) { for (const d of S.trip.days) for (const s of d.stops) if (s.id === id) return s; return null; }
function dayOf(id) { return S.trip.days.find((d) => d.stops.some((s) => s.id === id)); }
function doneSet() { return new Set(LS.get('done:' + S.trip.id, [])); }
function toggleDone(id) {
  const set = doneSet();
  set.has(id) ? set.delete(id) : set.add(id);
  LS.set('done:' + S.trip.id, [...set]);
  return set.has(id);
}
function wazeUrl(s) {
  if (s.q) return 'https://waze.com/ul?q=' + encodeURIComponent(s.q) + (s.lat != null ? `&ll=${s.lat},${s.lon}` : '') + '&navigate=yes';
  return `https://waze.com/ul?ll=${s.lat},${s.lon}&navigate=yes`;
}
function bookingById(id) { return S.trip.bookings.find((b) => b.id === id); }
function tagHTML(t) { const c = t === 'gratis' ? 'gratis' : t === 'pago' ? 'pago' : t === 'reservar' ? 'reservar' : 'hora'; return `<span class="tag ${c}">${esc(t)}</span>`; }
function kindIcon(s) { return { drive: ICON.car, food: ICON.fork, transport: ICON.plane, walk: ICON.walk, hotel: ICON.bed }[s.kind] || ICON.clock; }
function boxHTML(b, i) {
  const txt = b.text ? b.text.split('\n\n').map((p) => `<p>${esc(p)}</p>`).join('') : '';
  const items = b.items ? `<ul>${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const play = b.type === 'leer' ? `<button class="play" type="button" data-say="${i}">${ICON.play}<span>Listen</span></button>` : '';
  return `<div class="box ${esc(b.type)}"><h3><span class="sp">${esc(b.title)}</span>${play}</h3>${txt}${items}</div>`;
}

/* ---------------- speech ---------------- */
let voice = null;
function pickVoice() {
  const vs = speechSynthesis.getVoices();
  voice = vs.find((v) => v.lang === 'es-ES' && /Mónica|Monica|Marisol|Paulina/i.test(v.name)) || vs.find((v) => v.lang === 'es-ES') || vs.find((v) => /^es/.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(text, btn) {
  if (!('speechSynthesis' in window)) { toast('This phone cannot read aloud.'); return; }
  const was = S.speaking;
  speechSynthesis.cancel();
  resetPlayBtns();
  if (was === btn) { S.speaking = null; return; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'es-ES'; if (voice) u.voice = voice; u.rate = 0.96;
  u.onend = u.onerror = () => { if (S.speaking === btn) { S.speaking = null; resetPlayBtns(); } };
  S.speaking = btn;
  btn.innerHTML = ICON.stop + '<span>Stop</span>';
  speechSynthesis.speak(u);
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
  const st = S.sheetState || 'half';
  if (isDesk()) { fabs.style.bottom = '24px'; fabs.style.display = ''; return; }
  const h = st === 'peek' ? 132 : st === 'half' ? innerHeight * 0.52 : innerHeight;
  fabs.style.display = st === 'full' ? 'none' : '';
  fabs.style.bottom = `calc(${Math.round(h)}px + 12px + env(safe-area-inset-bottom,0px) * ${st === 'peek' ? 1 : 0})`;
}
(function dragSheet() {
  const grab = $('#grab');
  let y0 = 0, h0 = 0, t0 = 0, moved = false;
  grab.addEventListener('pointerdown', (e) => {
    if (isDesk()) return;
    y0 = e.clientY; h0 = sheet.getBoundingClientRect().height; t0 = Date.now(); moved = false;
    sheet.classList.add('drag'); grab.setPointerCapture(e.pointerId);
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

/* ---------------- chips ---------------- */
function renderChips() {
  const t = todayStr();
  const chips = [`<button class="chip" type="button" data-day="0" aria-current="${S.view === 'overview'}"><b>Trip</b>all</button>`];
  for (const d of S.trip.days) {
    const dd = pd(d.date);
    chips.push(`<button class="chip${d.date === t ? ' today' : ''}" type="button" data-day="${d.n}" aria-current="${S.view !== 'overview' && S.day && S.day.n === d.n}"><b>${WD[dd.getDay()]} ${dd.getDate()}</b>Day ${d.n}</button>`);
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
  S.view = 'overview'; S.day = null; S.stop = null;
  renderChips();
  const t = S.trip, today = todayStr();
  const until = dayDiff(t.start, today), left = dayDiff(t.end, today);
  let cnt = '';
  if (until > 0) cnt = `<div class="cnt"><b>${until}</b><span>${until === 1 ? 'day to go' : 'days to go'}</span></div>`;
  else if (left < 0) cnt = `<p class="muted">Trip finished.</p>`;
  const todo = t.todo || [], doneT = new Set(LS.get('todo:' + t.id, []));
  const pend = todo.filter((x) => !doneT.has(x.id)).length;
  sbody.innerHTML = `
    <div class="eyebrow">${fmtDay(t.start)} → ${fmtDay(t.end)} · ${esc(t.travelers)}</div>
    <h2 class="ovh">${esc(t.subtitle)}</h2>
    ${cnt}
    <p class="note">${esc(t.note)}</p>
    <div class="meta"><span>${esc(t.summary)}</span>${pend ? `<span><b>${pend}</b> to do before the trip</span>` : ''}</div>
    <ul class="dl">${t.days.map((d) => { const dd = pd(d.date); return `<li><button type="button" data-goday="${d.n}"><span class="d">${WD[dd.getDay()]} ${dd.getDate()}<small>Day ${d.n}</small></span><span>${esc(d.title)}<br><small class="muted">${esc(d.sleep)}</small></span><span class="km">${d.km} km</span></button></li>`; }).join('')}</ul>
    <p class="muted">Data from your mails and the cuaderno de ruta, updated ${esc(S.data.updated)}.</p>`;
  sbody.scrollTop = 0;
  drawOverview();
}

function openDay(n, keepSheet) {
  const d = S.trip.days.find((x) => x.n === n); if (!d) return;
  S.view = 'day'; S.day = d; S.stop = null;
  renderChips();
  const nums = numMap(d), done = doneSet();
  const isToday = d.date === todayStr();
  sbody.innerHTML = `
    <div class="dhead"><div class="t"><div class="eyebrow">Day ${d.n} · ${fmtDay(d.date)}${isToday ? ' · Today' : ''}</div><h2 class="dtitle">${esc(d.title)}</h2></div></div>
    <div class="meta"><span><b>${d.km} km</b> by car</span><span>Sleep: <b>${esc(d.sleep)}</b></span>${d.sunset ? `<span>Sunset <b>${esc(d.sunset)}</b></span>` : ''}</div>
    <p class="lead">${esc(d.lead)}</p>
    <div class="wx" id="wx"><span class="muted">Weather…</span></div>
    <ul class="tl">${d.stops.map((s) => {
      const n = nums[s.id];
      const nb = n ? `<span class="nb ${kindCls(s) ? 'h' : ''}">${n}</span>` : `<span class="nb x">${kindIcon(s)}</span>`;
      const story = (s.boxes || []).some((b) => b.type === 'leer');
      const xtra = [...(s.tags || []).map(tagHTML), s.booking ? '<span class="tag bk">booking</span>' : '', story ? '<span class="tag">story</span>' : '', s.lat != null ? `<span class="dist" data-dist="${esc(s.id)}">${esc(distTxt(s))}</span>` : ''].join('');
      return `<li class="${done.has(s.id) ? 'done' : ''}" data-row="${esc(s.id)}">
        <div class="tm">${esc(s.time)}</div><div>${nb}</div>
        <div class="bd" data-open="${esc(s.id)}" role="button" tabindex="0"><div class="nm">${esc(s.name)}</div>${s.desc ? `<div class="ds">${esc(s.desc)}</div>` : ''}${xtra ? `<div class="xtra">${xtra}</div>` : ''}</div>
        <button class="chk" type="button" data-done="${esc(s.id)}" aria-pressed="${done.has(s.id)}" aria-label="Mark as done"><i></i></button></li>`;
    }).join('')}</ul>
    ${d.food ? `<div class="box" style="margin-top:14px"><h3>Dónde comer · qué probar</h3><p>${esc(d.food)}</p></div>` : ''}`;
  sbody.scrollTop = 0;
  drawDay(d);
  loadWx(d);
  if (!keepSheet && S.sheetState === 'peek') setSheet('half');
}

function openStop(id, fromMap) {
  const s = findStop(id); if (!s) return;
  const d = dayOf(id);
  if (!S.day || S.day.n !== d.n || S.view === 'overview') { S.day = d; drawDay(d, false); }
  S.view = 'stop'; S.stop = s;
  renderChips();
  const done = doneSet().has(id);
  const idx = d.stops.indexOf(s);
  const prev = d.stops[idx - 1], next = d.stops[idx + 1];
  const leer = (s.boxes || []).filter((b) => b.type === 'leer');
  const bk = s.booking ? bookingById(s.booking) : null;
  sbody.innerHTML = `
    <button class="back2" type="button" data-goday="${d.n}">${ICON.back}<span>Day ${d.n} · ${fmtDay(d.date)}</span></button>
    <div class="eyebrow">${esc(s.time)}</div>
    <h2 class="stitle">${esc(s.name)}</h2>
    <div class="srow">${(s.tags || []).map(tagHTML).join('')}${s.lat != null ? `<span class="dist" data-dist="${esc(s.id)}">${esc(distTxt(s))}</span>` : ''}</div>
    ${s.desc ? `<p class="sdesc">${esc(s.desc)}</p>` : ''}
    <div class="btns">
      ${s.lat != null || s.q ? `<a class="btn pri" href="${esc(wazeUrl(s))}" target="_blank" rel="noopener">${ICON.go}Waze</a>` : ''}
      ${leer.length ? `<button class="btn" type="button" data-say="all">${ICON.play}<span>Listen</span></button>` : ''}
      <button class="btn" type="button" data-done="${esc(s.id)}" aria-pressed="${done}">${ICON.check}<span>${done ? 'Done' : 'Mark done'}</span></button>
      ${bk ? `<button class="btn" type="button" data-book="${esc(bk.id)}">${ICON.ticket}Booking</button>` : ''}
    </div>
    ${(s.boxes || []).map(boxHTML).join('')}
    <div class="btns" style="margin-top:18px">
      ${prev ? `<button class="btn" type="button" data-open="${esc(prev.id)}">${ICON.back}<span>${esc(prev.time)}</span></button>` : '<span></span>'}
      ${next ? `<button class="btn" type="button" data-open="${esc(next.id)}"><span>${esc(next.time)}</span><svg viewBox="0 0 24 24" style="transform:scaleX(-1)"><path d="M15 5l-7 7 7 7"/></svg></button>` : ''}
    </div>`;
  sbody.scrollTop = 0;
  if (S.sheetState === 'peek') setSheet('half');
  selectMarker(id);
  if (s.lat != null && !s.nofit) setTimeout(() => panTo([s.lat, s.lon], Math.max(map.getZoom(), 14)), 30);
  else if (s.lat != null) setTimeout(() => panTo([s.lat, s.lon], 12), 30);
}

sbody.addEventListener('click', (e) => {
  const t = e.target;
  const g = t.closest('[data-goday]'); if (g) { openDay(+g.dataset.goday); return; }
  const o = t.closest('[data-open]'); if (o) { openStop(o.dataset.open); return; }
  const dn = t.closest('[data-done]');
  if (dn) {
    const id = dn.dataset.done, on = toggleDone(id);
    dn.setAttribute('aria-pressed', on);
    const sp = dn.querySelector('span'); if (sp) sp.textContent = on ? 'Done' : 'Mark done';
    const row = sbody.querySelector(`[data-row="${CSS.escape(id)}"]`); if (row) row.classList.toggle('done', on);
    const m = markers[id]; if (m && m.getElement()) m.getElement().firstChild.classList.toggle('done', on);
    return;
  }
  const sy = t.closest('[data-say]');
  if (sy && S.stop) {
    const leer = (S.stop.boxes || []).filter((b) => b.type === 'leer');
    let text;
    if (sy.dataset.say === 'all') text = leer.map((b) => b.title.replace(/^Antes de llegar · /, '') + '. ' + (b.text || '')).join('\n\n');
    else { const b = S.stop.boxes[+sy.dataset.say]; text = b.title.replace(/^Antes de llegar · /, '') + '. ' + (b.text || ''); }
    say(text, sy);
    return;
  }
  const bk = t.closest('[data-book]'); if (bk) { openBookings(bk.dataset.book); }
});
sbody.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const o = e.target.closest('[data-open]'); if (o) openStop(o.dataset.open); } });

/* ---------------- weather ---------------- */
const WMO = (c) => c === 0 ? 'Clear' : c <= 2 ? 'Partly cloudy' : c === 3 ? 'Cloudy' : c <= 48 ? 'Fog' : c <= 57 ? 'Drizzle' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : 'Storms';
const wxKey = (d) => `wx:${d.date}:${d.wx.lat},${d.wx.lon}`;
const wxInRange = (d) => { const a = dayDiff(d.date, todayStr()); return a <= 15 && a >= -1; };
async function fetchWx(d) {
  if (!d.wx || !wxInRange(d) || !navigator.onLine) return null;
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${d.wx.lat}&longitude=${d.wx.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FMadrid&start_date=${d.date}&end_date=${d.date}`;
    const j = await (await fetch(u)).json();
    const w = { code: j.daily.weather_code[0], max: j.daily.temperature_2m_max[0], min: j.daily.temperature_2m_min[0], rain: j.daily.precipitation_probability_max[0], at: new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) };
    LS.set(wxKey(d), w);
    return w;
  } catch (e) { return null; }
}
async function loadWx(d) {
  const el = $('#wx'); if (!el || !d.wx) return;
  const show = (w, stamp) => { if (S.day !== d || !el.isConnected) return; el.innerHTML = `<b>${Math.round(w.min)}° / ${Math.round(w.max)}°</b><span>${esc(WMO(w.code))}${w.rain != null ? ` · rain ${w.rain}%` : ''}</span><span class="muted" style="margin-left:auto">${esc(d.wx.name)}${stamp ? ' · ' + esc(stamp) : ''}</span>`; };
  const plain = (txt, right) => { el.innerHTML = `<span>${esc(txt)}</span>${right ? `<span class="muted" style="margin-left:auto">${esc(right)}</span>` : ''}`; };
  const c = LS.get(wxKey(d), null);
  if (c) show(c, 'saved ' + c.at);
  else if (!wxInRange(d)) plain(`${d.wx.name}: ${d.clim || ''}`, 'forecast ~16 days before');
  else if (!navigator.onLine) plain(`Offline. ${d.clim || ''}`);
  const w = await fetchWx(d);
  if (w) show(w, '');
  else if (!c && wxInRange(d) && navigator.onLine) plain(d.clim || 'No forecast');
}

/* ---------------- pages ---------------- */
const page = $('#page'), pbody = $('#pbody');
function openPage(title, html) {
  $('#pageTitle').textContent = title; pbody.innerHTML = html; page.hidden = false; pbody.scrollTop = 0;
}
$('#pageBack').addEventListener('click', () => { page.hidden = true; });

function openBookings(focus) {
  const t = S.trip;
  const html = t.bookings.map((b) => {
    const cancel = b.cancel ? (() => { const n = dayDiff(b.cancel, todayStr()); return n >= 0 ? `<li><b>Free cancellation: ${n} day${n === 1 ? '' : 's'} left</b> (until ${fmtDay(b.cancel)} 23:59).</li>` : ''; })() : '';
    const qr = b.qr && t.qr && t.qr[b.qr] ? `<div class="qrgrid">${t.qr[b.qr].codes.map((c, i) => `<button class="qrc" type="button" data-qr="${esc(b.qr)}:${i}">${qrSvg(c.msg)}<b>${esc(c.name.split(' ')[0])}</b><small>${esc(c.type)}</small></button>`).join('')}</div><p class="muted" style="margin:8px 0 0">${esc(t.qr[b.qr].note)}</p>` : '';
    return `<article class="card" id="bk-${esc(b.id)}">
      <h3>${esc(b.name)}</h3><div class="when">${esc(b.when)}</div>
      <span class="pay ${b.pay.state === 'paid' ? 'paid' : 'due'}">${esc(b.pay.text)}</span>
      <dl class="kv">
        <dt>Code</dt><dd><span class="code">${esc(b.code)}</span> <button class="mini" type="button" data-copy="${esc(b.code)}">${ICON.copy}Copy</button></dd>
        ${b.pin ? `<dt>PIN</dt><dd><span class="code">${esc(b.pin)}</span></dd>` : ''}
        ${b.address ? `<dt>Address</dt><dd><a href="${esc(wazeUrl({ q: b.q || b.address }))}" target="_blank" rel="noopener">${esc(b.address)}</a></dd>` : ''}
        ${(b.phones || []).map((p) => `<dt>${esc(p.label)}</dt><dd><a href="tel:${esc(p.num.replace(/\s/g, ''))}">${esc(p.num)}</a></dd>`).join('')}
      </dl>
      <ul>${(b.lines || []).map((x) => `<li>${esc(x)}</li>`).join('')}${(b.terms || []).map((x) => `<li>${esc(x)}</li>`).join('')}${cancel}</ul>
      ${qr}
      <div class="lnk">${(b.links || []).map((l) => `<a class="mini" href="${esc(l.url)}" target="_blank" rel="noopener">${/gmail/i.test(l.label) ? ICON.mail : ICON.link}${esc(l.label)}</a>`).join('')}</div>
    </article>`;
  }).join('');
  openPage('Bookings', `<p class="muted" style="margin:0 0 12px">From your confirmation mails. "Open in Gmail" works only on Diego's phone.</p>${html}`);
  if (focus) { const el = $('#bk-' + CSS.escape(focus)); if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 30); }
}
function qrSvg(msg) {
  try { const q = qrcode(0, 'M'); q.addData(msg); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return '<p>QR error</p>'; }
}
pbody.addEventListener('click', async (e) => {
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

function openMore() {
  const t = S.trip, doneT = new Set(LS.get('todo:' + t.id, []));
  const off = LS.get('offline:' + t.id, null);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const annex = t.annex.map((a) => `<div class="sec">${esc(a.title)}</div><div class="card"><div class="muted" style="margin-bottom:6px">${esc(a.sub)}</div>${a.rows ? `<table class="gl"><tbody>${a.rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>` : `<ul>${a.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`}</div>`).join('');
  openPage('More', `
    ${standalone ? '' : `<div class="hint"><b>Install first.</b> In Safari tap Share → Add to Home Screen. Open the app from the icon, then download the offline maps there. Safari and the icon keep separate storage.</div>`}
    <div class="sec">Offline maps</div>
    <div class="card">
      <p style="margin:0 0 8px">Saves the map around every stop and along every route, plus routes and the app. GPS works without signal.</p>
      <p class="muted" id="offInfo">${off ? `Saved ${esc(off.n)} map tiles on ${esc(off.at)}.` : 'Nothing saved yet. Use Wi-Fi: about 40–80 MB.'}</p>
      <div class="prog" id="offProg" hidden><i></i></div>
      <div class="btns"><button class="btn pri" type="button" data-act="dl">Download whole trip</button><button class="btn" type="button" data-act="clear">Delete maps</button></div>
    </div>
    <div class="sec">Checklist</div>
    <div class="card"><ul class="todo">${(t.todo || []).map((x) => `<li class="${doneT.has(x.id) ? 'done' : ''}"><span>${esc(x.text)}</span><button class="chk" type="button" data-todo="${esc(x.id)}" aria-pressed="${doneT.has(x.id)}" aria-label="Done"><i></i></button></li>`).join('')}</ul></div>
    ${annex}
    <div class="sec">This phone</div>
    <div class="card">
      <div class="btns"><button class="btn" type="button" data-act="geo">${S.watch != null ? 'Stop location' : 'Start location'}</button><button class="btn" type="button" data-act="lock">Lock app</button></div>
      <p class="muted" style="margin:0">"Done" marks and the checklist stay on this phone only. Data updated ${esc(S.data.updated)}. Map © OpenStreetMap contributors © CARTO. Routes OSRM. Weather Open-Meteo.</p>
    </div>`);
}

/* ---------------- offline download ---------------- */
const lon2x = (lon, z) => Math.floor((lon + 180) / 360 * 2 ** z);
const lat2y = (lat, z) => { const r = lat * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z); };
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
    for (let z = 6; z <= 10; z++) addBox(set, Math.min(...la) - 0.05, Math.min(...lo) - 0.05, Math.max(...la) + 0.05, Math.max(...lo) + 0.05, z);
    const route = LS.get(routeKey(d), null) || d.route;
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1], b = route[i];
      const steps = Math.max(1, Math.ceil(km(a, b) / 0.8));
      for (let k = 0; k <= steps; k++) {
        const p = [a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps];
        for (let z = 11; z <= 13; z++) set.add(`${z}/${lon2x(p[1], z)}/${lat2y(p[0], z)}`);
      }
    }
    for (const p of pts) {
      addBox(set, p[0] - 0.009, p[1] - 0.011, p[0] + 0.009, p[1] + 0.011, 14);
      addBox(set, p[0] - 0.006, p[1] - 0.0075, p[0] + 0.006, p[1] + 0.0075, 15);
      addBox(set, p[0] - 0.004, p[1] - 0.005, p[0] + 0.004, p[1] + 0.005, 16);
    }
  }
  return [...set].map((k) => { const [z, x, y] = k.split('/'); return `https://${'abcd'[Math.abs(+x + +y) % 4]}.basemaps.cartocdn.com/light_all/${z}/${x}/${y}@2x.png`; });
}
async function downloadAll(btn) {
  if (!('caches' in window)) { toast('This browser cannot save maps.'); return; }
  if (!navigator.onLine) { toast('You are offline.'); return; }
  btn.disabled = true;
  const info = $('#offInfo'), prog = $('#offProg'), bar = prog.firstElementChild;
  prog.hidden = false;
  info.textContent = 'Getting routes…';
  for (const d of S.trip.days) if (!LS.get(routeKey(d), null)) await fetchRoute(d);
  for (const d of S.trip.days) await fetchWx(d);
  const urls = tileList();
  const cache = await caches.open('tiles-v1');
  let done = 0, fail = 0, i = 0;
  const one = async (u) => {
    try {
      if (await cache.match(u)) return;
      const r = await fetch(u, { mode: 'cors' });
      if (r.ok) await cache.put(u, r); else fail++;
    } catch (e) { fail++; }
  };
  const worker = async () => { while (i < urls.length) { const u = urls[i++]; await one(u); done++; if (done % 10 === 0 || done === urls.length) { bar.style.width = (done / urls.length * 100).toFixed(1) + '%'; info.textContent = `Saving map tiles: ${done} of ${urls.length}${fail ? ` (${fail} failed)` : ''}`; } } };
  await Promise.all(Array.from({ length: 6 }, worker));
  const at = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  LS.set('offline:' + S.trip.id, { n: urls.length - fail, at });
  info.textContent = fail ? `Saved ${urls.length - fail} tiles. ${fail} failed: try again later.` : `Done. Saved ${urls.length} map tiles on ${at}.`;
  btn.disabled = false;
  if (S.view === 'overview') openOverview();
}
async function settingsAct(act, btn) {
  if (act === 'dl') downloadAll(btn);
  if (act === 'clear') { if ('caches' in window) await caches.delete('tiles-v1'); LS.del('offline:' + S.trip.id); $('#offInfo').textContent = 'Maps deleted.'; }
  if (act === 'geo') { if (S.watch != null) { stopGeo(); LS.del('geo'); btn.textContent = 'Start location'; } else { startGeo(false); btn.textContent = 'Stop location'; } }
  if (act === 'lock') { LS.del('pass'); location.reload(); }
}

/* ---------------- trips ---------------- */
function openTrips() {
  if (S.data.trips.length < 2) { openOverview(); return; }
  openPage('Trips', `<ul class="dl">${S.data.trips.map((t) => `<li><button type="button" data-trip="${esc(t.id)}"><span class="d">${esc(fmtDay(t.start))}</span><span>${esc(t.title)}<br><small class="muted">${esc(t.subtitle)}</small></span><span class="km"></span></button></li>`).join('')}</ul>`);
  pbody.onclick = (e) => { const b = e.target.closest('[data-trip]'); if (b) { setTrip(b.dataset.trip); page.hidden = true; pbody.onclick = null; } };
}
function setTrip(id) {
  S.trip = S.data.trips.find((t) => t.id === id) || S.data.trips[0];
  LS.set('trip', S.trip.id);
  $('#tripTitle').innerHTML = `${esc(S.trip.title)}<small>${esc(S.trip.subtitle)}</small>`;
  const t = todayStr();
  const today = S.trip.days.find((d) => d.date === t);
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
  measure();
  setSheet(isDesk() ? 'half' : 'half');
  setTrip(LS.get('trip', data.trips[0].id));
  if (LS.get('geo', 0)) startGeo(false);
  addEventListener('resize', () => { measure(); map.invalidateSize(); });
}
$('#tripBtn').addEventListener('click', openTrips);
$('#bookBtn').addEventListener('click', () => openBookings());
$('#moreBtn').addEventListener('click', openMore);
$('#locBtn').addEventListener('click', () => startGeo(true));
$('#fitBtn').addEventListener('click', () => { if (S.view === 'overview' || !S.day) drawOverview(); else drawDay(S.day); });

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
