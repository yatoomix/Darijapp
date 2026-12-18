/* DerjApp — service worker — coquille applicative en cache, données toujours au réseau.
   La progression vit dans localStorage, donc l'app est pleinement utilisable hors ligne. */
const CACHE = 'derjapp-v1.25.0';
// chemins relatifs : le site peut vivre à la racine d'un domaine
// comme dans un sous-répertoire (GitHub Pages, prévisualisations…)
const SHELL = ['./', './index.html', './app.js', './seed-data.js',
               './srs.js', './alphabet.js', './vendor/supabase-js-2.45.4.js',
               './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // jamais de cache sur Supabase ni sur le CDN de la lib : on veut des données fraîches
  if (url.origin !== self.location.origin) return;

  // réseau d'abord, cache en secours — pour ne pas servir une vieille version après déploiement
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});

/* ---------------- rappels ----------------
   iOS exige que chaque push affiche une notification : pas d'envoi
   silencieux, la pastille est donc toujours mise à jour avec elle. */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  const title = d.title || 'DerjApp';
  e.waitUntil(Promise.all([
    self.registration.showNotification(title, {
      body: d.body || 'Ta séance du jour t\'attend.',
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      tag: 'rappel-quotidien',          // un seul rappel visible à la fois
      data: { url: d.url || './#session' }
    }),
    typeof d.badge === 'number' && self.navigator.setAppBadge
      ? (d.badge > 0 ? self.navigator.setAppBadge(d.badge) : self.navigator.clearAppBadge()).catch(() => {})
      : null
  ]));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => c.url.startsWith(self.registration.scope));
    if (w) return w.focus().then(c => c.navigate ? c.navigate(url) : c);
    return self.clients.openWindow(url);
  }));
});
