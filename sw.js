/* Invoice Free del Obrero — offline support. Bump VERSION when you change files. */
const VERSION = 'obrero-v136';
const SHELL = ['./', './index.html', './menu.html', './recibo.html', './pay.html', './sello.html', './firma.html', './trabajador.html', './equipo.html', './fotos.html', './legal.html', './manifest.webmanifest', './roofer.png', './cloud.js', './config.js', './icon-192.png', './icon-512.png', './lib-jspdf.js', './lib-autotable.js', './lib-qrcode.js', './lib-btc.js', './lib-e2e.js', './font-barlow-400.woff2', './font-barlow-500.woff2', './font-barlow-600.woff2', './font-barlowc-600.woff2', './font-barlowc-700.woff2', './lib-supabase.js', './lib-bip39-en.json'];
const CDN = []; // libraries are now self-hosted in SHELL
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))) /* skip the browser's 10-min copy so updates arrive right away */.then(() => Promise.all(CDN.map(u => c.add(u).catch(() => {}))))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Only our own app files are kept offline. Everything else (prices, blockchain checks, cloud) always goes live.
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Network first (get updates). On weak signal, after 4 s use the saved copy; the update still lands in the background.
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok && r.type === 'basic') { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } // never save error pages
    return r;
  });
  const saved = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'));
  e.respondWith(new Promise(resolve => {
    let done = false;
    const t = setTimeout(() => saved().then(r => { if (!done && r) { done = true; resolve(r); } }), 4000);
    net.then(r => { if (!done) { done = true; clearTimeout(t); resolve(r); } })
       .catch(() => saved().then(r => { if (!done) { done = true; clearTimeout(t); resolve(r || Response.error()); } }));
  }));
});

/* Phone alerts (Web Push) from the "push" Edge Function */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {} } catch (x) { d = { body: e.data && e.data.text() } }
  e.waitUntil(self.registration.showNotification(d.title || 'Invoice Free del Obrero', { body: d.body || '', tag: d.tag || undefined, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus();
    return clients.openWindow(url);
  }));
});
