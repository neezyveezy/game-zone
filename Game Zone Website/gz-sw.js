/* Game Zone app: keeps the Game Zone page itself on the computer so the app opens fast, and still opens without internet.
   It always tries the internet first, so updates show up right away. Games load like normal.
   It also shows Game Zone's notifications, and (where the device allows it) checks for news now and then while the app is closed.
   (After Hours has its own helper, after-hours-sw.js, which looks after that game's page and files.) */
const CACHE = 'gamezone-shell-v2';
const SHELL = ['./', './index.html', './gz-app.js', './news.js', './gz-plus.js', './gz-wrapped.js', './site.webmanifest', './favicon.svg', './favicon-32.png', './favicon-48.png', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const BASE = new URL('./', self.registration.scope).href;
const KEEP = new Set(SHELL.map((p) => new URL(p, BASE).href));

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(SHELL.map((p) => fetch(new URL(p, BASE), { cache: 'reload' }).then((r) => r.ok && c.put(new URL(p, BASE).href, r)).catch(() => {})));
  self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('gamezone-shell-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); url.search = ''; url.hash = '';
  if (!KEEP.has(url.href)) return;   // everything else (games, config, fonts…) goes straight to the internet
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok) c.put(url.href, res.clone());
      return res;
    } catch (err) {
      const hit = (await c.match(url.href)) || (url.href === BASE ? await c.match(new URL('./index.html', BASE).href) : null);
      return hit || Response.error();
    }
  })());
});

/* ---------------- notifications ---------------- */
// clicking a notification opens Game Zone (or the open window) at the right place
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', BASE).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = wins.find((c) => c.url.startsWith(BASE));
    if (w) { await w.focus(); w.postMessage({ gz: 'open', url }); return; }
    await self.clients.openWindow(url);
  })());
});

// every now and then (only in the installed app, and only if the device allows it) look for news while Game Zone is closed
self.addEventListener('periodicsync', (e) => { if (e.tag === 'gz-check') e.waitUntil(check()); });

async function check() {
  const box = await caches.open('gz-notif');
  let st = {};
  try { const r = await box.match('state.json'); if (r) st = await r.json(); } catch (err) { /* nothing saved yet */ }
  const prefs = st.prefs || {}; if (!prefs.on) return;
  // if Game Zone is open, the page itself takes care of it
  const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  if (wins.some((c) => c.visibilityState === 'visible')) return;
  const sent = new Set([...(st.sent || []), ...(st.sw || [])]), now = Date.now(), day = 864e5, out = [];
  const title = (f) => f.replace(/\.html?$/i, '').replace(/[-_]+/g, ' ');
  let cfg = {}, news = [];
  try { cfg = await (await fetch(new URL('site-config.json?t=' + now, BASE), { cache: 'no-store' })).json(); } catch (err) { /* offline */ }
  try {   // the news.js list: pull out each { … } block's fields without running it
    const txt = await (await fetch(new URL('news.js?t=' + now, BASE), { cache: 'no-store' })).text();
    for (const m of txt.matchAll(/\{[^{}]*?date:\s*"(\d{4}-\d{2}-\d{2})"[^{}]*?\}/g)) {
      const blk = m[0], get = (k) => (blk.match(new RegExp(k + ':\\s*"((?:[^"\\\\]|\\\\.)*)"')) || [])[1] || '';
      news.push({ game: get('game'), date: m[1], title: get('title'), text: get('text') });
    }
  } catch (err) { /* offline */ }
  const dayOf = (s) => { const [y, mo, d] = s.split('-').map(Number); return new Date(y, mo - 1, d).getTime(); };
  const idOf = (n) => n.id || `${n.game || 'site'}|${n.date}|${n.title}`;
  if (prefs.games !== false) for (const n of [...news, ...(cfg.news || [])]) {
    if (!n || !n.title || !n.date) continue;
    const t = dayOf(n.date); if (t > now || now - t > 2 * day) continue;
    out.push({ id: 'news-' + idOf(n), title: n.game ? n.title : '📢 ' + n.title, body: n.text || '', url: n.game ? './?play=' + encodeURIComponent(n.game) : './' });
  }
  if (prefs.events !== false) {
    for (const r of cfg.releases || []) { const t = Date.parse(r.at); if (t <= now && now - t < day) out.push({ id: 'rel-' + r.id, title: `🎉 ${title(r.game)} is out now!`, body: r.text || 'Be one of the first to play it.', url: './?play=' + encodeURIComponent(r.game) }); }
    for (const ev of cfg.events || []) { const s = Date.parse(ev.start), en = Date.parse(ev.end); if (s <= now && now - s < day && en > now) out.push({ id: 'ev-' + ev.id, title: `🎉 ${ev.title || 'An event'} has started!`, body: ev.text || 'Come and join the event on Game Zone.', url: './' }); }
  }
  const d = new Date();
  if (prefs.wrapped !== false && d.getMonth() === 11) out.push({ id: 'wrapped-' + d.getFullYear(), title: `🎁 Your Game Zone Wrapped ${d.getFullYear()} is ready!`, body: 'Your whole year on Game Zone, with music. Watch it before December 31.', url: './#wrapped' });
  const shown = [];
  for (const n of out.slice(0, 4)) {
    if (sent.has(n.id)) continue;
    shown.push(n.id); sent.add(n.id);
    await self.registration.showNotification(n.title, { body: n.body, icon: 'icon-192.png', badge: 'favicon-48.png', tag: n.id, data: { url: n.url } });
  }
  if (shown.length) { st.sw = [...(st.sw || []), ...shown].slice(-200); await box.put('state.json', new Response(JSON.stringify(st), { headers: { 'Content-Type': 'application/json' } })); }
}
