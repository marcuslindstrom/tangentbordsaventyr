// Offline: sidan hämtas från nätet när det går (så att nya versioner kommer fram) och från cachen annars.
const CACHE = 'tangentbord-v4';
const FILES = ['./', './index.html', './manifest.webmanifest', './ikon.svg', './ikon-192.png', './ikon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // t.ex. kamerans modell från CDN: bara på nätet
  const net = fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  });
  const cached = () => caches.match(e.request).then(r => r || caches.match('./index.html'));
  // Segt nät: vänta högst 3 s, sedan sparad kopia (nätet uppdaterar cachen till nästa gång).
  const slow = new Promise(res => setTimeout(res, 3000)).then(cached).then(r => r || net);
  e.respondWith(Promise.race([net.catch(cached), slow]));
});
