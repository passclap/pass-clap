// PASS'Clap : garde l'appli sur l'appareil pour qu'elle s'ouvre sans internet.
const V = 'passclap-v30';
const OUTILS = ['www.gstatic.com', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.add('./')).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('passclap-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate' && u.origin === location.origin) {
    // La page : la version en ligne d'abord, la copie gardée si le réseau ne répond pas.
    e.respondWith((async () => {
      const c = await caches.open(V);
      try {
        const n = await Promise.race([fetch(r), new Promise((_, ko) => setTimeout(() => ko(new Error('lent')), 6000))]);
        if (n.ok) await c.put('./', n.clone());
        return n;
      } catch (_) { return (await c.match('./')) || Response.error(); }
    })());
    return;
  }
  if (OUTILS.includes(u.hostname)) {
    e.respondWith((async () => {
      const c = await caches.open(V), deja = await c.match(r);
      if (deja) return deja;
      const n = await fetch(r);
      if (n.ok || n.type === 'opaque') c.put(r, n.clone());
      return n;
    })());
  }
});
