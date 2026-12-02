/* Ouverture immédiate : la page vient de la copie gardée sur l'appareil, sans attendre le réseau (c'est ce qui laissait un
   écran vide au lancement). En parallèle, la dernière version est téléchargée et rangée pour la prochaine ouverture ;
   si elle diffère, la page ouverte est prévenue ({ updated:true }). GitHub (synchro) n'est jamais mis en cache. */
const CACHE = 'planning-revisions-v5';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const nav = req.mode === 'navigate', key = nav ? './' : req;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key, { ignoreSearch: true });
    const old = nav && hit ? hit.clone() : null;
    const fresh = (async () => {
      const res = await fetch(req, { cache: 'no-cache' });
      if (!res.ok) return res;
      const copy = res.clone(), cmp = old ? res.clone() : null;
      await cache.put(key, copy);
      if (cmp && (await cmp.text()) !== (await old.text())) (await self.clients.matchAll({ type: 'window' })).forEach(c => c.postMessage({ updated: true }));
      return res;
    })();
    if (!hit) return fresh;            // première visite : pas encore de copie
    e.waitUntil(fresh.catch(() => {})); // hors ligne : tant pis, la copie suffit
    return hit;
  })());
});

/* notifications envoyées par l'action GitHub planifiée */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data && e.data.text() }; }
  const crea = /^(\d{4}-\d\d-\d\d)\|crea$/.exec(d.tag || '');
  e.waitUntil(self.registration.showNotification(d.title || 'Planning de révisions', {
    body: d.body || '', tag: d.tag || undefined, icon: 'icon-192.png', badge: 'icon-192.png',
    data: { url: './', crea: crea ? crea[1] : null },
    actions: crea ? [{ action: 'crea', title: 'Oui, prise' }] : []   // bouton sur Android et ordinateur ; sur iPhone, toucher la notif suffit
  }));
});
/* toucher une notif ouvre l'app ; pour « Créatine prise ? », le toucher coche la créatine du jour */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const crea = (e.notification.data || {}).crea;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) { if (crea) c.postMessage({ crea }); return c.focus(); }
    return self.clients.openWindow(crea ? './#crea=' + crea : './');
  }));
});
