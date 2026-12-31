// The app opens from the saved copy first, so a weak gym signal cannot make it hang.
const CACHE = 'ironlog-c2df8e188e';
const EXTRA = 'ironlog-extra';   // fonts and the PDF libraries, kept after first use
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png'];
const OUTSIDE = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))));
// A new version waits until the person taps "Update ready" or the app is closed.
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== EXTRA).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin) {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
  } else if (OUTSIDE.includes(url.hostname)) {
    e.respondWith(caches.open(EXTRA).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    }))));
  }
});
